// El secret de la petjada. Every coordinate below is in the shared 1280 × 720 art space.
let bay;
const bayLens=[[215,113,62,34],[393,97,96,43],[585,98,106,50],[817,86,127,65],[1093,109,158,78]];
const bayPools=[[116,391,69,39],[300,353,89,59],[510,338,107,74],[748,338,116,76],[1054,379,177,106]];
const bayHz=[440,494,587,659,784];
function bayReset(){
 bay={place:'lake',approach:false,doorHelp:0,travel:null,entered:0,slot:4,frog:-1,first:t,
   x:277,y:570,dir:1,vx:0,vy:0,angle:0,turn:-1,ready:false,goal:null,press:null,
   croak:-10,last:-10,tiltAt:-10,shine:-10,rings:[],bubs:[],hops:0,rides:0,slides:0,visits:0,
   hat:false,called:-1,played:0,marker:-10,moveF:null,fox:null,leaves:0,via:false,
   nextB:0,now:0,watch:0,petal:null,fromAir:false,whisper:0,lastCall:-1,airF:null,
   peek:-1,route:[],splash:[],clue:false,reveal:0};
}
function bayCancel(){
 if(bay.fox?.held){bay.fox.held=false;bay.fox.back=t}
 if(bay.press?.b){let e=bay.press.b;e.held=false;e.at=t;e.sx=e.x;e.sy=e.y}
 bay.press=null;bay.goal=null;bay.approach=false;bay.target=-1;bay.drag=null}
function bayWhistle(i,delay=0){
 const f=bayHz[i];
 note(f,.3,.107,delay,f*1.1);note(f*1.45,.245,.064,delay+.04,f*1.72)
}
function bayCroak(i=0,delay=0){
 bay.croak=t+delay;
 const b=148+i*17;
 for(let j=0;j<2;j++){
  const u=delay+j*.153, freq=b*(j?.79:1);
  note(freq,.147,.14,u,freq*.61);
  note(freq*2.2,.15,.082,u,freq*1.35);
  note(freq*4,.165,.075,u,freq*2.1,true);
  for(let k=0;k<4;k++)note(freq*1.5,.04,.039,u+.026*k,freq*1.34)
 }
}
function bayPing(x,y,size=63){
 bay.rings.push({x,y,size,at:t});
 if(bay.rings.length>20)bay.rings.shift()
}
function bayNearDoor(X,Y){return ((X-1940)/119)**2+((Y-307)/90)**2<1}
function bayApproach(){
 if(port.mode!=='sail'||bay.travel||bay.place!=='lake')return;
 if(surfing())surfCall();
 bay.approach=true;port.aim={x:1805,y:524};bay.exitAt=t;port.waveForce=0;
 tip('SEGUIM ELS CAPGROSSOS!',1.6);ploc(665,.8);
}
function bayTrip(kind,len,slot=bay.slot){
 const B=bay,P=port;
 releaseCanvas();bayCancel();P.down=P.aim=null;
 B.fox=null;B.petal=null;B.travel={kind,len,slot,at:t,q:0,sign:0};
 B.vx=B.vy=P.vx=P.vy=P.waveForce=P.angle=P.bob=P.spin=P.heave=0;
 P.falls=[];P.foam=[];P.spray=[];P.ripples=[];P.cascade=[];P.tad=0;
 B.bubs=[];B.rings=[];surfReturn();sky.until=0;
 if(kind==='in'||kind==='out'){
  P.cam=880;P.x=1805;P.y=524;P.dir=kind==='in'?1:-1;P.turn=-1;
  B.x=277;B.y=570;B.dir=P.dir;B.ready=false;B.angle=0;
  if(kind==='in'){B.frog=-1;B.hat=false;B.moveF=null}
  note(850,1.9,.18,0,2400,true);note(1970,2.1,.38,kind==='in'?1.5:.65,340,true);
  note(343,1.3,.14,.12,690)
 }else if(kind==='up'||kind==='hop'){
  B.travel.begin=bayBoat();B.ready=false;
  bayWhistle(slot);note(233,1.1,.14,0,665);note(405,1.6,.096,.32,1660)
 }else if(kind==='slide'){
  B.travel.begin=bayBoat();P.cam=880;P.x=1780;P.y=562;P.turn=-5;P.dir=-1;
  note(610,1.42,.09,0,1017);note(1540,1.6,.34,.81,341,true)
 }
}
function bayLake(dt){
 const B=bay,P=port;
 if(B.approach){
   P.aim={x:1805,y:524};
   if((!surfing()&&dist(P.x-1805,P.y-524)<18&&Math.abs(P.cam-880)<7)||t-B.exitAt>3.1)bayTrip('in',3.2);
   return
 }
 if(P.passed&&P.whoosh!==B.lastCall&&P.cascade?.length===0&&t-P.waterNote>.36){
   B.lastCall=P.whoosh;bayCroak(2);B.doorHelp=t+3.45;
   tip('QUI FA «ROC, ROC»?',3.22)
 }else if(P.x>1525&&P.x<2100&&t>sky.until+.4&&!B.clue&&t-P.first>4){
   tip('MIRA DARRERE LA CASCADA!',3.2);B.clue=true;B.doorHelp=t+3.3
 }else if(P.x>720&&P.x<1510&&!P.passed&&t-P.first>6&&t>sky.until+.25&&t-B.whisper>12&&!B.visits&&!surfing()){
   B.whisper=t;tip('CAP A LA CASCADA  ›',3.2);B.doorHelp=t+3.28
 }
}
function bayHere(place){
 const B=bay,P=port;B.place=place;B.travel=null;B.first=t;B.last=t;B.watch=0;B.press=B.goal=null;
 B.vx=B.vy=B.angle=0;B.ready=false;B.rings=[];B.bubs=[];B.fox=null;B.petal=null;B.moveF=null;B.nextB=t+.4;
 P.first=t;P.guide=0;P.trail=[];P.aim=P.down=null;P.waveForce=0;P.spray=[];P.turn=-5;
}
function bayComplete(tr){
 const B=bay,P=port;
 if(tr.kind==='hop')guia.boatHops++;
 if(tr.kind==='up')guia.boatHops=0;
 guiaWin();
 if(tr.kind==='in'){
  bayHere('cove');B.entered++;B.visits++;B.x=277;B.y=570;B.dir=1;B.frog=-1;B.hat=false;
  bayCroak(1,.22);tip('TOCA UNA FINESTRA D’AIGUA',4.2)
 }else if(tr.kind==='up'||tr.kind==='hop'){
  B.slot=tr.slot;B.hat=B.slot===B.frog;B.dir=B.slot>2?-1:1;
  bayHere('pools');B.rides++;B.touched=-1;
  const [a,b]=bayPools[B.slot];bayPing(a,b,87);ploc(870,.72);
  tip(B.hat?'EN ROSSET TÉ UN BARRET!':tr.kind==='hop'?'UN ALTRE SALT?':'SÓN ELS DITS DE LA PETJADA!',3.8)
 }else{
  if(bridge.loc==='boat')restartFrog();bayHere('lake');P.passed=true;B.lastCall=P.whoosh;P.dir=-1;P.cam=880;
  P.trail=[{...footprint(),col:'#fff7b2'}];P.lastTrail=t;P.vx=-100;
  if(tr.kind==='slide'){
    P.vx=-277;P.waveForce=-190;P.heave=-162;P.x=1780;P.y=562;B.slides++;
    splash(P.x,P.y,36,200);ripple(P.x,P.y,161,false);ploc(433,1.34)
  }
  B.doorHelp=t+3.3;tip(P.board?.jumps?'TORNAM AL LLAC!':'CERCA EL PÈTAL ROSA  ‹',3)
 }
}
function bayMooring(){
 if(bay.place==='cove')return {x:1211,y:361};
 const p=toes[bay.slot];return {x:p[0],y:p[1]}
}
function bayBoat(){
 const B=bay;
 if(B.place==='pools'){
  const [x,y,w]=bayPools[B.slot];
  return {x:x+(B.frog===B.slot?13:0),y:y+10+Math.sin(3*t)*2,w:Math.min(190,w*1.46),dir:B.dir}
 }
 return {x:B.x,y:B.y+Math.sin(t*2.7)*3-(B.ready?27:0),w:231+(B.y-570)*.19,dir:B.dir}
}
function bayLift(){
 const B=bay;
 if(B.travel){
  const u=B.travel;
  B.snap=document.createElement('canvas');B.snap.width=canvas.width;B.snap.height=canvas.height;
  B.snap.getContext('2d').drawImage(canvas,0,0);B.snapAt=t;
  if(u.q>.55)bayComplete(u);
  else B.travel=null;
 }
 B.fox=null;B.petal=null;B.moveF=null;B.bubs=[];B.rings=[];B.vx=B.vy=0;B.approach=false;
 if(B.place!=='lake'){port.trail=[];B.fromAir=true}
}
function bayLanded(){
 bay.first=t;bay.last=t;bay.fromAir=false;bay.nextB=t+.3;
 tip(bay.place==='cove'?'TORNAM A LA CALA!':'TORNAM A LA PETJADA!',2.6)
}
function bayZone(p,items,pad){
 let out=-1,near=1;
 items.forEach(([a,b,w,h],i)=>{
  let v=((p.x-a)/(w+pad))**2+((p.y-b)/(h+pad))**2;
  if(v<near){out=i;near=v}
 });return out
}
function bayFloat(x,y,r,what='free',dest=-1){
 const B=bay;
 let b={x,y,sx:x,sy:y,r,at:t,what,dest,u:0,phase:R()*6,dx:0};
 if(B.bubs.length>=12)B.bubs.shift();
 B.bubs.push(b);return b
}
function bayPop(p){
 if(!p)return;
 let i=bay.bubs.indexOf(p);if(i!==-1)bay.bubs.splice(i,1);
 bayPing(p.x,p.y,p.r+31);ploc(630+p.r*6,.59);
 for(let j=0;j<13;j++){
  let a=j*2.3999,s=50+R()*130;
  bay.splash.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-35,at:t})
 }
 if(bay.splash.length>80)bay.splash.splice(0,20)
}
function bayCall(i){
 guiaDone();
 const B=bay;B.called=i;B.shine=t;B.last=t;
 bayWhistle(i);bayCroak(i,.17);
 if(B.place==='cove'){
  const [x,y]=bayLens[i];bayPing(x,y,60);
  if(B.ready){bayTrip('up',3.05,i);return}
  const a=bayFrogPose();
  B.moveF={x:a.x,y:a.y,r:a.r,at:t,to:i,len:1.55};
  B.frog=i;B.hat=false;B.played++;
  tip('DU LA NOU A LES BOMBOLLES',3.8);
 }else{
  const a=bayFrogPose();
  B.moveF={x:a.x,y:a.y,r:a.r,at:t,to:i,len:.51+Math.abs(a.x-bayPools[i][0])*.00048};
  B.frog=i;B.hops++;B.hat=false;
  bayPing(bayPools[i][0],bayPools[i][1],58)
 }
}
function bayFrogPose(){
 const B=bay,m=B.moveF;
 let x=759+12*Math.sin(t*1.13),y=365+Math.sin(t*2)*9,r=150,phase=0;
 if(B.frog>=0){
  if(B.place==='pools'){
   const [a,b,w]=bayPools[B.frog];x=a;y=b+7;r=Math.min(145,w*1.14);
   if(B.frog===B.slot){x-=Math.min(95,w*.72);y+=37;r*=.79}
  }else{
   const [a,b,w,h]=bayLens[B.frog];x=a;y=b+h*.62+6;r=clamp(w*.73,68,109)
  }
 }
 if(m){
   let u=clamp((t-m.at)/m.len,0,1),v=ease(u);phase=Math.sin(pi*u);
   x=mix(m.x,x,v);r=mix(m.r,r,v)+32*phase;
   y=mix(m.y,y,v)-(B.place==='pools'?Math.min(205,81+Math.abs(x-m.x)*.31):43)*phase
 }
 return {x,y,r,phase}
}
function bayGoReed(){
 const B=bay;B.goal={x:826,y:551,reed:true};B.ready=false;
 bayPing(860,534,64);ploc(502,.77);
}
function bayWindFox(){
 const B=bay;if(B.fox){B.fox.back=t;return}
 const {x,y,dir,w}=bayBoat();
 B.fox={x:x+dir*w*.235,y:y-.415*w,start:t,back:null};ploc(702,.7);
 tip('TOCA LA BOMBOLLA D’EN ROSSET',2.8)
}
function bayBoatHit(p){
 let {x,y,w,dir}=bayBoat(),dx=(p.x-x)*dir/w,dy=(p.y-y)/w;
 if(dx>-.51&&dx<.308&&dy>-.997&&dy<-.61)return 'seed';
 if(Math.abs(dx)<.47&&dy>-.617&&dy<.11){
  if(bay.place==='cove'&&dx>.081&&dy<-.157)return 'fox';
  return 'hull'
 }
 return ''
}
function bayInput(p){
 const B=bay;if(B.travel)return true;
 let k=bayBoatHit(p),i=-1,b=null,z=bayFrogPose();
 const boat=B.place==='pools'&&!!k;
 B.last=t;sky.until=0;
 if(B.place==='cove'){
   i=bayZone(p,bayLens,22);
   if(B.fox&&dist(B.fox.x-p.x,B.fox.y-p.y)<88)k='fox';
   else if(p.x<123&&p.y>136)k='exit';
   else if(i>=0)k='lens';
   else if(B.ready&&k!=='seed'&&k!=='fox'&&(k==='hull'||dist(p.x-B.x,p.y-B.y-24)<70))k='lift';
   else if(!k&&dist(p.x-z.x,p.y-z.y+z.r*.4)<z.r*.55)k='frog';
   else if(!k&&((p.x-1160)/115)**2+((p.y-448)/68)**2<1)k='petal';
   else if(!k&&dist(p.x-864,p.y-530)<79)k='reed';
   else if(!k&&(b=B.bubs.find(a=>dist(a.x-p.x,a.y-p.y)<a.r+18)))k='bubble';
   else if(!k)k='water';
 }else{
   i=bayZone(p,bayPools,17);
   if(p.y>489&&p.x>726&&p.x<1167)k='slide';
   else if(i>=0&&k!=='seed')k='pool';
   else if(!k&&p.y>485)k='slide';
   else if(!k&&p.y>215){k='pool';i=bayPools.findIndex(([a])=>Math.abs(p.x-a)<115)}
 }
 B.press={p,start:p,at:t,k,i,b,boat,ox:B.x-p.x,oy:B.y-p.y};
 if(k==='water'||k==='hull')B.goal=null;
 return true
}
function bayMove(p){
 const B=bay,D=B.press;if(!D||B.travel)return true;
 D.p=p;
 if(D.k==='seed'&&D.start.y-p.y>66&&Math.abs(D.start.x-p.x)<115){launchSeed();return true}
 if(move<27)return true;
 B.target=bayZone(p,bayLens,24);
 if(D.k==='bubble'){D.b.x=p.x;D.b.y=p.y;D.b.at=t;D.b.held=true}
 else if(D.k==='fox'){
  if(!B.fox)bayWindFox();
  B.fox.x=p.x;B.fox.y=p.y;B.fox.held=true
 }else if(D.k==='petal'){
  if(!D.b)D.b=bayFloat(p.x,p.y,51,'pink');
  D.b.x=p.x;D.b.y=p.y;D.b.at=t;D.b.held=true
 }else if(D.k==='reed'){
  if(!D.b){D.b=bayFloat(p.x,p.y,39);ploc(901,.54)}
  D.b.held=true;D.b.at=t;D.b.x=p.x;D.b.y=p.y;D.b.r=clamp(29+move*.12,28,76)
 }
 return true
}
function bayRelease(p){
 const B=bay,D=B.press;B.press=null;B.target=-1;if(!D||B.travel)return true;
 const tap=move<27,k=D.k,i=D.i,u=bayZone(p,bayLens,25);
 if(D.b)D.b.held=false;
 if(k==='seed'&&tap){launchSeed();return true}
 if(B.place==='pools'){
   if(k==='slide'||(!tap&&p.y>480)){bayTrip('slide',2.72);return true}
   const j=tap?i:bayZone(p,bayPools,20);
   if(!tap&&D.boat&&j>=0&&j!==B.slot){bayTrip('hop',.85+Math.abs(B.slot-j)*.10,j);return true}
   if(j>=0)bayCall(j);
   return true
 }
 if(k==='lift'){
    if(!tap&&u>=0&&B.ready)bayCall(u);
    else if(tap||p.y>422){B.ready=false;B.goal=tap?{x:552,y:567}:{x:clamp(p.x,165,1130),y:clamp(p.y,473,646)}}
    return true
 }
 if(k==='exit'&&tap||!tap&&p.x<84&&p.y>170&&k!=='seed'){B.goal={x:277,y:570,exit:true};B.ready=false;return true}
 if(k==='fox'){
  if(tap)bayWindFox();else if(B.fox){B.fox.held=false;B.fox.back=t+.27}
  if(!tap&&u>=0)bayWhistle(u);return true
 }
 if(k==='frog'||k==='lens'){
   if(u>=0)bayCall(u);else if(i>=0&&tap)bayCall(i);else if(tap){bayCroak(3);B.tiltAt=t;bayPing(758,384)}
   return true
 }
 if(k==='petal'||k==='bubble'||k==='reed'&&D.b){
  if(tap&&k==='bubble')bayPop(D.b);
  else if(tap&&k==='petal'){bayFloat(1155,423,54,'pink');B.leaves++;ploc(785,.74)}
  else if(D.b){D.b.sx=p.x;D.b.sy=p.y;D.b.at=t;if(u>=0){bayWhistle(u);bayPop(D.b)}}
  return true
 }
 if(k==='reed'||!tap&&dist(p.x-860,p.y-543)<100){bayGoReed();return true}
 if(!tap&&u>=0&&B.ready){bayCall(u);return true}
 if(k==='water'||k==='hull'){
   if(tap){B.goal={x:clamp(p.x,165,1130),y:clamp(p.y,473,646)};B.ready=false;bayPing(p.x,Math.max(458,p.y));ploc(523,.52)}
   else if(!B.goal?.exit)B.goal=null
 }
 return true
}
function bayTick(dt){
 const B=bay;
 if(B.travel){
  const tr=B.travel;tr.q=clamp((t-tr.at)/tr.len,0,1);
  if(!tr.sign&&tr.q>.555){tr.sign=1;if(tr.kind==='up'||tr.kind==='slide'){ploc(364,1.42);note(2450,.8,.24,.1,410,true)}}
  if(tr.q>=1)bayComplete(tr);
  return
 }
 B.splash=B.splash.filter(o=>t-o.at<.62);
 B.rings=B.rings.filter(o=>t-o.at<1.17);
 if(B.moveF&&t-B.moveF.at>B.moveF.len){
   B.moveF=null;
   const a=bayFrogPose();bayPing(a.x,a.y,69);ploc(461,.68);
   if(B.place==='pools'&&B.slot===B.frog)B.hat=true;
 }
 if(B.place==='pools'){
   if(!B.watch&&t-B.last>4.65&&t>sky.until+.6){B.watch++;tip(B.hops?'ARROSSEGA LA NOU A UN ALTRE BASSIOT':'TOCA ELS BASSIOTS!',3)}
   if(B.watch<2&&t-B.last>8&&t>sky.until+.5){B.watch=2;tip('BAIXAM PER LA FULLA?',3.1)}
   return
 }
 const D=B.press;
 if(D&&(D.k==='water'||D.k==='hull')&&(move>13||D.k==='water'&&t-D.at>.23)){
   B.ready=false;B.goal={x:clamp(D.p.x+(D.k==='hull'?D.ox:0),151,1144),y:clamp(D.p.y+(D.k==='hull'?D.oy:0),479,648)};
 }
 if(D?.k==='reed'&&t-D.at>.21&&(!D.b||!D.b.held)&&t-B.nextB>-.48){
   bayFloat(860,517,23+R()*28);B.nextB=t+.8;ploc(802+R()*218,.45)
 }
 const a=B.goal;
 let dx=a?a.x-B.x:0,dy=a?a.y-B.y:0;
 const k=1/Math.max(1,dist(dx/130,dy/73));
 B.vx=soft(B.vx,dx*k*3.67,a?6.6:5.76,dt);B.vy=soft(B.vy,dy*k*3.67,a?6.6:5.76,dt);
 B.x=clamp(B.x+B.vx*dt,149,1145);B.y=clamp(B.y+B.vy*dt,476,654);
 if(Math.abs(B.vx)>80&&Math.sign(B.vx)!==B.dir){B.dir=Math.sign(B.vx);B.turn=t}
 B.angle=soft(B.angle,-B.vx*.000143,5,dt);
 if(a&&dist(dx,dy)<13&&!D){
  B.goal=null;
  if(a.exit){bayTrip('out',3.2);return}
  if(a.reed||dist(B.x-841,B.y-535)<61){
    B.ready=true;B.x=826;B.y=551;B.vx=B.vy=0;B.readyAt=t;B.last=t;B.fox=null;
    ploc(581,.83);tip('PER ON VOLS SORTIR?',3.38)
  }
 }
 if(!D&&!a&&!B.ready&&dist(B.x-843,B.y-537)<60&&t-B.last<1.4)bayGoReed();
 if(B.fox){
  const f=B.fox,u=t-f.start;
  if(u>4.7&&!f.back&&!f.held)f.back=t;
  if(!f.held){
   const b=bayBoat(),right=b.x<873?1:-1;
   let px=b.x+(f.back?b.dir*b.w*.23:right*(173+23*Math.sin(t*2.7)));
   let py=f.back?b.y-b.w*.41:262+25*Math.cos(t*2.47);
   f.x=soft(f.x,px,f.back?7:4,dt);f.y=soft(f.y,py,f.back?7:4,dt);
   if(f.back&&t-f.back>.57){bayPop({x:f.x,y:f.y,r:56});B.fox=null}
  }
 }
 for(const b of [...B.bubs]){
  if(b.held)continue;
  const u=t-b.at;b.x=b.sx+Math.sin(2*u+b.phase)*u*24;
  b.y=b.sy-u*(79+b.r*.55);
  if(b.y<112||u>4.67){bayPop(b);if(b.what==='pink'){B.leaves++;bayWhistle(Math.max(0,bayZone(b,bayLens,68)))}}
 }
 if(!B.ready&&!D&&t>B.nextB){B.nextB=t+1.79;bayFloat(865,526,17+R()*12)}
 if(!D&&t>sky.until+.5&&t-B.last>5.2){
  if(B.watch===0){B.watch=1;tip(B.ready?'TOCA UNA FINESTRA D’AIGUA':B.frog<0?'TOCA LA GRANOTA O UNA FINESTRA':'TOCA LA CANYA QUE FA BOMBOLLES',3.3)}
  else if(B.watch===1&&t-B.last>10){B.watch++;tip(B.ready?'TRIA UN DIT DE LA PETJADA':'I SI TOQUES EN ROSSET?',3.24)}
  else if(B.watch===2&&t-B.last>16){B.watch++;tip('TORNA PER LA CASCADA  ‹',3)}
 }
}
// One series of five notes is shared between both sides of the water.
function baySkyNote(i){
 if(bay.entered&&bay.frog>=0&&bay.place!=='cove'){
  bay.airF={from:bay.frog,to:i,start:t};bay.frog=i;bay.hat=false;bayCroak(i,.21)
 }else if(!bay.entered&&t-bay.marker>2.8){bay.marker=t;bay.peek=i;bayCroak(i,.29)}
}
function bayViewAbove(){
 const B=bay;
 if(B.frog>=0&&B.place!=='cove'){
   let [x,y]=toes[B.frog];const f=B.airF;
   if(f&&t-f.start<.64){
    const u=(t-f.start)/.64;
    x=mix(toes[f.from][0],x,ease(u));y=mix(toes[f.from][1],y,ease(u))-41*Math.sin(pi*u)
   }
   if(B.place==='pools'&&B.frog===B.slot)x-=23;
   bayFrog(x,y,36,3);
 }else if(B.peek>=0&&!B.entered&&t-B.marker<1.39){
   const [x,y]=toes[B.peek];let k=Math.sin(pi*(t-B.marker)/1.39);
   c.save();c.globalAlpha=k;bayFrog(x,y+21-12*k,24,1);c.restore()
 }
}
function baySkyMarker(b,pass){
 const B=bay;
 if(B.place==='cove')bayPearl(b.x,b.y-7,35,0);
 c.save();c.translate(b.x,b.y);c.rotate(.15+Math.sin(t*2.5)*.045);
 dot(0,6,24,'#1636488c',5);c.drawImage(buit,-25,-14,50,27);c.restore();
 if(!pass){bayBeacon(b.x,b.y-27,12);ovalLine(b.x,b.y+6,30+2*Math.cos(t*3),8,'#fffada',1.8)}
}
function bayBeacon(x,y,r=14){
 c.save();c.translate(x,y);
 const u=1+.1*Math.sin(t*3);
 glow(0,0,r*2.2,'#fff2a4b0');dot(0,0,r*u,'#294f487a');
 ovalLine(0,0,r*u,r*u,'#fffceb',2);dot(0,0,r*.5,'#fff');c.restore()
}
function bayPearl(x,y,r,ph=0){
 if(r<1)return;
 c.save();c.translate(x,y);let a=t*2.7+ph;c.scale(1+.018*Math.cos(a),1-.014*Math.cos(a));
 let g=c.createRadialGradient(-r*.21,-r*.15,r*.3,0,0,r);
 g.addColorStop(0,'#61cfff0d');g.addColorStop(.59,'#5ce2ff1e');g.addColorStop(.81,'#78d2ee5d');
 g.addColorStop(.919,'#c2fff98a');g.addColorStop(1,'#fff2da9b');dot(0,0,r,g);
 let ring=c.createLinearGradient(-r,-r,r,r);
 ['#fff8df','#8ee7ff','#eb86fc','#ffffff','#fff188','#56effc','#fff9ec'].forEach((col,i)=>ring.addColorStop(i/6,col));
 ovalLine(0,0,r*.97,r*.97,ring,Math.max(1.7,r*.068));
 c.lineCap='round';
 for(const [m,n,col,w] of [[3.71,4.52,'#fffced',.081],[.45,1.27,'#fdf3b6',.054],[5.49,5.97,'#ffffffcd',.033],[1.55,2.52,'#ffc4ffac',.045]]){
  c.beginPath();c.arc(0,0,.865*r,m+.061*Math.cos(a),n+.09*Math.sin(a));c.strokeStyle=col;c.lineWidth=Math.max(1.3,w*r);c.stroke()
 }
 dot(-.53*r,-.51*r,.074*r,'#fff');dot(-.72*r,-.28*r,.028*r,'#fff');
 if(r>26)glint(-.66*r,-.71*r,Math.min(15,r*.17));c.restore()
}
function bayFrog(x,y,w,pose=0,dir=1,angle=0){
 if(bay.place!=='lake'&&['out','in','pier','port'].includes(bridge.loc)&&mode!=='map'){glow(x,y-w*.4,w*.66,'#ffcc42');glint(x,y-w*.4,w*.26);return}
 let q=granota.width/2;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(dir,1);
 c.drawImage(granota,q*(pose%2),q*(pose>>1),q,q,-w/2,-w*(pose===2?.79:.9),w,w);c.restore()
}
function bayPetal(x,y,w,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.drawImage(surfpetal,-w/2,-w/6,w,w/3);c.restore()
}
function bayRipples(){
 for(let o of bay.rings){
  const u=(t-o.at)/1.17;if(u>1)continue;c.save();c.globalAlpha=.87*(1-u);
  for(let n=0;n<3;n++){
   const k=u-n*.1;if(k<=0)continue;let r=5+o.size*ease(k);
   ovalLine(o.x,o.y,r,r*(o.y>430?.32:.66),'#f8ffed',2)
  }c.restore()
 }
 for(let o of bay.splash){
  let u=t-o.at;if(u>.62)continue;
  dot(o.x+o.vx*u,o.y+o.vy*u+132*u*u,3.8*(1-u/.62),'#eafffb')
 }
}
function bayReed(){
 c.save();c.translate(882,579);c.rotate(-.29);
 dot(-4,1,55,'#135b5e98',9);
 const g=c.createLinearGradient(-19,0,19,0);
 ['#74441a','#dda339','#fff397','#b6aa2e','#583519'].forEach((s,i)=>g.addColorStop(i/4,s));
 c.fillStyle=g;c.fillRect(-18,-60,36,63);
 for(let i=0;i<11;i++){let x=i*3-16;c.beginPath();c.moveTo(x,1);c.lineTo(x-1,-57);c.strokeStyle=i%2?'#855126bc':'#f7d96aba';c.lineWidth=.9;c.stroke()}
 dot(0,-59,18.3,'#ffec93',8.4);dot(0,-59,14.9,'#5b3324',6.9);
 ovalLine(0,-59,17.4,8,'#ffe7a4',2.2);c.restore();
 for(let i=0;i<2;i++)ovalLine(882,582,42+7*i+Math.sin(5*t)*5,6+i*4,'#eaffcfaa',1.6);
 for(let i=0;i<6;i++){
   let f=(t*1.04+i*.1667)%1;
   bayPearl(863-f*35+Math.sin(f*12)*7,515-f*88,3+(1-f)*9,i)
 }
 if(!bay.ready&&bay.frog>=0&&!bay.travel)bayBeacon(902,501,13)
}
function baySceneSparkles(y0){
 for(let i=0;i<83;i++){
  const u=Math.sin(i*17+t*1.72),x=(i*313.28)%1280+6*u,y=y0+(i*63.3)%(719-y0);
  if(u<-.51)continue;
  dot(x,y,3.5+3*u,'#fffde68e',.9);
  if(i%5===0&&u>.6)glint(x,y,(u-.6)*17)
 }
}
function bayBoatPaint(b,angle=0,speed=0,hat=false,air=false){
 const B=bay,{x,y,w,dir}=b;
 if(air){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(dir,1);c.drawImage(nou,-w/2,-.941*w,w,w);c.restore()
 }else if(B.fox&&B.place==='cove')keepAfloat(surfsola,x,y,w,w,.932,-dir,angle,speed);
 else keepAfloat(nou,x,y,w,w,.941,dir,angle,speed);
 if(hat)bayPetal(x+dir*w*.235,y-w*.61,w*.53,pi+.078*Math.sin(t*4))
}
function bayCoveFrog(){
 const B=bay,a=bayFrogPose(),j=B.frog,k=a.phase;
 const u=clamp((t-B.tiltAt)/.73,0,1);
 const Y=a.y-Math.sin(pi*u)*52;
 if(j<0||B.moveF){
  const r=(j<0?66:48*k+17);
  bayPearl(a.x+2,Y+r-10,r,.4);
  if(j<0){
   for(let i=0;i<5;i++){
    let q=(i*.2+t*.63)%1;bayPearl(810-51*q+5*Math.sin(i+5*t),504-q*(516-Y-r*1.83),3+q*7,i)
   }
  }
 }
 const croaking=t-B.croak>=0&&t-B.croak<.4;
 const pose=croaking?1:j<0?0:3;
 c.save();if(j>=0&&!B.moveF)c.globalAlpha=.88;
 bayFrog(a.x,Y,a.r,pose,1,.04*Math.sin(t*3));c.restore();
 if(j>=0&&croaking)bayPetal(a.x,Y-a.r*.74,a.r*.79,pi);
 if(j>=0&&!B.moveF)ovalLine(a.x,a.y,a.r*.36,6,'#fffae7',1.4)
}
function paintCala(noBoat=false){
 const B=bay;
 c.drawImage(cala,0,0,1280,720);
 baySceneSparkles(458);
 for(let i=0;i<41;i++){
  const u=(t*(.74+.05*(i%6))+i*.443)%1,x=4+((i*57)%71)*(1-u*.31);
  c.save();c.globalAlpha=Math.sin(pi*u)*.39;dot(x,73+478*u,1+i%3, '#defaff',10+i%22);c.restore()
 }
 for(let i=0;i<5;i++){
  const [x,y,w,h]=bayLens[i],shine=B.ready||B.target===i||B.called===i&&t-B.shine<.7;
  const rr=Math.sin(t*2.4+i*1.24);
  c.save();c.translate(x,y);c.rotate(-.24);
  c.globalAlpha=shine?.61:.3;ovalLine(0,0,w*(.86+.04*rr),h*.91,shine?'#fff596':'#f0ffff',shine?3.5:1.55);
  c.restore();glint(x+w*.48,y+h*.54,7+4*rr);
  if(B.ready||(!B.played&&i===2&&!B.travel))bayBeacon(x,y+Math.min(18,h*.32),B.ready?13:11)
 }
 if(B.frog<0&&!B.bubs.some(b=>b.what==='pink'))bayPetal(1166,451+3*Math.sin(t*2.6),158,-.19+.04*Math.cos(t*2.6));
 for(let i=0;i<2;i++){
  let a=(t-B.first+i*.29)*.75;
  let px=531+92*Math.sin(a)+52*i,py=530+i*26+Math.sin(a*4.74)*13;
  tadpole(px,py,Math.cos(a)>0?1:-1,i,1.23)
 }
 bayReed();bayRipples();bayCoveFrog();
 for(const b of B.bubs){
  bayPearl(b.x,b.y,b.r,b.phase);
  if(b.what==='pink')bayPetal(b.x,b.y-b.r+2,b.r*2.23,.1*Math.sin(t*3))
 }
 if(B.goal&&!noBoat)ovalLine(B.goal.x,B.goal.y,22,7,'#fff7dd',2);
 const b=bayBoat();
 if(!noBoat){
   if(B.ready){bayPearl(b.x,b.y+51,54);dot(b.x,b.y+98,81,'#034e503d',10)}
   bayBoatPaint(b,B.angle+.016*Math.sin(t*3),dist(B.vx,B.vy),false,B.ready);
   if(B.ready&&B.press?.k==='lift'&&move>15){
     const u=B.target,d=B.press.p;
     const tx=u>=0?bayLens[u][0]:d.x,ty=u>=0?bayLens[u][1]:d.y;
     for(let j=1;j<=10;j++){
       const q=j/10;
       bayPearl(mix(b.x,tx,q)+Math.sin(q*pi)*16*Math.cos(j+t*4),mix(b.y+52,ty,q),4+q*q*11,j);
     }
     if(u>=0)ovalLine(tx,ty,bayLens[u][2]*.74,bayLens[u][3]*.71,'#fff6b8',5)
   }
   if(B.ready)for(let i=0;i<8;i++){let a=t+i*pi/4;glint(b.x+102*Math.cos(a),b.y+25+31*Math.sin(a),6)}
 }
 const f=B.fox;
 if(f){
   const v=clamp((t-f.start)*4,0,1);bayPearl(f.x,f.y,78*v,.4);
   const pose=f.back?3:t-f.start<1?1:0,s=fox.width/2;
   c.save();c.translate(f.x,f.y);c.scale(f.x>b.x?-1:1,1);
   c.drawImage(fox,pose%2*s,Math.floor(pose/2)*s,s,s,-57,-60,118,118);
   c.restore()
 }
 if(!B.travel&&!noBoat){
   if(t-B.first>3.1)bayBeacon(66,404,13);
   if(t-B.first>7.5&&B.frog<0&&!B.ready)glint(1170,434,15)
 }
}
function bayPoolsPaint(noBoat=false,proposed=null){
 const B=bay;
 c.drawImage(dits,0,0,1280,720);
 baySceneSparkles(569);
 const slot=proposed===null?B.slot:proposed;
 for(let i=0;i<5;i++){
  const [x,y,w,h]=bayPools[i];
  for(let n=0;n<3;n++){
   let f=(t*.55+n*.34+.13*i)%1;
   c.save();c.globalAlpha=.53*Math.sin(f*pi);
   ovalLine(x,y,w*.94*f,h*f*.88,'#d7ffff',2.4);c.restore()
  }
  for(let j=0;j<4;j++)glint(x+w*.79*Math.cos(j*2.7+t*.13),y+h*.61*Math.sin(j*3+t*.4),5+3*Math.sin(j+3.1*t))
 }
 // Cascading threads on the blade that carries the walnut back into the larger pool.
 for(let i=0;i<37;i++){
  const g=(i*.2481+t*1.27)%1,off=26*Math.cos(i*13.4);
  const x=991-115*g+off+9*Math.sin(g*5),y=488+110*g+6*Math.cos(i);
  c.save();c.globalAlpha=.73*Math.sin(pi*g);c.translate(x,y);c.rotate(.7);
  dot(0,0,1.35,'#ebffff',2+i%8);c.restore()
 }
 bayRipples();
 if(B.frog>=0){
  let a=bayFrogPose();
  if(proposed!==null&&B.place==='cove'){
    const [x,y,w]=bayPools[B.frog];a={x:x-(B.frog===slot?68:0),y:y+6,r:Math.min(149,w*1.14),phase:0}
  }
  const jump=B.moveF&&B.place==='pools';
  const face=jump&&B.moveF.x<a.x?-1:1;
  const pose=jump?2:t-B.croak>=0&&t-B.croak<.36?1:B.hat||B.frog===slot?0:3;
  if(!jump)ovalLine(a.x,a.y,a.r*.43,6,'#edffffb7',2);
  bayFrog(a.x,a.y,a.r,pose,face,jump?face*(a.phase-.38)*.33:.04*Math.sin(t*3));
  if(jump&&!B.hat)bayPetal(a.x-24*face,a.y-a.r*.54,a.r*.74,pi+.14*Math.sin(t*7))
 }
 if(!noBoat){
   const b=bayBoat();
   bayBoatPaint(b,.033*Math.sin(t*3.1),0,B.hat);
   const v=clamp(1-(t-B.first)/.95,0,1);
   if(v>0)bayJet(b.x,b.y,1-v,105);
   if(B.press?.boat&&move>23){
     const u=bayZone(B.press.p,bayPools,20);
     if(u>=0&&u!==B.slot){
       const [tx,ty,w,h]=bayPools[u];ovalLine(tx,ty,w,h,'#fff6b8',5);
       for(let j=1;j<12;j++){const f=j/12;dot(mix(b.x,tx,f),mix(b.y,ty,f)-Math.sin(pi*f)*125,3,'#fffae7',4)}
     }
   }
   if(!B.travel){bayBeacon(935,543+5*Math.sin(t*4),15);caret(908,574,pi*1.28,13)}
 }
}
function bayJet(x,y,f,r){
 const v=Math.sin(pi*f);c.save();c.globalAlpha=v;
 for(let i=0;i<53;i++){
  let a=i*18.34;
  const yy=y-4*f*(1-f)*r*(.13+.73*Math.sin(i)**2),xx=x+r*(.29+1.13*f)*Math.cos(a);
  dot(xx,yy,2+i%4,'#eaffff',3+i%5);
  if(i%11===1)glint(xx,yy,8)
 }
 ovalLine(x,y,23+r*f,6+r*f*.28,'#fffbea',4*v);c.restore()
}
function bayMist(q,x,y,color='#adffff'){
 if(q<=0||q>=1)return;
 c.save();
 const v=Math.sin(q*pi);c.globalAlpha=ease(v*1.27);
 let g=c.createRadialGradient(x,y,14,x,y,1450);
 g.addColorStop(0,'#fff6ca');g.addColorStop(.4,color);g.addColorStop(.8,'#49c8d8');g.addColorStop(1,'#319cd8');
 c.fillStyle=g;c.fillRect(0,0,1280,720);
 c.globalAlpha=v*.87;
 for(let i=0;i<72;i++){
  let a=i*2.3999,r=(i%14*64+62)*(.57+q);
  let u=x+Math.sin(a)*r,h=y+Math.cos(a)*r*.69+127*q;
  if(i%3===0)bayPearl(u,h,13+i%28,i);else glint(u,h,4+i%11)
 }
 c.restore()
}
function bayRide(tr){
 const q=tr.q,j=tr.slot,start=tr.begin,[a,b]=bayLens[j],[x,y,k]=bayPools[j];
 const w=Math.min(190,k*1.46),r=ease(q/.6),v=ease((q-.58)/.42);
 const near=q<.576;
 if(near){
  const z=1+1.72*r**4;
  c.save();c.translate(clamp(mix(a,640,r**3),1280-(1280-a)*z,a*z),clamp(mix(b,251,r**3),720-(720-b)*z,b*z));c.scale(z,z);c.translate(-a,-b);
  paintCala(true);c.restore()
 }else{
  let z=1+1.31*(1-v)**3;
  c.save();c.translate(clamp(mix(640,x,v**.57),1280-(1280-x)*z,x*z),clamp(mix(357,y,v**.57),720-(720-y)*z,y*z));c.scale(z,z);c.translate(-x,-y);
  bayPoolsPaint(true,j);c.restore()
 }
 const xx=near?mix(mix(start.x,a,r),640,r**3):mix(640,x+(bay.frog===j?13:0),v**.57);
 const yy=near?mix(start.y,259,r)+11*Math.sin(r*pi*2):mix(388,y+10,v)-122*Math.sin(pi*v);
 const mainW=near?mix(start.w,184,r):mix(184,w,v);
 const radius=near?58+27*Math.sin(pi*r):72*(1-ease((v-.45)/.37));
 if(radius>1)bayPearl(xx,yy+radius*.93,radius,1);
 if(!near&&v>.68)bayJet(xx,y+9,(v-.68)/.32,119);
 bayBoatPaint({x:xx,y:yy,w:mainW,dir:near?start.dir:j>2?-1:1},.067*Math.sin(10*q),0,!near&&bay.frog===j,true);
 bayMist((q-.42)/.315,xx,yy-67)
}
function bayJump(tr){
 const q=tr.q,a=tr.begin,v=ease(q),[tx,ty,k]=bayPools[tr.slot];
 const dir=tx>a.x?1:-1,phase=Math.sin(pi*q);
 bayPoolsPaint(true);
 if(q<.42)bayJet(a.x,a.y,q/.42,80);
 if(q>.72)bayJet(tx,ty+10,(q-.72)/.28,89);
 const x=mix(a.x,tx+(bay.frog===tr.slot?13:0),v);
 const y=mix(a.y,ty+10,v)-phase*(69+Math.abs(tx-a.x)*.085);
 const w=mix(a.w,Math.min(190,k*1.46),v);
 bayBoatPaint({x,y,w,dir},-.16*dir*Math.sin(2*pi*q),0,bay.hat&&q<.25,true)
}
function baySlide(tr){
 const q=tr.q,a=tr.begin;
 let r=ease(q/.4),v=ease((q-.4)/.31);
 if(q<.7){
   bayPoolsPaint(true);
   const x=mix(a.x,987,r)-139*v,y=mix(a.y,467,r)-77*Math.sin(pi*r)+141*v;
   if(v>0)bayJet(x,y,v,100);
   bayBoatPaint({x,y,w:mix(a.w,220,r),dir:q<.4&&a.x<900?1:-1},q<.4?.12*Math.sin(q*15):-.52*Math.sin(v*pi),0,bay.hat,true)
 }else{
   const h=ease((q-.7)/.3);let u=mix(1039,900,h),y=mix(436,562,h)-53*Math.sin(h*pi);
   c.save();c.translate(-880,0);c.drawImage(shore,0,0,2160,720);waterLife();drawLure();c.restore();
   bayBoatPaint({x:u,y,w:boatWidth(562),dir:-1},-.28*(1-h),256,false,h<.94);
   if(h>.36)bayJet(u,561,(h-.36)/.64,163)
 }
 bayMist((q-.569)/.26,848,548,'#d9fff9')
}
function bayPaint(){
 const B=bay,tr=B.travel;
 if(tr){
   if(tr.kind==='in'||tr.kind==='out'){waterDoor(tr.kind==='in'?tr.q:1-tr.q,tr.kind==='out');return}
   if(tr.kind==='up')bayRide(tr);else if(tr.kind==='hop')bayJump(tr);else baySlide(tr);
 }else if(B.place==='cove')paintCala();
 else bayPoolsPaint()
}
// A return from flight always finds the same walnut, including the hidden berth.
function bayFlight(){
 const P=port,B=bay,k=P.level,tr=P.tr,h=sky,m=bayMooring(),b=bayBoat();
 const z=ease((k-.05)/.7),g=ease((k-.35)/.31);
 const x=mix(m.x-h.cam,b.x,z),y=mix(m.y,b.y,z),w=mix(49,b.w,z);
 if(g<1){
  let v=1+z*2.84;c.save();c.translate(x,y);c.scale(v,v);c.translate(h.cam-m.x,-m.y);airWorld(true);c.restore()
 }
 if(g>0){
   if(g<1){
    const scale=1+(1-z)*.43;
    c.save();c.translate(b.x,b.y);c.scale(scale,scale);c.translate(-b.x,-b.y)
   }
   if(k>.495){if(B.place==='cove')paintCala(true);else bayPoolsPaint(true)}
   if(g<1)c.restore()
 }
 if(k<.857){
   const xx=mix(tr.x,x,ease(k/.857)),yy=mix(tr.y,y-w*.15,ease(k/.857))-202*Math.sin(pi*k/.857);
   keepAfloat(buit,x,y,w*.94,w*.416,.806,1,.12*(1-z),0);flyPair(xx,yy,mix(.81,w*.00421,ease(k/.857)),tr.lean*(1-z),0,tr.dir)
 }else{
   if(B.ready&&B.place==='cove')bayPearl(x,y+51,54);
   bayBoatPaint(b,Math.sin(t*2.7)*.026,0,B.hat,B.ready);
 }
 bayMist((k-.325)/.34,x,y-50);
 let u=clamp(1-Math.abs(k-.857)/.091,0,1);
 if(u>.02){c.save();c.globalAlpha=u*.91;glow(x,y-w*.43,221,'#fff3d4');c.restore()}
}
function baySnapshot(){
 if(!bay.snap)return;
 const a=clamp(1-(t-bay.snapAt)/.49,0,1);
 if(!a){bay.snap=null;return}
 c.save();c.globalAlpha=ease(a);c.drawImage(bay.snap,0,0,1280,720);
 c.globalAlpha=.65*Math.sin(pi*a);glow(625,342,1123,'#fff3bd');c.restore()
}

