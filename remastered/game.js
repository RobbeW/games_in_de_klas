"use strict";
const $=id=>document.getElementById(id),c=document.querySelector("canvas").getContext("2d");
c.imageSmoothingEnabled=false;
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const levels=[
 ["Ganda","Cape aquilam! · Bereik de adelaar.",[208,180,205,158,183,142,184,158],[3,6],[]],
 ["Het orakel","Audi oraculum! · Luister naar het orakel.",[218,186,148,191,148,113,160,197,158],[2,5,7],[]],
 ["Blandijnberg","Exsili! · Spring over het vuur.",[220,185,142,105,159,204,163,129,94],[3,6],[1,4,7]],
 ["De villa","Serva Blandium! · Red Blandius.",[203,151,192,147,104,161,206,151,108,156],[2,4,6,8],[1,3,7]],
 ["De veldheer","Cave! · Ontwijk de aanval en werp drie speren.",[213],[],[]]
];
let mode="intro",level=0,score=0,baseScore=0,p,plats,mobs,shots,items,flames,particles,goal,spawn,cam,t,boss,checkpoint,oracle,keys={},jump=0,toast=0,ctx,muted=true;
const oracleLines={
 1:[
  ["Marcus","Quis hic vivit?","Wie woont hier?"],
  ["Oraculum","Paulum consilii tibi do, Marce …","Ik geef je wat raad, Marcus …"],
  ["Oraculum","1. Ascensus monte Blandinio periculosus est.","De beklimming van de Blandijnberg is gevaarlijk."],
  ["Oraculum","Mitte in caput barbari pila!","Werp je speren naar het hoofd van de barbaar!"],
  ["Oraculum","2. Soli meo obstas! Decede!","Je staat in mijn zon! Ga weg!"]
 ],
 2:[
  ["Marcus","Tu rursum?","Jij alweer?"],
  ["Oraculum","Mons altissimus est. Exsili!","De berg is heel hoog. Spring!"]
 ]
};
let conversation=[],lineIndex=0;
function dialogue(lines){
 conversation=lines;lineIndex=0;showLine()
}
function showLine(){
 const [who,latin,nl]=conversation[lineIndex];
 panel("talk",who+" · "+(lineIndex+1)+"/"+conversation.length,latin,nl,lineIndex+1===conversation.length?"Verder spelen":"Volgende →")
}
function tone(freq,duration=.11,end=freq){
 if(muted||!ctx)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime;
 o.type="triangle";o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,now+duration);
 v.gain.setValueAtTime(.14,now);v.gain.exponentialRampToValueAtTime(.001,now+duration);
 o.connect(v);v.connect(ctx.destination);o.start();o.stop(now+duration);
}
function tell(msg,seconds=2){$("notice").textContent=msg;toast=seconds}
function burst(x,y,col){
 if(reduced)return;
 for(let i=0;i<12;i++)particles.push({x,y,vx:Math.cos(i*2.4)*65,vy:-35+Math.sin(i*2.4)*60,life:.42,col});
}
function panel(state,tag,title,desc,btn){
 mode=state;keys={};jump=0;$("veil").className=state;
 $("veil").hidden=false;$("tag").textContent=tag;$("title").innerText=title;
 $("desc").textContent=desc;$("go").textContent=btn;$("pause").textContent=state==="pause"?"Verder":"Pauze";
 $("go").focus({preventScroll:true});
}
function load(n){
 level=n;cam=0;t=0;toast=0;jump=0;checkpoint=false;oracle=false;
 mobs=[];items=[];flames=[];particles=[];shots=[];boss=null;
 const [name,msg,heights,guards,fires]=levels[n];
 let x=0;
 plats=heights.map((y,i)=>{
  const w=n===4?480:i===0?153:i===heights.length-1?145:guards.includes(i)?128:112;
  const r={x,y,w};x+=w+36+((i*13+n*7)%29);
  if(i<heights.length-1)items.push({x:r.x+(i?18:108),y:y-14});
  if(guards.includes(i))mobs.push({x:r.x+76,y,dir:-1,stride:0,home:r});
  if(fires.includes(i))flames.push({x:r.x+w+16,y:0,base:y});
  return r;
 });
 goal={x:plats.at(-1).x+plats.at(-1).w-42,y:heights.at(-1)};
 spawn={x:44,y:heights[0]};
 p={...spawn,vx:0,vy:0,stride:0,dir:1,hp:5,ammo:4,grace:.1,ground:true,inv:0,cd:0};
 if(n===4){boss={x:406,y:213,dir:-1,hp:3,inv:0,clock:0};items=[{x:238,y:186}]}
 tell(msg,2.4);
}
function start(){
 if(mode==="play")return;
 if(mode==="talk"&&++lineIndex<conversation.length){showLine();return}
 if(mode==="won"){score=baseScore=0;load(0)}
 if(mode==="lost"){score=baseScore;load(level)}
 mode="play";$("veil").hidden=true;$("pause").textContent="Pauze";tone(392,.18,784);
}
function pause(){
 if(mode==="pause")start();
 else if(mode==="play")panel("pause","PAUZE · "+levels[level][0],"Pauze",levels[level][1],"Verder spelen");
}
function damage(fall=false){
 if(mode!=="play"||(!fall&&p.inv>0))return;
 p.hp--;p.inv=1.35;tone(170,.24,42);
 if(p.hp<=0){panel("lost","Perdis! Finis ludi! · "+score+" PUNTEN","Herkansing","Probeer dit level opnieuw. Je begint met vijf levens.","Opnieuw spelen");return}
 if(fall){Object.assign(p,spawn,{vx:0,vy:0,ground:true});cam=Math.max(0,p.x-150)}
 else {p.vy=-135;p.ground=false}
}
function advance(){
 score+=250;tone(440,.36,1320);baseScore=score;
 if(level===4)panel("won","VINCIS! · "+score+" PUNTEN","Ganda gered!","Blandius is veilig. Je hebt alle vijf levels uitgespeeld.","Speel opnieuw");
 else {
  load(level+1);
  if(level===4)dialogue([["Vincis! · De veldheer","Ave Marce!","Gegroet, Marcus!"],["De veldheer","Moriturus me salutat!","Hij die gaat sterven, groet mij!"]]);
  else tell("Vincis! · "+levels[level][1],3)
 }
}
function attack(){
 if(p.cd>0||boss?.dead)return;
 if(p.ammo===0){tell("Pila nulla! · Zoek een speer.");return}
 p.throwDir=p.dir;p.ammo--;p.cd=.28;shots.push({x:p.x,y:p.y-18,dir:p.dir,life:1.2});tone(790,.1,190);
}
function step(dt){
 t+=dt;toast-=dt;p.inv-=dt;p.cd-=dt;
 if(boss?.dead){
  p.vy+=740*dt;p.y=Math.min(boss.y,p.y+p.vy*dt);
  if(p.y===boss.y){p.ground=true;p.vy=0}
  if(t-boss.down>=2.1)advance();
  return
 }
 const move=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft);
 if(move)p.dir=move;
 p.vx+=clamp(move*157-p.vx,-dt*1450,dt*1450);
 if(p.ground)p.grace=.105;else p.grace-=dt;
 if(jump>0&&p.grace>0){p.vy=-335;p.grace=0;jump=0;p.ground=false;tone(300,.15,820)}
 jump-=dt;
 const wasGrounded=p.ground; p.landed=(p.landed||0)-dt;
 const old=p.y,last=plats.at(-1);
 if(p.ground)p.stride+=Math.abs(p.vx)*dt;
 p.x=clamp(p.x+p.vx*dt,9,last.x+last.w-9);p.vy+=740*dt;p.y+=p.vy*dt;p.ground=false;
 for(const r of plats)if(p.x>r.x-5&&p.x<r.x+r.w+5&&old<=r.y&&p.y>=r.y&&p.vy>=0){
  if(!wasGrounded)p.landed=.075;
  p.y=r.y;p.vy=0;p.ground=true;
  if(!checkpoint&&level<4&&r===plats[Math.floor(plats.length/2)]){
   checkpoint=true;spawn={x:r.x+13,y:r.y};tell("Checkpoint · Hier hervat je na een val.");tone(640,.16,980)
  }
  if(oracleLines[level]&&!oracle&&r===plats[1]){oracle=true;dialogue(oracleLines[level]);return}
 }
 cam=clamp(p.x-156,0,last.x+last.w-480);
 if(p.y>286){damage(true);return}
 const near=(a,b,w,h)=>Math.abs(a.x-b.x)<w&&Math.abs(a.y-b.y)<h;
 for(const a of items)if(!a.gone&&near(p,a,16,30)){a.gone=true;p.ammo+=2;score+=25;tone(720,.13,1440);burst(a.x,a.y,"#fff685")}
 for(const f of flames){f.y=f.base+18-60*Math.sin(t*2.7+f.x);if(near({x:p.x,y:p.y-13},f,13,19))damage()}
 if(mode!=="play")return;
 if(boss){
  boss.inv-=dt;boss.clock=(boss.clock+dt)%3;
  if(boss.clock<1.6)boss.dir=p.x<boss.x?-1:1;
  if(boss.clock>2.1&&boss.clock<2.8)boss.x=clamp(boss.x+boss.dir*330*dt,25,455);
  if(near(p,boss,22,32))damage();
  if(mode!=="play")return;
  if(p.ammo===0&&!items.some(a=>!a.gone))items=[{x:p.x<240?390:75,y:189}];
 }
 for(const s of shots){
  s.x+=s.dir*330*dt;s.life-=dt;
  for(const e of mobs)if(!e.dead&&s.life>0&&near(s,e,17,32)){e.dead=true;e.down=t;tell("Et tu, Marcus?",1.4);s.life=0;score+=100;burst(e.x,e.y-16,"#ffcf65");tone(160)}
  if(boss&&s.life>0&&near(s,boss,24,44)&&boss.inv>0){s.life=0;tell("Wacht tot de veldheer weer zichtbaar is.",1)}
  if(boss&&s.life>0&&boss.inv<=0&&near(s,boss,24,44)){
   s.life=0;boss.hp--;boss.inv=1.5;score+=150;tone(130,.2,65);burst(boss.x,188,"#ffd47d");
   tell("Et tu, Marcus?",1.9);
   if(!boss.hp){boss.dead=true;boss.down=t;shots=[];particles=[];p.vx=0;p.cd=0;return}
  }
 }
 shots=shots.filter(s=>s.life>0);
 for(const e of mobs)if(!e.dead){
  e.stride+=(32+level*5)*dt;
  e.x+=e.dir*(32+level*5)*dt;
  if(e.x<e.home.x+14||e.x>e.home.x+e.home.w-14)e.dir*=-1;
  if(near(p,e,18,29)){
   if(p.vy>0&&old<=e.y-16){p.vy=-230;e.dead=true;e.down=t;tell("Et tu, Marce?",1.4);p.ammo++;score+=150;burst(e.x,e.y-20,"#ffdfaa");tone(320,.15,650)}
   else damage();
  }
 }
 for(const q of particles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=200*dt;q.life-=dt}
 particles=particles.filter(q=>q.life>0);
 if(mode==="play"&&!boss&&near(p,goal,19,30))advance();
}
function stone(r){
 const {x,y,w}=r;
 rect(x+6,y+6,w-12,274-y,"#331e39");
 for(let j=0;j<20&&y+j*13<270;j++){
  for(let k=0;k<w-13;k+=22){
   const X=x+7+k,Y=y+9+j*13,W=Math.min(21,w-13-k);
   rect(X,Y,W,12,["#78424c","#67374a","#87484a","#542f46"][(k/22+j*7)%4]);
   rect(X,Y,W,2,"#a46152");rect(X,Y+2,2,7,"#94504d")
  }
 }
 for(const edge of [x+4,x+w-18]){
  rect(edge,y+6,14,270-y,"#412339");rect(edge+2,y+7,9,270-y,"#ad5a44");
  rect(edge+2,y+7,3,270-y,"#ed955a");
  for(let i=y+12;i<270;i+=18)rect(edge,i,13,2,"#713748")
 }
 rect(x,y,w,9,"#3d2136");rect(x,y,w,3,"#ffe6a1");rect(x+1,y+3,w-2,4,"#ce7144");
 for(let i=15;i<w;i+=20)rect(x+i,y,1,7,"#834041");
 if(r!==plats[0]&&plats.indexOf(r)%3===1){
  const u=x+w-14,v=y-22;
  rect(u-2,v,4,22,'#533443');rect(u-3,v,6,3,'#e39b51');
  for(let k=0;k<6;k++)rect(u-3+Math.floor(k/2)+(reduced?0:Math.round(Math.sin(t*9+k*.4))),v-2*k,7-k,2,k<3?'#fff095':'#ff6234')
 }
 for(let i=0;i<3;i++){
  const X=x+w-25+i*5;
  for(let j=0;j<[12,6,21][i];j+=4){rect(X,y+j,2,5,"#254545");rect(X-2+(reduced?0:Math.round(Math.sin(t*2+j*.2))),y+j,3,2,"#89a653")}
 }
}
// Half-wing reflected around the shaft. The head faces right.
const wing = [
 "##",
 "#wh##",
 ".#whh##",
 ".#gwwhh###",
 "###ggwwhhh###",
 ".#whhggwwwhhh###",
 "..##gwhgggwwhhhh##",
 "..#whggwhgggwwwhhg#",
 "...##hwggwhggggwhg#",
 "....#gghwggwhhgggg#",
 ".....##hhhwggwhhhg#",
 "......#gggghhggghg#",
 ".......##whgghhggg#",
 ".........##hhgghg#",
 "...........##ggg#",
 ".............###"
];
const eagle = [
 "....#####..",
 "...#wwwhh#.",
 "...#wh#gg##",
 "...#hhhg#h#",
 "..#gwhhg#.#",
 ".#ghwwhhg#.",
 ".#ghhhghg#.",
 "..#hghgh#..",
 "..#ghghg#..",
 "...#ggg#...",
 "..#h#g#h#..",
 ".#hg###gh#.",
 ".###...###."
];
function aquila(x,y,lit){
 const ink="#381d30", h=lit?"#ffca37":"#ada1c5", g=lit?"#b65b18":"#64527b";
 const colors={"#":ink,w:lit?"#fff6ab":"#e6dff3",h,g};
 rect(x-2,y-46,5,46,ink);rect(x-1,y-45,2,44,g);rect(x-1,y-45,1,44,h);
 for(const side of [-1,1]){
  for(let i=0;i<16;i++){
   const shift=reduced?0:Math.round(Math.sin(t*4-i*.38)*i*.12);
   const u=x+side*(6+Math.floor(i/5))+shift;
   rect(u-2,y-41+i,5,1,ink);
   rect(u-1,y-41+i,3,1,i===12?h:lit?"#d52539":"#65578a");
  }
  wing.forEach((row,j)=>{for(let i=0;i<row.length;i++)
   if(row[i]!==".")rect(x+side*(20-i),y-61+j,1,1,colors[row[i]])});
 }
 eagle.forEach((row,j)=>{for(let i=0;i<row.length;i++)
  if(row[i]!==".")rect(x-5+i,y-57+j,1,1,colors[row[i]])});
 rect(x-10,y-45,21,5,ink);rect(x-9,y-44,19,3,g);rect(x-9,y-44,19,1,h);
 for(const dy of [39,30,8]){
  rect(x-3,y-dy,7,5,ink);rect(x-2,y-dy+1,5,3,g);rect(x-2,y-dy+1,4,1,h);
 }
 if(lit){
  rect(x-1,y-37,3,1,"#fff6ab");
  if(!reduced&&t%3<.45){
   rect(x+11,y-59,1,7,"#fffbd9");rect(x+8,y-56,7,1,"#fffbd9");
  }
 }
}
function paint(){
 const intro=mode==="intro", clock=reduced?0:t;
 drawVista(c,reduced?0:cam,0,clock,level);
 if(intro){
  stone({x:264,y:226,w:230});aquila(418,226,true);sprite('idle'+(reduced?0:Math.floor(performance.now()/280)%4),348,226,1,3)
 }else{
  c.save();c.translate(-Math.round(cam),0);
  for(const r of plats)if(r.x+r.w>=cam&&r.x<cam+480)stone(r);
  if(!boss){const mid=plats[Math.floor(plats.length/2)];aquila(mid.x+9,mid.y,checkpoint);if(level===3)sprite('lord'+Math.floor(clock*3)%4,goal.x,goal.y,-1);else aquila(goal.x,goal.y,true)}
  if(oracleLines[level]&&(!oracle||mode==="talk"))sprite('oracle'+Math.floor(clock*4)%4,plats[1].x+55,plats[1].y);
  actors();
  for(const q of particles)rect(q.x,q.y,2,2,q.col);
  c.restore();
 }
 $("hud").style.visibility=mode==="play"?"visible":"hidden";
 $("stats").textContent="♥ "+p.hp+"   ➶ "+p.ammo+"   ★ "+score;
 $("place").textContent=(level+1)+"/5 · "+levels[level][0];
 $("notice").hidden=toast<=0||mode!=="play";
}
function press(k){
 if(mode==="talk"&&k==="KeyA"){start();return}
 if(mode!=="play"||keys[k])return;
 keys[k]=true;
 if(["KeyA","ArrowUp","Space"].includes(k))jump=.145;
 if(k==="KeyB")attack()
}
window.onkeydown=e=>{
 if(e.key==="Escape"&&!e.repeat)pause();
 if(e.key==="Enter"&&mode!=="play"&&document.activeElement===document.body)start();
 if(!["KeyA","KeyB","ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))return;
 if(e.code==="Space"&&document.activeElement.tagName==="BUTTON")return;
 e.preventDefault();if(!e.repeat)press(e.code)
};
window.onkeyup=e=>keys[e.code]=false;
window.onblur=()=>{keys={};if(mode==="play")pause()};
for(const b of document.querySelectorAll("[data-key]")){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)};
 b.onlostpointercapture=()=>keys[b.dataset.key]=false;
}
$("sound").onclick=()=>{ctx??=new AudioContext();ctx.resume();muted=!muted;$("sound").textContent=muted?"Geluid uit":"Geluid aan";tone(640)};
$("full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $("box").requestFullscreen()}catch{tell("Volledig scherm is niet beschikbaar.")}};
document.onfullscreenchange=()=>$("full").textContent=document.fullscreenElement?"Verklein":"Volledig scherm";
$("go").onclick=start;$("pause").onclick=pause;
$("reset").onclick=()=>{score=baseScore;load(level);mode="pause";start()};
load(0);panel("intro","GANDA  ·  300 NA CHRISTUS","SUPER\nMARCUS","Cape aquilam! Serva Blandium! Cave barbaros!","▶  Start spel");
let prev=0,acc=0;
function frame(now){
 acc+=Math.min(.055,(now-prev)/1000);prev=now;
 while(acc>=1/120){if(mode==="play")step(1/120);acc-=1/120}
 paint();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);


