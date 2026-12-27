// Pixel atelier. Every pose is drawn once on a 64 by 64 grid, feet at (32,60).
// Opaque pixels have a one-pixel silhouette. Internal outlines are hand placed.
const sheet = (() => {
 const ink={k:'21162e',K:'39253d',b:'463559',m:'726090',s:'8da2bf',i:'c2d7e5',w:'fff9e4',
 a:'703338',d:'ac5131',o:'e98738',g:'ffbf48',y:'ffeb8b',r:'851a3d',R:'d12939',v:'ff5541',
 f:'a95244',p:'ef9760',h:'ffd397',u:'145272',t:'209498',l:'7ef4cc',q:'553078',z:'ae69cb'};
 const frames={},N=64;let pixels,origin;
 function put(x,y,color){x=Math.round(x)+32;y=Math.round(y)+origin;
  if(x<=0||x>=63||y<=0||y>=63)throw Error('sprite outside frame '+x+','+y);
  pixels[y*N+x]=color;
 }
 function box(x,y,w,h,col){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,col)}
 function stroke(x,y,X,Y,size,col){
  const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1),r=size>>1;
  for(let i=0;i<=n;i++)box(x+(X-x)*i/n-r,y+(Y-y)*i/n-r,size,size,col)
 }
 function stamp(x,y,rows){rows.forEach((s,j)=>[...s].forEach((col,i)=>{if(col!=='.')put(x+i,y+j,col)}))}
 function frame(name,fn){
  origin=/^(pila|missile|fire)/.test(name)?32:60;
  pixels=Array(N*N).fill('');fn();
  const a=document.createElement('canvas');a.width=a.height=N;const g=a.getContext('2d');
  for(let j=0;j<N*N;j++){
   let col=pixels[j];
   if(!col&&(pixels[j+1]||pixels[j-1]||pixels[j+N]||pixels[j-N]))col='k';
   if(col){if(!ink[col])throw Error(col);g.fillStyle='#'+ink[col];g.fillRect(j%N,j>>6,1,1)}
  }
  frames[name]=a;
 }
 const gait=[
  [-5,-5,-9,-1, 5,-6, 7,0,0],[-5,-5,-8,-3, 3,-5, 4,0,0],
  [-2,-6,-6,-5, 1,-5, 0,0,1],[3,-7,0,-4,-2,-6,-4,0,2],
  [5,-6,7,0,-5,-5,-9,-1,0],[3,-5,4,0,-5,-5,-8,-3,0],
  [1,-5,0,0,-2,-6,-6,-5,1],[-2,-6,-4,0,3,-7,0,-4,2]
 ];
 const idle=[-3,-5,-5,0,3,-5,4,0,0];
 function legs(p,Y,enemy=false){
  for(let n=0;n<2;n++){
   const [kx,ky,x,y]=p.slice(n*4,n*4+4),hip=n?2:-2;
   stroke(hip,Y,kx,ky,5,'k');stroke(kx,ky,x,y-2,4,'k');
   stroke(hip,Y,kx,ky,3,n?'p':'f');stroke(kx,ky,x,y-2,2,n?'d':'a');
   box(x-1,y-3,3,3,'a');box(x-1,y-1,5,1,'k');box(x,y-2,3,1,n?'o':'d');
   if(n)box(kx-1,ky,3,1,enemy?'i':'g');
  }
 }
 function shield(x,y){
  stamp(x,y,[
   '.ggyyyyg.','yovvvvRgo','gvRRRRrgo','gRyRRyRgo','gRRggRRgo','gRrkkrrgo',
   'gykowgkyo','gRkggokgo','gRrkkrrgo','gRRggRRgo','gRyRRyRgo','gRRRRrrgo','ogrRRrrgo','.ogggggd.'
  ]);
 }
 function roman(p,lean,wind,arm=0){
  const y=-11-p[8],x=lean;
  // Cloth trails backwards from the shoulder. The leather skirt covers hip joints.
  for(let j=0;j<10;j++){
   const X=x-5-Math.floor(j*(.45+wind*.14));
   box(X,y-8+j,5,1,'r');box(X,y-8+j,2,1,j<8?'R':'o');
  }
  legs(p,y);
  stamp(x-6,y-9,['...rrrrrrr..','..iwwiisbb..','.isiiissbk..','..bmmmmmbk..',
   '..iiisssbk..','..bsmmmbbk..','..ssssiibk..','..aaaaagak..','.kgddogdddk.',
   '.aodadadada.','dadadadadad.','gagagagagag.']);
  // Red horsehair crest, brass mount and silver cheek guards.
  stamp(x-6,y-18,['...ggooo...','..wiwwiisb.','.iwiiisssbb','.iissssssbb',
    'gyyyyggggggg','osbkkkppppp.','osaibfhkkhp.','osbisfpkkphh',
    '.aibsffpppf.','..sbbkaaff..','...krvvrrr..']);
  stamp(x-5-wind,y-23,['....vvvvv..','..vvRRRRRv.','.vRRRrrRRRr','vRRrr..rrr.','Rrr....go..','rr.....do..']);
  if(wind)stroke(x+2-wind,y-19,x+1,y-18,2,'o');
  const end=arm?x+arm:x-7;
  if(arm){
   stroke(x-4,y-8,end,y-10,5,'k');stroke(x-4,y-8,end,y-10,3,'p');
   box(end-4,y-12,3,4,'a');box(end-3,y-12,1,4,'g');box(end,y-11,3,3,'h');box(x,y-11,4,1,'h');
  }else{
   stroke(x-4,y-7,end,y-3,4,'f');box(end-1,y-4,4,2,'g');box(end-1,y-2,3,2,'p');
  }
  stamp(x-7,y-10,['.iwii.','iisssb','smmmbb','kggggk']);
  shield(x+(arm?-2:3),y+(arm?-4:-7));
 }
 for(let i=0;i<8;i++)frame('run'+i,()=>roman(gait[i],2,[2,2,1,1,2,2,3,3][i]));
 for(let i=0;i<4;i++)frame('idle'+i,()=>roman([...idle.slice(0,8),i===2?1:0],0,[0,1,1,0][i]));
 frame('rise',()=>roman([-4,-6,-7,-3,5,-9,4,-5,1],1,2));
 frame('fall',()=>roman([-5,-5,-6,0,4,-7,7,-4,0],0,1));
 frame('land',()=>roman([-5,-4,-6,0,6,-5,4,0,-3],3,1));
 frame('hurt',()=>roman(idle,-3,0));
 for(const [k,reach] of [14,11,6].entries()){
  frame('throw'+k,()=>roman(idle,2,2,reach));
  frame('air'+k,()=>roman([-4,-6,-7,-3,5,-9,4,-5,1],1,2,reach));
 }
 // The axe is drawn along its handle with a bright edge and a gold socket.
 function axe(x,y,X,Y,big){
  const size=big?7:5,dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
  stroke(x,y,X,Y,4,'k');stroke(x,y,X,Y,2,'d');stroke(x,y,X,Y,1,'o');
  for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++){
   if(Math.abs(i)>size*.43+Math.abs(j)*.57)continue;
   const a=Math.abs(j);
   box(X+(dx*i-dy*j)/len,Y+(dy*i+dx*j)/len,2,2,a>=size-1?'w':a>=size-2?'i':i<0?'b':'s')
  }
  box(X-1,Y-2,4,5,'a');box(X,Y-2,2,4,'g');put(X,Y-2,'y')
 }
 function raider(p,phase){
  const y=-11-p[8],x=phase===2?3:0;
  legs(p,y,true);
  stamp(x-6,y-11,['..iiiiisss..','.wssssiissb.','siibbppsisb.',
   '.bmppppppfb.','..phhppapf..','..pppaaapf..','..faaaappf..','..aaapppff..',
   '..uuuuuguk..','.utuuouuuu.','.uuttuuutu.','ubuuubuuubu']);
  stamp(x-4,y-18,['..siiiss.','.iwiiissb','isssssssbb','sggggggggg',
   'bmbpppppf.','bsbpkphkp.','bsbpkphkph','.mbadapdd.',
   '..addrdda.','...aadaaa.','....aaa...']);
  const [hx,hy,tx,ty]=[[5,-9,11,-18],[6,-11,11,-22],[7,-6,15,-5]][phase];
  stroke(x-5,y-8,hx,y+hy,4,'f');stroke(x-5,y-9,hx,y+hy,2,'p');
  axe(hx-2,y+hy+2,tx,y+ty,false);box(hx-1,y+hy,4,3,'h');
  stamp(x-8,y-10,['.wwii.','wiissb','isbsmb','.b.mb.'])
 }
 for(let i=0;i<8;i++)frame('guard'+i,()=>raider(gait[i],0));
 frame('raise',()=>raider(idle,1));frame('swing',()=>raider(idle,2));
 function chief(phase,i){
  const rush=phase===2,wind=phase===1, x=rush?3:wind?-3:0;
  const y=-16+(wind?4:rush?2:0)-(i%2);
  const a=rush?gait[i*2]:idle;
  for(const n of [0,1]){
   const j=n*4,X=a[j+2]*1.6,Y=a[j+3];
   stroke(n?6:-6,y,X,Y-4,8,'k');stroke(n?6:-6,y,X,Y-4,6,n?'p':'f');
   box(X-3,Y-7,7,6,'a');box(X-3,Y-7,7,2,'g');box(X-3,Y-3,9,3,'K');box(X-2,Y-3,6,1,'d')
  }
  for(let j=0;j<16;j++){
   const w=10-Math.floor(j/5);
   box(x-w,y-17+j,w*2,1,j<3?'f':'p');
   box(x-w,y-17+j,3,1,'f');box(x+1,y-14+j,1,1,'f');
  }
  stroke(x-8,y-16,x+6,y-4,4,'a');stroke(x-8,y-17,x+6,y-5,1,'o');
  box(x-10,y-4,21,5,'K');box(x-2,y-4,6,5,'g');box(x,y-3,3,3,'a');
  for(let j=-9;j<=9;j+=4){box(x+j,y,4,5,'k');box(x+j,y,3,4,'u');box(x+j,y,1,3,'t')}
  box(x-6,y-11,5,1,'f');box(x+3,y-11,4,1,'f');
  box(x+3,y-14,4,1,'h');box(x-9,y-14,2,2,'h');
  // Ivory horns flank the steel crown.
  for(const side of [-1,1]){
   stroke(x+side*6,y-24,x+side*13,y-25,5,'o');
   stroke(x+side*7,y-25,x+side*13,y-26,3,'y');
   stroke(x+side*13,y-26,x+side*16,y-30,3,'w');box(x+side*16,y-32,1,3,'w')
  }
  stamp(x-6,y-30,['.....ggg.....','...isiysisb..','..iissiysmsb.','.iisssgyssmbb',
   '.issssgyssmbb','issmmmgymmmmb','bgggggyyggggo','bmbfppgoppffb',
   'bmbkkpgoffkkb','bmbwykpppkywb','bsbffphhhpffa','bsadadpppadda',
   '.addaaddaaada','..aaddddadda.','..adaaaaadaa.','...aadaddaa..','...aadaada...','....aaada....','......aa.....']);
  stroke(x-10,y-14,x-14,y-5,6,'f');box(x-17,y-8,7,4,'K');box(x-17,y-8,7,1,'g');
  const hand=wind?[9,-20]:rush?[14,-11]:[14,-10];
  stroke(x+7,y-14,hand[0],y+hand[1],6,'p');
  if(wind)axe(5,y-13,17,y-34,true);
  else if(rush)axe(7,y-10,20,y-12,true);
  else axe(12,y-3,18,y-25,true);
  box(hand[0]-2,y+hand[1]-2,5,5,'f');box(hand[0]-2,y+hand[1]-2,5,3,'h');
  stamp(x-15,y-20,['..wwiwwwii.','.wiisiissib','wiississsmb','isibssbbsb.','.sb.bb..b..']);
 }
 for(let i=0;i<4;i++){frame('chief'+i,()=>chief(0,i));frame('charge'+i,()=>chief(2,i))}
 frame('wind',()=>chief(1,0));
 // Cloaked oracle and senator in the purple-bordered toga.
 for(let i=0;i<4;i++){
  frame('oracle'+i,()=>{
   const y=-30+(i===2?1:0);
   for(let j=0;j<29;j++){
    const w=4+Math.floor(j*.25);
    box(-w,y+j,2*w,1,'q');box(-w,y+j,2,1,'z');box(w-3,y+j,2,1,'b');
   }
   stamp(-6,y,['...zziiz...','..zqqqqzz..','.zqkkkkkqz.','zqkkkkkkkqz','zqklkkklkqz','zqkkkkkkkqz','.zqkkkkkqz.','..qqkkkqq..','...ogygo...']);
   stroke(-4,y+12,1,y+17,3,'z');stroke(5,y+13,1,y+17,3,'b');
   box(-6,-4,12,2,'o');box(-2,y+14,5,4,'t');box(-1,y+13,3,3,'l');put(0,y+13,'w');
   put(5,y+11-i,'y');put(-4,y+13-i,'w');
  });
  frame('lord'+i,()=>{
   const y=-30+(i===2?1:0);
   box(-5,-4,4,4,'a');box(2,-4,4,4,'a');
   stamp(-6,y,['..iwwwwi..','.wiihhhii.','.isspppsi.','.sihkkpkh.','.sippfppph','..iwiiiiw.','..swiwwis.','...siwis..']);
   for(let j=0;j<7;j++)box(-6+j%2,y+1+j,2,1,'g');
   for(let j=0;j<19;j++){let w=5+Math.floor(j/7);box(-w,y+8+j,w*2,1,'i');box(0,y+8+j,4,1,'w');box(-w,y+8+j,2,1,'q')}
   stroke(-4,y+9,4,y+18,3,'q');box(-5,y+9,3,3,'g');box(-7,y+24,14,1,'g');
   stroke(6,y+11,10,y+15,3,'p');box(10,-29,2,29,'a');box(9,-30,4,4,'g');put(10,-30,'y')
  })
 }
 frame('missile',()=>stamp(-11,-2,['..................i...','ggygooooooooooooswwwi.','aaadaaaaaaaaaaaabssssi','..................s...']));
 for(let i=0;i<8;i++){
  frame('pila'+i,()=>{
   const w=[7,6,4,2,1,2,4,6][i];
   for(const d of [-1,1]){
    stroke(-w*d,8,w*d,-6,3,'a');stroke(-w*d,8,w*d,-6,1,'g');
    box(w*d-1,-9,3,5,'s');box(w*d,-10,1,5,'w');box(-w*d-1,7,3,2,'o')
   }
   box(-2,-1,5,3,'R');box(-1,0,3,1,'y');
   if(i<3)stamp(7,-12+i,['.y.','ywy','.y.'])
  });
  frame('fire'+i,()=>{
   for(let j=0;j<19;j++){
    const w=Math.round(j<13?1+j*.53:Math.sqrt(49-(j-12)**2));
    const x=Math.round(Math.sin(i*.785+j*.55)*(18-j)*.19);
    box(x-w,j-10,w*2,1,'R');if(w>=3)box(x-w+1,j-10,w*2-2,1,'o');
    if(j>=8&&j<18)box(x-2,j-10,4,1,'y')
   }
   box(-1,2,3,4,'w');put(5,-9+i%3,'g')
  })
 }
 // Stagger, drop the axe, buckle to a knee, fall and settle.
 // All poses share a fixed ground line, including the detached weapon.
 for(let phase=0;phase<5;phase++){
  frame('guardDown'+phase,()=>{
   const x=[-2,-4,-6,-10,-12][phase],y=[-28,-23,-17,-11,-9][phase];
   const hip=phase<2?-10:-5;
   stroke(-2,hip,phase<2?-6:-1,-2,4,'a');
   stroke(1,hip,7,-2,4,'d');box(6,-2,6,2,'K');
   stroke(0,hip,x,y+7,7,'f');stroke(0,hip,x,y+6,4,'p');
   stroke(x-2,y+7,x-3,Math.min(-2,y+14),3,'f');
   box(-4,hip-2,9,5,'u');box(-3,hip-2,6,1,'g');
   stamp(x-4,y,['..iwwis..','.iwisssb.','isssssss.','sgggggggg','bspppppp.','bsfkkpkh.','.bdaappp.','..adada..','...aaa...']);
   const ax=[9,14,18,20,20][phase],ay=[-26,-19,-10,-7,-6][phase];
   axe(ax-10,[-13,-11,-5,-4,-4][phase],ax,ay,false);
  });
  frame('chiefDown'+phase,()=>{
   const x=[-2,-4,-7,-10,-12][phase],y=[-42,-34,-26,-18,-13][phase];
   const hip=[-16,-11,-8,-6,-6][phase];
   stroke(-5,hip,-9,-3,6,'a');stroke(5,hip,12,-4,7,'f');
   box(9,-4,10,4,'K');box(10,-5,7,2,'g');
   stroke(0,hip,x,y+9,13,'f');stroke(1,hip,x+2,y+8,9,'p');
   stroke(x-6,y+9,x-8,Math.min(-4,y+19),5,'f');
   stroke(x+6,y+9,9,Math.min(-4,y+17),5,'p');
   stroke(x-5,y+9,5,hip,3,'a');
   box(-6,hip-2,13,6,'u');box(-6,hip-2,13,2,'K');box(0,hip-2,3,3,'g');
   for(const side of [-1,1]){
    stroke(x+side*5,y+2,x+side*11,y,3,'y');
    stroke(x+side*11,y,x+side*14,y-4,2,'w')
   }
   stamp(x-6,y-3,['....iggsi...','..iiigysisb.','.iissgyssmbb','issmmgymmmmb','bgggggyygggo','bmbffgpoppfb','bmbkkppppkkb','bsbffphhhpfa','bsadadpppada','.addaaddaaa.','..aaddddada.','...aadaada..','....aaada...']);
   axe(9,[-15,-14,-8,-6,-5][phase],18,[-32,-25,-14,-10,-8][phase],true);
  })
 }
 return frames;
})();
function sprite(name,x,y,dir=1,scale=1){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*scale,scale);
 c.drawImage(sheet[name],-32,/^(pila|missile|fire)/.test(name)?-32:-60);c.restore()
}

