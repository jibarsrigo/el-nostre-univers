// El port de les nous. Input, world physics and rendering share logical scene coordinates.
const fly=$('#fly'),mix=(a,b,u)=>a+(b-a)*u;
const pier={x:1128,y:500},berth={x:1060,y:506};
let port;
function resetPort(){
 fly.hidden=true;
 port={mode:'air',visits:0,offered:false,level:0,x:berth.x,y:berth.y,cam:420,
   vx:0,vy:0,angle:0,spin:0,dir:1,turn:0,bob:0,heave:0,down:null,aim:null,
   foam:[],spray:[],ripples:[],trail:[],marked:-2,lastTrail:-1,hintAt:-1,
   soundAt:0,surf:0,lastSurf:-8,waveForce:0,waterTime:0,first:-1,guide:0,
   leaves:[{x:687,dir:1,baseY:195},{x:1592,dir:-1,baseY:176}].map(o=>({...o,bend:0,v:0,ready:1})),
   falls:[],dropCount:0,whoosh:-7,passed:false,airSince:0,watched:false,
   snail:{x:1725,y:462,face:-1,dx:0,ride:0,start:-10,dash:0,seen:false,home:1725},
   tad:0,tadStart:-10,borrowed:0,boatTouch:false};
}
// Three cross sections of the footprint at water level, projected back onto the overview.
// The dock coincides with the painted pier. Deep and shallow lanes stay inside the banks.
const sections=[
  [115,892,506,967,566],[430,926,479,1015,556],[755,974,449,1092,547],
  [1060,1070,447,1194,560],[1350,1094,417,1188,472],
  [1640,1117,367,1234,423],[1870,1154,345,1259,391],[2045,1192,340,1252,363]
];
function footprint(px=port.x,py=port.y){
 if(!arguments.length&&bay.place!=='lake')return bayMooring();
 let i=1;while(i<sections.length-1&&sections[i][0]<px)i++;
 const a=sections[i-1],b=sections[i],s=clamp((px-a[0])/(b[0]-a[0]),0,1);
 const v=clamp((py-392)/244,0,1),K=n=>mix(a[n],b[n],s);
 return {x:mix(K(1),K(3),v),y:mix(K(2),K(4),v)}
}
// The drawing, its marker and its touch area ride the same wave.
function inlet(){
 const b=footprint();
 if(bay.place==='lake'&&sky.high&&port.mode==='air'){
   const near=ease((360-dist(sky.X-b.x,sky.Y-b.y))/210);
   b.rock=near*Math.sin(3.2*t);
   b.y+=5*b.rock
 }
 return b
}
function atBoat(X,Y,drop=false){
 let b=inlet();
 if(bay.place!=='lake'&&dist(X-b.x,Y-b.y)<(drop?35:30))return true;
 if(toes.some(([a,c])=>dist(X-a,Y-c)<28))return false;
 if(bay.place==='lake'&&vela08.art09()&&Math.abs(X-b.x+40)<29&&Math.abs(Y-b.y+28)<20)return true;
 return ((X-b.x)/(drop?40:54))**2+((Y-b.y)/(drop?30:42))**2<1 ||
  (!drop&&((X-1153)/68)**2+((Y-495)/41)**2<1)
}
function skyBoat(pass){
 let P=port,B=inlet();
 if(P.mode!=='air')return;
 if(bay.place!=='lake'){baySkyMarker(B,pass);return}
 if(P.trail.length>2&&t-P.airSince<8){
  const age=t-P.airSince;
  c.save();c.lineCap='round';c.lineJoin='round';
  for(let i=1;i<P.trail.length;i++){
    const b=P.trail[i];
    const q=(i/P.trail.length),r=clamp((8-age)/3,0,.92);
    c.globalAlpha=r*(.72+.28*q);
    let alpha=Math.sin(i*3+t*4);
    let rx=b.x+1.6*alpha,ry=b.y+1.4*Math.cos(i*2+t*3);
    dot(rx,ry,4.35,'#1077919c',3.3);
    const play=Math.max(0,1-Math.abs(q-((age*.31)%1))/.115);
    if(play>.02){glow(rx,ry,16*play,'#ffc038');glint(rx,ry,9*play)}
    dot(rx,ry,3.1+alpha*.7,b.col,2.35);
    if(i%4===0)glint(rx,ry,4+2*alpha);
    if(i%7===0)ovalLine(b.x,b.y,10+alpha*2,4.2,'#fffae499',1.25)
  }
  c.restore();
 }
 vela08.miniature(B);
 c.save();c.translate(B.x,B.y);c.rotate(.19+Math.sin(t*2)*.035+(B.rock||0)*.112);
 dot(1,8,24,'#062b3178',5.5);c.drawImage(buit,-28,-15.4+Math.sin(t*2)*.82,56,30);
 if(atPier())bayFrog(39,1+2*Math.sin(4*t),36,1);else if(bridge.loc==='boat')bayFrog(12,-4,25);dot(1,10,16,'#fff9cead',1.25);c.restore();
 if(pass)return;
 let u=(t*.59)%1;c.save();c.globalAlpha=.78*(1-u);c.lineWidth=2;c.strokeStyle='#fff9cd';
 dot(B.x,B.y+8,26+32*u,'#fff6b418',8+13*u);c.stroke();c.restore();
 if((guia.step==='TOCA LA NOU'||guia.step==='TORNA A LA NOU')&&(!P.visits||t-P.airSince>3.7))point(B.x,B.y+(B.y<366||vela08.rigged()||vela08.art09()?24:-26)+Math.sin(t*2)*2)
}
function releaseCanvas(){
 const id=ptr;ptr=null;
 if(id!==null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
}
function cancelPort(){if(!port)return;port.down=null;port.aim=null;if(bay)bayCancel()}
function beginLanding(){
 const h=sky,P=port;
 if(P.mode!=='air'||!h.high||h.trip)return;
 releaseCanvas();cancelPort();
 if(h.answering)h.fresh=false;
 h.raw=h.target=null;h.drag=false;h.reply=[];h.answering=false;h.wave=[];h.echo=[];h.path=[];
 if(h.swarm){h.swarm.repeat=null;h.swarm.route=[];h.swarm.drawing=false}
 h.dx=h.dy=0;P.dir=h.airDir||1;P.turn=-5;
 P.mode='land';P.level=0;P.touchdown=false;P.splash=false;
 P.tr={x:h.X-h.cam,y:h.Y,lean:h.lean,dir:P.dir};
 h.until=0;fly.hidden=false;
 note(1680,1.56,.105,0,342,true);
 note(987,.79,.05,0,523);
}
function launchSeed(){
 let P=port,h=sky;
 if(mode!=='flight'||!['land','sail'].includes(P.mode))return;
 audio();releaseCanvas();cancelPort();bayLift();surfReturn();guia.cameBack=false;
 if(P.mode==='sail'){
  const b=footprint();
  h.cam=clamp(b.x-634,0,880);
  h.X=b.x-103;h.Y=Math.max(233,b.y-119);h.lean=0;
  P.tr={x:h.X-h.cam,y:h.Y,lean:0,dir:P.dir};
 }
 h.airDir=P.dir;P.mode='rise';P.splash=false;P.turn=-5;P.cascade=[];
 P.vx=P.vy=P.waveForce=P.heave=P.bob=P.angle=P.spin=0;P.falls=[];P.tad=0;
 P.leaves.forEach(d=>{d.ready=1;d.bend=d.v=0});
 fly.hidden=true;
 note(380,1.34,.14,0,1734,true);note(392,.72,.066,0,1174);note(784,.5,.049,.12,1568);
}
// Chromium can suppress click on a quick tap following a drag. A captured
// pointerup and a keyboard click are independent ways to activate the control.
function flightButton(button,act){
 let held=null;
 button.onpointerdown=e=>{
  if(e.button!==0||held!==null)return;
  held=e.pointerId;button.setPointerCapture(held)
 };
 button.onpointerup=e=>{
  if(e.pointerId!==held)return;
  held=null;
  const r=button.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)act()
 };
 button.onlostpointercapture=button.onpointercancel=e=>{if(held===e.pointerId)held=null};
 button.onclick=e=>{if(e.detail===0)act()}
}
flightButton(fly,launchSeed);
flightButton(back,back.onclick);
function advancePort(dt){
 const P=port,h=sky,landing=P.mode==='land';
 P.level=clamp(P.level+dt*(landing?1/2.83:-1/2.35),0,1);
 if(landing&&P.level>.853&&!P.splash){
  P.splash=true;
  ploc(345,1);splash(P.x,P.y,25,180);
 }
 if(!landing&&P.level<.86&&!P.splash){
  P.splash=true;ploc(558,.55);splash(P.x,P.y,14,145)
 }
 tickSpray(dt);
 if(landing&&P.level===1){
  P.mode='sail';P.visits++;P.first=t;guiaWin();P.marked=t;P.aim=null;
  P.bob=2;P.heave=-29;P.spin=-.07;P.guide=0;P.watched=false;
  P.trail=[{...footprint(),col:'#fff7b2'}];P.lastTrail=t;
  P.foam=[];P.ripples=[];P.snail.dash=0;P.snail.dx=0;
  ripple(P.x,P.y,158,false);
  if(bay.place!=='lake'){bayLanded();return}
  tip(P.visits===1?'TOCA L’AIGUA PER NAVEGAR':'TORNAM A LA BARCA!',2.65);
 }else if(!landing&&P.level===0){
  P.mode='air';P.airSince=t;P.spray=[];P.ripples=[];P.foam=[];
  h.startAt=t;h.canHint=true;h.until=0;h.raw=null;h.dx=h.dy=0;h.target=null;h.drag=false;
  h.flyX=h.X+100;h.flyY=h.Y-139;
  if(h.swarm)h.swarm.fire.forEach((f,i)=>{f.x=h.X+Math.cos(i)*53;f.y=h.Y-52});
  h.swallow=ptr!==null;
  if(bay.place!=='lake')tip('ON HEM DEIXAT LA NOU?',2.6);
  else if(P.visits&&P.trail.length>8)tip('MIRA EL CAMÍ QUE HAS FET!',2.85);
 }
}
function ploc(f,k=1){
 note(f,.33,.13*k,0,f*1.72);note(f*.84,.20,.062*k,.107,f*1.55);
 note(1300,.51,.155*k,.02,372,true)
}
function splash(x,y,n,power){
 const P=port;
 for(let i=0;i<n;i++){
   let ang=pi*(.15+.7*R()),v=power*(.35+.65*R());
   P.spray.push({x:x+(R()-.5)*36,y,dx:v*Math.cos(ang)*1.45,dy:-v*Math.sin(ang)*1.35,
      floor:y+R()*28,age:0,r:1+3.8*R()})
 }
 if(P.spray.length>185)P.spray.splice(0,P.spray.length-185)
}
function tickSpray(dt){
 const P=port;
 for(let p of P.spray){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=612*dt;p.age+=dt}
 P.spray=P.spray.filter(p=>p.y<p.floor&&p.age<1.6)
}
function ripple(x,y,size,push,power=1){
 const P=port;
 P.ripples.push({x,y,size,energy:power,age:0,push,hit:false});
 if(P.ripples.length>25)P.ripples.shift()
}
function leafGeometry(d){
 let bend=d.bend+Math.sin(t*2.35+d.x)*.012,ang=bend*.194;
 let L=721,K=169;
 return {x:d.x+d.dir*((Math.cos(ang)-1)*L+K*Math.sin(ang)),
         y:d.baseY+Math.sin(ang)*L+K*(1-Math.cos(ang)),a:ang*d.dir}
}
function hitDrop(X,Y){
 return port.leaves.find(d=>{
   let g=leafGeometry(d);
   return d.ready>.82&&((X-g.x)/76)**2+((Y-g.y-38)/85)**2<=1
 })
}
function releaseDrop(d,amount){
 const p=port,g=leafGeometry(d),v=clamp(amount,.19,1);
 p.falls.push({x:g.x,y:g.y+38,v:0,base:clamp(p.y+12,462,618),amp:v});
 d.ready=-.52;d.v=-3.6*v;d.bend=Math.max(d.bend,.22);
 p.marked=t;
 note(950,.34,.075,0,467)
}
function waterGoal(px,py){
 return {x:clamp(px,133,1805),y:clamp(py,406,639)}
}
function portInput(p){
 let P=port;if(P.mode==='air')return false;
 if(P.mode!=='sail'){P.down={kind:'ignore'};return true}
 if(bay.place!=='lake'||bay.travel)return bayInput(p);
 bay.approach=false;
 if(vela08.input(p))return true;
 const X=p.x+P.cam,Y=p.y,leaf=hitDrop(X,Y),s=P.snail;
 let kind=leaf?'leaf':'water';
 let dx=(X-P.x)*P.dir,dy=Y-P.y;
 let w=boatWidth(P.y);
 if(dx>-.49*w&&dx<.28*w&&dy>-.965*w&&dy<-.624*w)kind='seed';
 else if(bayNearDoor(X,Y))kind='door';
 else if(!leaf&&surfHit(X,Y))kind='surf';
 else if(Math.abs(dx)<w*.41&&dy<-5&&dy>-.58*w)kind='grip';
 else if(!leaf&&dist(X-s.x,Y-s.y+58)<83)kind='snail'
 P.down={x:X,y:Y,kind,leaf:kind==='leaf'?leaf:null,p,offX:0,offY:0};
 if(kind==='grip'||kind==='seed'){P.down.offX=P.x-X;P.down.offY=P.y-Y}
 if(kind!=='snail')P.aim=null;
 P.marked=t;P.guide=Math.max(P.guide,1);sky.until=0;
 return true
}
function portMove(p){
 if(port.mode==='air')return false;
 if(port.mode==='sail'&&(bay.place!=='lake'||bay.travel))return bayMove(p);
 if(port.down&&port.mode==='sail'){
  const d=port.down;d.p=p;
  if(d.kind==='seed'&&d.y-p.y>87&&Math.abs(d.x-port.cam-p.x)<96)launchSeed();
 }
 return true
}
function portRelease(p){
 let P=port;if(P.mode==='air')return false;
 if(P.mode==='sail'&&(bay.place!=='lake'||bay.travel))return bayRelease(p);
 let h=P.down;P.down=null;
 if(!h||P.mode!=='sail'||h.kind==='ignore')return true;
 if(vela08.release(h,p))return true;
 if((h.kind==='door'&&move<32)||(move>19&&bayNearDoor(p.x+P.cam,p.y)&&h.kind!=='leaf'&&h.kind!=='seed')){bayApproach();return true}
 if(move<28&&h.kind==='surf'){guiaDone();surfTap();return true}
 if(h.kind==='leaf'){guiaDone();releaseDrop(h.leaf,(p.y-h.y)/147);return true}
 if(move<28&&h.kind==='seed'){launchSeed();return true}
 if(move<32&&h.kind==='snail'){guiaDone();snailRide();return true}
 if(move<28&&h.kind==='grip'){guiaDone();P.heave=-64;ploc(477,.6);splash(P.x,P.y,11,115);P.aim=null;return true}
 if(move<28){
  if(h.kind==='water'&&h.y>=390)guiaDone();
  P.aim=waterGoal(h.x,h.y);
  ripple(P.aim.x,P.aim.y,74,false);ploc(360,.33);
 }else P.aim=null;
 return true
}
function snailRide(){
 const P=port,s=P.snail;
 s.face=s.x>P.x?-1:1;
 if(Math.abs(s.x-P.x)<210)s.face=s.x>1080?-1:1;
 s.home=s.face===1?1840:238;
 s.start=t;s.dash=1;s.seen=true;
 P.tadStart=t;P.tad=8.5;P.borrowed++;
 P.guide=3;tip('ELS CAPGROSSOS ENS AJUDEN!',2.65);
 note(326,.29,.097,0,657);note(587,.32,.076,.17,1024);splash(s.x,s.y,18,139)
}
function snailStep(dt){
 const P=port,s=P.snail;
 if(!s.seen&&!s.dash&&t-P.first>3.7){
   s.dash=1;s.home=252;s.start=t;s.face=-1;
 }
 let d=s.home-s.x;
 let cruise=s.seen?417:299;
 const speed=s.dash?clamp(d*3,-cruise,cruise):0;
 s.dx=soft(s.dx,speed,5,dt);
 s.x=clamp(s.x+s.dx*dt,114,2046);
 if(Math.abs(s.dx)>40)s.face=Math.sign(s.dx);
 if(Math.abs(d)<12&&s.dash){
   s.dash=0;s.start=t;s.dx=0;s.seen=true;
 }
 if(!s.dash&&t-s.start>5&&s.seen){
  s.home=s.x<1080?1840:242;s.dash=1;s.start=t
 }
 let near=Math.abs(P.x-s.x);
 const avoid=near<252?clamp((252-near)/102,0,1):0;
 if(avoid>.01&&!s.lane)s.lane=P.y<493?634:407;
 if(avoid<.01)s.lane=0;
 s.y=soft(s.y,mix(474+12*Math.sin(t*2),s.lane,avoid),8,dt);
 P.tad=Math.max(0,P.tad-dt);
 if(Math.abs(s.dx)>70&&(!s.sea||t-s.sea>.058)){
   foam(s.x-40*s.face,s.y,s.face,1,1);s.sea=t
 }
 // A passing visitor makes a small, touchable ripple before the child
 // touches it. It never replaces a clue that is already being followed.
 if(!P.watched&&!P.borrowed&&!guia.guests&&ptr===null&&!bay.approach&&
    Math.abs(s.x-P.x)<530&&s.x-P.cam>86&&s.x-P.cam<1194&&
    (guia.age<3.6||guia.age>9.6)){
   P.watched=true;s.waveAt=t
 }
}
function foam(px,py,dir,power,small=0){
 const P=port;
 for(let a of [-1,1]){
  P.foam.push({x:px,y:py+a*(small?5:12),age:0,dx:-dir*(24+R()*51)*power,dy:a*(12+R()*23),
    size:1+R()*3,power,small})
 }
 if(P.foam.length>136)P.foam.splice(0,8)
}
function updateSea(dt){
 const P=port;
 for(let d of P.leaves){
  const cmd=P.down?.leaf===d?clamp((P.down.p.y-P.down.y)/145+.1,.12,1):0;
  d.v+=((cmd-d.bend)*144-d.v*(cmd?17:8.4))*dt;d.bend+=d.v*dt;
  d.ready=Math.min(1,d.ready+dt*.88)
 }
 for(let q of P.falls){
  q.v+=1460*dt;q.y+=q.v*dt;
  if(q.y>=q.base){
    ripple(q.x,q.base,825,true,q.amp);splash(q.x,q.base,39,275);ploc(269,1.22);P.dropCount++;if(bridge.loc==='boat'&&!frog.jump&&frog.state!=='nose')jumpTo('swim',P.x-134*P.dir,P.y+45);
    note(630,.81,.19,.015,162,true);
  }
 }
 P.falls=P.falls.filter(d=>d.y<d.base);
 for(let r of P.ripples){
   r.age+=dt;
   if(!r.push||r.hit)continue;
   const d=dist(P.x-r.x,(P.y-r.y)*2.1);
   if(d<r.age*596+56&&d<r.size+58){
     r.hit=true;
     const a=(.72+.48*r.energy)*clamp(1-d/1140,.25,1);
     let dir=Math.abs(P.x-r.x)<16?P.dir:Math.sign(P.x-r.x);
     if(P.x<235)dir=1;if(P.x>1925)dir=-1;
     P.waveForce=dir*620*a;P.heave=-308*a;P.spin=-.7*a*dir;
     P.surf++;P.lastSurf=t;splash(P.x,P.y,27,186);note(690,.64,.094,0,1150)
   }
 }
 P.ripples=P.ripples.filter(r=>r.age<(r.push?1.44:.91));
 for(let q of P.foam){q.age+=dt;q.x+=q.dx*dt;q.y+=q.dy*dt}
 P.foam=P.foam.filter(p=>p.age<1.17);
 tickSpray(dt);
}
function surfaceFlow(dt){
 const P=port,g=P.down;
 if(g&&g.kind!=='ignore'&&g.kind!=='rig'&&g.kind!=='fan'&&g.kind!=='leaf'&&g.kind!=='door'){
   if(move>27||g.kind==='water'&&t-at>.2)P.aim=waterGoal(g.p.x+P.cam+g.offX,g.p.y+g.offY);
 }
 let a=P.aim;
 const ax=a?a.x-P.x:0,ay=a?a.y-P.y:0;
 const bonus=P.tad>.01?1.49:1;
 const sail=vela08.force(),speed=Math.min(835,402*bonus*(1+sail)),pull=3+2.35*sail;
 const stretch=1/Math.max(1,dist(ax*pull/speed,ay*3.4/246));
 const targetVx=a?ax*pull*stretch:0,targetVy=a?ay*3.4*stretch:0;
 const old=P.vx;
 P.vx=soft(P.vx,targetVx,a?5.1:3.85,dt);
 P.vy=soft(P.vy,targetVy,a?5.5:4.7,dt);
 P.waveForce=soft(P.waveForce,0,g?4.7:2.33,dt);
 const speedX=P.vx+P.waveForce;
 const turn=Math.sign(speedX);
 if(turn!==P.dir&&Math.abs(speedX)>90&&t-P.turn>.27){
   P.dir=turn;P.turn=t;P.spin=-.34*turn;
   splash(P.x,P.y,10,90)
 }
 let nx=P.x+speedX*dt,ny=P.y+P.vy*dt;
 if(nx<133||nx>1805){P.waveForce*=-.19;P.vx*=-.14}
 P.x=clamp(nx,133,1805);P.y=clamp(ny,406,639);
 const nearPier=clamp((239-Math.abs(P.x-1156))/58,0,1);
 if(P.y<408+nearPier*14)P.y=408+nearPier*14;
 if(a&&!g&&dist(ax,ay)<14)P.aim=null;
 const desired=clamp(-.000084*(P.vx-old)/dt,-.14,.14)-speedX*.00007;
 P.spin+=((desired-P.angle)*71-P.spin*8.2)*dt;
 P.angle+=P.spin*dt;
 P.heave+=(-P.bob*44-4.25*P.heave)*dt;P.bob+=P.heave*dt;
 P.cam=clamp(soft(P.cam,clamp(P.x-640,0,880),4.4,dt),0,880);
 const V=dist(speedX,P.vy);
 if(!guia.navigated&&V>35&&dist(P.x-berth.x,P.y-berth.y)>84){
   guia.navigated=true;guiaWin()
 }
 if(V>48){
   if(t-P.marked>.035){
    P.marked=t;foam(P.x-65*P.dir,P.y+1,P.dir,clamp(V/433,.34,1.5));
   }
   if(t-P.soundAt>.42){
     note(990,.55,.033*clamp(V/318,.3,1.4),0,491,true);P.soundAt=t
   }
   if(t-P.lastTrail>.076){
     let pos=footprint(),prev=P.trail.at(-1),cols=sky.colors.length?sky.colors:sky.tune;
     if(!prev||dist(prev.x-pos.x,prev.y-pos.y)>1.3){
       P.trail.push({...pos,col:cols.length?bells[cols[Math.floor(P.waterTime*3)%cols.length]].col:'#fff6b8'});
       if(P.trail.length>170)P.trail.shift()
     }
     P.lastTrail=t
   }
 }
 if(!P.passed&&P.x>1784&&P.y<574){
   P.passed=true;P.whoosh=t;P.heave=-99;P.spin=.6;
   let a=sky.colors.length?sky.colors:sky.tune.length?sky.tune:[1,0,2];
   P.cascade=a.map((j,i)=>({at:t+.12+i*.32,j}));
   tip(sky.tune.length?'LA CASCADA ET TORNA LA CANÇÓ!':'SENTS LES GOTES?',2.9)
 }
 if(P.x<1558)P.passed=false;
 if(P.cascade?.length&&P.cascade[0].at<t){
    let {j}=P.cascade.shift();P.waterTone=j;P.waterNote=t;
    ploc(bells[j].tone*.68,.66);
    note(bells[j].tone,.6,.1);splash(1860,419,20,216);ripple(1860,420,135,false)
 }
}
function portTick(dt){
 const P=port;
 if(P.mode!=='sail'){advancePort(dt);return}
 if(bay.travel||bay.place!=='lake'){bayTick(dt);return}
 P.waterTime+=dt;
 updateSea(dt);vela08.tick(dt);surfaceFlow(dt);snailStep(dt);surfTick(dt);bayLake(dt);
 if(bay.travel||bay.approach||bay.doorHelp>t)return;
 if(P.guide!==4&&t-P.first>13&&t>sky.until+.6&&!P.down){
  tip('TOCA LA LLAVOR PER VOLAR',3.3);P.guide=4
 }
 if(P.guide<2&&t-P.first>3.4&&t>sky.until+.4&&!P.down&&!P.dropCount){
   tip('ESTIRA LA GOTA I AMOLLA-LA',3.65);P.guide=2
 }
}
function boatWidth(y){return 206+.254*(y-406)}
function glint(x,y,r){
 c.save();glow(x,y,r*1.58,'#fffaae');dot(x,y,r*.2,'#fff',r);dot(x,y,r,'#fff',r*.18);c.restore()
}
function ovalLine(x,y,w,h,clr,line=2){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.strokeStyle=clr;c.lineWidth=line;c.stroke()
}
function beadWater(x,y,r,stretch=1){
 c.save();c.translate(x,y);c.scale(1,stretch);
 let g=c.createRadialGradient(-r*.31,-r*.36,0,0,0,r);
 g.addColorStop(0,'#ffffff8e');g.addColorStop(.24,'#99ecff80');g.addColorStop(.52,'#4297ba92');
 g.addColorStop(.72,'#05537cb8');g.addColorStop(.81,'#7cf4fbea');g.addColorStop(.95,'#fff4c4e8');g.addColorStop(1,'#eca854');
 dot(0,0,r,g);dot(-r*.33,-r*.43,r*.204,'#fff',.13*r);dot(-r*.56,-r*.18,.069*r,'white');
 c.strokeStyle='#fffbdd';c.lineWidth=r*.046;c.beginPath();c.arc(0,0,.787*r,.25,1.64);c.stroke();
 c.restore()
}
function hangingLeaf(d){
 const q=leafGeometry(d),w=745,h=w/2;
 c.save();c.translate(q.x,q.y);c.rotate(q.a);c.scale(d.dir,1);
 c.drawImage(fulla,-w*.967,-h*.514,w,h);
 c.restore();
 const r=39*ease(d.ready);
 if(r>0){
  const v=1+Math.max(0,d.bend)*.32;
  c.save();
  c.translate(q.x,q.y+r*v-2);
  c.beginPath();c.ellipse(0,0,r,r*v,0,0,pi*2);c.clip();c.scale(-1,-1);
  c.drawImage(shore,q.x-65,197,130,130,-r,-r*v,r*2,r*2*v);
  c.restore();
  beadWater(q.x,q.y+r*v-2,r,v);
  glint(q.x+r*.65,q.y+r*.49,r*(.18+.16*Math.cos(t*3)**2));
  if(!port.dropCount&&d.ready>=1){
   c.save();c.globalAlpha=.83;
   caret(q.x,q.y+r*v+r+13+4*Math.sin(t*4),pi,11);c.restore()
  }
 }
}
function waterSparkle(){
 const P=port;
 for(let i=0;i<116;i++){
  const X=(i*839)%2160+Math.sin(t*1.13+i*5)*11,Y=409+((121*i)%304)+Math.cos(t*2+i)*2;
  if(X<P.cam-5||X>P.cam+1285)continue;
  const u=Math.sin(i*37+t*(1.15+.067*(i%9)));
  if(u<-.7)continue;
  c.save();c.globalAlpha=.16+.18*u;
  dot(X,Y,7+5*Math.sin(i),i%2?'#ffffdd':'#bafff9',.94);
  if(u>.84&&i%3===0){c.globalAlpha=(u-.84)*5;glint(X,Y,3+i%6)}
  c.restore()
 }
 // Air bubbles continually rise where the trickle enters the pool.
 for(let i=0;i<48;i++){
  let a=(t*(.68+.037*(i%8))+i*.3819)%1;
  c.save();c.globalAlpha=.61*Math.sin(pi*a);
  const x=1903+Math.sin(i*39)*94-a*36,y=317+68*a+19*Math.sin(i*49);
  dot(x,y,1.2+i%4,'#e1fff8',1.8+i%6);c.restore()
 }
 if(t-P.waterNote<.54){
   const q=(t-P.waterNote)/.54,j=P.waterTone;
   c.save();c.globalAlpha=1-q;glow(1860,386,102,bells[j].col);
   c.font='bold 54px Georgia';c.fillStyle=bells[j].col;c.strokeStyle='#194458';c.lineWidth=3;
   c.strokeText('♪',1817-48*q,367-85*q);c.fillText('♪',1817-48*q,367-85*q);c.restore()
 }
}
function waveRings(){
 for(let r of port.ripples){
  let q=r.age/(r.push?1.44:.91);
  for(let i=0;i<3;i++){
    let u=q-i*(r.push?.044:.13);if(u<=0)continue;
    let a=r.push?u*r.size:r.size*ease(u),b=a*(r.push?.48:.31);
    c.save();c.globalAlpha=(1-u)*.87;
    if(r.push&&!i){
      ovalLine(r.x,r.y+4,a,b,'#0262819e',15);
      ovalLine(r.x,r.y,a,b,'#8effefdd',12);
      for(let j=0;j<52;j++){
        let angle=j*2*pi/52;
        dot(r.x+a*Math.cos(angle),r.y+b*Math.sin(angle)+3*Math.sin(j+t*17),2+j%7,'#fffdeb',2.4)
      }
    }
    ovalLine(r.x,r.y,a,b,'#ffffe9',i?1.8:3.6);c.restore()
  }
 }
 for(let q of port.foam){
   c.save();c.globalAlpha=(1-q.age/1.17)*.81;
   let p=q.age*.6+1;
   let seq=sky.colors.length?sky.colors:sky.tune;
   let hue=seq.length&&!q.small?bells[seq[Math.floor((t-q.age)*3)%seq.length]].col:'#edffff';
   dot(q.x,q.y,q.size*p*1.35,hue,q.size*p*.79);c.restore()
 }
}
function drawSpray(){
 for(let q of port.spray){
  c.save();c.globalAlpha=clamp(1.25-q.age,0,1);
  dot(q.x,q.y,q.r+.7,'#37cee3ce',q.r*1.23);dot(q.x-.38,q.y-.24,q.r,'#fffde7',q.r*1.18);c.restore()
 }
}
function keepAfloat(img,px,py,w,h,waterline,face,ang,speed){
 c.save();c.translate(px,py);
 let d=w*.41;
 dot(0,6,d*.96,'#04352f69',w*.061);
 ovalLine(0,4,d*1.16,w*.075,'#e3fffaa4',1.66);
 c.save();c.scale(face,1);
 // Reflections are drawn as separate ribbons that follow the surface ripples.
 for(let n=0;n<11;n++){
  let f=n/11;
  c.globalAlpha=.42*(1-f);
  let u=(3+f*10)*Math.sin(t*4+f*21+px*.16);
  let sy=img.height*(waterline-.036*(n+1));
  c.drawImage(img,0,sy,img.width,img.height*.036,-w/2+u,n*.023*h+4,w,h*.024)
 }
 c.restore();
 c.save();c.beginPath();c.rect(-w,-h*1.25,w*2,h*1.25+3);c.clip();
 c.rotate(ang);c.scale(face,1);
 if(img!==nou||!amic.boat(w,h,waterline))c.drawImage(img,-w/2,-h*waterline,w,h);c.restore();
 c.lineCap='round';
 for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(-d*.88,0);c.bezierCurveTo(-d*.62,10+i*2,d*.48,6+i*3,d*.81,-1+i*3);
   c.strokeStyle=i===0?'#229999c4':'#fffde596';c.lineWidth=i?1:4;c.stroke()
 }
 if(speed>20){
  c.save();c.scale(face,1);c.globalAlpha=clamp(speed/322,0,.91);
  for(let i=0;i<14;i++){
   const k=(i/14+t*1.53)%1;
   dot(d*(.66-.98*k),5-12*Math.sin(k*pi)+3*Math.cos(i),2+6*k,'#fcfff8',2+2*Math.sin(i+t))
  }
  c.restore()
 }
 c.restore()
}
function tadpole(px,py,dir,i,scale){
 const u=Math.sin(t*16+i*2.7);
 c.save();c.translate(px,py);c.scale(dir*scale,scale);
 c.lineWidth=2;
 c.beginPath();c.moveTo(-7,-6);c.quadraticCurveTo(-24,9*u,-44,-10*u);c.quadraticCurveTo(-32,11*u+15,-6,6);
 c.fillStyle='#336268bc';c.strokeStyle='#bbffe57a';c.fill();c.stroke();
 let g=c.createRadialGradient(2,-5,1,1,-1,18);g.addColorStop(0,'#8a9b70');g.addColorStop(.5,'#34564a');g.addColorStop(1,'#082c3d');
 dot(0,0,15,g,11);dot(5,-3,6,'#ffe9b9');dot(7,-3.3,4,'#142d3c');dot(8,-5,1.4,'white');
 dot(-3,-8,3,'#e4fff5',1);c.restore()
}
function littleCrew(){
 const P=port,s=P.snail;
 const mobile=P.tad>0?ease((t-P.tadStart)/1.16)*ease(P.tad/1.34):0;
 for(let i=0;i<3;i++){
   let x=s.x-s.face*(49+36*i),y=s.y+21+12*Math.sin(t*6+i);
   let tx=P.x-P.dir*(80+32*i),ty=P.y+15+Math.sin(i*2.73+t*7)*16;
   let a=i===2?0:mobile;
   tadpole(mix(x,tx,a),mix(y,ty,a),a>.5?P.dir:s.face,i,.86+.13*i)
 }
 const q=Math.sin(t*3+s.x*.026);
 keepAfloat(cargol,s.x,s.y+q*3,147,147,.914,s.face,q*.044-.00012*s.dx,Math.abs(s.dx));
 if(!P.borrowed&&t-s.waveAt<2.1&&ptr===null&&(guia.age<3.6||guia.age>9.6)){
   c.save();
   for(let j=0;j<2;j++){
     const a=clamp((t-s.waveAt-.64*j)/1.44,0,1);
     c.globalAlpha=Math.sin(pi*a);
     ovalLine(s.x,s.y-4,38+65*a,9+25*a,'#155073aa',6);
     ovalLine(s.x,s.y-5,38+65*a,9+25*a,'#fffae5',3);
     glint(s.x+6,s.y-119-20*a,13);
   }
   c.restore()
 }
 if(!P.borrowed&&Math.abs(s.dx)<58&&t-P.first>4){
   glint(s.x+6,s.y-121+Math.sin(t*3)*4,9)
 }
}
function occupiedBoat(px,py,ang){
 const P=port,w=boatWidth(P.y),turn=clamp((t-P.turn)/.31,0,1);
 const Y=py+P.bob+3*Math.sin(3*t)+6*Math.sin(pi*turn);
 if(surfing())drawSoloBoat(px,Y,w,ang);
 else if(turn<.68)keepAfloat(front,px,Y,w*.917,w*.981,.925,P.dir,ang*.5,Math.abs(P.vx+P.waveForce));
 else keepAfloat(nou,px,Y,w,w,.941,P.dir,ang+.016*Math.sin(t*2.26),Math.abs(P.vx+P.waveForce));
 // Coloured notes from the garden also ride on the seed's sail.
 let song=sky.colors.length?sky.colors:sky.tune;
 if(song.length){
  c.save();c.translate(px,Y);c.rotate(ang);
  song.forEach((j,i)=>{let a=(i-(song.length-1)/2)*16;bead(a-P.dir*w*.066,-w*.781+a*a*.0015,j,5)});
  c.restore()
 }
}
// No force or collisions: a ring invites the first tap, then the
// reflections flow gently towards the fall without revealing the chamber.
function streamCue(){
 const P=port;
 if(guia.zone!=='lake'||P.mode!=='sail'||bay.travel||ptr!==null||guia.age<3.6)return;
 const step=guia.step;
 const water=step==='TOCA L’AIGUA',towards=step==='MOU LA BARCA'||step==='TOCA LA CASCADA';
 if(!water&&!towards)return;
 const k=guia.age-3.6;
 c.save();
 if(water){
   const X=guia.row[1]+P.cam,Y=guia.row[2];
   for(let j=0;j<3;j++){
     const a=((k+j*.58)%2.4)/2.4;
     c.globalAlpha=ease(k*2)*Math.sin(a*pi);
     ovalLine(X,Y,8+52*a,5+19*a,'#07527c96',5);
     ovalLine(X,Y-1,8+52*a,5+19*a,'#fffada',2.4)
   }
 }else{
   const start=P.x+86,reach=Math.min(P.cam+1260,1935)-start;
   for(let i=0;i<14;i++){
     const a=(k*.29+i/14)%1;
     const X=start+a*reach,Y=mix(P.y+32,458,a*a)+15*Math.sin(6*a+t*1.6)+8*Math.sin(i);
     c.globalAlpha=ease(k)*Math.sin(a*pi)*.93;
     c.save();c.translate(X,Y);c.rotate(-.27*a);
     dot(0,0,9+i%3*3,'#ecffff',2.4);dot(9,0,3.8,'#fff7a6',3);
     if(i%4===0)glint(10,0,7);c.restore()
   }
 }
 c.restore()
}
function waterLife(){
 const P=port;
 waterSparkle();waveRings();
 if(P.snail.y<P.y)littleCrew();
 for(let d of P.leaves)hangingLeaf(d);
 for(let d of P.falls)beadWater(d.x,d.y,37,1+Math.sin(t*19)*.062);
 if(P.aim){
  let a=P.aim;
  c.save();c.globalAlpha=.69;
  ovalLine(a.x,a.y,18,8,'#fffde2',2);dot(a.x,a.y,4,'#fffae7');c.restore()
 }
}
function afloat(){
 const P=port;
 c.save();c.translate(-P.cam,0);
 c.drawImage(shore,0,0,2160,720);
 visitaDraw(false);vela08.spinner();waterLife();streamCue();drawLure();surfDraw();
 vela08.rig();
 occupiedBoat(P.x,P.y,P.angle);surfDraw(true);
 if(P.snail.y>=P.y)littleCrew();
 frogDraw();drawSpray();vela08.hints();c.restore();

}
// The same hull stays in focus as the horizon moves from the footprint to water level.
function changeHeight(){
 const P=port,h=sky,b=footprint(),k=P.level,tr=P.tr;
 let q=ease((k-.13)/.69);
 let wx=mix(b.x-h.cam,P.x-P.cam,q),wy=mix(b.y,P.y,q);
 const fade=ease((k-.396)/.206);
 if(fade<1){
  const z=1+2.32*ease((k-.09)/.73);
  c.save();c.translate(wx,wy);c.scale(z,z);c.translate(h.cam-b.x,-b.y);
  airWorld(true);c.restore()
 }
 if(fade>0){
   const z=1+.205*(1-q);
   c.save();c.translate(wx,wy);c.scale(z,z);c.translate(-P.x,-P.y);
   c.globalAlpha=fade;c.drawImage(shore,0,0,2160,720);
   if(k>.59){c.globalAlpha=ease((k-.59)/.32);waterLife()}
   c.restore()
 }
 if(fade>0&&fade<1){
  c.save();c.globalAlpha=.72*Math.sin(pi*fade);
  glow(wx,wy-118,893,'#fff6cdef');
  for(let i=0;i<33;i++){
   let f=154+15*i;
   glint(wx+f*Math.sin(i*17),wy+f*.7*Math.cos(i*17)-220*fade,5+(i%11))
  }
  c.restore()
 }
 const w=boatWidth(P.y),hw=mix(56,w*.92,q);
 if(vela08.art09()&&bay.place==='lake'&&k<.42){
   c.save();c.globalAlpha=1-ease((k-.15)/.27)
   c.translate(wx,wy+9*(1-q));c.scale(hw/56,hw/56)
   vela08.miniature({x:0,y:0});c.restore()
 }
 if(k<.852){
   keepAfloat(buit,wx,wy+9*(1-q),hw,hw*.435,.806,1,.19*(1-q)+Math.sin(t*3)*.016,0);
   let r=ease(k/.855),dir=tr.dir;
   let X=mix(tr.x,wx-3*dir,r)+52*Math.sin(r*pi)*dir;
   let Y=mix(tr.y,wy-w*.10,r)-152*Math.sin(r*pi);
   let a=mix(tr.lean,0,r)+.108*Math.sin(2*pi*r);
   flyPair(X,Y,mix(.81,w*.00421,r),a,0,dir)
 }else{
   occupiedBoat(wx,wy+9*Math.sin((k-.852)/.148*pi),.04*Math.sin((k-.852)/.148*2*pi))
 }
 if(k>.58&&P.snail.y>=P.y){c.save();c.translate(-P.cam,0);c.globalAlpha=ease((k-.58)/.32);littleCrew();c.restore()}
 if(k>.6){c.save();c.translate(-P.cam,0);drawSpray();c.restore()}
 // Luminous spray at waterline masks the change from hanging to seated pose.
 const flash=clamp(1-Math.abs(k-.852)/.085,0,1);
 if(flash>0){
   c.save();c.globalAlpha=ease(flash);
   glow(wx,wy-w*.43,215,'#fffdebd8');
   for(let i=0;i<23;i++){
    let a=i*2.4;glint(wx+Math.cos(a)*w*.48*flash,wy-44+Math.sin(a)*82*flash,5+i%6)
   }
   c.restore()
 }
}
function portScene(){
 if(port.mode==='sail'){
  if(bay.travel||bay.place!=='lake')bayPaint();
  else afloat()
 }else if(bay.place!=='lake')bayFlight();else changeHeight();
 baySnapshot();
}

