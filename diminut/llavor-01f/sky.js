// El jardí de dalt. World units in the same 1280 × 720 frame as the lower garden.
const bells=[
 {x:344,y:194,r:136,tone:659.25,col:'#ff9cbd'},
 {x:241,y:373,r:103,tone:523.25,col:'#77f5ff'},
 {x:438,y:501,r:76,tone:783.99,col:'#ffe468'}
];
const toes=[[1147,293],[1190,287],[1231,286],[1276,288],[1322,310]];
const NEST=1760,HOME=939,span=880;
const soft=(v,d,rate,dt)=>v+(d-v)*(1-Math.exp(-rate*dt));
let sky;
function clearSky(){
 sky={high:false,trip:null,invite:0,cam:392,X:1032,Y:410,dx:0,dy:0,lean:0,
  guide:null,enterTarget:false,raw:null,hold:0,startAt:-20,swallow:false,
  target:null,drag:false,edge:0,stroke:false,landed:false,
  swarm:null,released:false,path:[],wave:[],echo:[],tune:[],beats:[],reply:[],hearing:false,answering:false,
  fresh:false,met:false,replyIndex:-1,flyX:0,flyY:0,canHint:true,
  birdAt:-30,wake:-30,lit:[-30,-30,-30],locks:[false,false,false],
  lastTone:-1,lastLake:-15,toe:-1,collar:-30,visits:0,mark:null,lowHelp:0,
  colors:[],birdSong:[],led:false,canSing:true,tip:'',until:0}
}
function butterfly(){
 let phase=t*.96;
 const near=sky.invite;
 // Rosset's visitor dips in near his nose, then leads the eye upwards.
 const tx=clamp(x+(x>825?-133:145),114,1160),ty=clamp(y-117,128,428);
 return {x:mix(655+54*Math.sin(phase),tx+12*Math.sin(phase*2),near),
         y:mix(99+20*Math.sin(phase*1.86)+9*Math.cos(t*2.7),ty+11*Math.cos(phase*3),near)};
}
function blueAt(px,py,w,angle=0,spd=1){
 const n=[0,1,2,3][Math.floor(t*13*spd)%4],q=blue.width/2;
 c.save();c.translate(px,py);c.rotate(angle);
 c.drawImage(blue,n%2*q,Math.floor(n/2)*q,q,q,-w*.5,-w*.5,w,w);c.restore();
}
function lowGuide(){
 if(mode!=='flight'||sky.trip)return;
 let b=butterfly();
 for(let i=0;i<7;i++){
  const q=(t*.47+i/7)%1;
  c.globalAlpha=Math.sin(q*pi)*.73;dot(b.x+Math.sin(q*5+i)*24,b.y+119-91*q,1.8+q,'#fffada');
 }
 c.globalAlpha=1;
 glow(b.x,b.y,56,'#fffae2cf');blueAt(b.x,b.y,101,Math.sin(t*2)*.24);
 if(!sky.visits&&guia.step==='TOCA LA PAPALLONA'&&guia.age>3.1){
  const u=ease((t-entry-3.1)/.85);
  c.save();c.globalAlpha=u*.9;
  caret(b.x,b.y-46+Math.sin(t*3)*3,0,10);c.restore();

 }
}
function caret(a,b,rot,w){
 c.save();c.translate(a,b);c.rotate(rot);c.lineJoin='round';c.lineCap='round';
 c.beginPath();c.moveTo(-w,4);c.lineTo(0,-4);c.lineTo(w,4);
 c.strokeStyle='#4b381d8c';c.lineWidth=6;c.stroke();c.strokeStyle='#fff9dd';c.lineWidth=3.1;c.stroke();c.restore()
}
function tip(txt,duration=3.4){
 sky.tip=txt;sky.until=t+duration
}
function chirp(j,delay=0){
 const f=bells[j].tone;
 note(f*1.55,.18,.094,delay,f*2.04);note(f*2,.24,.064,delay+.095,f*1.85);
 note(f*3,.11,.015,delay+.08,f*3.9)
}
function ping(j){
 const f=bells[j].tone;
 note(f,1.06,.21);note(2*f,.72,.066,.016);note(f*3.005,.34,.024,.027)
}
// Remember only the unfinished phrase, never coordinates or a running flight.
// The bird has to finish its reply before a song is considered delivered.
const canco02=(()=>{
 const key='enu.diminut.llavor.canco.02.v1';
 let saved='';
 function active(){return outer?.id==='aventura'&&!outer.dataset.hort}
 function resume(){
  saved='';
  if(!active())return;
  try{
   const raw=parent.enllac.storage.getItem(key);
   if(!raw)return;
   const song=JSON.parse(raw),notes=song?.tune;
   if(!Array.isArray(notes)||!notes.length||notes.length>6||
      !notes.every(i=>Number.isInteger(i)&&i>=0&&i<bells.length))return;
   sky.tune=notes;sky.lastTone=notes.at(-1);sky.collar=t;
   sky.beats=notes.map((_,i)=>Number.isFinite(song.beats?.[i])?clamp(song.beats[i],.29,.94):.48);
   sky.resumeSong=true;saved=raw;
  }catch{warnStorage()}
 }
 function record(){
  if(!active())return;
  saved=JSON.stringify({tune:sky.tune,beats:sky.beats});
  try{parent.enllac.storage.setItem(key,saved);parent.enllac.remember?.('niu')}catch{warnStorage()}
 }
 function heard(){
  sky.resumeSong=false;
  if(!saved)return;
  try{
   const db=parent.enllac.storage;
   if(db.getItem(key)===saved)db.setItem(key,'');
  }catch{warnStorage()}
  saved=''
 }
 return {resume,record,heard}
})();
function ringFlower(j){
 const h=sky,b=bells[j];
 guiaDone();
 if(t-h.lit[j]<.18)return;
 if(h.fresh){h.tune=[];h.beats=[];h.fresh=false}
 h.beats.push(clamp(t-h.collar,.29,.94));
 h.tune.push(j);if(h.tune.length>6){h.tune.shift();h.beats.shift()}
 h.reply=[];h.answering=false;h.hearing=false;h.lit[j]=t;
 h.lastTone=j;h.collar=t;h.resumeSong=false;canco02.record();
 ping(j);h.echo.push({x:b.x+9,y:b.y+45,j,start:t,source:'bell'});
 if(h.tune.length===1)tip('LES CAMPANETES',1.8);
 if(h.tune.length===3)tip('VOLS DUR LA CANÇÓ AL NIU?',3.1)
}
function answer(){
 const h=sky;
 guiaDone();
 if(h.answering)return;
 h.birdSong=h.tune.length?h.tune.slice():[1,0,2];
 h.hearing=!!h.tune.length;
 h.met=true;h.answering=true;h.wake=t;
 let at=t+.43;
 h.replyIndex=-1;
 h.reply=h.birdSong.map((j,i)=>{if(i)at+=h.hearing?h.beats[i]:.48;return {j,at,i}});
 if(h.hearing){h.colors=h.birdSong.slice();h.fresh=true}
 tip(h.hearing?'ET RESPON AMB LA TEVA CANÇÓ!':'EL NIU DE LA MALLERENGA',2.4)
}
function overWater(px,py){
 return ((px-1068)/202)**2+((py-458+(px-1068)*.49)/103)**2<1||
 ((px-1178)/134)**2+((py-381)/68)**2<1||((px-961)/99)**2+((py-524)/69)**2<1
}
function lake(px,py){
 const h=sky;
 let j=-1,near=35;
 toes.forEach(([a,b],k)=>{let r=dist(px-a,py-b);if(r<near){j=k;near=r}});
 if(j>=0||overWater(px,py)){
  guiaDone();h.lastLake=t;h.toe=j;if(j>=0)baySkyNote(j);
  const f=j<0?390+(px-820)*.64:[440,494,587,659,784][j];
  note(f,.24,.115,0,f*1.68);note(f*1.45,.19,.04,.075,f*1.96);
  h.wave.push({x:px,y:py,start:t,size:j<0?60:26});
  if(!h.led){tip('UNA PETJADA PLENA D’AIGUA!',2.65);h.led=true}
 }
}
function wingLift(up){
 let h=sky;if(h.trip||h.high===up)return;
 h.target=null;h.hold=0;h.enterTarget=false;h.swallow=ptr!==null;
 const pos=up?{x,y}:{x:h.X-h.cam,y:h.Y};
 h.trip={up,from:t,x:pos.x,y:pos.y,startCam:h.cam,initial:up?tilt:h.lean};
 if(up){h.cam=392;rest=null;h.visits++;h.invite=0}
 else{if(h.answering)h.fresh=false;h.reply=[];h.answering=false}
 aim=null;h.raw=null;h.guide=null;h.drag=false;h.edge=0;
 h.until=0;
 note(up?400:1600,1.6,.096,0,up?1600:400,true);
 for(let i=0;i<4;i++)note((up?[392,523,659,784]:[784,659,523,392])[i],.78,.057,i*.205);
}
function advanceTrip(dt){
 const h=sky,tr=h.trip;
 if(t-tr.from<2.38)return;
 h.trip=null;h.high=tr.up;h.stroke=false;h.startAt=t;h.guide=null;
 h.raw=null;h.swarm=null;h.enterTarget=false;h.edge=0;h.path=[];h.wave=[];h.echo=[];
 trail=[];fx=[];steam=-10;armed=true;offX=offY=0;boost=0;sniffAt=sneeze=ring=-10;
 if(h.high){
  guiaWin();h.airDir=1;h.X=1032;h.Y=394;h.dx=h.dy=h.lean=0;h.landed=false;h.target=null;h.locks=[false,false,false];h.canSing=true;
  h.flyX=1097;h.flyY=182;h.canHint=true;
  tip(h.visits===1?'EXPLORA ELS DOS COSTATS':'EL JARDÍ DE DALT',3.3)
 }else{
  x=630;y=270;vx=0;vy=30;tilt=0;rest=null;aim=null;played=true;
  if(h.colors.length)charge=7;
 }
}
function panTarget(p){
 let h=sky;
 return {x:clamp(p.x+h.cam+h.gripX,98,2062),y:clamp(p.y+h.gripY,174,638)}
}
function sideAt(p){
 if(Math.abs(p.y-332)>77)return 0;
 if(p.x<96&&sky.cam>38)return -1;
 if(p.x>1184&&sky.cam<span-38)return 1;
 return 0
}
function homeAt(p){return ((p.x+sky.cam-HOME)/96)**2+((p.y-639)/70)**2<1||dist(p.x+sky.cam-722,p.y-655)<69}
function upInput(p){
 const h=sky,b=butterfly();
 h.raw=p;h.hold=0;h.swallow=false;
 if(h.trip){h.swallow=true;return true}
 if(!h.high){
  h.guide=false;
  if(dist(p.x-b.x,p.y-b.y)<76){
    h.enterTarget=true;h.lowHelp=0;played=true;
    leap();aim={x:650,y:211};return true
  }
  return false
 }
 h.enterTarget=false;h.edge=sideAt(p);h.mark={x:p.x+h.cam,y:p.y};h.home=homeAt(p);h.berth=atBoat(h.mark.x,p.y);
 h.drag=false;h.gripX=h.gripY=0;
 if(dist(h.X-h.cam-p.x,h.Y-86-p.y)<90){h.gripX=h.X-h.cam-p.x;h.gripY=h.Y-p.y}
 return true
}
function upMove(p){
 const h=sky;h.raw=p;
 if(h.trip||h.swallow)return true;
 if(h.enterTarget||h.guide)return true;
 if(!h.high)return false;
 if(move>28){h.drag=true;h.landed=false;h.target=panTarget(p)}
 return true
}
function highTap(a,side,home){
 let h=sky,px=a.x,py=a.y;
 if(!side&&atBoat(px,py)){beginLanding();return}
 if(home){h.target={x:HOME,y:587,special:'down'};return}
 if(side){h.target={x:side<0?389:1508,y:side<0?347:368,special:side<0?'west':'east'};h.landed=false;return}
 if(dist(px-cave.x,py-cave.y)<82){
  wakeLights();h.target={x:cave.x-102,y:cave.y+119,special:'lights'};return
 }
 if(Math.abs(px-NEST)<157&&py>232&&py<547){
  h.target={x:1536,y:459,special:'nest'};h.canSing=true;
  if(dist(h.X-1536,h.Y-459)<92){answer();h.canSing=false}
  return
 }
 const j=bells.findIndex(b=>dist(px-b.x,py-b.y)<b.r+21);
 if(j>=0){
  let b=bells[j];ringFlower(j);h.locks[j]=true;
  h.target={x:b.x+108,y:b.y+97,special:'flower',bell:j};return
 }
 if(px>620&&px<817&&py>=584){h.target={x:HOME,y:587,special:'down'};return}
 lake(px,py);
 h.target={x:clamp(px,98,2062),y:clamp(py+60,184,627),special:'tap'};
}
function upRelease(p){
 const h=sky;
 h.raw=null;h.hold=0;
 if(h.swallow||h.trip){h.swallow=false;return true}
 if(h.enterTarget||h.guide){h.enterTarget=false;h.guide=true;aim={x:650,y:211};return true}
 if(!h.high)return false;
 if(h.drag&&move>30&&atBoat(p.x+h.cam,p.y,true)){
   h.drag=false;h.edge=0;beginLanding();return true
 }
 if(move<=28&&!h.edge&&llavors07.tap(h.mark.x,h.mark.y)){
   h.drag=false;return true
 }
 if(!h.drag&&move<=28){highTap(h.mark,h.edge,h.home)}
 else if(h.drag){h.target=null;h.released=true}
 h.edge=0;h.drag=false;
 return true
}
function skyTick(dt){
 const h=sky;
 if(h.trip){advanceTrip(dt);return true}
 if(!h.high){
  const p=h.raw;
  const wait=guia.age;
  const invite=guia.step==='TOCA LA PAPALLONA'&&ptr===null?ease((wait-1)/2.1)*(1-ease((wait-4.1)/2.25)):0;
  h.invite=soft(h.invite,invite,6,dt);
  if(h.guide||h.enterTarget){
   aim={x:650,y:211};
   if(dist(x-650,y-211)<60)wingLift(true);
   return !!h.trip
  }
  if(p&&ptr!==null&&p.x>425&&p.x<854&&p.y<95&&down.y-p.y>70&&x>397&&x<875){
    h.hold+=dt;
    if(h.hold>.17){h.guide=true;aim={x:650,y:211}}
  }else h.hold=0;
  return false
 }
 if(ptr!==null&&h.raw&&!h.swallow){
  let p=h.raw;
  if(h.drag){
   h.target=panTarget(p);
   if(p.y>639&&down.y<p.y-90&&Math.abs(h.cam+p.x-HOME)<159){
    h.hold+=dt;
    if(h.hold>.17){wingLift(false);return true}
   }else h.hold=0
  }
 }
 if(h.reply.length&&t>=h.reply[0].at){
  const {j,i}=h.reply.shift();h.birdAt=t;h.birdTone=j;h.replyIndex=i;
  chirp(j);
  h.echo.push({x:NEST-38,y:344,j,start:t,source:'bird'});
 }
 if(h.answering&&!h.reply.length&&t-h.birdAt>.49){
   h.answering=false;
   if(h.hearing){canco02.heard();guiaWin()}
 }
 h.echo=h.echo.filter(p=>t-p.start<1.46);h.wave=h.wave.filter(p=>t-p.start<1.52);
 let a=h.target;
 const ux=a?clamp((a.x-h.X)*4.2,-636,636):0;
 const uy=a?clamp((a.y-h.Y)*4.6,-436,436):0;
 h.dx=soft(h.dx,ux,10,dt);h.dy=soft(h.dy,uy,10,dt);
 h.X=clamp(h.X+h.dx*dt,98,2062);h.Y=clamp(h.Y+h.dy*dt,173,640);
 h.lean=soft(h.lean,-h.dx*.00029,7,dt);
 if(a&&!h.drag&&dist(h.X-a.x,h.Y-a.y)<14){
  if(a.special==='down'){wingLift(false);return true}
  if(a.special==='nest'&&h.canSing){answer();h.canSing=false}
  h.target=null;
 }
 // Hold the view steady through the central resting area, follow only beyond it.
 let goal=h.cam;
 if(h.X-h.cam<484)goal=h.X-484;
 if(h.X-h.cam>796)goal=h.X-796;
 if(h.X<495)goal=0;
 if(h.X>1470)goal=span;
 // Track the seed throughout the long traverse. Never pan straight past it.
 if(a?.special==='west'||a?.special==='east')goal=h.X-640;
 if(a?.special==='down')goal=h.X-HOME+392;
 h.cam=clamp(soft(h.cam,clamp(goal,0,span),4.6,dt),0,span);
 const close=dist(h.X-1536,h.Y-452);
 if(close>300)h.canSing=true;
 if(h.canSing&&close<119&&a?.special!=='down'&&h.X>1390){answer();h.canSing=false}
 if(t-h.birdAt<.6)h.wake=t;
 if(h.drag&&!h.swarm&&dist(h.X-cave.x,h.Y-62-cave.y)<65)wakeLights();
 moveLights(dt);
 if(!port.visits&&!port.offered&&t-h.startAt>4.7&&!a&&!h.drag&&!h.answering&&t>h.until+.6&&h.cam>80&&h.cam<800&&dist(h.X-1130,h.Y-500)<330){
  port.offered=true;tip('TOCA LA BARQUETA',3.3)
 }
 if(h.canHint&&t-h.startAt>10&&!a&&!h.answering&&!h.drag&&t-h.until>2.9){
  h.canHint=false;tip('TOCA EL TREN PER BAIXAR',3.4)
 }
 if(h.drag&&!h.trip){
  bells.forEach((b,j)=>{
    let dz=dist(h.X-b.x,h.Y-65-b.y);
    if(dz>b.r+42)h.locks[j]=false;
    if(!h.locks[j]&&dz<b.r+6){ringFlower(j);h.locks[j]=true}
  });
  const px=h.X,py=h.Y;
  if(t-h.lastLake>.30&&dist(h.dx,h.dy)>90&&overWater(px,py))lake(px,py)
 }else{
  bells.forEach((b,j)=>{if(dist(h.X-b.x,h.Y-65-b.y)>b.r+28)h.locks[j]=false})
 }
 if(t-next>.022&&dist(h.dx,h.dy)>58){
  next=t;
  h.path.push({x:h.X+46+h.lean*50,y:h.Y-50,t,j:h.lastTone});
  if(charge>0)charge=Math.max(0,charge-.024)
 }
 h.path=h.path.filter(p=>t-p.t<2.2);
 let pp=h.path.at(-15),u=Math.sin(t*1.78),v=Math.cos(t*2.5);
 let goalX=pp?pp.x-40:h.X+105*u,goalY=pp?pp.y-66:h.Y-148+28*v;
 if(!pp&&t-h.startAt<6&&h.visits===1){
   const q=ease((t-h.startAt)/4);
   goalX=928-430*q+25*u;goalY=243+166*q+21*v
 }
 h.flyX=soft(h.flyX,clamp(goalX,48,2112),6,dt);
 h.flyY=soft(h.flyY,clamp(goalY,62,647),6,dt);
 return true
}
function bead(x,y,j,r){
 let col=bells[j].col;
 c.save();glow(x,y,r*2.7,col);c.strokeStyle='#48293788';c.lineWidth=2;
 dot(x,y,r+1,'#fff7dd');c.stroke();dot(x,y,r-1,col);
 dot(x-r*.36,y-r*.46,r*.28,'#fff');c.restore()
}
function flyPair(X,Y,k,rot,bob=0,face=1){
 c.save();c.translate(X,Y+bob);c.rotate(rot);c.scale(k,k);
 c.save();c.scale(face,1);amic.air();setPollen(56,-61);c.restore();
 if(sky.tune.length){
   const arr=sky.tune;
   arr.forEach((j,i)=>{
     let a=(i-(arr.length-1)/2)*.295;
     let k=sky.answering&&sky.replyIndex===i?clamp(1-(t-sky.birdAt)/.39,0,1):0;
     bead(Math.sin(a)*69,-132-Math.cos(a)*53-9*k,j,7+5*k)
   })
 }
 c.restore()
}
function drawBird(pose,cx,base,w){
 const q=bird.width/2;
 c.drawImage(bird,pose%2*q,Math.floor(pose/2)*q,q,q,cx-w/2,base-.862*w,w,w)
}
// The fireflies learn the last curve. They follow it at slightly different times.
const cave={x:1094,y:202};
function wakeLights(){
 const h=sky;
 if(h.swarm&&t-h.swarm.start<1.6)return;
 h.swarm={start:t,route:[],repeat:null,fire:Array.from({length:7},(_,i)=>({x:cave.x+8*Math.cos(i),y:cave.y+9*Math.sin(i)}))};
 [659,988,1318].forEach((f,i)=>note(f,.88,.064,i*.149,f*1.01));
 tip('DIBUIXA UN CAMÍ A L’AIRE',3.65);
}
function startReplay(){
 const s=sky.swarm;
 if(!s||s.route.length<6)return;
 const path=s.route;
 let d=0;
 for(let i=1;i<path.length;i++){
  const p=path[i],a=path[i-1];d+=dist(p.x-a.x,p.y-a.y);p.d=d
 }
 path[0].d=0;
 if(d>=125){
   s.repeat={path,start:t+.38,length:d,dur:clamp(d/316,1.52,4.7)};
   note(783.99,.53,.071,.18,1174);
   note(1046,.59,.055,.34,1568);
   tip('MIRA LES CUQUES DE LLUM!',2.65);
 }
 s.route=[];
}
function onRoute(rep,k){
 const path=rep.path,d=clamp(k,0,1)*rep.length;
 let i=1;
 while(i<path.length-1&&path[i].d<d)i++;
 let a=path[i-1],b=path[i],u=(d-a.d)/Math.max(.001,b.d-a.d);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
}
function moveLights(dt){
 const h=sky,s=h.swarm;
 if(!s)return;
 if(h.drag&&h.raw){
  if(!s.drawing){s.drawing=true;s.route=[];s.repeat=null}
  const a=s.route.at(-1),px=h.X,py=h.Y-56;
  if(!a||dist(a.x-px,a.y-py)>7)s.route.push({x:px,y:py});
  if(s.route.length>188)s.route.shift()
 }else if(s.drawing){
   if(ptr===null&&h.released)startReplay();else s.route=[];
   s.drawing=false;
 }
 h.released=false;
 if(s.repeat&&t-s.repeat.start>s.repeat.dur+1.25)s.repeat=null;
 for(let [i,p] of s.fire.entries()){
  let dest,k=t-s.start-i*.097;
  if(k<0)continue;
  if(s.repeat){
   const u=(t-s.repeat.start-i*.117)/s.repeat.dur;
   dest=onRoute(s.repeat,u);
   dest.y+=Math.sin(t*7+i)*4
  }else if(s.route.length){
   dest=s.route[Math.max(0,s.route.length-2-i*3)]
  }else{
   const a=t*1.66+i*2*pi/7;
   dest={x:h.X+Math.cos(a)*(105+18*Math.sin(t+i)),y:h.Y-62+Math.sin(a*2)*41+13*Math.cos(i+t*2)};
  }
  const speed=s.repeat?17:5.6;
  p.x=soft(p.x,dest.x,speed,dt);p.y=soft(p.y,dest.y,speed,dt);
 }
}
function drawLights(){
 const s=sky.swarm;
 if(!s){
   for(let i=0;i<5;i++){
    let a=t*1.7+i*2.7;
    const px=cave.x+27*Math.sin(a),py=cave.y+14*Math.sin(a*1.61);
    glow(px,py,12+6*Math.cos(a*2),'#ffdf45');dot(px,py,2.4,'#fffada')
   }
   return
 }
 const rep=s.repeat;
 if(rep){
  c.save();
  c.strokeStyle='#ffe883';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';
  let age=t-rep.start;
  c.globalAlpha=.72*clamp(1-(age-rep.dur-.6)/.65,0,1);
  c.beginPath();c.moveTo(rep.path[0].x,rep.path[0].y);
  for(let p of rep.path){if(p.d>rep.length*age/rep.dur)break;c.lineTo(p.x,p.y)}
  c.stroke();c.restore()
 }
 for(let [i,p] of s.fire.entries()){
  const a=t*5+i*2;
  c.save();c.translate(p.x,p.y);c.rotate(Math.sin(a)*.32);
  glow(0,0,24+6*Math.sin(a),'#ffd83a');
  dot(0,-5,2.9,'#52321e',4.2);
  const w=2.6+1.3*Math.sin(t*39+i);
  for(let d of [-1,1])dot(d*(w+.7),-5,w,'#fffac0ca',2.2);
  dot(0,0,4.3,'#f8a933',4.6);dot(0,.3,3.8,'#fffed6');c.restore()
 }
}

function house(){
 const h=sky,age=t-h.birdAt;
 let pose=age<.13?2:age<.35?3:(h.answering||t-h.wake<6||Math.abs(h.X-1630)<218?1:0);
 dot(NEST,490,112,'#4523067a',21);
 drawBird(pose,NEST,503,283);
 if(!h.met&&h.cam>638&&t-h.startAt>1)point(1806,407)
}
function echo(){
 const h=sky;
 for(let p of h.echo){
  let age=t-p.start,k=age/1.46;
  const j=p.j,col=bells[j].col;
  c.save();
  c.globalAlpha=1-ease(k);
  let u=(p.source==='bell'?1:-1);
  let xx=p.x+u*100*k,yy=p.y-132*k+17*Math.sin(k*7.1);
  c.beginPath();c.arc(p.x,p.y,25+ease(k)*107,0,2*pi);
  c.lineWidth=3;c.strokeStyle=col;c.stroke();
  glow(xx,yy,40,col);
  c.font='bold 45px Georgia, serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#55453095';c.strokeText('♪',xx,yy);c.fillStyle=col;c.fillText('♪',xx,yy);
  c.restore()
 }
}
function lakeLight(){
 const h=sky;
 for(let i=0;i<32;i++){
  const X=913+(i*73%355),Y=336+((i*47)%224);
  if(!overWater(X,Y))continue;
  c.save();c.globalAlpha=.23+.22*Math.sin(t*3+i);dot(X,Y+Math.sin(i+t)*3,5+i%5,'#fffde1',1.45);c.restore();
 }
 for(let q of h.wave){
  c.save();const k=(t-q.start)/1.52;
  for(let n=0;n<3;n++){
   const j=k-n*.11;if(j<0)continue;
   c.globalAlpha=1-ease(j);
   c.strokeStyle='#fff9cd';c.lineWidth=2;
   c.beginPath();c.ellipse(q.x,q.y,5+q.size*ease(j),3+q.size*ease(j)*.41,-.14,0,pi*2);c.stroke()
  }
  c.restore()
 }
 toes.forEach(([a,b],i)=>{
  let A=clamp(1.0-(t-h.lastLake)*1.6,0,1);
  if(i===h.toe&&A>0){glow(a,b,39,'#fff8c0');bead(a,b-41*Math.sin(pi*A),i%3,6)}
  let r=(Math.sin(t*2.7-i*.9)+1)*3;dot(a+4,b-7,r*.3,'white',r);dot(a+4,b-7,r,'white',r*.3)
 });
}
function airWorld(pass=false){
 const h=sky;
 c.save();c.translate(-h.cam,0);
 c.drawImage(meadow,0,0,2160,720);
 if(h.swarm){
   c.save();c.globalAlpha=.24*ease((t-h.swarm.start)/1.13);c.fillStyle='#261453';c.fillRect(0,0,2160,720);c.restore();
 }
 if(!pass)visitaDraw(true);
 lakeLight();bayViewAbove();
 memorySky8();skyBoat(pass);
 llavors07.plant(true);
 house();
 for(let [i,b] of bells.entries()){
  let age=t-h.lit[i];
  const k=clamp(1-age/1.32,0,1);
  glow(b.x,b.y+30,44+78*k,k>0?b.col:'#fff2a87a');
  const r=b.r/9+Math.sin(t*3+i)*1.2;
  bead(b.x+7+15*k*Math.sin(16*age),b.y+b.r*.52,i,r)
 }
 echo();
 if(!pass){
  for(let i=0;i<h.path.length;i++){
    let p=h.path[i],a=1-(t-p.t)/2.2;
    const col=p.j>=0?bells[p.j].col:charge>0?'#ffe593':'#fff9de';
    c.save();c.globalAlpha=a*.84;glow(p.x,p.y,9,col);dot(p.x,p.y,2.4,col);c.restore();
  }
  const bob=Math.sin(t*2.9)*4;
  if(!h.target&&dist(h.X-1536,h.Y-459)<40&&dist(h.dx,h.dy)<32){
    c.save();c.translate(h.X,h.Y);c.scale(.79,.79);c.translate(-x,-y);
    const prev=rest;rest='branch';grounded();rest=prev;c.restore()
  }else flyPair(h.X,h.Y,.81,h.lean,bob,h.airDir||1);
  // A butterfly follows the last curve. In still air it leads the eye to a discovery.
  drawLights();
  blueAt(h.flyX,h.flyY,75,.22*Math.sin(t*1.78));
  if(h.tune.length>=2&&!h.fresh&&h.cam<60){
    const s=clamp((t-h.collar-1.6)/1.4,0,1);
    if(s>0&&s<1)glow(625+620*s,312-59*Math.sin(pi*s),22,'#fff8c8')
  }
  c.save();c.globalAlpha=.95;glow(HOME+19,615,34,'#fff5b9');
  for(let i=0;i<5;i++){
    const p=(t*.9+i/5)%1;c.globalAlpha=(1-p)*.9;
    dot(HOME+27-101*p,624-42*Math.sqrt(p)+3*Math.sin(t*2+i),5+17*p,'#fffde8',5+10*p)
  }
  c.globalAlpha=1;
  caret(HOME+16,594+Math.sin(t*3)*4,pi,13);c.restore()
 }
 c.restore();
 if(!pass){
  if(h.cam>38)sideSign(-1);
  if(h.cam<span-38)sideSign(1);

 }
}
function sideSign(d){
 const xx=d<0?52:1228,yy=332;
 c.save();c.translate(xx,yy);
 c.lineWidth=2;c.strokeStyle='#ffeca9';dot(0,0,34,'#402640cc');c.stroke();
 if(d>0)drawBird(1,-5,18,55);
 else {c.save();c.beginPath();c.arc(5,0,23,0,pi*2);c.clip();c.drawImage(meadow,190,20,325,310,-18,-23,46,46);c.restore()}
 caret(24*d,0,d*pi/2,8);
 c.restore()
}
function crossing(){
 const h=sky,tr=h.trip;
 const k=clamp((t-tr.from)/2.38,0,1);
 const q=tr.up?k:1-k;
 let slide=ease((q-.11)/.79);
 let seam=-258+1236*slide;
 // The camera glides up between the two views. The leaf canopy hides their join.
 if(seam<720){
  c.save();c.translate(0,Math.max(0,seam));
  drawBed();wind();ink();c.restore()
 }
 if(seam>0){
  c.save();c.translate(0,Math.min(0,seam-720));airWorld(true);c.restore();
 }
 if(seam>-249&&seam<969){
   c.drawImage(canopy,-84+28*Math.sin(pi*slide),seam-240,1440,480)
 }
 const eased=ease(k);
 let X=tr.x+(tr.up?640-tr.x:630-tr.x)*eased+Math.sin(pi*k)*48;
 let Y=tr.y+((tr.up?394:270)-tr.y)*eased-(tr.up?1:-1)*Math.sin(2*pi*k)*63;
 let r=(1-eased)*tr.initial+Math.sin(k*2*pi)*.085;
 let S=1-.19*ease(q);
 const bx=X+94*Math.sin(2*pi*q)+65,by=Y-168+Math.sin(5*q)*48;
 blueAt(bx,by,84,.4*Math.sin(q*5));
 flyPair(X,Y,S,r,0,!tr.up&&q>.5?h.airDir||1:1)
}
function scene(){
 if(port.mode!=='air'){portScene();return}
 if(sky.trip)crossing();
 else if(sky.high)airWorld();
 else{flight();lowGuide()}
}

