function hero(){
 let pose='idle'+(reduced?0:Math.floor(t*4)%4);
 if(Math.abs(p.vx)>10)pose='run'+Math.floor(p.stride/7)%8;
 if(p.landed>0&&!reduced)pose='land';
 if(!p.ground)pose=p.vy<0?'rise':'fall';
 const throwing=p.cd>.08;
 if(throwing)pose=(p.ground?'throw':'air')+(p.cd>.19?0:p.cd>.13?1:2);
 if(p.inv>1.19)pose='hurt';
 c.save();c.globalAlpha=p.inv>0?.73:1;
 sprite(pose,p.x,p.y,throwing?p.throwDir:p.dir);c.restore()
}
function actors(){
 const beat=reduced?0:Math.floor(t*9)%8;
 for(const a of items)if(!a.gone){
  const y=a.y+(reduced?0:Math.sin(t*4+a.x)*2);
  sprite('pila'+beat,a.x,y)
 }
 for(const e of mobs){
  const dist=(p.x-e.x)*e.dir;
  let pose='guard'+Math.floor(e.stride/4)%8;
  if(Math.abs(p.y-e.y)<30&&dist>=0&&dist<46)pose=dist>21?'raise':'swing';
  if(e.dead)defeatPose(e,false);
  else sprite(pose,e.x,e.y,e.dir)
 }
 for(const f of flames){
  if(!reduced)for(let k=1;k<5;k++)rect(f.x+Math.round(Math.sin(t*12+k)*4),f.y-6-k*3,2,3,k%2?'#ff8b23':'#ffe680');
  sprite('fire'+beat,f.x,f.y)
 }
 if(boss?.dead)defeatPose(boss,true);
 else if(boss){
  const wind=boss.clock>=1.6&&boss.clock<=2.1,charging=boss.clock>2.1&&boss.clock<2.8;
  const pose=wind?'wind':charging?'charge'+Math.floor(t*14)%4:'chief'+(reduced?0:Math.floor(t*3)%4);
  c.save();c.globalAlpha=boss.inv>0?.65:1;sprite(pose,boss.x,boss.y,boss.dir);c.restore();
  for(let i=0;i<3;i++)rect(boss.x-16+i*11,boss.y-60,9,4,i<boss.hp?'#ff2943':'#43233b');
  if(wind){
   rect(boss.x-2,132,5,10,'#de1535');rect(boss.x-2,145,5,4,'#de1535');
   for(let i=0;i<22;i++)rect(boss.x+boss.dir*i*15,209,8,3,'#ff2442')
  }
 }
 for(const s of shots)sprite('missile',s.x,s.y,s.dir);
 hero();
}

function defeatPose(enemy,chief){
 const age=t-enemy.down,duration=chief?2.1:1.15;
 if(age>=duration)return;
 const progress=age/duration;
 const frame=reduced?4:progress<.11?0:progress<.23?1:progress<.38?2:progress<.52?3:4;
 c.save();
 c.globalAlpha=Math.min(1,(1-progress)*5);
 sprite((chief?'chiefDown':'guardDown')+frame,enemy.x,enemy.y,enemy.dir);
 if(!reduced&&progress>.43&&progress<.75){
  for(let i=0;i<5;i++){
   const k=(progress-.43)*35;
   rect(enemy.x+(i-2)*(5+k),enemy.y-2-Math.sin(k*.28)*(2+i%3),3,2,'#ffde99')
  }
 }
 c.restore()
}
