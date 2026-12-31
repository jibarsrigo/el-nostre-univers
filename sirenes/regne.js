'use strict';
(()=>{
const port=window.frameElement?.sirenesPort;
if(!port)return;
if(typeof raw!=='object'||getComputedStyle(document.documentElement).getPropertyValue('--enu-sirenes').trim()!=='si01'){port.failed();return}
document.querySelector('#retorn').hidden=true;
document.querySelector('main').hidden=false;
const life=new AbortController(),{signal}=life;
const art={}, $=s=>document.querySelector(s), canvas=$('main canvas'),W=1024,H=576;let c=canvas.getContext('2d',{alpha:false});
const {sin,cos,hypot,min,max,abs,atan2,PI,sqrt,exp,pow}=Math,TAU=2*PI;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)),mix=(a,b,u)=>a+(b-a)*u,smooth=t=>(t=clamp(t),t*t*(3-2*t)),dist=(p,q)=>hypot(q.x-p.x,q.y-p.y),P=(x,y)=>({x,y}),blend=(a,b,u)=>P(mix(a.x,b.x,u),mix(a.y,b.y,u)),turn=(x,y,a)=>P(cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y),near=(p,x,y,r)=>hypot(p.x-x,p.y-y)<r;
const plate=(w,h)=>{let o=document.createElement('canvas');o.width=w;o.height=h;return o};
const saves=f=>{c.save();f();c.restore()},at=(x,y,r,k,f)=>saves(()=>{c.translate(x,y);c.rotate(r);c.scale(k,k);f()}),shape=(path,fill,stroke,w=1)=>{let p=new Path2D(path);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}};
function oval(x,y,a,b,f,s,w=1,r=0){c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),r,0,TAU);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function grad(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
const lin=(x,y,xx,yy,...co)=>grad(c.createLinearGradient(x,y,xx,yy),co),rad=(x,y,r,...co)=>grad(c.createRadialGradient(x,y,0,x,y,r),co);
function clip(path){c.clip(new Path2D(path))}
function draw(i,x,y,w,h=w*i.height/i.width){c.drawImage(i,x,y,w,h)}
function glow(x,y,r,color='#fff9ab99'){oval(x,y,r,r,rad(x,y,r,color,'#fff6b100'))}
function shine(x,y,r){at(x,y,0,r,()=>shape('M0 -1Q.07 -.06 .78 0Q.06 .09 0 1Q-.06 .07 -.78 0Q-.08 -.08 0 -1','#fffed7'))}
function shade(x,y,r,a=.26){saves(()=>{c.globalAlpha*=a;c.translate(x,y);c.scale(1,.22);oval(0,0,r,r,rad(0,0,r,'#221635','#342e4d99','#27536700'))})}
function drawDot(x,y,r=8){glow(x,y,r*(3.25+.45*sin(t*3)));oval(x,y,r+3,r+3,'#22223b7a','#fff3b5',1);oval(x,y,r,r,'#fff')}
function bubble(x,y,r,al=1){saves(()=>{c.globalAlpha*=al;oval(x,y,r,r,grad(c.createRadialGradient(x-r*.11,y-r*.05,r*.22,x,y,r),['#9bddff07','#abeefe0a','#bdf8ff16','#8edaf76b','#e6fbffa8']),'#ccfcffa1',max(.65,.022*r));oval(x-r*.42,y-r*.64,r*.26,r*.075,'#fffefaec',null,0,-.55);oval(x-r*.7,y-r*.34,r*.067,r*.077,'white');oval(x+r*.51,y+r*.66,r*.24,r*.043,'#fffecddd',null,0,-.65)})}
function stamp(name,x,y,w,dir=1,rot=0){at(x,y,rot,1,()=>{c.scale(dir,1);let i=art[name];draw(i,-w/2,-w/2*i.height/i.width,w)})}
// El so segueix la visita. Només obrim el context amb un gest.
let ac, voice = port.sound;
function soundIcon(){
 $('#sound').setAttribute('aria-pressed',voice);
 $('#mute').setAttribute('d',voice?'M17 9q3 3 0 6M20 6q6 6 0 12':'M17 10l5 5m0-5-5 5');
}
function prime(){
 port.retry?.();
 if(!voice || document.hidden || signal.aborted)return;
 try{
  ac??=new AudioContext();
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{voice=false;soundIcon()}
}
soundIcon();
document.addEventListener('pointerdown',prime,{capture:true,signal});
$('#sound').onclick=()=>{
 voice=!voice;
 if(voice){prime()}else ac?.suspend().catch(()=>{});
 soundIcon();port.soundChanged(voice);
};
function pop(v=1,level=1){
 if(!voice||port.singing||!ac||ac.state!=='running')return;
 let n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=310*v;o.frequency.exponentialRampToValueAtTime(790*v,n+.074);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.055*level,n+.009);g.gain.exponentialRampToValueAtTime(.0001,n+.115);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+.12)
}

let t=0,born=0,scene='river',gesture=null,fx=[],invite=0,mode='free',dance=null,race=null,seat=false,help=null,last=0,step=0,tip=0,link=0,dive=0,selected=false,ball,foxJump=0,water=0,peek=0,fishX=0,fishY=0,fishS=1,mirror=0,notice=0,firstStroke=false,swirl=0;
const age=()=>t-born;
const memory={schema:'regne-prova/1',visit:{seen:false,last:'cala',pipa:false},design:{tail:0,fan:false},room:{pillow:P(406,447),lamp:P(649,406),dark:false,sleep:false,guest:false},friend:{greeting:[],replies:0}};
const room=memory.room;
function ripple(x,y){fx.push({kind:'ring',x,y,start:t,dur:.83})}
function foam(x,y,n=11,w=1){for(let i=0;i<n;i++)fx.push({kind:i%6?'b':'s',x,y,start:t,dur:.42+Math.random()*.7,dx:(Math.random()-.5)*95*w,dy:-w*(26+95*Math.random()),r:2+Math.random()*7})}
function effects(){
 for(let o of fx){let a=(t-o.start)/o.dur;if(a<0||a>=1)continue;saves(()=>{c.globalAlpha=1-a;if(o.kind==='ring'){oval(o.x,o.y,7+66*a,4+19*a,null,'#edffff',2.1);oval(o.x,o.y,5+46*a,3+13*a,null,'#aeffff',1.2)}
 else{let x=o.x+o.dx*a,y=o.y+o.dy*a;if(o.kind==='b')bubble(x,y,o.r);else shine(x,y,o.r*1.6)}})}
}
function background(name){draw(art[name],0,0,W,H)}
function waterLife(f=1){saves(()=>{c.globalAlpha=f*(gesture?.kind==='ball'?.25:1);for(let i=0;i<32;i++){let x=(i*971.3)%1030+8*sin(i+t*.52),y=590-((t*(calm?4:14+i%17)+i*101.3)%630);if(i%3===0)bubble(x,y,2+i%4,.57);else oval(x,y,1.3,1.3,'#e1fff98c')}})}
function transition(name){
 if(scene==="home")pack(true);
 nook=null;fronds=backwash=octOffer=0;secret.isHere=false;secret.f=0;if(name==='home')secret.spent=false;
 if(name==='home'||(name==='cala'&&scene!=='home'))memory.visit.last=name;
 stopHands();intent='';lesson=null;pet={x:0,y:0,tilt:0};snout=muse=0;
 gesture=null;mode='free';selected=false;link=0;race=null;dance=null;help=null;seat=false;fx=[];firstStroke=false;last=t;tip=0;dive=0;mirror=0;peek=0;invite=0;notice=0;foxJump=0;swirl=0;
 if(scene==='home'&&name!=='home')roomCache=lampCache=null;
 scene=name;born=t;if(name==='home'){beginWindow();landTide()}let river=name==='river';
 if(river){returning=memory.visit.seen;call=refSpin=0;ear=t;mirrorX=321;mirrorY=426;mirrorTarget=P(321,426);dryH=null;pressed=braced=0;readyPool()}
 $('#cala').hidden=!(river&&memory.visit.seen);
 $('#back').hidden=false;$('#sound').hidden=false;$('#skip').hidden=!river&&name!=='dive';$('#direct').hidden=!(river&&memory.visit.seen&&memory.visit.last==='home');
 let bg=$('#ambient');
 let q=bg.getContext('2d'),buf=plate(bg.width,bg.height);
 bg.style.transition=calm?'none':'opacity .4s';let image=art[({river:'riu',home:'llar'})[name]||'badia'];
 buf.getContext('2d').drawImage(image,0,0,buf.width,buf.height);
 q.clearRect(0,0,bg.width,bg.height);q.filter='blur(1.45px) brightness(.79)';q.drawImage(buf,-3,-3,bg.width+6,bg.height+6);bg.dataset.ready='1';
 hero=actor(name==='home'?530:329,name==='home'?260:225,1,0);friend=actor(name==='home'?264:684,name==='home'?236:207,name==='home'?1:-1,1);
 ball={x:509,y:410,state:'free',phase:0,hold:0};if(name==='cala'){octTime=t;memory.visit.seen=true;invite=t+4;if(memory.friend.greeting.length)invite=t+2.7;}
 if(name==='dive'){hero.x=400;hero.y=191;friend.x=575;friend.y=185}
}
function back(){if(!started||signal.aborted)return;if(scene==='home')transition('cala');else port.leave()}
$('#back').onclick=back;$('#skip').onclick=()=>transition('cala');$('#direct').onclick=()=>transition('home');$('#cala').onclick=()=>transition('cala');
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.repeat){e.preventDefault();back()}},{signal});


// Body coordinates are local to the painted pose. Positive pitch makes a dive.
// The hand, eye targets and fins all use this same root transform.
let hero,friend;
// Three-quarter poses. Original atlas coordinates, in units of 1/1024 of the height.
// Arm and fin pivots are shared between contact calculations and painting.
const turns=[
 {x:483,y:426,hip:[478,592],ankle:[355,863],cut:"M0 657H364L397 569Q479 593 569 578L593 630H1024V1060H0Z",end:"M0 638H344L359 926V1040H0Z",eyes:[[524,259,23,23],[607,244,12,20]],left:[366,541,282,573],right:[640,541,732,571],face:[548,263]},
 {x:473,y:437,hip:[462,549],ankle:[312,870],cut:"M0 641H341L389 557L407 521Q473 542 518 518L553 627H1024V1080H0Z",end:"M0 643H306L322 922V1040H0Z",eyes:[[445,268,30,35],[544,247,20,32]],left:[332,551,252,580],right:[612,555,696,578],face:[499,265]}
];
const backPalm=[[.269,.568],[.284,.655]];
function paper(img,path,negative=false){
 let el=plate(788,1024),ctx=el.getContext('2d');let mask=new Path2D(path);if(negative)mask.rect(-4,-4,1060,1060);ctx.clip(mask,negative?'evenodd':'nonzero');ctx.drawImage(img,0,0,img.width/img.height*1024,1024);return el
}
function prep(){
 for(let [i,g] of turns.entries()){
  let src=i?art.quarterb:art.quartera;
  g.rim=new Path2D(g.cut);g.top=new Path2D(g.cut);g.top.rect(-1,-1,1040,1100);g.foot=new Path2D(g.end);g.mid=new Path2D(g.cut);g.mid.addPath(g.foot);
  let arms=i?['M201 529L283 519L325 524L342 577L339 635H203Z','M610 524L740 511V630H620L600 587L592 570Z']:['M217 518H337L355 521L377 565V632H217Z','M650 516L798 506V630H642L621 564Z'];
  let bend=i?'M552 543Q538 506 578 492L619 508L743 507V642H600Z':'M603 552Q586 513 634 495L660 505L791 490V642H668Z';
  g.shareArm=picPaper(src,bend);g.shareBody=picPaper(src,arms[0]+' '+bend,true);
  g.parts=arms.map(p=>paper(src,p));g.body=paper(src,arms.join(' '),true);g.variants=[src];
  if(!i)for(let k=1;k<=3;k++){let b=plate(493,640),ct=b.getContext('2d');ct.filter='hue-rotate('+[0,66,-108,113][k]+'deg)';ct.drawImage(src,0,0,493,640);g.variants.push(b)}
 }
}
function armPoint(a,side){
 let g=turns[a.id],[x,y,u,v]=side?g.right:g.left,r=turn(u-x,v-y,armBend(a,side));return [(x+r.x-g.x)/1024,(y+r.y-g.y)/1024]
}
function armBend(a,side){if(side&&a.snack)return a.angle;return (side?1:-1)*((a.fold||0)*.64-(a.open||0)*.53+.06*sin(t*4.6+a.id))}
// Keep the original joint coordinates and painted density. Rasterize the masks
// once per outfit in Casa, with a small margin around each moving part.
function picnicLayers(a,g,b){
 const key=a.id?'guestParts':'girlParts';
 if(roomCache[key]?.skin===b)return roomCache[key];
 function tile(src,l,t,r,d,mask){
  let k=src.height/1024,x=Math.floor(l*k),y=Math.floor(t*k);
  let w=Math.min(src.width,Math.ceil(r*k))-x,h=Math.min(src.height,Math.ceil(d*k))-y;
  let el=plate(w,h),q=el.getContext('2d');
  q.setTransform(k,0,0,k,-x,-y);if(mask)mask(q);
  q.resetTransform();q.drawImage(src,-x,-y);
  return ()=>c.drawImage(el,x/k,y/k,w/k,h/k)
 }
 function disc(src,p,r,hip){
   let [x,y]=p;
   return tile(src,x-r-3,y-r-3,x+r+3,y+r+3,q=>{
    q.beginPath();q.arc(x,y,r,0,TAU);q.clip();if(hip)q.clip(g.rim)
   })
 }
 return roomCache[key]={skin:b,
  head:tile(g.shareBody,0,0,800,664,q=>q.clip(g.top,'evenodd')),
  tail:tile(b,0,512,800,1024,q=>{q.clip(g.rim);q.clip(g.mid,'evenodd')}),
  fin:tile(b,0,630,372,1024,q=>{q.clip(g.rim);q.clip(g.foot)}),
  ankle:disc(b,g.ankle,42),hip:disc(b,g.hip,79,true),
  arm:[tile(g.parts[0],190,502,390,646),tile(g.shareArm,522,476,800,657)],
  joint:[disc(g.variants[0],g.left,31),disc(g.variants[0],elbows[a.id],19)]
 }
}
function picnicPose(a,g,b,pivotAt){
 let parts=picnicLayers(a,g,b);
 saves(()=>{
  pivotAt(g.hip,a.tailBend);
  saves(()=>{
   pivotAt(g.ankle,a.fluke);
   if(!a.id&&memory.design.fan){c.translate(...g.ankle);c.scale(1.07,1.25);c.translate(-g.ankle[0],-g.ankle[1])}
   parts.fin()
  });
  parts.tail();parts.ankle()
 });
 parts.head();parts.hip();
 for(let side=0;side<2;side++){
  let r=side?elbows[a.id]:g.left;
  saves(()=>{
   if(side){c.translate(0,-a.lift);c.translate(r[0],r[1]);c.scale(a.length,1);c.translate(-r[0],-r[1])}
   pivotAt(r,armBend(a,side));parts.arm[side]()
  });
  parts.joint[side]()
 }
 look(a,{eyes:g.eyes.map(v=>v.map(n=>n/1000)),quarter:true})
}

function qpaint(a){
 let g=turns[a.id],b=g.variants[a.id?0:memory.design.tail],k=a.w/1024;
 at(a.x,a.y+a.bob,0,k,()=>{
  c.scale(a.dir,1);c.rotate(rot(a));c.translate(-g.x,-g.y);
  let show=obj=>draw(obj,0,0,1024*obj.width/obj.height,1024),pivotAt=([x,y],f)=>{c.translate(x,y);c.rotate(f);c.translate(-x,-y)};
  if(a.snack)return picnicPose(a,g,b,pivotAt);
  saves(()=>{pivotAt(g.hip,a.tailBend);saves(()=>{pivotAt(g.ankle,a.fluke);if(!a.id&&memory.design.fan){c.translate(...g.ankle);c.scale(1.07,1.25);c.translate(-g.ankle[0],-g.ankle[1])}c.clip(g.rim);c.clip(g.foot);show(b)});
    saves(()=>{c.clip(g.rim);c.clip(g.mid,'evenodd');show(b)});
    saves(()=>{c.beginPath();c.arc(...g.ankle,42,0,TAU);c.clip();show(b)})});
  saves(()=>{c.clip(g.top,'evenodd');show(a.snack?g.shareBody:g.body)});
  saves(()=>{c.beginPath();c.arc(...g.hip,79,0,TAU);c.clip();c.clip(g.rim);show(b)});
  for(let side=0;side<2;side++){let r=side?(a.snack?elbows[a.id]:g.right):g.left;saves(()=>{if(side&&a.snack){c.translate(0,-a.lift);c.translate(r[0],r[1]);c.scale(a.length,1);c.translate(-r[0],-r[1])}pivotAt(r,armBend(a,side));show(side&&a.snack?g.shareArm:g.parts[side])});
    saves(()=>{c.beginPath();c.arc(r[0],r[1],side&&a.snack?19:31,0,TAU);c.clip();show(g.variants[0])})}
  look(a,{eyes:g.eyes.map(v=>v.map(n=>n/1000)),quarter:true})
 })
}
function pointOf(a,behind=false){
 if(link?.started){
  if(a.front){
   let p=a.id?[.224,.144]:[-.239,.153];
   let d=turn(a.w*p[0],a.w*p[1],rot(a));return P(a.x+a.dir*d.x,a.y+a.bob+d.y)
  }
  if(a.id)return world(a,mix(.935,.888,a.brace),mix(.343,.357,a.brace));
  return world(a,mix(.269,.33,a.brace),mix(.568,.542,a.brace))
 }
 let v=a.front?armPoint(a,behind?0:1):null;
 if(!v)return world(a,...(behind?backPalm[a.id]:idx(a).hand));
 let r=turn(v[0]*a.w,v[1]*a.w,rot(a));return P(a.x+a.dir*r.x,a.y+a.bob+r.y)
}
function headOf(a){
 let g=turns[a.id];if(!a.front)return a.id?world(a,.686,.292):world(a,.721,.262);
 let p=turn((g.face[0]-g.x)*a.w/1024,(g.face[1]-g.y)*a.w/1024,rot(a));return P(a.x+p.x*a.dir,a.y+a.bob+p.y)
}
function gaze(a,p){let u=headOf(a);let r=turn((p.x-u.x)*a.dir,p.y-u.y,-rot(a));a.aim=clamp(r.x/94,-1,1);a.gaze=clamp(r.y/125,-.65,.65)}

const rigs=[
 {u:.594,v:.403,hand:[.948,.305],hip:[.50,.58],joint:[.307,.807],part:'M-.1 .585 H.205 L.265 .622 L.359 .616 L.422 .553 Q.514 .606 .606 .606 L.68 .66 L.7 1.1 H-.1Z',tail:'M-.1 .58 H.184 L.287 .63 L.311 .78 L.314 .88 V1.1 H-.1Z',eyes:[[.69,.255,.026,.026],[.764,.232,.011,.023]],mouth:[.747,.313,.027,.02]},
 {u:.612,v:.428,hand:[.935,.343],hip:[.528,.614],joint:[.31,.88],part:'M-.1 .664 H.238 L.256 .702 H.37 L.435 .627 Q.51 .62 .55 .575 Q.604 .61 .637 .615 L.67 .69 L.6 1.1 H-.1Z',tail:'M-.1 .662 H.227 L.311 .74 L.311 .837 L.327 .956 V1.1 H-.1Z',eyes:[[.622,.303,.040,.045],[.742,.272,.028,.043]],mouth:[.705,.367,.031,.023]}
];
function actor(x,y,dir,id){return {x,y,id,dir,pitch:0,w:id?212:231,bob:0,tempo:0,swim:0,gaze:0,happy:0,reach:0,spin:0,flip:0,move:null,tailPhase:0,tailBend:0,fluke:0,lag:0,aim:.65,front:false,fold:0,open:0,wind:0,glide:0,bank:0,vel:0,look:0}}
const idx=a=>rigs[a.id],rot=a=>a.pitch+a.spin;
function loc(a,u,v){let g=idx(a),p=turn((u-g.u)*a.w,(v-g.v)*a.w,rot(a));return P(a.dir*p.x,p.y)}
function world(a,u,v){let p=loc(a,u,v);return P(p.x+a.x,p.y+a.y+a.bob)}
const hand=a=>pointOf(a,!!link&&link.started&&!a.id);
function pathPose(a,fn){saves(()=>{let g=idx(a);c.translate(a.x,a.y+a.bob);c.scale(a.dir*(1-(false&&a.flip&&!link&&mode!=='join'?.19*clamp(1-(t-a.flip)/.18):0)),1);c.rotate(rot(a));c.scale(a.w/1000,a.w/1000);c.translate(-g.u*1000,-g.v*1000);fn(g)})}
function pivot(pt,theta){c.translate(pt[0]*1000,pt[1]*1000);c.rotate(theta);c.translate(-pt[0]*1000,-pt[1]*1000)}
function piece(s){return new Path2D(s.replace(/-?\d*\.?\d+/g,v=>String(Number(v)*1000)))}
const palettes=['#ad64e3','#e9598d','#1fbfbb','#f49e32'];
let skins=[];
function ink(){
 prep();
 for(let g of rigs){g.lower=piece(g.part);g.end=piece(g.tail);g.upper=new Path2D();g.upper.rect(-120,-120,1320,1320);g.upper.addPath(g.lower);g.middle=new Path2D(g.lower);g.middle.addPath(g.end)}
 skins=[art.nedar];for(let i=1;i<4;i++){let b=plate(art.nedar.width,art.nedar.height),q=b.getContext('2d');q.drawImage(art.nedar,0,0);q.scale(b.width,b.height);q.clip(new Path2D(rigs[0].part));q.globalCompositeOperation='source-atop';q.filter='hue-rotate('+[0,66,-108,113][i]+'deg)';q.drawImage(art.nedar,0,0,1,1);skins.push(b)}
}
function look(a,g){
 const blink=((t+a.id*1.35)%3.8<.132)||a.happy>t+.26;
 for(let [x,y,w,h] of g.eyes){x*=1000;y*=1000;w*=1000;h*=1000;
 if(blink){oval(x,y,w*1.23,h*1.20,a.id?'#ffd4a5':'#ffd3a8');shape('M'+(x-w)+' '+(y+6)+'q'+w+' -'+h+' '+(2*w)+' -2',null,'#3b1a22',9)}
 else{saves(()=>{oval(x,y,w,h,'#fffaf0',null,0,-.32);c.clip();let u=x+w*clamp(.12+.45*a.aim,-.36,.58),v=y+a.gaze*h*.48;oval(u,v,w*.52,h*.77,a.id?'#48231a':'#47611d','#291524',3,-.25);oval(u+1,v,w*.38,h*.61,'#241215');oval(u-5,v-h*.33,w*.17,h*.17,'#fffffc')})}}
 if(!g.quarter&&a.happy>t){for(let x of a.id?[.573,.774]:[.644,.785])oval(x*1000,((x<.7?1:.76)*(a.id?.365:.309))*1000,26,13,'#fe6a6155')}
}
function person(a){
 if(a.front)return qpaint(a);
 const img=a.id?art.nacar:skins[memory.design.tail],sitting=!a.id&&seat&&!a.move;
 pathPose(a,g=>{
   const wave=sin(a.tailPhase)*(.058+.18*a.swim),bend=(sitting?-.72:0)+a.tailBend,fin=(sitting?-.35:0)+a.fluke;
   // A narrow overlap at the joints hides seams when the flukes change direction.
   saves(()=>{
     pivot(g.hip,bend);
     saves(()=>{pivot(g.joint,fin);if(!a.id&&memory.design.fan){c.translate(302,812);c.scale(1.05,1.31);c.translate(-302,-812)}
       c.clip(g.lower);c.clip(g.end);draw(img,0,0,1000,1000)});
     saves(()=>{c.clip(g.lower);c.clip(g.middle,'evenodd');draw(img,0,0,1000,1000)});
     saves(()=>{let [x,y]=g.joint;c.beginPath();c.arc(x*1000,y*1000,36,0,TAU);c.clip();draw(img,0,0,1000,1000)})
   });
   saves(()=>{c.clip(g.upper,'evenodd');draw(img,0,0,1000,1000)});
   saves(()=>{let [x,y]=g.hip;c.beginPath();c.arc(x*1000,y*1000,89,0,TAU);c.clip();draw(img,0,0,1000,1000)});
   look(a,g)
 })
}
function fingers(a){if(a.front)return;pathPose(a,g=>{let [x,y]=g.hand;c.beginPath();c.ellipse(x*1000-22,y*1000,46,46,-.4,0,TAU);c.clip();draw(a.id?art.nacar:art.nedar,0,0,1000,1000)})}
function face(a,dx){
 if(abs(dx)<7||a.dir===Math.sign(dx)||link)return;
 a.pending=Math.sign(dx);if(a.flip<=t)a.flip=t+.28
}
function route(points){
 let row=[],length=0;
 for(let p of points){let q=row.at(-1),d=q?dist(q,p):0;if(q&&d<1)continue;length+=d;row.push({...p,s:length})}
 return {row,length}
}
function along(r,s){
 let A=r.row,l=0,h=A.length-1;if(s<=0)return A[0];if(s>=r.length)return A[h];
 while(h>l+1){let i=(l+h)>>1;if(A[i].s<=s)l=i;else h=i}return blend(A[l],A[h],(s-A[l].s)/(A[h].s-A[l].s))
}

// Arc length, rather than pointer event count, sets the rate of travel.
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
function go(a,points,speed=330,end=null){
 let r=route([P(a.x,a.y),...points]);
 if(r.length<2){a.move=null;end?.();return}
 let v=a.move?.v||a.vel||0;
 a.move={r,s:0,speed,end,v,launch:v<35?t+.075:t};a.wind=t+.11
}
function advance(a,dt){
 let m=a.move;if(!m)return null;
 let left=m.r.length-m.s;
 let current=along(m.r,m.s),next=along(m.r,m.s+45),behind=along(m.r,m.s-8);
 let forward=atan2(next.y-behind.y,next.x-behind.x);
 let tail=along(m.r,m.s+95),bend=abs(delta(forward,atan2(tail.y-next.y,tail.x-next.x)));
 let wanted=t<m.launch?0:min(m.speed*(1-clamp((bend-.32)/2)*.39),sqrt(max(0,1650*left))+19);
 m.v=mix(m.v,wanted,1-exp(-(wanted>m.v?8.9:14)*dt));
 m.s=min(m.r.length,m.s+dt*m.v);let p=along(m.r,m.s);
 a.x=p.x;a.y=p.y;a.vel=m.v;
 if(m.s>=m.r.length){a.move=null;a.vel=0;m.end?.()}
 return {forward,next,left,speed:m.v}
}
function kick(a,speed,lean,dt){
 let f=1-exp(-8*dt),dy=clamp(lean-a.pitch,-1,1);
 a.pitch+=dy*f;a.swim=mix(a.swim,clamp(speed/333),f);
 a.tailPhase+=dt*(2.5+5.9*a.swim)*(calm?.65:1);
 a.lag=mix(a.lag,clamp(dy*.53,-.27,.27),1-exp(-5*dt));
 let wave=sin(a.tailPhase)*(.065+.192*a.swim);
 a.tailBend=mix(a.tailBend,clamp(wave-a.lag-.055*a.swim,-.32,.29),1-exp(-12*dt));
 a.fluke=mix(a.fluke,clamp(.25*sin(a.tailPhase-1.04)+.71*a.tailBend-a.lag,-.46,.46),1-exp(-9*dt));
 a.bob=(calm?1:5)*sin(t*1.9+a.id)*(.96-a.swim)*(scene==='cala'&&born===softEntry?eased(age(),0,.31):1);
 a.w=mix(a.w,(a.id?212:231)*clamp(.827+a.y*.00075,.88,1.16),f)
}
function cruise(a,dt){
 let v=advance(a,dt),rest=seat&&!a.id&&!a.move,lean=0;
 if(v&&!race&&mode!=='join'&&abs(cos(v.forward))>.2)face(a,50*cos(v.forward));
 if(v)lean=.48+atan2(sin(v.forward),abs(cos(v.forward))+.14)*.67;
 if(a.flip>t&&a.flip-t<.161&&a.pending){a.dir=a.pending;a.pending=null}
 if(a.flip<=t&&a.pending){a.dir=a.pending;a.pending=null}
 a.front=!race&&!rest&&(a.flip>t||a.open>.09||a.fold>.12||a.watch>t);
 if(a.reach>t)lean=.24*sin((a.reach-t)*6.3);
 if(a.front)lean=lean*.3-.035;
 if(mode==='join')lean=0;
 if(rest)lean=-.27;
 if(a.wind>t)lean-=.17;
 if(!v)a.vel=0;
 kick(a,v?.speed||0,lean,dt);
 if(rest)a.bob=0;
 a.spin=a.tempo>t?(a.twist||1)*TAU*smooth(1-(a.tempo-t)/.83):0;
 let aim=v?.next||((ball.state!=='free'||selected)?ball:(a.id?hero:friend));
 gaze(a,aim)
}
function release(){
 if(link){link.move=null;link=0;hero.flip=friend.flip=t+.24;
 hero.pitch=clamp(hero.pitch,-.42,.61);friend.pitch=clamp(friend.pitch,-.42,.61)}
 mode='free';friend.move=null;hero.move=null;hero.vel=friend.vel=0;
}
function join(){
 if(link||mode==='join'){
  let h=hand(hero);release();foam(h.x,h.y);if(memory.friend.greeting.length)invite=t+1.2;
  face(friend,hero.x-friend.x);return
 }
 abandon();mode='join';seat=false;
 let d=friend.x>=hero.x?1:-1;
 hero.dir=d;friend.dir=-d;for(let a of [hero,friend]){a.pending=null;a.flip=0;a.open=a.fold=a.watch=a.reach=0}
 let mid=clamp((hero.x+friend.x)/2,236,781),y=clamp((hero.y+friend.y)/2,144,377);
 go(hero,[P(mid-82*d,y)],310);go(friend,[P(mid+79*d,y)],280)
}
function connect(dt){
 if(mode!=='join'||hero.move||friend.move)return;
 let p=hand(hero),q=hand(friend),d=dist(p,q);
 friend.x+=(p.x-q.x)*min(1,dt*17);friend.y+=(p.y-q.y)*min(1,dt*17);
 if(d<3){
  link={x:p.x,y:p.y,theta:hero.x>friend.x?0:PI,started:false,move:null,vel:0,tip:0,side:hero.x>friend.x?1:-1,turnUntil:0};
  mode='free';friend.happy=hero.happy=t+.57;foam(p.x,p.y);pop(.85)
 }
}
function holdAt(a,p,behind){
 let h=pointOf(a,behind);a.x+=p.x-h.x;a.y+=p.y-h.y
}
function tandem(dt){
 let pair=link, v=advance(pair,dt);
 if(!pair.started&&!v){
  for(let a of [hero,friend]){kick(a,0,.07*sin(t*2+a.id),dt);a.front=false;a.spin=0}
  let grip=P(pair.x,pair.y+3*sin(t*1.9));holdAt(hero,grip,false);holdAt(friend,grip,false);
  gaze(hero,friend);gaze(friend,hero);return
 }
 if(!pair.started){pair.started=true;pair.launch=t;pair.turnUntil=t+.24;pair.bearing=pair.theta;pair.last=t;hero.dir=friend.dir=pair.side}
 if(v){pair.bearing=v.forward;pair.last=t}
 let coast=gesture?.kind==='swim'||t-pair.last<.22;
 let wanted=coast?pair.bearing:(pair.side>0?0:PI);
 if(!v)pair.vel*=exp(-dt*8);
 let settle=smooth((t-pair.launch)/.26);
 // Raise the leading shoulder on an about-turn, and bank through the hand pivot.
 let change=delta(pair.theta,wanted);
 if(abs(change)>3.08)change=-PI*pair.side;
 pair.theta+=clamp(change*(1-exp(-dt*12)),-dt*7.7,dt*7.7)*(.15+.85*settle);
 pair.tip=mix(pair.tip,clamp(change*.32,-.29,.29),1-exp(-dt*6));
 let side=pair.side;if(cos(pair.theta)*side<-.034){pair.side=-side;pair.turnUntil=t+.148}
 let speed=v?.speed||0;
 for(let a of [hero,friend]){
   let crossing=abs(cos(pair.theta)),launch=t-pair.launch;
   a.front=(pair.turnUntil>t&&(!a.id||launch>.21))||crossing<.39;
   a.brace=max(1-smooth((crossing-.39)/.47),1-smooth((t-pair.turnUntil)/.22));
   a.dir=pair.side;a.pending=null;a.flip=0;a.tempo=a.spin=0;a.open=a.fold=0;
   let local=atan2(sin(pair.theta),cos(pair.theta)*pair.side);
   let moving=clamp((pair.vel||0)/335);
   let bank=a.id?-.26+.061*sin(t*3)-pair.tip:.068+.042*sin(t*3.6)+.072*sin(hero.tailPhase)*moving;
   let bias=a.id?(a.front?-.571:.25):(a.front?.57:.47);
   let aim=local+bank*smooth(crossing/.64)+bias;
   if(!a.id)aim+=.32*(1-settle);
   if(a.id&&launch<.22)aim=mix(0,aim,smooth(launch/.22));
   kick(a,speed*(a.id?.87:1),aim,dt);a.pitch=aim;a.bob=0;
   let size=(a.id?194:228)*clamp(.83+pair.y*.00072,.89,1.12)*(1+.075*a.brace);
   a.w=mix(a.w,size,1-exp(-dt*15));
 }
 let pivot=P(pair.x,clamp(pair.y+(v?0:2*sin(t*2)),174,380));holdAt(hero,pivot,true);holdAt(friend,pivot,false);
 gaze(hero,v?.next||P(hero.x+hero.dir*130,hero.y-32));gaze(friend,hero)
}
function ribbon(row,alpha=.72,width=4){
 if(row.length<2)return;saves(()=>{c.globalAlpha=alpha;c.lineWidth=width;c.lineCap=c.lineJoin='round';c.beginPath();row.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.strokeStyle='#92fcff';c.stroke();c.lineWidth=width*.32;c.strokeStyle='#fff9cf';c.setLineDash([6,10]);c.lineDashOffset=-t*33;c.stroke()})
}
function thread(arr,other,k=1){
 if(arr.length<2||k<=0)return;
 saves(()=>{c.globalAlpha=k;c.beginPath();for(let [i,q] of arr.entries())i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);
 c.lineWidth=10;c.strokeStyle=other?'#36efe85e':'#ffadad7c';c.stroke();
 c.lineWidth=3.7;c.strokeStyle=other?'#6dffef':'#ffdc99';if(other)c.setLineDash([9,6]);c.stroke();c.setLineDash([]);
 for(let i=1;i<arr.length;i+=other?5:7){let p=arr[i];if(other)oval(p.x,p.y,3.1,3.1,'#f6fffe');else shine(p.x,p.y,5)}})
}
function teach(arr){
 let path=route(arr.map(p=>freePath(p)));if(path.length<114||arr.length<5)return;
 let points=Array.from({length:52},(_,i)=>along(path,i*path.length/51)),xs=points.map(p=>p.x),ys=points.map(p=>p.y),ox=(min(...xs)+max(...xs))/2,oy=(min(...ys)+max(...ys))/2,sc=min(1,244/max(1,max(...xs)-min(...xs)),180/max(1,max(...ys)-min(...ys)));
 memory.friend.greeting=points.map(p=>P((p.x-ox)*sc,(p.y-oy)*sc));
 if(link){hero.happy=friend.happy=t+.58;return}
 clearLesson();friend.move=null;friend.reach=0;friend.watch=t+.49;
 lesson={source:points,wait:t+.58,echo:[],close:0};face(friend,hero.x-friend.x)
}
function imitate(){
 if(!memory.friend.greeting.length||link||race||mode!=='free')return;
 if(!lesson)lesson={source:[],echo:[],wait:0,close:0};
 let x=hero.x<510?clamp(hero.x+303,610,645):clamp(hero.x-303,347,396),y=248;
 let row=memory.friend.greeting.map(p=>P(x+p.x,y+p.y));dance=row;
 let spin=0;for(let i=2;i<row.length;i++){
  let [a,b,u]=row.slice(i-2,i+1),z=(b.x-a.x)*(u.y-b.y)-(b.y-a.y)*(u.x-b.x);if(abs(z)>abs(spin))spin=z
 }
 lesson.wait=0;lesson.offset=dist(friend,row[0]);
 go(friend,row,267,()=>{
  if(!lesson)return;
  lesson.echo=row;lesson.close=t;friend.tempo=t+.83;friend.happy=t+.49;
  friend.flip=0;friend.pending=null;friend.twist=spin<0?-1:1;
  friend.watch=t+.89;muse=t+3.45;pop(1.19,.41);
 })
}
function echo(){
 if(!link&&gesture?.kind==='swim'&&gesture.moved){let p=gesture.p;face(friend,p.x-friend.x);gaze(friend,p);return}
 if(link||race||mode!=='free'||!lesson)return;
 let r=lesson;if(r.wait&&t>r.wait&&!hero.move&&!gesture)imitate();
 if(r.wait)gaze(friend,hero);
 if(dance&&friend.move){
  let m=friend.move;if(m.s>=r.offset)r.echo=[...m.r.row.filter(p=>p.s>=r.offset-.1&&p.s<=m.s),P(friend.x,friend.y)]
  gaze(hero,friend)
 }
 if(r.close&&t-r.close>.84){
  if(t-r.close<1.88)friend.reach=t+.20;
  face(friend,hero.x-friend.x);gaze(friend,hero);gaze(hero,friend);
  if(t>muse){lesson=dance=null;last=t}
 }
}
function traces(){
 if(link)return;
 if(gesture?.kind==='swim'&&gesture.moved)thread(gesture.points,false,.91);
 else if(lesson){
   thread(lesson.source,false,lesson.close?clamp(1-(t-lesson.close)/1.1)*.58:.75);
   thread(lesson.echo,true,lesson.close?clamp(1-(t-lesson.close)/1.88):.96)
 }else if(hero.move&&hero.move.r.length>140)
   ribbon([hero,...hero.move.r.row.filter(p=>p.s>hero.move.s)],.25,3)
}


let mirrorX=312,mirrorY=406,call=0,beckon=0,ear=0,returning=false,refSpin=0;
let pool,glass,lens,holdDepth=0,tipPoint=P(0,0),softEntry=-10,arriveFX=0;
function onPlate(buf,fn){let old=c;c=buf.getContext('2d');c.save();try{fn()}finally{c.restore();c=old}}
function alpha(a,fn){if(a>.001)saves(()=>{c.globalAlpha*=clamp(a);fn()})}
const eased=(s,a,b)=>smooth((s-a)/(b-a));
function ledge(){
 // Flat ledge with a mossy lip. The two feet bear on the warm top face.
 let rock='M-5 199 Q113 188 292 206 Q365 203 408 240 L396 295 Q388 318 337 318 Q187 335 -5 322Z';
 saves(()=>{clip(rock);c.drawImage(art.badia,0,527,425,196,-16,164,460,200);
 c.fillStyle=lin(1,258,1,326,'#de9f4077','#6150342f','#0a425583');c.fillRect(0,209,422,138);
 for(let i=0;i<88;i++)oval((i*63.73)%412,265+(i*47.12)%70,3+i%12,.4+i%3,'#ffe8b11b')});
 let led='M-5 219 Q129 190 286 206 Q365 205 408 240 Q416 251 377 255 Q361 269 254 265 L158 275 Q42 280 -5 272Z';
 shape(led,lin(90,209,108,278,'#86aa28','#cde03a','#edc781','#f6d997','#ffde8b'),'#fed76d',2);
 saves(()=>{clip(led);for(let i=0;i<300;i++){let x=(i*61.96)%420,y=203+(i*36.72)%73;oval(x,y,1+i%12,.45+i%2,['#96732621','#fff9c35c','#faef953b'][i%3])}});
 for(let i=0;i<132;i++){let x=i*2.55-10,y=267+5*sin(x/77)+2*sin(x/10)-4*sin(x/22);
 if(i>70&&i%3)continue;oval(x,y,5+i%5,2+i%6,['#56841b','#a8ca1e','#ccdb45','#739515','#e3eb52'][i%5])}
 for(let i=0;i<39;i++){let x=(i*73)%132,y=258+(i*41)%26;at(x,y,.24+sin(i*11),.45+i%8*.093,()=>{shape('M0 0Q-19 -22 13 -51Q13 -20 0 0',lin(16,-30,0,-2,'#cce84c','#75b614','#2e661e'),'#6aa12d',.6);shape('M0 0 Q-3 -23 10 -46',null,'#f6ec7888',1.4)})}
 for(let [x,y,k] of [[37,223,1.25],[64,244,.7],[19,256,.65],[201,271,.52],[215,266,.32]]){
  at(x,y,0,k,()=>{for(let i=0;i<12;i++)oval(10*cos(i*PI/6),8*sin(i*PI/6),10,4,lin(0,-9,0,10,'#fffdf5','#ffdba3'),'#f5c366',.5,i*PI/6);oval(0,0,7,6,'#ffaf11','#cd6510',1);oval(-2,-2,3,2,'#ffffb7')})}
}
function readyPool(){
 if(pool)return;glass=plate(1024,268);pool=plate(1440,810);
 onPlate(pool,()=>{c.scale(1440/W,1440/W);
 c.drawImage(art.riu,175,36,1200,500,0,0,W,274);
 c.drawImage(art.riu,177,514,1008,174,0,268,W,311);
 c.fillStyle=lin(0,259,0,576,'#00505414','#008e9b66','#005e7abf','#07376ae0');c.fillRect(0,259,1024,320);
 for(let i=0;i<130;i++){let x=(i*141.36)%1043,y=280+(i*89.4)%301;oval(x,y,i%37+1,.4+i%6*.14,'#91f7e535')}
 ledge();mountFox()
 })
}
function falls(time,veil=1){
 let phase=calm?0:time;let x=652,y=289;
 alpha(veil,()=>{
 for(let i=0;i<7;i++)oval(x+5*sin(i),y-1,134-i*10,20-i*2,'#87fff720');
 let fill=lin(548,0,738,0,'#aceffd23','#faffffec','#7feaffba','#2689c081','#d4fff9bd','#92d4fa1c');
 shape('M570 -2 Q574 112 539 290 Q617 307 740 286 Q695 180 712 -2Z',fill);
 for(let i=0;i<94;i++){let a=(i*.613)%1,X=569+143*a,dx=(a-.5)*53+7*sin(i),b=(phase*(.8+i%7*.034)+i*.618)%1,z=295*b*b;
 c.lineCap='round';c.strokeStyle=i%3?'#d9fffe51':'#fefdfda4';c.lineWidth=.52+i%3*.38;
 c.beginPath();c.moveTo(X+dx*(z/300)**2,z);let l=min(z+19+i%19*3,286);c.lineTo(X+dx*(l/300)**2,l);c.stroke()}
 for(let i=0;i<47;i++){let p=(phase*1.2+i*.374)%1,x=538+(i*1.703%1)*202;oval(x,283-3*cos(i+phase*3),8+i%12,5+i%10,'#c9fffa63');oval(x+(x-642)*.39*p,287-(19+(i*13)%47)*sin(PI*p),1+i%4,1+i%3,'#efffffaa')}
 for(let i=0;i<4;i++){let p=(phase*.8+i*.25)%1;alpha(1-p,()=>oval(641,291,98+52*p,9+18*p,null,'#ccfffbcc',1.8))}
 })
}
function shoreFox(x,y,w,delay=0,tilt=0){
 let age=t-delay,wig=.05*sin(age*3)+.28*sin((age-ear)*16)*clamp(1-(age-ear)/.87)*Number(age>=ear);
 if(calm)wig=0;
 at(x,y,tilt,w/433,()=>{
  c.translate(-216,-534);
  let mask=new Path2D('M174 -1H366L336 79L299 90L292 119L244 164L181 151Z'),other=new Path2D(mask);other.rect(-30,-30,521,600);
  saves(()=>{c.clip(other,'evenodd');draw(art.guineu,0,0,433,540)});
  saves(()=>{c.translate(252,127);c.rotate(wig);c.translate(-252,-127);c.clip(mask);draw(art.guineu,0,0,433,540)});
  saves(()=>{oval(266,143,40,23,null);c.clip();draw(art.guineu,0,0,433,540)})
 })
}
// One articulated figure from the crouch through release. The feet stay planted until take-off.
const homeFox=901,footY=254;
function arcKey(t,keys){
 let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
 let [a,x,u=0]=keys[j-1],[b,y,v=0]=keys[j],f=clamp((t-a)/(b-a));
 return mix(x,y,smooth(f))+(b-a)*f*(1-f)*((1-f)*u-f*v)
}
function swimmer(s){
 let g=hero,U=(a,b)=>eased(s,a,b),r=U(1.28,2.47);
 let bob=s?0:1.6*sin(t*2.8);
 g.x=arcKey(s,[[0,321],[.135,314],[.36,389,420],[.62,472,166],[.94,498],[1.34,452,-130],[1.85,368,-100],[2.54,329]]);
 g.y=arcKey(s,[[0,150],[.15,165],[.35,139],[.62,243,546],[.94,362,172],[1.1,378],[1.4,328,-165],[1.86,253,-85],[2.5,225]])+bob;
 g.w=293-13*U(.43,.96)-49*U(1.26,2.51);g.pitch=arcKey(s,[[0,-.155],[.15,.028],[.27,-.039],[.44,.36,3],[.74,1.115],[.91,.94,-2.6],[1.14,.35,-2.8],[1.5,-.22],[1.94,.08],[2.54,0]]);
 g.bob=0;g.tailBend=(1-r)*sin((s-1.19)*6.6)*.21*U(1.33,1.68);g.fluke=-(1-r)*sin((s-1.23)*7)*.45*U(1.4,1.77);g.tailPhase=s*6;
 return g
}

function shoe(x,y,k,angle){
 at(x,y,angle,k,()=>{
  shape('M-11 -10 L9 -13 L13 6 L-13 7Z',lin(-15,0,12,0,'#c39bbb','#fff7eb','#ffe8df'),'#813a66',1.4);
  shape('M-11 -8L10 -11 M-11 -4L10 -7',null,'#ce83a8',1.5);
  shape('M-13 0Q-9 -2 2 0L9 -5Q14 -6 18 7 Q33 8 33 18Q31 24 -13 19 Q-16 12 -13 0',lin(-7,2,4,23,'#a448a8','#c040aa','#932ca4','#571661'),'#70274a',1.45);
  shape('M-14 17 Q19 21 33 16L33 20 Q20 26 -14 21Z',lin(0,15,0,24,'#fffbc0','#ffca43','#d57b21'),'#813532',1.2);
  shape('M8 2l7 -2 M9 6l9 -3 M12 10l9 -3',null,'#ffd350',1.7);
  shape('M-6 3l1 3 4 1 -3 2 .5 4 -3 -2 -4 2 1 -4 -3 -2 4 -1Z','#fbd748','#d1742d',.7)
 })
}
function poseLegs(g,s){
 let u=eased(s,.21,.54),v=eased(s,.38,.86),f=eased(s,.77,1.19),hz=world(g,.505,.58);
 let a=[];
 for(let i of [1,-1]){
  let h=world(g,.51+i*.023,.574-i*.007);
  let foot=blend(P(335+12*i,232-3*i),world(g,.307+.05*i*(1-f),.807-.029*i*(1-f)),u);
  foot.x+=14*sin(PI*u)+i*18*sin(v*PI);foot.y-=29*sin(PI*u);let limit=233+3*i+265*eased(s,.5,.82);foot.y=min(foot.y,limit);
  let knee=blend(P(h.x+52+i*7,h.y+13-i*2),world(g,.441+.061*i*(1-f),.688+i*.011),u);
  knee.x+=5*sin(PI*u);knee.y-=8*sin(PI*u);
  let cam=1-.084*i-.22*u,ang=mix(.03*i,.62+rot(g)+.18*i,u);
  a.push({i,h,foot,knee,cam,ang})
 }
 return a
}
function paintLegs(a,s){
 for(let {i,h,foot:f,knee:m,cam:k,ang} of a){
 let leg='M'+h.x+' '+h.y+' L'+m.x+' '+m.y+' L'+f.x+' '+f.y;c.lineJoin=c.lineCap='round';
 let skin=lin(h.x,h.y-20,m.x+10,m.y+12,i>0?'#ae6151':'#db8155','#ffbf77',i>0?'#de764a':'#ffcc86','#e88b54');
 shape(leg,null,'#833346',29*k);shape(leg,null,skin,26*k);
 let e=blend(h,m,.56),denim='M'+(h.x-2)+' '+(h.y-6)+' L'+e.x+' '+e.y;
 shape(denim,null,'#3c295c',41*k);shape(denim,null,lin(h.x-9,h.y-10,h.x+10,h.y+19,'#253277','#576ab4','#3c5692','#253c6d'),38*k);
 let theta=atan2(m.y-h.y,m.x-h.x);
 at(e.x,e.y,theta,k,()=>{shape('M-3 -19L-3 19Q4 23 8 17L8 -17Z',lin(0,-17,0,19,'#b5ceee','#677bbf','#384778'),'#343164',1.2);shape('M2 -16L2 17',null,'#edd691',.8)});
 shoe(f.x,f.y,k*(1-.92*eased(s,.94,1.28)),ang+.47*eased(s,.4,.65))
 }
}
function shoulder(g,s){
 // The hand starts close to her cheek and extends to the measured contact point.
 let bend=.82*(1-eased(s,.05,.39))+.205*sin(PI*eased(s,0,.17));
 let arm='M700 388L766 367L802 350L822 306L909 224L1011 258L1013 406L856 437L757 471L687 477Z';
 pathPose(g,r=>{
  if(bend>.001){
   saves(()=>{c.clip(r.upper,'evenodd');let p=new Path2D(arm);p.rect(-20,-20,1040,1040);c.clip(p,'evenodd');draw(art.nedar,0,0,1000,1000)});
   saves(()=>{pivot([.696,.412],bend);clip(arm);draw(art.nedar,0,0,1000,1000)})
  }else{saves(()=>{c.clip(r.upper,'evenodd');draw(art.nedar,0,0,1000,1000)})}
  look(g,r)
 })
}
function tideBody(g,s){
 if(s>=1.64){person(g);return}
 let legs=poseLegs(g,s),wet=eased(s,.87,1.345),fan=eased(s,1.125,1.61);
 // Moving arc in body coordinates. The same arc bounds skin and scales in both directions.
 let x=510-207*wet,y=534+278*wet,tilt=.47+.39*wet;
 function seam(d=0){
  c.translate(x,y);c.rotate(tilt);c.translate(0,d);
  c.beginPath();c.moveTo(-1320,-82);c.lineTo(-186,-60);c.bezierCurveTo(-62,21,46,45,186,-60);c.lineTo(1320,-82);
 }
 if(wet<1)alpha(1-eased(s,1.105,1.256),()=>{
  if(wet>0){
   let m=c.getTransform();
   c.translate(g.x,g.y+g.bob);c.rotate(rot(g));c.scale(g.w/1000,g.w/1000);c.translate(-594,-403);
   seam(-15);c.lineTo(1320,1700);c.lineTo(-1320,1700);c.closePath();c.clip();c.setTransform(m)
  }
  paintLegs(legs,s)
 });
 let img=skins[memory.design.tail];
 if(wet>0)pathPose(g,r=>{
  pivot(r.hip,g.tailBend);
  if(fan>0&&fan<.96)alpha(sin(PI*clamp(fan/.96))**.42,()=>{
   at(307,807,-.65,1,()=>{
    let m=36+40*fan;
    shape('M-32 -29 Q0 -41 32 -29 C40 -8 27 16 46 '+m+' Q0 '+(m*.58)+' -46 '+m+' Q-24 21 -32 -29Z',lin(-35,0,35,0,'#82fff071','#ddfaff','#64ddfea1'),'#effefea3',4)
   })
  });
  if(fan>0)saves(()=>{
   pivot(r.joint,g.fluke-.67*(1-fan));
   c.translate(307,807);c.scale((memory.design.fan?1.05:1)*(.17+.83*fan),(memory.design.fan?1.31:1)*(.065+.935*fan*fan));c.translate(-307,-807);
   c.clip(r.lower);c.clip(r.end);draw(img,0,0,1000,1000)
  });
  saves(()=>{
   c.clip(r.lower);c.clip(r.middle,'evenodd');
   if(wet<1){let m=c.getTransform();seam();c.lineTo(1320,-1700);c.lineTo(-1320,-1700);c.closePath();c.clip();c.setTransform(m)}
   draw(img,0,0,1000,1000)
  });
  if(fan>0)saves(()=>{c.beginPath();c.arc(307,807,36*clamp(fan*3),0,TAU);c.clip();draw(img,0,0,1000,1000)});
  if(wet<1)alpha(sin(PI*wet)**.42,()=>{
   c.translate(x,y);c.rotate(tilt);let w=105-68*wet;
   let curve='M'+(-w)+' '+(18-w*w*.002)+' Q0 '+(18+w*w*.002)+' '+w+' '+(18-w*w*.002);
   shape(curve,null,'#96ffff8a',45);shape(curve,null,lin(-w,0,w,0,'#8bfbff','#fff6cb','#f7f4b6','#81fbfd'),12);
   let z=w*sin(wet*PI*2);shine(z,18-z*z*.002,23)
  })
 });
 shoulder(g,s);
 if(fan>0){let q=world(g,.31,.812);glow(q.x,q.y,32*sin(PI*fan),'#fff1bdbb')}
}

function invitation(){
 let g=actor(633,246,-1,1),u=eased(t-call,.25,1.13);
 g.w=217;g.x=mix(655,634,u);g.y=mix(391,246,u)+4*sin(t*2);g.pitch=-.049+.04*sin(3*t);g.tailBend=.11*sin(t*4);g.fluke=.21*cos(t*4);g.tailPhase=t*4;g.aim=.53;g.gaze=-.4;return g
}
function emerge(a,waterY=306){
 let w=waterY;
 saves(()=>{c.beginPath();c.rect(0,0,1024,w);c.clip();person(a)});
 alpha(.49,()=>{c.beginPath();c.rect(0,w,1024,576);c.clip();person(a)});
 oval(a.x+28,w,70,7,null,'#dafef9ce',2);oval(a.x+24,w+4,84,8,null,'#88fdf6bb',1.2)
}
function portals(){
 for(let home of [false,true]){
  if(home&&memory.visit.last!=='home')continue;
  let x=home?874:682,y=452+(calm?0:5*sin(t*1.8+Number(home))),r=76;
  at(x,y,0,1,()=>{
   oval(0,0,r+4,r+4,rad(-21,-32,101,'#ffed9b','#95fff4','#1a8b94'),'#fff4a7',2);
   saves(()=>{oval(0,0,r,r,null);c.clip();draw(art[home?'llar':'badia'],-140,-79,280,158);
   if(home){stamp('rosset',4,19+4*sin(t*2),75);if(room.dark)oval(0,0,r,r,'#17235766')}
   else stamp('nacar',14*sin(t*1.6),3+9*cos(t*2),119,-1,.14*sin(t*2))});
   oval(-29,-54,20,5,'#f2fffbd6',null,0,-.44);shine(47,51,7)
  })
 }
}
// Same face, torso, four articulated limbs and tail before, through and after the waterline.
const muzzle='M56 153Q73 151 98 160 Q82 134 103 118 L89 117L111 106L93 108L121 99 Q127 67 153 35Q172 19 192 105Q251 18 264 85Q284 137 248 179L241 193L254 208L241 206L255 219L242 217Q210 267 139 258Q62 243 55 173Z',
 foxHood='M43 185 Q15 40 125 16 Q270 -30 317 120L302 218L244 254 L200 265 L135 278L96 245L81 243Z',
 farPaw='M0 207L34 210L54 214L65 232L84 236L77 255L92 272 L120 296 L122 329L30 356L-4 282Z',
 nearPaw='M111 404L115 358L171 320L195 299L217 327L229 346L204 371L169 378L155 406Z',
 plume='M318 264L327 232L314 72L497 54L501 293L346 325L338 298L326 282L301 267Z',
 finA='M268 397L286 371L310 381L396 455L309 497L270 455Z',
 finB='M348 358L361 321L420 316L494 344L457 453L390 419Z';
function foxAtShore(s,echo=0){s-=.183*eased(s,.15,.68)*(1-eased(s,1.17,2.38));
 let U=(a,b)=>eased(s,a,b),push=U(.4,.82),out=U(.86,1.33),water=U(.82,1.106),dip=U(.235,.392)*(1-U(.38,.55)),shake=U(1.11,1.55);
 let x=homeFox-65*U(.38,1.01)-17*U(1.02,2.68);
 let y=arcKey(s,[[0,204],[.396,211],[.636,150],[.86,242,380],[1.15,326,186],[1.64,375,109],[2.37,452],[2.68,452]]);
 let w=173-25*U(.62,1.96),k=w/500;
 let facing=.03*sin(2*t)*(1-push)-.45*U(.56,.87)+.55*U(.86,1.39)-.1*U(1.45,2.43);
 let dry=1-push,body=.69*dry+.45*push*(1-out),nod=.27*dip-.12*sin(PI*U(.1,.27));
 if(s<.58)alpha(1-U(.39,.58),()=>shade(homeFox,footY,53,.35));
 function bit(path,ax,ay,r,dx=0,dy=0){
   saves(()=>{c.translate(ax+dx,ay+dy);c.rotate(r);c.translate(-ax,-ay);clip(path);draw(art.rosset,0,0,500,500)})
 }
 function limb(q,r,b,col,th){
   let p='M'+q[0]+' '+q[1]+' Q'+b[0]+' '+b[1]+' '+r[0]+' '+r[1];shape(p,null,'#763414',th+5);shape(p,null,col,th)
 }
 let full=U(1.27,1.57);alpha(1-full,()=>at(x,y,facing,k,()=>{
   c.translate(-200,-286);
   // The long plume follows the hips. The chin and ear respond later.
   bit(plume,332,287,-.51*dry+.18*sin(s*7)*(1-out),-49*dry,64*dry);
   let spread=sin(PI*push),rear=U(.87,1.41);
   if(rear<1)alpha(1-rear,()=>{
    for(let i of [0,1]){
     let ax=mix(189+i*64,246+i*43,push),ay=mix(374,321,push),bx=mix(209+i*61,306+i*63,push),by=mix(413-18*dip,456-40*i,push)-45*spread;
     let m=[ax+36*spread,ay+(by-ay)*.64];
     limb([ax,ay],[bx,by],m,lin(ax,ay,bx,by,'#ee7f09','#fb8b0a','#9f4304','#813500'),i?42:38);
     oval(bx-9,by+6,33,15,lin(bx,by-9,bx,by+22,'#a55513','#552008'),'#662507',3,.06+.33*push);
     oval(bx-23,by+4,5,3,'#d18137')
    }
   });
   if(rear>0)alpha(rear,()=>{bit(finA,293,391,(1-out)*.42);bit(finB,377,345,(1-out)*.65)});
   let bendBack=-2.21*dry-1.02*push*(1-U(.81,1.38))-.19*spread;
   bit(farPaw,122,300,bendBack,-15*dry,-16*dry);
   saves(()=>{
    c.translate(200,286-15*dry);c.rotate(body);c.translate(-200,-286);
    clip('M115 284L156 260L243 274L302 265L336 278L359 327L350 366L300 369L272 399L213 400L199 374L116 334Z');
    draw(art.rosset,0,0,500,500)
   });
   if(out<1)alpha(1-out,()=>{
    oval(203+push*47,350,67,54,lin(167,308,233,390,'#ffad17','#f58304','#e96404'),'#ad4e08',2,.42*push);
    oval(176,316,51,35,rad(154,312,54,'#fff0c3','#fff2e3','#ff941a00'))
   });
   for(let j of [0,1]){
    if(j===0){let a=1-U(.97,1.44);
     alpha(a,()=>{
      let q=[159,311],r=[139-50*spread-34*push,410-16*dip+19*spread-50*push];
      limb(q,r,[163-50*push,354],lin(130,307,129,396,'#ffc21f','#ff9009','#8e440b','#672403'),30);
      oval(r[0]-7,r[1]+4,27,15,'#76350d','#54200c',3,-.07)
     })
    }else alpha(U(.97,1.44),()=>bit(nearPaw,204,338,-.47*(1-out)))
   }
   bit('M89 245L235 231L324 223L324 309L255 308L264 329L188 307L111 308Z',182,274,.12*dry);
   let b=t-echo-ear,wig=calm?0:(.025*sin((t-echo)*4)+(b>=0?.139*sin(b*18)*clamp(1-b/.95):0))*dry;
   saves(()=>{
    c.translate(173,245);c.rotate(nod+wig);c.translate(-173,-245);
    bit(muzzle,172,243,0);
    if(water>0)alpha(water,()=>bit(foxHood,172,243,0));
    if(water>0&&water<1)bubble(166,148,132*water,.64)
   })
 }));
 // Submerge the joints smoothly into the painted swimming pose as the last fin kicks.
 let offset=turn(50*k,-36*k,facing),px=x+offset.x,py=y+offset.y;
 if(full>0)alpha(full,()=>stamp('rosset',px,py,w,1,facing));
 let d=turn(.39*w,-.244*w,facing);tipPoint=P(px+d.x,py+d.y);
 foxCarry=P(px,py);if(s>1.22){
  if(tip>t)fluffy(tipPoint);else{let f=U(1.28,1.59);if(f>.01){bubble(tipPoint.x,tipPoint.y,25*f);shine(tipPoint.x+12*f,tipPoint.y-11*f,5*f)}}
 }
 return P(px,py)
}
function mountFox(){
 saves(()=>{c.translate(1162,15);c.scale(-.91,.95);ledge()})
}
let foxCarry=P(834,442),afterDive=null;let mirrorTarget=P(321,426),reveal=0,braced=0,pressed=0,launchTilt=0,dryH=null;
function shoreMirror(jump=0){
 let ph=calm?0:t,f=call?eased(t-refSpin,0,1.07):0,ang=calm?0:f*TAU;
 onPlate(glass,()=>{
  c.clearRect(0,0,1024,268);c.translate(0,-310);
  at(0,326,0,1,()=>{c.scale(1,-.83);c.translate(0,-254);foxAtShore(0,.23)});
  // Rotate the reflected girl around the contact with the fingertip. One reflection, one pivot.
  let m=actor(0,0,1,0);m.w=293;m.x=321;m.y=150;m.pitch=-.15+.08*sin(2*t);
  m.tailBend=.11*sin(t*4);m.fluke=-.26*sin(t*5);
  let coin=P(mirrorX,mirrorY);
  at(coin.x+12*sin(ang)+(jump?hero.x-321:0),coin.y+3*sin(ph)-(jump?(hero.y-150)*.52:0),ang,1,()=>{
   c.scale(.79,-.69);c.translate(-321,-171);
   if(jump){m.pitch=hero.pitch;m.fluke=hero.fluke;m.tailBend=hero.tailBend;person(m)}else if(!call||f===0)tideBody(m,0);
   else tideBody(m,1.76*f)
  })
 });
 saves(()=>{c.globalAlpha*=.78;
 for(let j=0;j<266;j+=3){let dis=abs(mirrorY-310-j),crest=call?clamp(1-(t-refSpin)*.71):0;
  let dx=sin(j*.21+ph*2)*.98+sin(j*.094-ph*2.6)*1.4+crest*3*sin(dis*.11-12*t);
  c.drawImage(glass,0,j,1024,3,dx,310+j,1024,3)
 }});
 for(let i=0;i<42;i++){let y=338+i*43%202;oval(82+(i*69.8)%854+13*sin(ph*1.4+i),y,8+i%14,.77,'#bcf5ff54')}
}
function wisp(p,d,h){
 let r=sin(PI*d);if(r<=0)return;
 alpha(r,()=>{glow(p.x,p.y,h*2.6,'#fbeca9c1');shine(p.x,p.y,h)})
}
function shore(){
 readyPool();draw(pool,0,0,W,H);falls(t);shoreMirror();
 let g=swimmer(0);shade(332,257,61,.43);
 let a=invitation(),k=gesture?.kind==='dive',u=eased(t-call,.19,1.08);
 g.pitch+=.025*sin(t*2.2)+.096*braced;g.y+=6*braced;
 gaze(g,call?a:P(mirrorX,mirrorY));tideBody(g,0);foxAtShore(0);
 if(call){
  a.x-=12*braced;a.y+=5*braced;
  let p=hand(a);alpha(u,()=>emerge(a));
  if(u>.46){
   let ph=clamp((u-.46)/.54);
   alpha(ph,()=>{glow(p.x,p.y,19+15*braced);shine(p.x,p.y,7+9*braced);
    if(k){oval(p.x,p.y,27-9*braced,26-9*braced,null,'#fff9bddd',2);ribbon([P(p.x-5,p.y),P(p.x-19,p.y-4),P(p.x-27,p.y-1)],.74,2)}
   })
  }
  dryH=a
 }else if(!gesture){
  let a=(t-born)%3.7/3.7;
  if(a<.7){let f=sin(PI*a/.7);alpha(f,()=>{oval(330,443,67+21*a,15+11*a,null,'#ccffff',2);shine(332+52*sin(a*8),422,8)})}
 }
 if(returning&&!call)portals()
}


function foxPos(){
 if(scene==='home')return room.sleep?P(room.pillow.x,room.pillow.y-43):P(280,416+6*sin(t*2.3));
 let u=foxJump?clamp((t-foxJump)/1.33):1;let pos=P(834-59*sin(u*PI)-snout*14,442-54*sin(u*PI)+8*sin(t*2.4)-snout*9);return afterDive&&scene==='cala'&&born===softEntry?blend(afterDive,pos,eased(age(),0,.52)):pos
}
function tailPos(){let p=foxPos();return P(p.x+58,p.y-36)}
function fox(){
 let p=foxPos(),q=tailPos(),u=tip>t?tip-t:0;
 if(scene==='home'&&room.sleep){
  at(p.x,p.y,-.2,1,()=>{at(0,0,-.55,.13,()=>{c.translate(-450,-450);c.translate(0,10*sin(t*1.94));draw(art.rosset,0,0,900);
 oval(200,280,23,36,'#ff960e',null,0,.46);oval(294,309,41,38,'#ff920e',null,0,.11);
 shape('M177 279 Q185 305 219 294 M267 308 Q285 340 324 314',null,'#3f1e15',12);
 shape('M136 345 Q185 396 258 363 Q191 515 136 345Z','#fff2e8');shape('M154 361 Q181 385 227 378',null,'#602112',8)});if(!calm)for(let i=0;i<3;i++){let a=(t*.44+i/3)%1;bubble(-39+a*19,-26-a*44,4+a*6,1-a)}});return
 }
 let a=clamp((age()-.12)/1.15),s=scene==='dive'?a:1;
 shade(p.x,507,72,.25);stamp('rosset',p.x,p.y,148,1,.028*sin(t*3)+snout*.12);
 if(u&&tip-t>.69){fluffy(q)}else if(u){
  at(q.x-21,q.y+20,-.77,1,()=>{let b=1+.1*sin(u*18);c.scale(b,b);for(let i=-5;i<=5;i++){at(5,0,i*.16,.82,()=>{shape('M-5 5Q-16 -23 3 -68Q12 -30 6 -4Z',lin(0,-63,0,1,'#fffce0','#fff3c1','#ff921e','#ec4f13'),'#ffc05b',.85)})}})
 }else if(s>.4){bubble(q.x,q.y,25+sin(3*t)*2);shine(q.x+14,q.y-15,5.5)}
}
function drawFish(x,y,k=1,dir=1,kind=1,angle=0){
 at(x,y,angle,k,()=>{c.scale(dir,1);c.drawImage(art.amics,kind===1?183:0,0,kind===1?173:178,180,-40,-40,80,81)})
}
function fishes(){
 let pos=P(fishX,fishY);saves(()=>{c.globalAlpha=clamp((min(dist(pos,headOf(hero)),dist(pos,headOf(friend)))-46)/51,.04,1);drawFish(pos.x,pos.y,1+.03*sin(t*4),fishS,1,.07*sin(3*t))});

}
function distant(){
 saves(()=>{c.globalAlpha=gesture?.kind==='ball'?.08:.22;
 for(let i=0;i<7;i++){let x=1150-((t*29+23*i)%1330);let y=101+19*sin(t*.9+i*.65)+7*(i%2);at(x,y,0,1,()=>{oval(0,0,10,3.8,'#084f72');shape('M6 0L16 -4V4Z','#084f72')})}})
}
const secret={side:0,newGift:false,start:-90,count:0,isHere:false,f:0,spent:false,dir:0};
function company(dt){
 let m=secret,n=nook,invited=n&&n.settled&&!n.other&&n.side===m.side&&n.lean>.62;
 if(invited&&m.newGift&&!m.spent){
  m.dir=m.side;m.spent=true;m.newGift=false;m.isHere=true;m.start=t;m.count++
 }
 if(!invited||t-m.start>1.33)m.isHere=false;
 let k=m.isHere?1:0;m.f=mix(m.f,k,1-exp(-dt*(m.isHere?6.7:12)));
 if(m.f<.001)m.f=0;
 if(n&&m.isHere&&m.f>.65)hero.happy=max(hero.happy,t+.08)
}
function peekPipa(){
 let u=secret.f,sg=secret.dir,space=fronds;
 let a=P(127+sin(t*1.6)*11+pet.x-52*space,187+8*cos(t*2.18)+pet.y-48*space);
 if(!u)return a;
 let b=sg<0?P(51,238):P(139,227);
 let p=blend(a,b,u);p.x+=sg*13*sin(PI*u);p.y-=8*sin(PI*u);return p
}


function pipaPos(){return peekPipa()}
function curtain(x,y,h,w){
 at(x,y,0,1,()=>{
 c.beginPath();c.ellipse(0,0,w*1.5,h*.5,0,0,TAU);c.clip();let g=lin(-w,0,w,0,'#28badd00','#aefdff93','#2bd4eb26','#edfafa90','#9bfffc00');for(let b=0;b<h;b+=3){c.globalAlpha=.72*sin(PI*b/h);c.fillStyle=g;c.fillRect(-w,-h/2+b,2*w,3)}c.globalAlpha=.59;
 for(let i=0;i<4;i++){let a=sin(2*t+i)*11+(i-1.5)*7;shape('M'+a+' '+(-h/2)+' q27 '+h/3+' 0 '+h*.55+' T'+a+' '+h/2,null,'#cdfdfd9a',i===1?3:1.2)}
 })
}
function pipa(){let p=pipaPos();curtain(182,185,203,31);stamp('pipa',p.x,p.y,116-secret.f*27,1,.08*sin(t*2)+pet.tilt+secret.f*(.32-.13*sin((t-secret.start)*9)));if(!memory.visit.pipa&&age()>6)shine(171,170,7)}
function rock(x,y,s){
 at(x,y,0,s,()=>{shade(0,55,142,.45);shape('M-106 36Q-91 -59 -33 -52Q48 -88 97 -17L119 34Q90 68 -70 60Z',lin(0,-57,0,62,'#d7c8bc','#837695','#404576'),'#506e87',1.5);shape('M-99 -4Q-82 -59 -31 -58Q53 -90 94 -16Q64 -32 38 -14L-15 -27Q-56 -10 -99 -4','#dfc6b5');for(let i=0;i<7;i++)oval(24*i-72,-30+8*sin(i),11,4,'#fff5b493')})
}
function story(){
 let u=t-race.start;
 let nose=smooth(u/1.05),chase=smooth((u-1.68)/1.86),arc=sin(PI*chase);
 let h=race.high;
 let p=P(mix(564,423,nose)+81*chase-55*arc,257+103*chase+113*arc);
 hero.x=mix(race.x,315,nose)+413*chase;hero.y=mix(race.y,287,nose)+62*chase-h*arc;
 hero.dir=chase>.83?-1:1;hero.pitch=.11+arc*(.26-.48*cos(PI*chase));hero.swim=.6;
 if(u>1.02&&u<1.73){hero.happy=t+.37;glow(368,257,22);shine(371,243,6)}
 ribbon(Array.from({length:29},(_,i)=>{let v=chase*i/28;return P(315+413*v,287-h*sin(PI*v)+62*v)}),.40,15);
 ribbon(Array.from({length:28},(_,i)=>{let v=chase*i/27;return P(423+81*v-55*sin(PI*v),257+103*v+113*sin(PI*v))}),.47,15);
 if(chase<.5)curtain(367,245,236,36);
 saves(()=>{c.translate(607,367);shade(0,48,158,.59);clip('M-100 11Q-91 -48 -31 -52Q111 -65 105 3Q105 76 -44 58Q-117 51 -100 11Z');c.drawImage(art.badia,43,648,374,173,-114,-59,226,124)});stamp('pipa',p.x,p.y,142,chase>.65?1:-1,.08*sin(t*5));person(hero);
 if(u>3.32){hero.happy=t+.4;shine(605,258,10);bubble(590,291,8);bubble(631,283,7)}
}
function surface(y,s){
 let w='M-2 '+y;
 for(let i=0;i<=1030;i+=5)w+=' L'+i+' '+(y+waveHeight(i,s));
 return w
}
function waveHeight(x,s){
 return 2.6*sin(x*.037+7*s)+2.5*cos(x*.066-4*s)+11*sin(10*s+x*.052)*clamp(1-abs(x-435)/146)*eased(s,.63,.92)
}
function touchWater(x,y,s,at,r){
 let u=clamp((s-at)/.43),f=sin(PI*u);
 if(f<.001)return;
 alpha(f,()=>{
   for(let i of [-1,1]){
    let w=r*(.25+.72*u);
    let a=x+i*w,b=y+waveHeight(a,s),p='M'+(x+i*w*.43)+' '+(b+5)+' Q'+(a-4*i)+' '+(b-4)+' '+(a+15*i)+' '+(b-20*f)+' Q'+(a+7*i)+' '+(b+2)+' '+(a+41*i)+' '+b;
    shape(p,lin(x,b-28,x,b+4,'#fffde4','#b2fff4c7','#72e1d527'),'#cbf7f7c4',1.5)
   }
   oval(x,y,r*(1+u),4+12*u,null,'#e7ffffbb',1.85)
 })
}
function waterEdge(y,s){
 if(y<-25||s<=.51)return;
 let outer=surface(y,s),u=eased(s,.51,.845);
 alpha(u,()=>{
  shape(outer,null,lin(0,y-15,0,y+16,'#30767c62','#e8ffff9a','#0f9aafb0'),16);
  shape(outer,null,'#f3ffe7cb',2.6);
  for(let i=0;i<28;i++){let x=8+(i*145)%1011,v=y+waveHeight(x,s);oval(x,v+4,3+i%17,1,'#ffffef98')}
 });
 touchWater(544,y,s,.56,65);touchWater(464,y,s,.77,70);touchWater(842,y,s,1.04,51)
}
function sceneLens(s){
 let k=calm?0:eased(s,0,.85)*(1-eased(s,1.06,1.93));
 return {x:514-74*eased(s,.68,1.22),y:222+92*eased(s,.55,1.1),z:1+.145*k}
}
function inLens(l,cb){saves(()=>{c.translate(l.x,l.y);c.scale(l.z,l.z);c.translate(-l.x,-l.y);cb()})}
function through(l,p){return P(l.x+(p.x-l.x)*l.z,l.y+(p.y-l.y)*l.z)}
function crossWater(s,line,draw){
 // Draw both bodies once onto a transparent layer, and refract only the narrow contact band.
 if(s<.065||line<-14){draw();return}
 if(!lens)lens=plate(1536,864);
 onPlate(lens,()=>{
  c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,W,H);c.lineJoin=c.lineCap="round";
  draw();
  c.globalCompositeOperation='source-atop';
  let wet=surface(line,s)+' L1032 590H-3Z';
  shape(wet,lin(0,line,0,line+149,'#b5fcff82','#28c1e52e','#0b74ab09'));
  shape(surface(line,s),null,'#f5fff7d4',6)
 });
 let a=Math.max(0,Math.floor(line-10)),b=a+26;
 function lay(y,h,d=0){if(h>0)c.drawImage(lens,0,y*1.5,1536,h*1.5,d,y,1024,h)}
 lay(0,a);for(let j=0;j<26;j+=2)lay(a+j,2,1.55*sin(j*.46+s*9)*sin(PI*j/26));lay(b,H-b)
}


function fluffy(p){
 at(p.x,p.y,0,1,()=>{
  for(let i=0;i<24;i++){let a=TAU*i/24,r=32+5*sin(i*29)+3*sin(t*7+i);at(0,0,a,1,()=>{shape('M-11 2Q-11 -21 3 -'+r+'Q13 -23 10 1Z',lin(0,-33,0,-4,'#fffde5','#ffe9bb','#f89122','#e25805'))})}
  oval(0,0,15,15,rad(-5,-2,18,'#ffac27','#f26e0d'))
 })
}
function deep(){
 let s=dive,g=swimmer(s),h=friend,o=eased(s,1.61,2.55),wat=306-368*eased(s,.98,1.78),wet=surface(wat,s)+' L1032 610H-4Z';
 let initial=dryH||invitation(),reach=eased(s,.32,.625),takeoff=1-eased(s,0,.15);
 g.pitch+=takeoff*launchTilt;g.y+=takeoff*pressed;
 h.w=mix(initial.w,212,o);h.pitch=mix(initial.pitch,.33,eased(s,.25,.78))-.5*eased(s,.82,1.46)+.17*o;
 h.bob=0;h.tailBend=mix(initial.tailBend,.15*sin(s*5),reach)*(1-o);h.fluke=mix(initial.fluke,.24*sin(s*6.2),reach)*(1-o);
 let k=hand(g),off=loc(h,...idx(h).hand);
 h.x=mix(mix(initial.x,k.x-off.x,reach),684,o);h.y=mix(mix(initial.y,k.y-off.y,reach),207,o);
 gaze(g,h);gaze(h,g);
 let camera=sceneLens(s);
 inLens(camera,()=>{
   let air=wat-306;
   if(wat>-30)saves(()=>{
    c.translate(0,air);draw(pool,0,0,W,H);falls(t);
    alpha(1-eased(s,.19,.64),()=>shoreMirror(s));
    alpha(1-eased(s,.15,.35),()=>shade(332,257,60,.41))
   });
   if(s>.24){
    let d=eased(s,.24,1.03);alpha(d,()=>{
     clip(wet);
     let drift=1-eased(s,.74,1.97);draw(art.badia,-57*drift,(wat-55)*drift,W+114*drift,H+130*drift);
     c.fillStyle=lin(0,wat,0,wat+280,'#aafff747','#58d6eb2d','#0d659a00');c.fillRect(-5,wat,1033,290);
    })
   }
   if(s>1.13)waterLife(.83*eased(s,1.13,1.93));
   let v=eased(s,1.45,2.42);
   if(v>.001){
    fishX=472+146*sin(t*.71);fishY=118+23*sin(t*1.6);fishS=cos(t*.71)>0?1:-1;
    alpha(v,()=>{distant();fishes();shade(509,519,48,.21);pearl(509,410+36*(1-eased(s,1.45,1.75)));if(memory.visit.pipa)pipa();alpha(eased(s,1.84,2.56),()=>showNook(true))})
   }
   crossWater(s,wat,()=>{
    foxAtShore(s);
    if(s<.68){saves(()=>{c.beginPath();c.rect(0,0,W,wat);c.clip();person(h)});alpha(.49+.51*eased(s,.12,.68),()=>{c.beginPath();c.rect(0,wat,W,H-wat);c.clip();person(h)});alpha(1-eased(s,0,.44),()=>oval(h.x+28,wat,70,7,null,'#dafef9ce',2))}else person(h);
    tideBody(g,s);
    if(s>.585&&s<1.74)alpha(eased(s,.585,.63)*(1-eased(s,1.61,1.74)),()=>fingers(g));
    let p=hand(h);
    alpha(1-eased(s,0,.31),()=>{glow(p.x,p.y,24);shine(p.x,p.y,7)});
    wisp(k,clamp((s-.58)/.31),15);
    if(s>2.06)alpha(eased(s,2.06,2.63),()=>{glow(p.x,p.y,25);shine(p.x+5,p.y-11,6)})
   });
   waterEdge(wat,s)
 });
 tipPoint=through(camera,tipPoint)
}
function arrive(){
 let carry=tip,g=hero,h=friend,s=dive,l=sceneLens(s);
 afterDive=through(l,foxCarry);transition('cala');tip=carry;softEntry=t;arriveFX=t;
 if(s>1.68){
   for(let [a,b] of [[hero,g],[friend,h]]){let p=through(l,b);a.x=p.x;a.y=p.y;a.w=b.w*l.z;a.pitch=b.pitch;a.fluke=b.fluke;a.tailBend=b.tailBend;a.tailPhase=b.tailPhase;a.gaze=b.gaze;a.aim=b.aim}
 }
}


let intent='',lesson=null,pet={x:0,y:0,tilt:0},snout=0,muse=0;
function clearLesson(){
 if(dance||lesson){friend.move=null;friend.tempo=friend.watch=friend.spin=0;friend.vel=0;friend.reach=0}
 lesson=null;dance=null;invite=0;muse=0
}
function abandon(){
 release();clearLesson();seat=false;intent='';
 hero.tempo=friend.tempo=0;hero.spin=friend.spin=0;
 if(ball.state!=='free'){ball.state='free';Object.assign(ball,avoid(ball))}
 selected=false
}
const girlSpot=a=>blend(headOf(a),a,.47);
function islands(){
 let p=pipaPos(),f=foxPos();
 return [[headOf(hero),38+hero.w*.14],[headOf(friend),37+friend.w*.15],[P(f.x-28,f.y-25),65],...(firstStroke||memory.visit.pipa||age()>7?[[P(p.x+21,p.y-8),56]]:[])]
}
// Find the nearest free position, retaining a finger's intent independently.
function avoid(p,margin=0){
 let centres=islands(),bound=(x,y)=>P(clamp(x,41,983),clamp(y,91,516)),q=bound(p.x,p.y);
 let bad=r=>centres.some(([v,z])=>dist(r,v)<z+margin-.5);
 if(!bad(q))return q;
 let best=null,cost=1e9;
 for(let [v,z] of centres){
  if(dist(v,p)>z+margin+102)continue;
  let phase=atan2(p.y-v.y,p.x-v.x);
  for(let i=0;i<24;i++){
   let a=phase+i*TAU/24,u=bound(v.x+cos(a)*(z+margin+1),v.y+sin(a)*(z+margin+1));
   let d=dist(u,p)+.18*dist(u,ball);if(d<cost&&!bad(u)){best=u;cost=d}
  }
 }
 return best||q
}
function receiver(p){
 let fp=foxPos(),pp=pipaPos(),options=[['fox',dist(p,fp)/113],['pipa',dist(p,pp)/105]];
 for(let a of [friend,hero])options.push([a.id?'friend':'hero',min(dist(p,headOf(a))/117,dist(p,a)/122,dist(p,hand(a))/97)]);
 options.sort((a,b)=>a[1]-b[1]);return options[0][1]<1?options[0][0]:''
}
function goal(dest){
 if(dest==='pipa'){let q=pipaPos();return P(q.x+30,q.y+59)}
 if(dest==='fox'){let f=foxPos();return P(f.x-83,f.y-28)}
 let a=dest==='friend'?friend:hero,p=pointOf(a,true),r=pointOf(a),mid=blend(p,r,.51);
 if(!a.front)return P(r.x+a.dir*18,r.y-10);
 return P(mid.x,mid.y-15)
}
// Read the finger's bow relative to its chord, independent of sampling speed.
// Never measure the offsets imposed by keeping the ball off the faces.
function passBend(g){
 let a=g.start,b=g.p,d=dist(a,b);
 if(d<48||g.points.length<3)return null;
 let dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,area=0,length=0,prev=a,height=0;
 for(let q of g.points){
  let step=dist(prev,q),h=abs((q.y-a.y)*dx-(q.x-a.x)*dy);
  area+=step*(height+h)*.5;length+=step;prev=q;height=h
 }
 return smooth((area/max(1,length)-9)/42)
}
function send(dest,force=.55,curve=null){
 let from=P(ball.x,ball.y);
 release();clearLesson();seat=false;intent='';selected=false;
 hero.tempo=friend.tempo=hero.spin=friend.spin=0;firstStroke=true;
 let target=dest==='friend'?friend:dest==='hero'?hero:null;
 if(target){
  let d=from.x-target.x;
  if(abs(d)>56)face(target,d);
  target.watch=t+.37;target.open=max(.21,target.open);target.front=true
 }
 let end=goal(dest),high=min(max(0,min(from.y,end.y)-82),35+68*force);
 let dt=clamp(dist(from,end)/(360+215*force),.43,1.45);
 // Only a reply to a drawn pass changes shape. Keep D's clock and catch points.
 let reply=dest==='hero'&&curve!==null?ball.state:'';
 if(reply)high=min(max(0,min(from.y,end.y)-94),mix(10,reply==='fox'?156:133,curve));
 Object.assign(ball,{state:'air',from,dest,start:t,dt,loft:high,force,curve,reply});pop(.89,.56)
}
function poseForBall(dt){
 let s=ball.state,mixIn=1-exp(-dt*15);
 for(let [key,a] of [['friend',friend],['hero',hero]]){
  let catchIt=s==='air'&&ball.dest===key,got=s===key,want=intent===key||catchIt||got;
  let v=catchIt?clamp((t-ball.start)/ball.dt):0;
  let closing=got?1:catchIt?smooth((v-.37)/.58):0;
  a.open=mix(a.open,want?1-closing:0,mixIn);
  a.fold=mix(a.fold,1.83*closing,1-exp(-dt*21));
  if(want)a.watch=t+.18;
  if(!want&&a.open<.02)a.open=0;
  if(got&&a.id)a.pitch=.09*sin((t-ball.hold)*6.7);
 }
 let f=intent==='fox'||s==='air'&&ball.dest==='fox';
 snout=mix(snout,f?1:0,mixIn);
 if(s!=='pipa'){
  let ready=intent==='pipa'||s==='air'&&ball.dest==='pipa';
  pet.x=mix(pet.x,ready?18:0,1-exp(-dt*4.6));
  pet.y=mix(pet.y,ready?8:0,1-exp(-dt*5));
  pet.tilt=mix(pet.tilt,ready?.24:0,mixIn)
 }
}
function updateBall(dt){
 let s=ball.state;
 if(s==='drag'&&gesture?.kind==='ball'&&gesture.moved){
  let p=gesture.p;intent=receiver(p);
  let q=avoid(P(p.x,p.y-15),4);Object.assign(ball,q);
  for(let a of [hero,friend])gaze(a,ball)
 }else if(s==='air'){
  let end=goal(ball.dest),v=clamp((t-ball.start)/ball.dt),q=blend(ball.from,end,v);
  if(ball.reply){
   // Leave the paws and muzzle clear, then rise through the open water.
   let phase=v-(ball.reply==='fox'?.19*ball.curve*sin(PI*v):0),bend=sin(PI*phase)**2;
   q.y-=ball.loft*bend;
   if(ball.reply==='pipa')q.x-=min(33,max(0,end.x-ball.from.x)*.32)*ball.curve*bend
  }else q.y-=4*ball.loft*v*(1-v);
  if(v<.98)q=avoid(q);
  Object.assign(ball,q);
  if(v>=1){ball.state=ball.dest;ball.hold=t;pop(1.32,.48);foam(ball.x,ball.y,4,.34);
   if(ball.dest==='fox'){foxJump=t;tip=0}
   else if(ball.dest==='pipa'){ball.bx=pet.x;ball.by=pet.y;ball.take=P(ball.x,ball.y)}
   else{let a=ball.dest==='hero'?hero:friend;a.happy=t+.44;if(a.id)memory.friend.replies++}
  }
 }else if(s==='hero'||s==='friend'){
  let a=s==='hero'?hero:friend,d=t-ball.hold;
  Object.assign(ball,goal(s));
  if(a.id&&d>.84-.25*ball.force){a.reach=t+.28;send('hero',clamp(1.16-ball.force,.25,1),ball.curve)}
 }else if(s==='pipa'){
  let d=t-ball.hold,u=smooth((d-.22)/1.19),slip=smooth((d-.21)/.6);
  pet.x=ball.bx+44*u;pet.y=ball.by+121*u-19*sin(PI*u);
  pet.tilt=.21+.23*sin(PI*u)+.08*sin(d*12);
  let p=pipaPos();
  ball.x=mix(ball.take.x,p.x+30,u)+56*(slip-u);
  ball.y=mix(ball.take.y,p.y+59,u)+52*(slip-u)+8*sin(PI*u);
  if(d>1.54){foam(p.x+44,p.y+39,6,.42);send('hero',.47,ball.curve)}
 }else if(s==='fox'){
  let d=t-ball.hold,u=smooth((d-.11)/.87),p=foxPos();
  ball.x=p.x-83+165*u;ball.y=p.y-28-97*sin(PI*u)-20*u;
  if(d>1){tip=t+.67;send('hero',.96,ball.curve)}
 }else if(s==='free'){
  let q=avoid(P(ball.x,ball.y+(selected?0:sin(t*2.9)*dt*6.4)));
  Object.assign(ball,q)
 }
}
function drawPalms(a){
 let g=turns[a.id];
 at(a.x,a.y+a.bob,0,a.w/1024,()=>{c.scale(a.dir,1);c.rotate(rot(a));c.translate(-g.x,-g.y);
 for(let i=0;i<2;i++)saves(()=>{let h=i?g.right:g.left;c.translate(h[0],h[1]);c.rotate(armBend(a,i));c.translate(-h[0],-h[1]);c.beginPath();c.arc(h[2],h[3],63,0,TAU);c.clip();draw(g.parts[i],0,0,788,1024)})})
}
function drawBall(){
 let {x,y,state}=ball;shade(x,519,48,.21);pearl(x,y);
 if(state==='hero'||state==='friend'){let a=state==='hero'?hero:friend;if(a.front)drawPalms(a);else fingers(a)}
 if(state==='pipa'&&(t-ball.hold<.27||t-ball.hold>1.20)){
  let p=pipaPos();at(p.x,p.y,.08*sin(t*2)+pet.tilt,1,()=>{c.beginPath();c.rect(-10,19,50,24);c.clip();stamp('pipa',0,0,116)})
 }
 if(selected){oval(x,y,39,39,null,'#fff8c6',2);glow(hand(friend).x,hand(friend).y,27)}
}
function heldHint(){
 if(!intent)return;let a=goal(intent);glow(a.x,a.y,26,'#ffe5867a')
}
function pearl(x,y,r=31){
 at(x,y,.10*sin(t*3),r/31,()=>{
  glow(0,0,49,'#ffb2b1a1');
  oval(0,0,31,31,rad(-9,-12,45,'#fffcea','#ffda7e','#ff9a79','#d24588','#8a3482'),'#ffedbe',2);
  saves(()=>{c.clip();c.rotate(t*.66);for(let i=0;i<5;i++){c.rotate(TAU/5);shape('M0 0Q-25 -8 -19 -28L-7 -32Q-16 -21 0 0',lin(0,-29,0,0,'#9b69e6','#72deeb','#fbf7da'),'#ffeed1',1.2)}
  });
  bubble(0,0,32,.98);shine(-9,-10,8)
 })
}
function helpCue(){
 if(!help||t-help.start>2.8)return;let z=clamp((t-help.start)%1.4/1.26),target=help.to,row=Array.from({length:13},(_,i)=>blend(help.from,target,i/12));ribbon(row,.6,3);let p=blend(help.from,target,z);
 at(p.x,p.y,-.35,.86,()=>{oval(0,0,14,12,'#7c3c28','#fff4ba',2);for(let i=-1;i<=1;i++)oval(11*i,-14+abs(i)*4,5,7,'#723d25','#fff4ba',1.6)})
}
// Qui s’amaga ara? The same two fronds stay attached to the same two stems.
let nook=null, fronds=0, backwash=0, octTime=0, octOffer=0;
const leftStem=P(81,408),rightStem=P(198,407),octArm=()=>P(69,427+4*sin(t*2.8));
const hiding=()=>nook.other?friend:hero,looking=()=>nook.other?hero:friend;
function foldNook(){
 if(!nook)return;
 let h=hiding(),l=looking();nook=null;octOffer=t+.6;
 for(let a of [hero,friend]){a.move=null;a.vel=0;a.wind=0;a.open=a.fold=a.reach=a.watch=0;a.spin=a.tempo=0;a.pending=null;a.flip=0;a.front=false}
 if(h===friend)go(friend,[P(252,193),P(475,147),P(627,194)],365,()=>face(friend,hero.x-friend.x));if(l===friend)face(friend,hero.x-friend.x);
}
function tuck(other){
 let swapping=!!nook,prev=nook?.lastSeen||1;
 if(!swapping)abandon();else{hero.move=friend.move=null;hero.vel=friend.vel=0}
 seat=false;mode='free';firstStroke=true;invite=0;dance=null;octTime=t;
 nook={plunge:null,wheel:null,depth:0,hat:0,shock:0,scan:0,bag:[],lift:0,peekAt:0,duck:0,meet:0,other,phase:swapping?'swap':'arriving',side:0,lastSeen:0,sideHint:prev<0?1:-1,search:0,since:t,angle:[0,0],seenAt:t,smile:0,lean:0,settled:false,found:false,clean:0,wrong:false,run:null,peekX:prev<0?1:-1,mark:0,grip:null,looked:0};
 let h=hiding(),l=looking();
 for(let a of [hero,friend]){a.watch=a.fold=a.open=a.tempo=a.spin=a.flip=0;a.pending=null;a.front=false}
 // Take different depths while exchanging roles. The outgoing swimmer stays above.
 let up=swapping?[P(262,207),P(418,244)]:[P(422,238)];
 go(l,up,366,()=>face(l,-90));
 let entry=swapping||h.x>365?[P(339,348),P(230,365),P(164,349)]:[P(220,335),P(164,349)];
 go(h,entry,414,()=>{if(!nook||hiding()!==h)return;
  h.dir=-1;h.pending=null;h.flip=0;nook.phase='closed';nook.since=t;nook.settled=true;
  nook.angle=[.69,.69];nook.lastSeen=0;foam(164,342,4,.42)
 });
 pop(.78,.46)
}

const lane=s=>s===2?0:s;
function pocket(p){return abs(p.x-150)<30?2:p.x<150?-1:1}
function nextHide(n){
 let from=lane(n.sideHint);
 // Discover the seam once. Later she can double back or swim to either neighbour.
 if(!n.bag.length){
   n.bag=[-1,2,1];
   for(let i=2;i;i--){let j=Math.floor(Math.random()*(i+1));[n.bag[i],n.bag[j]]=[n.bag[j],n.bag[i]]}
 }
 let target=n.mark?n.bag.pop():2,to=lane(target);
 let fake=from===to||(!n.wrong&&Math.random()<.39);
 let way=fake?(from?-from*.74:(Math.random()<.5?-.86:.86)):0;
 n.run={from,to,start:t,fake,way,target,duration:fake?1.01:.79};
 n.wrong=false;n.search=0;n.peekAt=0;n.mark++;
}
function slip(n){
 let a=n.run;if(!a)return;
 let f=clamp((t-a.start)/a.duration),d=clamp((f-.19)/.81);
 n.peekX=a.fake?(d<.42?mix(a.from,a.way,smooth(d/.42)):mix(a.way,a.to,smooth((d-.42)/.58))):mix(a.from,a.to,smooth(d));
 if(f>=1){n.sideHint=a.target;n.peekX=a.to;n.run=null}
}

function cueSide(side){
 let n=nook;if(!n)return;
 if(side===n.side)side=0;
 if(n.other){
  if(!side&&n.found&&!n.run)nextHide(n);
  if(side){
    n.search=side;
    if(!n.run&&side!==n.sideHint){n.wrong=true;n.peekAt=t}
  }
 }
 if(n.wheel)return;
 if(!n.other&&n.side&&side!==n.side&&n.lastSeen===n.side&&(!n.found||t-n.since<.77)&&!n.plunge){
  const a=looking();
  n.meet=0;n.plunge={start:t,lane:n.lastSeen,x:a.x,y:a.y,pitch:a.pitch,turn:0};
  n.duck=t
 }
 n.smile=0;n.found=false;n.since=t;
 n.side=side;n.phase=n.settled?(side?'peek':'closed'):n.phase;octTime=t;
 ripple(side===2?150:side<0?83:223,348);pop(side?.98:.64,.38)
}
function leafPress(p){
 if(!nook)return '';
 if(near(p,68,425,51))return 'swap';
 if(nook.meet>.81&&nook.found&&dist(p,hand(looking()))<40)return 'swing';
 if(nook.hat&&(p.y<223||p.x>=277)){let a=kelpPoint(looking());if(dist(p,a)<34)return 'tickle'}
 if(near(p,219,451,65)||p.y>399&&p.x>136&&p.x<266&&p.y<505)return 'sit';
 let s=looking();
 if(p.x>=277&&(near(p,s.x,s.y,70)||near(p,headOf(s).x,headOf(s).y,58)))return 'swap';
 if(p.y>205&&p.y<407&&p.x<277)return 'frond';
 if(p.x>273&&p.x<355&&p.y>377&&p.y<505)return 'leave';
 return ''
}
function diveAfter(n,l,dt){
 let d=n.plunge;if(!d)return false;
 let u=t-d.start,into=eased(u,0,.48);
 let retreat=d.turn?t-d.turn:max(0,u-.77),out=eased(retreat,0,.57);
 let depth=n.depth=into*(1-out),lunge=d.lane<0?150:d.lane===2?194:237;
 let high=d.lane<0?180:221;
 let surprise=d.turn&&d.opposite,arc=sin(PI*out);
 n.behind=depth>.69;l.move=null;l.dir=-1;l.front=false;
 let q=blend(d,P(lunge,291),into);
 l.x=mix(q.x,surprise?426:335,out)+arc*(surprise?71:23);
 l.y=mix(q.y,high,out)-(calm?0:arc*(surprise?111:63));
 l.spin=0;l.flip=0;l.pending=null;
 kick(l,323*abs(sin(PI*into))+depth*48+320*arc,0,dt);
 l.pitch=mix(mix(d.pitch,1.68+.14*sin(16*u),into),.24,out)-.53*arc;
 l.fluke+=depth*.44*sin(u*21);l.tailBend+=depth*.15*sin(u*18);
 gaze(l,P(lunge,320));
 if(depth>.68&&!d.brushed){d.brushed=true;octTime=t}
 if(d.brushed&&out>.2&&!d.caught){n.hat=t;n.toss=0;d.caught=true;l.happy=t+.42}
 if(surprise&&arc>.57)l.happy=t+.33;
 if(out>=1){n.plunge=null;n.behind=false;n.depth=0}
 return true
}
function kelpPoint(a){return world(a,.686,.128)}
function shakeOff(n){
 if(n.toss)return;n.toss=t;let l=looking();n.from=kelpPoint(l);
 l.happy=t+.68;pop(1.3,.31)
}
function wear(n,l){
 let p=kelpPoint(l),r=0;
 if(n.toss){
  r=clamp((t-n.toss)/.78);
  p=blend(n.from,P(178,302),smooth(r));p.y-=74*sin(PI*r)
 }
 at(p.x,p.y,-l.pitch+.16*sin(8*t)+r*TAU,1-.86*r,()=>{
  for(let j of [-1,1,0])at(0,0,j*.98+.18*cos(7*t+j),j? .79:1,()=>{
   shape('M0 4 Q-29 -17 -8 -31Q4 -38 -1 -45 C19 -31 19 -15 0 4',lin(-11,-34,7,-8,'#ffee88','#9ecf34','#2c9753','#0b5151'),'#225747',1.6);
   shape('M0 3Q-7 -14 0 -32',null,'#e1e563',2)
  });
  oval(-2,0,7,5,rad(-4,-2,8,'#fffdda','#ffa74d','#a33a3b'),'#793b25',1.2)
 })
}
function grasp(n,p){
 let a=hand(looking());
 n.wheel={base:a,p:a,started:t,angle:0,fly:0,dx:a.x-p.x,dy:a.y-p.y,
   old:[hiding(),looking()].map(a=>({pitch:a.pitch,w:a.w}))};
 n.phase='swing';n.toss=n.hat=0
}
function ride(n,h,l,dt){
 let g=n.wheel,r=g.fly?t-g.fly:0;
 let lift=eased(t-g.started,0,.19),back=eased(r,.29,.98);
 let u=lift*(1-back),s=g.fly?clamp(r/.98):0;
 if(!g.fly){
  let p=gesture?.p||g.base;
  g.p=P(clamp(p.x+g.dx,173,609),clamp(p.y+g.dy,134,348));
  g.angle=mix(g.angle,clamp((p.y-g.base.y)*.008+(p.x-g.base.x)*.0017,-.83,.94),1-exp(-11*dt))
 }else{
  let sweep=sin(PI*s);
  g.p=blend(g.origin,g.base,smooth(s));g.p.x+=sweep*(g.auto?137:61);g.p.y-=sweep*(g.auto?75:44);
  g.angle=g.a*(1-smooth(s))+(calm?0:(g.auto?.84:.52)*sin(TAU*s)*sweep);
 }
 let a=blend(g.base,g.p,lift);
 for(let [i,b] of [h,l].entries()){
  let dir=i?-1:1;
  b.dir=dir;b.bob=0;b.spin=0;b.w=g.old[i].w;
  b.pitch=g.old[i].pitch*(1-u)+.23*u+dir*g.angle;
  let off=loc(b,...idx(b).hand);
  b.x=a.x-off.x;b.y=a.y-off.y;
  b.fluke=.42*sin(t*7+i);b.tailBend=.21*sin(t*7+i-.71);
  if(r>.26&&r<.41)b.happy=t+.42
 }
 gaze(l,h);gaze(h,l);
 if(s>=1){n.wheel=null;n.phase='found'}
}

function swimNook(dt){
 let n=nook,h=hiding(),l=looking(),f=1-exp(-dt*12);
 if(!n.settled){cruise(h,dt);cruise(l,dt);gaze(l,h);return}
 if(n.wheel){ride(n,h,l,dt);return}
 let touchLeaf=gesture?.kind==='frond'&&!gesture.moved;
 if(touchLeaf&&!gesture.peek&&!n.side&&t-gesture.began>.15){
   gesture.peek=true;cueSide(pocket(gesture.start))
 }
 slip(n);let side=n.side,u=t-n.since;
 if(n.hat&&t-n.hat>2.55&&!n.toss)shakeOff(n);
 if(n.toss&&t-n.toss>.78){n.hat=n.toss=0}

 for(let i=0;i<2;i++){
  let q=(i===0?-1:1),hint=n.other&&n.sideHint===q&&!side;
  let twitch=!calm&&u>1&&u%3.13<.52?.055*sin(12*u):0;
  let act=gesture?.kind==='frond'&&gesture.moved&&(gesture.anchor?.mid||gesture.anchor?.i===i);
  let mid=side===2,match=!n.other||side===n.sideHint,high=n.other&&n.sideHint===2;
  let seam=high&&!side?.11+.082*sin(t*5):0;
  if(high&&side&&side!==2&&n.peekAt&&!calm)seam+=.22*sin(PI*clamp((t-n.peekAt-.36)/1.06))**2;
  let target=act?gesture.angle:mid?(match?.76:.19):q===side?(high?.63:1.25):side&&match?.302:hint?.05+twitch:seam+twitch*.33;
  if(!act&&!side&&n.plunge)target+=n.depth*(q===n.plunge.lane?.46:.17);
 if(!act&&touchLeaf&&gesture.peek&&side!==2&&side===q)target=min(target,1.17);
 n.angle[i]=act?target:mix(n.angle[i],target,f);
 }
 let exposed=n.other?n.sideHint:side,visible=!n.run&&!!side&&side===exposed&&(side===2?min(...n.angle)>.35:n.angle[side===-1?0:1]>.68);
 // Never hand the seeker the hidden swimmer's coordinates. Record a sighting only through an open leaf.
 if(visible&&n.lastSeen!==side){n.lastSeen=side;n.seenAt=t}
 let seek=n.other?n.search:n.lastSeen;
 if(visible&&n.plunge&&!n.plunge.turn){
   let d=n.plunge;d.turn=t;d.opposite=side!==d.lane;d.base=l.pitch;
   if(d.opposite){n.shock=t;h.happy=t+.69}
 }
 let diving=diveAfter(n,l,dt);
 if(l.move&&seek)l.move=null;
 if(diving){}else if(l.move)cruise(l,dt);
 else{
  let missed=!n.other&&!calm&&n.duck&&t-n.duck<.83?sin(PI*clamp((t-n.duck)/.83)):0;
  let p=seek===2?P(324,248-n.lift*48):seek<0?P(303,217):seek>0?P(365,318):P(422,237);
  if(!visible&&!side&&!n.other){
    let track=seek<0?PI:seek===2?1.65:0;
    let s=t-(n.duck||n.since);
    p=P(351+56*cos(track+s*2.28),228+61*sin(track+s*2.28));
  }
  let dx=p.x-l.x,dy=p.y-l.y;let speed=min(325,hypot(dx,dy)*4.5),d=min(1,speed*dt/max(.1,hypot(dx,dy)));
  let lean=clamp(atan2(dy,abs(dx)+8)*.31,-.41,.46);
  l.x+=dx*d;l.y+=dy*d;l.dir=-1;l.pending=null;l.flip=0;l.front=false;l.spin=0;
  kick(l,speed,(seek===2?.23:seek<0?.54:seek>0?.28:.08)+lean,dt);gaze(l,seek===2?P(155,244):seek<0?P(96,310):seek>0?P(222,329):P(150,357));
  let close=dist(l,p)<26;
  if(n.toss)l.pitch+=.061*sin(20*(t-n.toss))*(1-clamp((t-n.toss)/.44));
  if(close&&visible&&seek===side&&!n.found){
   n.found=true;n.smile=t;n.phase='found';l.happy=h.happy=t+.59;l.reach=t+.48;
   pop(1.5,.33)
  }
 }
 let emerge=visible?1:n.run&&side&&(side===2?abs(n.peekX)<.49:side*n.peekX>.06)?.89:0;
 // When you miss she peeps out, then ducks back into the SAME pocket.
 let tease=n.other&&side&&!n.run&&!visible&&n.peekAt&&!calm?sin(PI*clamp((t-n.peekAt-.31)/1.23))**2:0;
 if(tease>.33)h.happy=t+.22;
 let high=side===2&&visible;
 let lifting=gesture?.anchor?.mid&&gesture.moved;
 n.lift=mix(n.lift,high?(lifting?clamp((gesture.angle-.34)/.77):.54+.23*sin(4*u)):0,1-exp(-dt*12));
 n.lean=mix(n.lean,emerge,f);let e=n.lean;
 let head=n.other?n.peekX:lane(exposed);
 let x=180+head*(n.other?mix(n.run&&n.side?49:15,head<0?69:62,e):(head<0?68:64)*e),y=345-e*(head<0?26:47)-(n.other?2:0)+4*sin(PI*head);
 if(!head){x=175-31*e;y=349-84*e-58*n.lift}
 if(head&&e>.01&&visible){x=mix(x,head<0?111:228,e);y-=e*(head<0?61:23)}
 if(n.shock&&t-n.shock<1.05)y-=38*sin(PI*clamp((t-n.shock)/1.05));
 if(tease){y-=tease*(head?59:89);x+=tease*(head?head*35:-32)}
 h.x=mix(h.x,x,n.run&&n.side?1-exp(-dt*24):f);h.y=mix(h.y,y,f);
 if(visible||!head&&n.other&&!n.run&&n.sideHint===2)h.dir=1;else if(e<.19)h.dir=-1;
 h.front=false;h.spin=0;h.bob=sin(t*3)*2;
 kick(h,38,visible?-.04+.09*sin(t*4.2):.23+head*.10*e,dt);h.w=mix(h.w,h.id?182:202,1-exp(-dt*36));
 h.tailBend=.16+.072*sin(t*4);h.fluke=.16*sin(t*5)+.17*sin(t*3);
 // Both swimmers bob around one shared contact, controlled by the grip.
 n.meet=mix(n.meet,visible&&n.found?1:0,1-exp(-dt*14));
 if(n.meet>.002&&h.dir===1&&visible){
  let a=hand(h),b=hand(l);l.x+=(a.x-b.x)*n.meet;l.y+=(a.y-b.y)*n.meet;gaze(l,h)
 }
 gaze(h,!n.other&&secret.isHere&&secret.f>.62?pipaPos():l)
}
const stems=[leftStem,rightStem],leafFrames=[],leaves=[];
function gripAt(p){
 let i=p.x<146?0:1,b=stems[i],m=leafFrames[i];
 if(!m||!nook)return null;
 let x=p.x-b.x,y=p.y-b.y;
 return {i,x,y,mid:pocket(p)===2,r:max(18,hypot(x,y)),m,angle:pocket(p)===2?min(...nook.angle):nook.angle[i]}
}
function pullBlade(g,p){
 let a=g.anchor,b=stems[a.i],sign=a.i?1:-1;
 if(a.mid){
  g.angle=clamp(a.angle+(g.start.y-p.y)/83,0,1.18);
  if(g.angle>.36&&nook.side!==2)cueSide(2);
  if(g.angle<.2&&nook.side===2)cueSide(2);
  return
 }
 let da=delta(atan2(a.y,a.x),atan2(p.y-b.y,p.x-b.x));
 g.angle=clamp(a.angle+da*sign*1.26,0,1.29);
 let side=sign;
 if(g.angle>.47&&nook.side!==side)cueSide(side);
 if(g.angle<.22&&nook.side===side)cueSide(side)
}
function bladeFrame(i,open,growth){
 let a=gesture?.kind==='frond'&&gesture.anchor;
 let d=i?-1:1,b=stems[i],g=clamp(growth),m;
 if(a&&gesture.moved&&!a.mid&&a.i===i){
   let p=gesture.p,dx=p.x-b.x,dy=p.y-b.y;
   let da=delta(atan2(a.y,a.x),atan2(dy,dx)),scale=clamp(hypot(dx,dy)/a.r,.47,1.32);
   m=new DOMMatrix().rotate(da*180/PI).scale(scale).multiply(a.m)
 }else{
   let wind=calm?0:.024*sin(t*2.32+i*.86);
   m=new DOMMatrix().rotate((d*(-open*1.19-.21*(1-g))+wind)*180/PI).scale(d*mix(.36,1,g)*(1-.16*open),mix(.21,1,g)*(1-.34*open));
 }
 leafFrames[i]=m;return m
}
let caveArt;
function grotto(){
 if(!caveArt){
  caveArt=plate(630,435);
  onPlate(caveArt,()=>{
   c.scale(2,2);c.translate(0,-223);
   let arch="M8 420C-7 391 9 324 32 307Q40 271 86 266Q130 229 166 256Q235 237 248 298Q290 336 270 407L236 421Z";
   shape(arch,lin(168,252,172,420,'#f9cf9c','#a87f88','#5e5174','#294361'),'#574452',2);
   saves(()=>{clip(arch);
    for(let j=0;j<21;j++){
     let a=PI*(j+.5)/21,x=133+123*cos(a),y=403-133*sin(a);
     at(x,y,1.57-a,.89+.18*sin(7*j),()=>{
      oval(0,0,29,21,rad(-6,-16,39,'#ffe2aa','#b18086','#5f4977','#263b54'),'#554862',1.4);
      shape('M-27 -5Q-18 -24 4 -20Q-12 -16 -27 -5','#ffe8ad9d');
      for(let k=0;k<12;k++)oval(21*sin(7*k+1),10*cos(k*9),2.4,.83,'#4c355c43')
     })
    }
    shape("M12 443C14 367 30 261 138 268C231 260 274 347 262 432Z",rad(151,319,130,'#13203f','#144c60','#288478','#473d60'),'#503955',6);
    for(let j=0;j<16;j++){
     let x=40+12*j,y=403-11*sin(j),d=16+15*sin(j*8);
     at(x,y,.59*sin(j*2),1,()=>{
      shape('M0 5Q-21 -19 -7 -43Q-7 -23 5 -20Q17 -15 0 5',lin(0,-41,2,0,'#87c365','#2b8173','#163950'));
      oval(-4,-2,14,7,lin(0,-9,0,6,'#909fa5','#665284','#2b4062'))
     })
    }
   })
  })
 }
 draw(caveArt,0,223,315,217.5)
}
function makeBlade(i){
 let img=plate(450,478);
 onPlate(img,()=>{
  c.scale(2,2);c.translate(90,216);
  c.lineCap=c.lineJoin='round';
  let path=i?'M-2 2C-22 -3 -43 -26 -41 -50C-82 -75 -46 -97 -60 -111Q-79 -123 -53 -139C-38 -164 -42 -172 -60 -162Q-52 -188 -7 -176C19 -173 36 -204 65 -171Q76 -155 64 -151Q105 -145 106 -104Q98 -111 84 -103Q116 -55 76 -41Q74 -12 0 2Z':
  'M0 2C-49 0 -69 -35 -51 -57C-78 -68 -70 -107 -49 -115Q-49 -160 0 -152C25 -150 45 -179 32 -197C54 -203 87 -183 78 -161Q117 -150 100 -107Q122 -76 89 -62Q94 -17 43 -16Z';
  let ribs=i?'M0 0Q-17 -41 22 -82T17 -141Q3 -162 45 -179':'M0 0C36 -44 -21 -93 32 -132Q75 -161 40 -191';
  c.shadowColor='#082538cd';c.shadowBlur=22;c.shadowOffsetY=14;c.shadowOffsetX=4;
  shape(path,lin(-29,-181,18,0,'#fae289','#93bb43','#27926d','#094a52','#102e42'),'#234343',2);
  c.shadowColor='transparent';c.shadowBlur=0;
  saves(()=>{clip(path);
   shape(ribs+'L146 -222V19H0Z',lin(-1,-83,98,-94,'#0b5458','#52963b','#9cc13e','#588235','#114852'));
   for(let k=0;k<8;k++){
    let u=k/7,y=-7-u*150,x=i?9-12*sin(6*u):6+33*u*u+7*sin(7*u);
    for(let sign of [-1,1]){
     at(x,y,0,1,()=>{
      c.scale(sign*(.79+.20*sin(5*k+sign)),1);
      let span=23+6*sin(k+sign);
      let p='M0 5C26 -21 61 2 121 -73 C97 -2 31 -4 0 '+span+'Z';
      shape(p,lin(13,13,3,-17,'#00373f72','#135a4585','#d3e95582','#fff8a423'));
      shape('M4 5Q19 -4 44 -9T99 -52',null,lin(0,5,99,-52,'#102d337e','#fffab75a','#c6e58021'),1.35)
     })
    }
   }
   shape(path,null,'#0f383966',13);
   for(let j=0;j<680;j++){
    let x=17+94*sin(j*432.13),y=-189*(j*.61803%1);
    oval(x,y,.67+(j%5)*.67,.51+j%3*.32,j%3?'#ffed8b24':'#0d343a46',null,0,-.61)
   }
   let lip=i?'M-65 -161Q-46 -187 -27 -148Q-23 -129 -53 -108Q-14 -109 -8 -134Q1 -165 -31 -188Z M65 -151C96 -156 116 -99 84 -103Q112 -111 65 -151 M85 -99Q112 -73 65 -63Q98 -42 85 -99':
    'M31 -198Q104 -163 35 -124C73 -126 104 -157 79 -182Z M-56 -115Q-75 -83 -34 -74Q-57 -89 -44 -122 M100 -109C73 -108 97 -79 54 -72Q93 -67 100 -109';
   shape(lip,lin(-15,-178,45,-85,'#fbe589','#8fcc48','#286349','#92c638','#87c251','#26583d'),'#275943a6',1.2);
   shape(ribs,null,'#11374794',10);shape(ribs,null,lin(0,0,34,-175,'#1d4948','#7b9234','#bbc73c','#feea88','#80ab43'),5);
   for(let j=0;j<9;j++){
    let x=(i?-13:51)+9*sin(j*.41),y=-124+7*j,r=(2.3+j%4)*(.75+.26*cos(j));
    oval(x,y,r,r*.78,rad(x-1,y-1,r,'#ffe780','#e99632','#974032'),'#913d315e',.82)
   }
   shape('M-64 -123Q-38 -161 -2 -152T39 -199 M65 -181Q85 -163 69 -147',null,'#ffed96ab',3);
   shape(path,lin(0,-71,-14,1,'#0c474500','#072f40b9'))
  })
 });
 return img
}
function kelpBlade(i,open,growth){
 let b=stems[i],m=bladeFrame(i,open,growth);
 let a=gesture?.kind==='frond'&&gesture.anchor,grab=a&&!a.mid&&a.i===i;
 if(!leaves[i])leaves[i]=makeBlade(i);
 let flex=calm||grab?0:(.032*sin(3.3*t+1.5*i)+.19*open+.09*(nook?.depth||0)*sin(18*t));
 // The base stays planted. Flex increases from the grip to the tip.
 saves(()=>{
  c.translate(b.x,b.y);c.transform(m.a,m.b,m.c,m.d,0,0);
  for(let j=0;j<12;j++){
   let v=(12-j)/12,delta=flex*v*v*80,end=flex*(v-1/12)**2*80;
   let y=-216+j*20;
   c.save();c.translate(delta,y);c.transform(1,0,(end-delta)/20,1,0,0);
   c.drawImage(leaves[i],0,j*40,450,40,-90,0,225,20.37);c.restore()
  }
 });
 if(i===1)octHold={m,flex,b};
 return P(b.x+2*m.a-29*m.c,b.y+2*m.b-29*m.d)
}

// Use the original front-right arm up to its last full-sized sucker.
// Material coordinates below are in the 178 by 180 octopus cell.
let octHold=null;
function drawHoldingOctopus(oct,g,nod,k){
 let sx=(1-.04*g),sy=(1+.046*g),scale=k*80/178;
 let base=(x,y)=>{
  let q=turn(sx*scale*(x-89),sy*(-8+k*.45*(y-180*40/81)),nod);
  return P(oct.x+q.x,oct.y+8+q.y)
 };
 let reach=eased(-Math.log(max(.001,1-g)),.135,1.7);
 if(reach>0&&octHold)curlArm(base,reach,k,octHold);
 at(oct.x,oct.y+8,nod,1,()=>{
  c.scale(sx,sy);
  if(reach>0){
   c.translate(0,-8);c.scale(scale,k*.45);c.translate(-89,-180*40/81);
   let p=new Path2D('M134 108.3 Q145 104.3 151 105.2 H180 V157 H140 L139 130 L134 127 Z');
   p.rect(-1,-1,181,182);c.clip(p,'evenodd');
   c.drawImage(art.amics,0,0,178,180,0,0,178,180)
  }else drawFish(0,-8,k,1,0)
 })
}
function veinPoint(leaf,x,y){
 // Evaluate the identical piecewise bending field used by kelpBlade.
 let {m,b,flex}=leaf, s=(y+216)/20,j=clamp(Math.floor(s),0,11),v=1-j/12;
 x+=80*flex*mix(v*v,(v-1/12)**2,s-j);
 return P(b.x+m.a*x+m.c*y,b.y+m.b*x+m.d*y)
}
function curlArm(base,u,k,leaf){
 const L=(x,y)=>veinPoint(leaf,x,y);
 const origin=base(129,115.55),q=base(140,112.1);
 const r=L(-16,-19),pin=L(2,-31),tip=L(-5,-20);
 let mid=P(mix(origin.x,r.x,.51),439+3.1*sin(t*2.8-.56)-2*leaf.m.b);
 let end=blend(base(143,137),tip,u),palm=blend(base(161,125),r,u);
 let p=blend(base(149,111),mid,u);
 let first=blend(base(143,109),P(p.x-24,p.y-1.65),u);
 let second=P(2*p.x-first.x,2*p.y-first.y);
 // Unroll the small original curl before closing around the rib.
 let free=sin(PI*u)**2;
 let v=blend(base(161,116),L(-18,-8),u);
 v.x-=7*free;v.y+=2.4*free;
 let grip=blend(base(149,139),pin,u);
 grip.x+=12*free;grip.y-=4*free;end.x+=17*free;end.y-=5*free;
 function unroll(a,v){return P(a.x+v*free,a.y-4*free)}
 let spine=[],length=0;
 function curve(a,b,c,d,count){
  for(let i=spine.length?1:0;i<=count;i++){
   let f=i/count,w=1-f,point=s=>w*w*w*a[s]+3*w*w*f*b[s]+3*w*f*f*c[s]+f*f*f*d[s];
   let x=point('x'),y=point('y'),prev=spine.at(-1);
   if(prev)length+=hypot(x-prev.x,y-prev.y);
   spine.push({x,y,s:length})
  }
 }
 curve(origin,q,first,p,20);
 curve(p,second,v,palm,24);
 let heel=length;
 curve(palm,P(2*palm.x-v.x,2*palm.y-v.y),unroll(blend(base(158,139),L(-4,-36),u),10),grip,12);
 curve(grip,unroll(blend(base(145,139),L(8,-26),u),14),unroll(blend(base(140,134),L(5,-17),u),16),end,8);
 for(let j=0;j<spine.length;j++){
  let a=spine[j],l=spine[max(0,j-1)],r=spine[min(spine.length-1,j+1)];
  let theta=atan2(r.y-l.y,r.x-l.x);
  a.dx=-sin(theta);a.dy=cos(theta);a.angle=theta;
  a.radius=k/1.4*(4.38+1.15*eased(a.s,0,23)-2.02*smooth(a.s/length)-1.59*eased(a.s,heel,length));
 }
 saves(()=>{
  c.lineJoin=c.lineCap='round';
  let pt=(a,h)=>[a.x+a.radius*h*a.dx,a.y+a.radius*h*a.dy];
  // Tapered cross sections. The lower edge remains in shade, including through the bend.
  function band(upper,lower,col,start=0,off=0){
   let path=new Path2D();
   for(let j=start;j<spine.length;j++){let a=spine[j],[x,y]=pt(a,upper);if(j===start)path.moveTo(x,y+off);else path.lineTo(x,y+off)}
   for(let j=spine.length-1;j>=start;j--){let [x,y]=pt(spine[j],lower);path.lineTo(x,y+off)}
   path.closePath();c.fillStyle=col;c.fill(path)
  }
  band(-1.43,1.63,'#1a10273a',30,3.1);band(-1.5,1.45,'#1206394c',41,1.1);
  band(-1.1,1.45,'#29163439',7,2.2);band(-.96,1.36,'#2414335a',17,1.37);
  if(u>.996){
    let notch=new Path2D();notch.rect(-42,-38,1146,699);
    let lip=[L(-8,-25),L(-5.8,-24),L(-4.7,-22),L(-3.6,-21),L(-3.5,-20),L(-4.6,-18),L(-6.9,-16),L(-8.2,-16)];
    lip.forEach((p,i)=>i?notch.lineTo(p.x,p.y):notch.moveTo(p.x,p.y));notch.closePath();
    c.clip(notch,'evenodd')
  }
  band(-1.12,1.17,'#552274');
  band(-1,1.02,'#813ba7');
  band(-.94,.78,'#974bba');
  band(-.9,.57,'#ab5ace');
  band(-.86,.36,'#c06edc');
  band(-.79,.14,'#d381dd');
  band(-.75,-.12,'#e893e0');
  band(-.67,-.27,lin(origin.x,origin.y,palm.x,palm.y,'#e99bda','#ffa9d9','#ffd1bb','#e8a1db'));
  band(-.57,-.43,'#ffe2bf73');
  let last=spine.at(-1);
  oval(last.x,last.y,last.radius,last.radius,'#cf78cd','#693083',.72);
  // The spacing and diameters shrink along the same arc as the flesh.
  let index=1;
  function along(s){
   while(index<spine.length-1&&spine[index].s<s)index++;
   let a=spine[index-1],b=spine[index],v=clamp((s-a.s)/max(.001,b.s-a.s));
   return {...blend(a,b,v),radius:mix(a.radius,b.radius,v),angle:atan2(mix(a.dx,b.dx,v)*-1,mix(a.dy,b.dy,v)),dx:mix(a.dx,b.dx,v),dy:mix(a.dy,b.dy,v)}
  }
  for(let j=0;j<81;j++){
   let a=along(length*(j+.21)/81),w=sin(j*418.89),z=sin(189*j);
   let [x,y]=pt(a,w*.76);
   oval(x,y,.46+.27*z,.28+.11*w,j%2?'#ffe7f23d':'#823eae35',null,0,a.angle)
  }
  index=1;
  // Fixed material stations keep suckers from sliding as the arm stretches.
  let count=17, room=length-11-k*4.7;
  for(let j=0;j<count;j++){
   let v=j/(count-1),s=k*4.7+room*v*(1+.145*v*(1-v));
   if(u<1)s=mix(k*4.7+7.7*j,s,eased(u,.53,1));
   if(s>length-9)break;
   let a=along(s),turnIn=eased(s,heel-10,heel+8);
   let [x,y]=pt(a,1.25-.5*turnIn),size=a.radius*.65*eased(length-s,9,14);
   at(x,y,a.angle,size,()=>{
    oval(.01,.14,1.11,.85,'#53226783');
    oval(0,0,1,.73,lin(0,-.72,0,.75,'#dfb5f5','#cb94e3','#a777c1'),'#6c348c',.19);
    oval(.02,.04,.49,.35,lin(0,-.26,0,.34,'#713985','#b383bd'));
    oval(-.26,-.42,.37,.1,'#fff3f5b3')
   });

  }
 })
}

function suckerArm(i,p,b,grip,g){
 let q=P(b.x+(i?1:-1)*14,b.y-9+5*sin(3*t+i)),r=P((p.x+b.x)/2,b.y+(i?36:12)+4*cos(2*t));
 let c1=P(mix(p.x,r.x,.68),r.y),c2=P(q.x,q.y+32);
 let line='M'+p.x+' '+p.y+' C'+c1.x+' '+c1.y+' '+c2.x+' '+c2.y+' '+b.x+' '+b.y+'Q'+(b.x+(i?10:-10))+' '+(b.y-8)+' '+grip.x+' '+grip.y;
 c.lineCap='round';shape(line,null,'#462151',17);shape(line,null,lin(p.x,p.y,grip.x,grip.y,'#842f8c','#aa54bc','#86469d','#f394b9'),14);
 for(let j=1;j<11;j++){
   let v=j/11,u=1-v,point=key=>u**3*p[key]+3*u*u*v*c1[key]+3*u*v*v*c2[key]+v**3*b[key],x=point('x'),y=point('y');
   oval(x,y+1.6,4.5-j*.19,2.4,lin(x,y-1,x,y+4,'#fff1ca','#ff96b4','#a75792'),'#893f87',.55,-.13);oval(x,y+1.5,1.4,.92,'#b6447e');oval(x-2,y-4,1.4,1.08,'#eb9ddd')
 }
 oval(grip.x,grip.y,7,6,rad(grip.x-2,grip.y-3,8,'#ffc0c9','#d578b2','#773b95'),'#6b336a',1.1);
 shape('M'+grip.x+' '+grip.y+'q'+(i?-6:6)+' -3 '+(i?-9:9)+' 1',null,'#f6a5cd',4)
}
function mossLip(){
 let edge='M1 448 Q22 427 61 427Q72 418 94 422 Q121 407 139 420 Q156 408 187 419Q198 423 198 439Q95 459 1 448Z';
 shape(edge,lin(64,414,77,451,'#d7df53','#64a72e','#327039','#224937','#4c3435'));
 for(let j=0;j<104;j++){
  let x=10+183*(j*.618%1),y=423-6*sin(x*.024-1.7)+5*sin(7*j)+j%8;
  oval(x,y,2.4+j%4,2+j%3.5,['#74ae1e','#c3d622','#647e1b','#c6da4a','#f5df7c88'][j%5],null,0,.6*sin(7*j))
 }
}
function armCurve(ax,ay,bx,by,bend){
 let mx=(ax+bx)*.5,my=(ay+by)*.5+bend;
 let line='M'+ax+' '+ay+' Q'+mx+' '+my+' '+bx+' '+by;
 c.lineCap='round';shape(line,null,'#5a2c72',15);shape(line,null,lin(ax,ay,bx,by,'#a14bbb','#e488cf','#bd72d5'),12);
 for(let j=1;j<8;j++){let v=j/8,w=1-v;oval(w*w*ax+2*w*v*mx+v*v*bx,w*w*ay+2*w*v*my+v*v*by+2.7,2.35,1.95,'#ffb4d8','#973e91',.5)}
 oval(bx,by,7,6,'#e799d9','#873879',1);oval(bx-1,by-2,3,1.5,'#fff6deb5')
}
function showNook(arriving=false){
 let n=nook,g=fronds,oct=octArm(),drift=calm?0:sin(t*3.1)*2;
 shade(110,461,108,.28);
 if(n){
  let h=hiding(),l=looking();shade(150,397,146,.32);
  if(n.settled){
   // A small recess in the existing rock. The fin is clear of the stone lip.
   grotto();
  }
  if(!n.wheel)person(h);
  if(n.behind)person(l);
  if(!n.settled&&dist(h,l)<177){alpha(.22,()=>shade(h.x,h.y+66,69,.25))}
 }
 if(g>.125){
  let tips=[];for(let i=0;i<2;i++){
   let k=n?(n.settled?n.angle[i]:.72):.64+.09*sin(t*3+i);
   tips[i]=kelpBlade(i,k,g)
  }
  mossLip();
  for(let i of [0])suckerArm(i,P(oct.x+(i?20:-14),oct.y+5),stems[i],tips[i],g)
 }
 if(n&&n.other&&n.settled&&n.lean<.25){
   let a=n.peekX<0?-1:1,left=a<0;
   let q=P(152+n.peekX*60,237+9*sin(PI*n.peekX)+abs(n.peekX)*11-5*(1-abs(n.peekX))*sin(t*5));
   alpha((1-n.lean*4)*clamp((hiding().y-267)/64),()=>at(q.x,q.y+.9*drift,.21*drift,1,()=>{
    c.scale(-a*1.25,1.31);shape('M-3 1Q-3 -23 21 -17Q32 -14 36 -11',null,'#743914',6);shape('M-3 1Q-3 -23 21 -17Q32 -14 36 -11',null,'#f89d28',3.5);
    shape('M-8 8 C-4 -18 19 -20 21 -5 C22 8 4 7 10 -4 Q15 1 17 -4 C14 -11 4 -8 1 10Z',lin(-9,-19,2,5,'#65243e','#ef9f26','#8b381a'),'#723024',1.5);
    for(let i=0;i<5;i++)oval(1+5*cos(i*1.26),3+5*sin(i*1.26),4,3,'#ffdda5','#c47a2e',.7,i*1.26);
    oval(1,3,2.8,2.8,'#f98619')
   }))
  }
 if(n){
   if(n.wheel)person(hiding());if(!n.behind)person(looking());
   if(n.hat)wear(n,looking())
  }
 let octK=1.12+.28*g+.12*(arriving?1:clamp(1-(t-octTime)*2));
 let shift=n?(n.run?n.peekX:n.side):0;let nod=calm?0:.08*sin(3*t)+.12*shift-.16*sin(PI*clamp((t-octTime)/.36));drawHoldingOctopus(oct,g,nod,octK);
 if(!calm&&t-octTime<.9){let u=clamp((t-octTime)/.9);bubble(84+16*u,397-u*54,4,1-u)}
 if(!n&&g>.54){if(backwash>t){let p=hand(friend);glow(p.x,p.y,19);shine(p.x,p.y,6)}let x=111+5*sin(t*2.1);armCurve(84,429,x,380+7*cos(t*4),10)}
}
function watchRock(dt){
 if(scene!=='cala')return;
 let pass=hero.move&&dist(hero,P(132,363))<144&&!race&&!seat&&!link;
 if(pass){backwash=t+1.72;friend.reach=t+.81}
 if(!nook&&link&&dist(hand(hero),P(167,379))<102&&!gesture)tuck(true);
 fronds=mix(fronds,nook?1:backwash>t||octOffer>t?.84:.075,1-exp(-dt*7))
}



function cove(){
 background('badia');distant();waterLife(.83);fishes();
 if(race){story();return}
 let chasePet=ball.state==='pipa'||intent==='pipa'||ball.state==='air'&&ball.dest==='pipa';
 if((firstStroke||memory.visit.pipa||age()>7)&&!chasePet)pipa();
 traces();
 let foreground=ball.state==='fox'||intent==='fox'||ball.state==='air'&&ball.dest==='fox';if(!foreground)fox();
 if(nook){showNook();drawBall();return}
 showNook();
 let actors=link?[hero,friend]:[friend,hero].sort((a,b)=>a.y-b.y);
 for(let a of actors){if(a===hero&&seat&&!hero.move)shade(190,404,76,.43);else shade(a.x,min(517,a.y+174),a.w*.32,.16);person(a)}
 if(link&&!link.started)fingers(hero)
 if(!firstStroke&&!link&&age()<4&&ball.state==='free'){let p=hand(friend);glow(p.x,p.y,25);shine(p.x+5,p.y-11,6)}
 if(chasePet)pipa();if(foreground)fox();drawBall();if(gesture?.kind==='ball'&&gesture.moved)heldHint(gesture.p);
 if(invite&&age()>6.2&&!gesture&&!link&&!dance){let p=hand(friend);glow(p.x,p.y,22)}
 if(age()>4&&age()<7&&t-last>3&&!gesture&&!link&&!lesson&&ball.state==='free'&&min(dist(headOf(friend),P(862,286)),dist(headOf(hero),P(862,286)))>149){
 let a=sin(PI*(age()-4)/3);
 shine(877,286,9);at(891-69*a,298-32*a,1.3*a,.27+.23*a,()=>{c.translate(-room.pillow.x,-room.pillow.y);pillow()})}
 if(!nook&&age()>8&&age()<10&&t-last>4&&!gesture&&!link&&!lesson&&ball.state==='free'){shine(119,393,9);if(age()>8.7&&age()<9.22)for(let i=0;i<4;i++){let b=(age()-8.7)*1.8;bubble(120+26*b*(i-1),380-(20+i*9)*b,4+i,1-b)}}
 helpCue()
}
// Soft occlusion in the floor plane and a shorter contact shadow directly at each foot.
function grounded(x,y,w,h,strength=1){
 alpha(strength,()=>at(x,y,0,1,()=>{
  c.scale(w,h);
  oval(.08,.01,1.36,1.14,rad(.08,.03,1.25,'#452035a9','#68273e70','#49335000'));
  oval(0,0,.96,.48,rad(0,0,1,'#481d30c0','#531c3389','#451b2c00'))
 }))
}
function pillow(pos=room.pillow,tilt=-.038,weight=1){
 let {x,y}=pos,ride=pos!==room.pillow;
 let carrying=gesture?.kind==='pillow'&&gesture.moved;
 if(!ride)grounded(x,y+(carrying?46:30),85,16,carrying?.5:.89);
 at(x,y,tilt,1,()=>{
  c.scale(1/sqrt(weight),weight);
  draw(art.velvet,-84,-35,168,70);
  if(!ride&&room.sleep)grounded(-2,-10,51,10,.77)
 })
}
function lantern(){
 let k=canvas.width/W;
 if(gesture?.kind==='lamp'&&gesture.moved){paintLantern();return}
 let d=roomCache.lantern??=plate(Math.ceil(242*k),Math.ceil(190*k));
 let {x,y}=room.lamp;
 if(d.dark!==!!room.dark){
  onPlate(d,()=>{c.clearRect(0,0,d.width,d.height);c.setTransform(k,0,0,k,(121-x)*k,(90-y)*k);paintLantern()});d.dark=!!room.dark
 }
 saves(()=>{c.resetTransform();c.drawImage(d,Math.round((x-121)*k),Math.round((y-90)*k))})
}
function paintLantern(){
 let {x,y}=room.lamp,held=gesture?.kind==='lamp'&&gesture.moved;
 grounded(x,y+53+(held?17:0),39,10,held?.5:.92);
 at(x,y,held?.063*sin(t*5):0,1,()=>{
  if(!room.dark){
   glow(0,4,84,'#fff5aeb8');
   at(-6,52,0,1,()=>{c.scale(1,.32);glow(0,0,104,'#ffcb567f')})
  }
  let tile=roomCache;
  if(room.dark&&!tile.unlit){
   let v=tile.unlit=plate(176,236);
   onPlate(v,()=>{c.filter='saturate(.4) brightness(.71)';draw(art.light,0,0,176,236);
    c.filter='none';c.globalCompositeOperation='source-atop';oval(89,147,76,75,rad(88,134,72,'#535888ee','#65619aaa','#3c377600'))})
  }
  grounded(1,53,27,6,held?.29:.83);
  draw(room.dark?tile.unlit:art.light,-41,-56,82,112);
  if(!room.dark)glow(-2,9,27+sin(t*3),'#fffdbace')
 })
}
const dyePos=i=>[P(758,438),P(820,424),P(878,423),P(937,435)][i];
let perfumeTime=-3;
function dresser(){
 let k=canvas.width/W,age=t-perfumeTime;
 if(age<.46&&!calm){paintDresser();return}
 let d=roomCache.dresser??=plate(Math.ceil(353*k),Math.ceil(144*k));
 if(d.color!==memory.design.tail){
  onPlate(d,()=>{c.clearRect(0,0,d.width,d.height);c.setTransform(k,0,0,k,-671*k,-363*k);paintDresser()});d.color=memory.design.tail
 }
 saves(()=>{c.resetTransform();c.drawImage(d,Math.round(671*k),Math.round(363*k))});
 let p=dyePos(d.color);shine(p.x-5,[398,390,388,398][d.color],5.5+1.5*sin(3*t))
}
function paintDresser(){
 let choice=memory.design.tail;
 // The shallow mother-of-pearl tray borrows its wood from the room.
 if(!roomCache.tray){
  let tray=roomCache.tray=plate(576,136);
  onPlate(tray,()=>{
   c.scale(2,2);c.translate(144,31);
   oval(0,9,141,24,lin(-139,0,138,0,'#833c32','#fcbc64','#bb552e','#fbc671','#9f4230'),'#83372b',1);
   oval(0,4,141,24,lin(-140,0,139,0,'#eda358','#fff7b2','#d47e36','#ffe99b','#d57636'),'#732c23',1.3);
   oval(0,1,138,24,'#ba6441','#ffe9a1',2.3);
   saves(()=>{oval(0,2,135,21,null);c.clip();c.drawImage(art.llar,1100,585,318,100,-136,-20,272,44);
    oval(0,0,136,20,lin(0,-20,0,20,'#742b4b75','#fa8c910a','#b0364640'))})
   for(let j=0;j<37;j++){let a=j*PI/36;oval(137*cos(a),9+23*sin(a),1.35+1.25*sin(a),1.8,'#ffdf85','#934f2b',.52)}
  })
 }
 grounded(849,480,140,25,.88);
 draw(roomCache.tray,705,426,288,68);
 let order=[2,1,3,0];
 for(let i of order){
  let p=dyePos(i),sel=choice===i,w=sel?61:52+(i%2)*2,h=w*1.24,delta=max(0,t-perfumeTime);
  let lift=sel&&!calm&&delta<.42?13*sin(PI*delta/.42):0;
  let y=465+[1,-7,-9,1][i];
  grounded(p.x,y-1,w*.55,7,.94);
  if(sel){glow(p.x,y-31,52,'#fffaa091');grounded(p.x,y,w*.36,4,.78)}
  at(p.x,y-lift,sel?.028:-.045+.022*i,1,()=>{
   draw(art['ink'+i],-w/2,-h,w,h);
   if(sel){glow(-3,-h+8,19,'#fffbbaad');shine(-6,-h+7,5)}
  })
 }
}
function pullShell(){
 let p=helm(),v=p.x,y=p.y,held=gesture?.kind==='tide';
 let end=tide.on?low:y;
 let cord=lin(v-2,0,v+2,0,'#87332c','#ffc35d','#fff3ad','#bd7136');
 shape('M'+v+' 0V'+(y-33),null,cord,3.6);
 for(let d=y-53;d>3;d-=22)oval(v,d,3.2,4,cord,'#a86234',.65);
 if(tide.on&&low-y>24)alpha((low-y-24)/30,()=>{
   shape('M'+v+' '+(y+31)+'V'+(low-13),null,cord,3);
   for(let a=y+45;a<low-19;a+=18)oval(v,a,3.3,4.1,cord,'#804224',.6);
   at(v,low,0,1,()=>{
    oval(0,0,17,18,cord,'#7b3627',1.5);
    saves(()=>{oval(0,0,14,14,null);c.clip();c.drawImage(art.pull,art.pull.width*.398,art.pull.height*.329,art.pull.width*.204,art.pull.height*.169,-14,-14,28,28)});
    shape('M-6 -2L0 5L6 -2',null,'#fff4cc',2.4)
   })
 });
 if(held||!tide.on)glow(v,y,53,'#ffef9e90');
 at(v,y,calm?0:.042*sin(t*2.1),held?1.08:1,()=>draw(art.pull,-34,-42,68,84))
}

// A visitor outside the window on the far side of the water.
let visitor={x:642,y:253,side:1,learned:0,shift:-8,was:false,returning:false};
function beginWindow(){
 let q=visitor;q.was=false;q.returning=!!q.learned;q.side=q.learned||1;q.x=454+185*q.side;q.y=246;q.shift=t
}
function followPillow(dt){
 let q=visitor,s=(tide.on?raft:room.pillow).x<360?-1:1;
 if(room.sleep&&(!q.was||((gesture?.kind==='pillow'||gesture?.kind==='raft')&&gesture.moved&&s!==q.side))){
  if(q.was||!q.returning)q.side=s;
  q.shift=t;q.learned=q.side
 }
 q.was=room.sleep;
 let passed=t-q.shift,u=room.sleep&&q.returning&&passed<1.17;
 if(passed>=1.17&&room.sleep)q.returning=false;
 let target=454+q.side*(room.sleep?(u?mix(78,43,sin(passed*PI/1.17)**2):53):149);
 let ready=q.side>0?147:226;
 let y=room.sleep?((gesture?.kind==='pillow'||gesture?.kind==='raft')&&gesture.moved?(tide.on?ready+21:259):ready):252;
 q.x=mix(q.x,target,1-exp(-dt*5.3));q.y=mix(q.y,y,1-exp(-dt*7.6))
}
function portGlass(){
 let v=visitor,side=v.side;
 at(454,190,0,1,()=>{
  oval(0,0,132,121,null);c.clip();
  if(!room.sleep)drawFish(146*sin(t*.71),2+cos(t)*22,.8,cos(.71*t)>0?1:-1);
  let visible=smooth((134-abs(v.x-454))/61),dx=side*visible;
  let move=tide.on?(tide.peek||0):0;
  let nnX=-24-25*dx+5*cos(t*1.1),nnY=-12+9*dx+6*sin(2*t);
  let dive=move*smooth((256-tide.level)/35);
  nnY=mix(nnY,-59+3*sin(1.9*t),move);
  nnY=mix(nnY,49+5*sin(t),dive);
  nnX=mix(nnX,-29+4*cos(t*1.3),move);
  if(!room.guest)stamp('nacar',nnX,nnY,121-24*move,1,.08+.10*sin(t*.8));
  if(visible>.005){
   let x=clamp(v.x-454,-73,73),y=clamp(v.y-190,-50,50)-12*move;
   let above=smooth((267-tide.level)/48)*move*(side>0?1:0);
   x-=9*above;y-=18*above;
   alpha(visible,()=>stamp('pipa',x,y+3*sin(3*t),81,-side,.13*side+.07*sin(2*t)))
  }
  c.fillStyle=lin(0,-105,0,113,'#c8ffff25','#28dbe921','#0a94b83e');c.fillRect(-134,-123,268,246);
  c.scale(1,.918);
  oval(0,0,134,134,rad(4,6,138,'#17577900','#357da700','#08638700','#095e7915','#00364f9a'));
  shape('M-123 -11 Q-119 -90 -26 -122 Q-96 -91 -123 -11','#f5ffe678');
  shape('M-83 -94 Q-17 -148 60 -107 Q-17 -123 -83 -94','#dfffff66');
  shape('M-101 -99L-63 -114L-129 18L-130 -42Z M-57 -117L-48 -117L-111 16L-119 20Z',lin(-91,-107,-65,20,'#f1ffff4a','#afffff1f','#fcffff00'));
  shape('M69 98Q106 66 123 15Q120 88 48 117Z','#e9ffea29');
  oval(0,0,130,130,null,'#fffcce65',2);
 });
 saves(()=>{
  oval(886,217,74,108,'#a7f3f024');c.clip();
  c.globalAlpha=.92;if(pic.fade>0)mealMirror();else person({...hero,x:879,y:208,w:118,pitch:.1+.10*sin(t),dir:-1,spin:0});
  c.globalAlpha=1;
  shape('M833 194L910 92H940L811 258Z M812 280L943 102V118L811 299Z',lin(870,124,862,282,'#fffbe052','#fffffe16','#dfffff00'));
  at(886,217,0,1,()=>{c.scale(1,1.46);oval(0,0,75,75,rad(0,0,74,'#62abc800','#90ffd600','#01454524'))})
 })
}

// La marea de la Copinya. Resting furniture and the temporary ride have separate coordinates.
const dropX=740,high=196,low=346;
const tide={on:false,level:low,target:low,pull:low,alpha:0,speed:0,flight:null,awake:0,laugh:0,crests:[],spray:[],splash:-2};
const raft={x:0,y:0,vx:0,vy:0,tilt:-.09,spin:0,weight:1,homeX:0,lift:0};
const helm=()=>P(dropX,tide.on?tide.pull:low+(!calm?4*sin(2.7*t):0));
function seaY(x){
 let z=tide,dx=x-raft.x;
 let y=z.level+(calm?0:(2.7*sin(t*2.3+x*.021)+1.6*cos(x*.038-t*3.1)+.9*sin(t*3.7+x*.068)));
 y+=clamp(z.speed*.027,-9,9)*sin((x-dropX)*.009);
 for(let p of z.crests){let a=t-p.t,r=(abs(x-p.x)-a*315)/35;if(abs(r)<3)y+=p.h*(1-a/1.23)*(1-2*r*r)*exp(-r*r)}
 return y
}
function loadLine(){return seaY(raft.x)+(room.sleep?2:-11)}
function landTide(){
 let z=tide,b=raft;
 z.flight=null;z.peek=0;z.crests=[];z.spray=[];z.laugh=z.awake=z.speed=0;z.touchdown=-10;z.brace=0;
 if(!z.on)return;
 z.level=z.pull=z.target;z.alpha=1;
 Object.assign(b,{x:b.homeX,vx:0,vy:0,tilt:0,spin:0,weight:room.sleep?.92:1});b.y=loadLine()
}
function wakeTide(){
 if(tide.on)return;
 Object.assign(tide,{on:true,target:low,level:low,pull:low,alpha:0,crests:[],spray:[],speed:0,flight:null});
 Object.assign(raft,{...room.pillow,homeX:room.pillow.x,tilt:-.09,vx:0,vy:0,spin:0,weight:1,lift:0});
 tide.awake=t+.97;pop(.72,.66)
}
function tideSplash(x,amount,wide=false){
 let z=tide,h=clamp(amount,.12,1),y=seaY(x);
 if(t-z.splash<.16)return;z.splash=t;
 z.crests.push({x,t,h:(calm?3:14)*h});
 if(!calm)for(let sign of [-1,1])for(let j=0;j<6;j++){
  z.spray.push({t,x:x+sign*((wide?62:20)+j*2+3*sin(j*8)),y:y+4,vx:sign*(31+j*25+14*cos(j*.6+sign))*h,vy:-(255-14*j+54*sin(j*4+sign))*h,r:3.6-j*.28+sin(j*5+sign)*.8})
 }
 pop(.66+.76*h,.33+h*.48)
}
function launchFox(board,hop=false,from=rider(),jump=0){
 let z=tide,b=raft;
 z.flight={from,board,hop,start:t,jump,d:calm?.34:jump?.61+.21*jump:hop?.69:clamp(.49+dist(from,b)/1000,.52,.92)};
 room.sleep=board;z.awake=t+3.5;
 if(hop){b.vy+=jump?57:145;b.spin-=.78}
 pop(hop?1.39:.86,.61)
}
function impact(){
 let a=t-(tide.touchdown??-10);
 return a>=0&&a<.29?sin(PI*pow(a/.29,.65)):0
}
function rider(){
 if(gesture?.kind==='rider'&&gesture.ferry)return gesture.ferry;
 let b=raft,z=tide,r=z.flight,lean=b.tilt,u=clamp((z.awake-t)*2.1),on=room.sleep;
 let brace=calm?0:z.brace||0,hit=calm?0:impact();
 let a=r?clamp((t-r.start)/r.d):0,air=sin(PI*a),jump=r?.jump||0;
 if(r)u=1;
 let press=clamp(brace+hit)*(1-air),reach=calm?0:r?smooth(a/.2)*smooth((1-a)/.22):0;
 let sy=1-.21*press+reach*(.10-.21*air**4),sx=1/sqrt(sy);
 let angle=mix(-.69,-.32,u)-press*.22+hit*.21;
 let w=121+u*7;
 // Plant the near paw on the seam, in pillow coordinates, before applying the tilt.
 let foot=turn(-.201*w*sx,.287*w*sy,angle),paw=foot.x-4;
 let offset=turn(-4,-foot.y-b.weight*18,lean);
 let p=on?{x:b.x+offset.x,y:b.y+offset.y,angle:lean+angle,w,nap:1-u,paw,sx,sy}:
   {x:280,y:416+6*sin(t*2.3),angle:.028*sin(t*3),w:148,nap:0,sx:1,sy:1};
 p.coil=press;p.air=reach;p.joy=on&&!r&&z.touchdown&&t-z.touchdown<1;
 p.wow=clamp(press*.82+reach*1.45);
 if(!r)return p;
 let f=r.from,q=smooth(a),lift=calm?9:Math.min(79,max(7,min(f.y,p.y)-67));
 for(let k of ['x','y','angle','w'])p[k]=mix(f[k],p[k],q);
 p.nap=0;p.paw=null;
 if(jump&&!calm){
  // A continuous launch velocity. The arc converges on the moving support.
  let arc=4*a*(1-a),apex=max(72,min(f.y,p.y)-(77+jump*70));
  p.y=apex+(a<.5?f.y-apex:p.y-apex)*(1-2*a)**2;
  p.x+=arc*(f.x<176?1:-1)*(44+jump*28);
  if(jump>=.8)p.angle-=TAU*smooth((a-.08)/.8);
  else p.angle+=.67*sin(2*PI*a);
  p.angle-=.24*air
 }else{
  p.y-=air*lift;p.angle+=air*(r.hop?-.43:.37)*(r.board?1:-1);
  if(r.hop&&!calm)p.x+=air*(r.from.x<172?1:-1)*31
 }
 return p
}
const freePaw=new Path2D('M-5 181L39 181L79 231L53 291H-5Z');
const brushTip=new Path2D('M290 47H454V283L329 288L306 242L314 200L288 172Z');
function foxAct(p){
 at(0,0,0,2,()=>{
  let extend=p.air||0,squat=p.coil||0;
  let angle=extend*.69-squat*.39,tail=.20*extend-.14*squat;
  if(abs(angle)+abs(tail)<.025)draw(art.rosset,0,0,450);
  else{
   let whole=new Path2D();whole.rect(0,0,450,450);whole.addPath(freePaw);whole.addPath(brushTip);
   saves(()=>{c.clip(whole,'evenodd');draw(art.rosset,0,0,450)});
   for(let [part,x,y,rot] of [[freePaw,62,250,angle],[brushTip,314,223,tail]]){
    at(x,y,rot,1,()=>{c.translate(-x,-y);c.clip(part);draw(art.rosset,0,0,450)});
    saves(()=>{oval(x,y,part===freePaw?14:13,part===freePaw?9:16,null);c.clip();draw(art.rosset,0,0,450)})
   }
  }
  let f=p.wow||0;
  if(f>.01)alpha(f,()=>{
   // Open the eyebrows and round the muzzle before the leap.
   for(let [x,y,rx,ry] of [[101,141,13,21],[149,154,21,25]]){
    oval(x,y,rx,ry,'#fffef1','#6a2915',2,-.29);
    let dx=extend*5-squat*4,dy=squat*7-extend*6;
    oval(x+dx,y+dy,rx*.54,ry*.62,'#2a100b');oval(x+dx+3,y+dy-5,3.4,4,'#fffef7');
    shape('M'+(x-rx+1)+' '+(y-ry-5)+'q'+rx+' -17 '+(rx*1.85)+' -1',null,'#6f3017',4.5)
   }
   shape('M69 174Q106 191 134 175Q128 233 96 219Q82 206 69 174Z','#fff0e0');
   oval(106,198,16,18,'#4a171b','#812323',2.4,-.24);
   oval(106,207,11.5,6.8,'#ff8b85',null,0,-.22)
  });
  if(p.joy){
   oval(155,182,15,7,'#f5775866');
   if(impact()>.28){oval(147,152,19,19,'#ff941d');shape('M129 158Q143 134 162 155',null,'#54200d',5)}
  }
 })
}

function tideZone(p){
 if(dist(p,helm())<44||tide.on&&abs(p.x-dropX)<31&&p.y>=high-17&&p.y<=low+31)return 'tide';
 if(!tide.on)return '';
 let b=raft,d=turn(p.x-b.x,p.y-b.y,-b.tilt);
 let q=rider();
 if(p.y<q.y+18&&dist(p,q)<q.w*.45)return 'rider';
 if(abs(d.x)<=81&&abs(d.y)<=34*b.weight+4)return 'raft';
 if(dist(p,q)<q.w*.435)return 'rider';
 return ''
}
function startTide(g){
 let z=tide;
 if(g.kind==='tide'){g.old=z.on?z.target:0;g.y=dist(g.start,helm())<44?helm().y:g.start.y}
 if(g.kind==='rider'){g.anchor=rider();g.was=room.sleep;z.awake=t+2}
 if(g.kind==='raft'){raft.lift=0;g.old=raft.homeX;g.anchor=P(raft.x,raft.y);g.last=t;g.v=0;g.prev=raft.x}
}
function dragTide(g,p){
 let b=raft,z=tide;
 if(g.kind==='tide'){
  wakeTide();g.moved=true;
  z.pull=z.target=clamp(g.y+p.y-g.start.y,high,low);return true
 }
 if(g.kind==='raft'){
  g.moved=true;
  let dt=t-g.last,old=b.y;
  b.x=clamp(g.anchor.x+p.x-g.start.x,88,640);
  b.y=clamp(g.anchor.y+p.y-g.start.y,room.sleep?116:69,507);
  if(dt>.003){
   g.v=mix(g.v,clamp((b.x-g.prev)/dt,-670,670),1-exp(-dt*23));
   g.prev=b.x;g.last=t
  }
  b.vx=b.vy=0;
  if((old-z.level)*(b.y-z.level)<0)tideSplash(b.x,.64,true);
  z.awake=t+1.9;
  return true
 }
 if(g.kind==='rider'){
  g.moved=true;z.flight=null;room.sleep=false;
  let dx=p.x-g.start.x,dy=p.y-g.start.y;
  g.ferry={x:clamp(g.anchor.x+dx,73,930),y:clamp(g.anchor.y+dy,76,495),angle:clamp(dy*.003,-.39,.55),w:134,nap:0};
  return true
 }
 return false
}
function cancelTide(g){
 let z=tide;
 if(g.kind==='tide'&&g.moved){z.target=g.old||low;if(!g.old)z.on=false}
 if(g.kind==='rider'&&g.ferry)launchFox(g.was,false,g.ferry);
 if(g.kind==='raft'&&g.moved)Object.assign(raft,{x:g.old,vx:0,vy:0,spin:0,tilt:0,y:seaY(g.old)})
}
function endTide(g){
 let k=g.kind,z=tide,b=raft;
 if(k==='tide'){
  if(!g.moved){
   let next=z.on&&g.start.y>helm().y+40?low:!z.on||z.target===low?high:low;wakeTide();z.target=next
   }else if(z.target>=low-18||g.p.y>=low-4)z.target=low;
  else if(z.target<=high+10||g.p.y<=high+3)z.target=high;
  z.awake=t+1;return true
 }
 if(k==='rider'){
  if(!g.moved)launchFox(true,room.sleep);
  else launchFox(near(g.ferry,b.x,b.y-30,125)||near(g.p,b.x,b.y,98),false,g.ferry);
  return true
 }
 if(k!=='raft')return false;
 if(!g.moved){launchFox(!room.sleep);return true}
 b.homeX=b.x;b.vx=calm?0:g.v*.74*exp(-max(0,t-g.last-.045)*15);
 let depth=b.y-z.level;
 if(!room.sleep&&dist(b,P(280,416))<96)launchFox(true);
 b.lift=room.sleep&&!z.flight&&depth>81&&!calm?clamp((depth-65)/178):0;
 if(room.sleep){secret.side=b.x<360?-1:1;secret.newGift=true}
 if(depth>34||abs(b.vx)>148){z.awake=t+1.55;z.laugh=t+.64;pop(.77)}
 return true
}
function runTide(dt){
 let z=tide,b=raft;if(!z.on)return;
 let pulling=gesture?.kind==='tide',held=gesture?.kind==='raft'&&gesture.moved;
 let finish=z.target===low&&!pulling&&!held&&!z.flight&&gesture?.kind!=='rider';
 z.crests=z.crests.filter(p=>t-p.t<1.22);z.spray=z.spray.filter(p=>t-p.t<.72);
 let last=z.level;
 z.level+=clamp((z.target-z.level)*(1-exp(-dt*(pulling?26:5))),-dt*(pulling?1270:276),dt*(pulling?1270:276));
 if(!pulling)z.pull=z.level;
 z.speed=mix(z.speed,(z.level-last)/max(.001,dt),1-exp(-dt*10));
 let land=finish&&z.level>low-3;
 z.alpha=clamp(z.alpha+dt*(land?-1.63:4.1));
 if(z.flight&&t-z.flight.start>z.flight.d){
  if(z.flight.board&&abs(b.y-z.level)<82){
   b.vy+=z.flight.hop?260:163;b.spin+=.53;
   tideSplash(b.x,.78,true);z.laugh=t+.49;z.touchdown=t;z.awake=t+3.6
  }else if(!z.flight.board)tideSplash(280,.43);
  z.flight=null
 }
 let urge=held?clamp((b.y-z.level)/128):b.lift?.8:gesture?.kind==='rider'?.68:0;
 z.brace=mix(z.brace||0,urge,1-exp(-dt*(held?15:12)));
 if(held||abs(b.vx)>70||abs(b.vy)>84)z.awake=max(z.awake,t+1.8);
 let watching=smooth((183-abs(b.x-435))/92)*smooth((331-b.y)/53);
 z.peek=mix(z.peek||0,watching*z.alpha,1-exp(-dt*8));
 let d=dt;
 while(d>.00001){
  let h=min(.008,d);d-=h;
  let x=b.x,y=b.y,rest=loadLine(),solid=room.sleep&&!z.flight;
  let v=clamp((b.y-z.level)/92,-1,1);
  if(!held){
   if(b.lift&&solid&&y<rest+44&&b.vy<-130&&!finish){
    launchFox(true,true,rider(),b.lift);b.lift=0
   }
   if(land){b.vx+=((room.pillow.x-x)*163-b.vx*24)*h}
   else b.vx*=exp(-h*(solid?2.05:1.7));
   b.x+=b.vx*h;
   if(b.x<83||b.x>(land?658:640)){b.x=clamp(b.x,83,land?658:640);b.vx*=-.56;b.spin+=b.vx*.002}
   let k=land?160:solid?54:69,drag=calm||land?22:y>rest+27?7:9.2;
   let a=(land?room.pillow.y:rest)-y;
   b.vy=clamp(b.vy+(clamp(k*a,-4400,3050)-b.vy*drag)*h,-660,647);
   b.y+=b.vy*h;
   if(b.y<(solid?115:61)||b.y>510){b.y=clamp(b.y,solid?115:61,510);b.vy*=-.21}
   if(!land&&(y-rest)*(b.y-rest)<0&&abs(b.vy)>145){
    let power=clamp(abs(b.vy)/428);
    tideSplash(b.x,power,true);b.spin+=power*(b.vx>0?1.12:-1.12);
    if(solid&&power>.57){z.laugh=t+.57;z.awake=t+1.42;hero.happy=t+.71;if(room.guest)friend.happy=t+.87}
   }
  }
  let slope=(seaY(x+48)-seaY(x-48))/96;
  let lean=land?-.09:clamp(slope*.82-(held?gesture.v:b.vx)*.00055+v*.10,-.29,.29);
  b.spin+=((lean-b.tilt)*106-b.spin*11)*h;
  b.tilt=clamp(b.tilt+b.spin*h,-.34,.34);
  b.weight=mix(b.weight,solid?.94-.11*z.brace-.24*impact():1,1-exp(-h*25))
 }
 if(!held&&!land&&!finish)b.homeX=b.x;
 if(land&&!z.alpha&&abs(b.y-room.pillow.y)<3&&abs(b.x-room.pillow.x)<3){z.on=false;z.flight=null;b.lift=0}
 if(!room.sleep||z.flight||finish)b.lift=0;
 for(let a of [hero,friend]){
  let q=headOf(a),p=rider(),o=room.sleep?p:b,ax=b.x-q.x;
  let dp=abs(q.y-o.y),dx=abs(ax),vis=smooth((158-dp)/67)*smooth((148-dx)/125);
  let dir=a.x>480?1:-1;
  let away=(a.id||!seat)?dir*118*vis:0;
  a.tideOffset=mix(a.tideOffset||0,away,1-exp(-dt*8.5));
  if(!a.move&&a===hero&&!seat&&abs(o.x-a.x)>84)face(a,o.x-a.x)
 }
}
// Each object meets a different patch of the surface, in perspective.
function glints(){
 if(roomCache.flecks)return;
 let seed=58343;
 function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 let scale=canvas.width/W;
 let patch=roomCache.flecks=plate(Math.ceil(1248*scale),Math.ceil(158*scale));
 onPlate(patch,()=>{
  c.scale(scale,scale);
  for(let i=0;i<1440;i++){
   let h=rng(),x=rng()*1290-19,y=5+143*h*h;
   let l=(2+54*rng()**2)*(.46+h),r=(.5+2.2*rng()**2)*(.5+h);
   let a=(1-h)*(.13+.52*rng()),wave=rng()*1.7;
   c.globalAlpha=a;
   at(x,y,(rng()-.5)*.097,1,()=>{
    let p='M0 0q'+(l*.18)+' '+(-r-wave)+' '+(l*.54)+' '+(-r*.38)+' T'+l+' '+wave+'q'+(-l*.3)+' '+r+' '+(-l*.6)+' 0Z';
    shape(p,['#ffffcf','#99ffef','#197b9e','#fffcef','#9ae2ef','#fff7c5'][i%6]);
   })
  }
 });
 // The floor receives two ray fields. Bake them once at this screen density.
 let sheet=roomCache.floor=plate(Math.ceil(1210*scale),Math.ceil(294*scale));
 onPlate(sheet,()=>{c.scale(scale,scale);c.globalAlpha=.76;
  c.drawImage(art.reefNet,0,0,1240,309);c.globalAlpha=.43;
  c.drawImage(art.reefNet,41,26,1180,335)
 });
}
function waterBack(){
 let z=tide,y=z.level,k=canvas.width/W;
 glints();
 alpha(z.alpha,()=>{
  let back=y-59;
  let wash=lin(0,back,0,H,'#57ece93d','#12b9ce91','#089cbc7b','#08579862');
  let edge=new Path2D();
  for(let x=-4;x<=1033;x+=14){
    let d=(x-512)/512;edge.lineTo(x,back+22*d*d+3.1*sin(x*.019+t)+1.2*cos(x*.08-2*t))
  }
  let split=Math.round((back+32)*k);
  let water=new Path2D(edge);water.lineTo(1032,split/k);water.lineTo(-5,split/k);water.closePath();
  c.fillStyle=wash;c.fill(water);
  let pan=roomCache.wash??=plate(canvas.width,Math.ceil(418*k));
  if(split!==pan.split){
   onPlate(pan,()=>{c.clearRect(0,0,pan.width,pan.height);c.setTransform(k,0,0,k,0,-split);c.fillStyle=wash;c.fillRect(0,back+30,W,H)});
   pan.split=split
  }
  saves(()=>{c.resetTransform();c.drawImage(pan,0,split)});
  let veil=lin(0,back+18,0,y+61,'#fffbc900','#a0fffe74','#24c3d6a7','#02bdd964','#45d5cb00');
  c.fillStyle=veil;c.fillRect(0,back+18,W,103);
  saves(()=>{
   c.resetTransform();
   const stripe=Math.ceil(6*k);
   for(let j=0;j<10;j++){
    let a=j/10,sy=Math.round((back+19-a*96)*k),dy=Math.round((back+22)*k)+j*stripe;
    alpha(.28*(1-a),()=>c.drawImage(roomCache,0,sy,canvas.width,stripe,Math.round(5*sin(j*2.8+t*1.75)*k),dy,canvas.width,stripe))
   }
  })
  saves(()=>{
   c.strokeStyle=lin(0,0,W,0,'#fffedba8','#eafffdac','#9bffff1f','#edfffb81','#a4fbff71');c.lineWidth=1.45;c.stroke(edge);
   c.resetTransform();
   c.drawImage(roomCache.flecks,Math.round((-99+21*sin(t*.79))*k),Math.round((back+13+2*sin(t))*k));
   c.drawImage(roomCache.floor,Math.round((-99+13*cos(t*.96))*k),Math.round((296+4*sin(1.8*t))*k))
  });
  for(let i=0;i<9;i++){
   let x=(i*937)%1024,l=1-((t*.13+.71*i)%1);
   bubble(x+9*cos(t+i),mix(y+28,H,l),2+i%5,.41)
  }
 })
}
// Paint one body once, then sample a few displaced strips of its own silhouette below the meniscus.
function inSea(x,y,rx,ry,plane,kind,fn){
 let f=tide.alpha,delta=plane-y;
 if(!f||delta>ry+25||(kind===2&&delta>66)){fn();return}
 let k=canvas.width/W,m=Math.ceil(2*rx*k),n=Math.ceil(2*ry*k),x0=x-rx,y0=y-ry;
 let layer=roomCache.wet??=plate(Math.ceil(330*k)+2,Math.ceil(344*k)+2);
 let cut=clamp(Math.round((delta+ry)*k),0,n),under=n-cut;
 let line=plane;
 onPlate(layer,()=>{
  c.clearRect(0,0,m+1,n+1);c.setTransform(k,0,0,k,-x0*k,-y0*k);c.lineJoin=c.lineCap='round';
  fn();
  c.globalCompositeOperation='source-atop';
  c.fillStyle=lin(0,line-2,0,line+129,'#bdffff00','#54e2e738','#1884b657','#0875af68');
  c.globalAlpha=f;c.fillRect(x0,line-2,2*rx,ry-delta+3)
 });
 let radius=kind?73:48,h=f*clamp(min(ry+delta,ry-delta)/49);
 if(!kind&&abs(delta)>81)h*=clamp(1-(abs(delta)-81)/36);
 if(kind===1)h*=clamp(1-(abs(delta-11)-5)/35);if(kind===2)h=0;
 if(h>.01){
  alpha(h,()=>{shade(x,line+5,radius*1.45,.40);oval(x,line+6,radius,9,'#06678251')});
  if(cut>28)alpha(.18*h,()=>{
   for(let j=0;j<7;j++){
    if(cut<(j+1)*7)break;
    c.drawImage(layer,0,cut-7*(j+1),m,6,x0+4*sin(2.5*t+j),line+5+3.1*j,m/k,3.5)
   }
  })
 }
 saves(()=>{
  c.resetTransform();let u=Math.round(x0*k),v=Math.round(y0*k);
  if(cut>0)c.drawImage(layer,0,0,m,cut,u,v,m,cut);
  let off=0;
  for(let j=0;j<under;){
   let d=min(under-j,cut<=0?under:j<20?4:j<48?11:under-j);
   off=cut<=0?0:Math.round(f*k*(1.8+2.6*sin(t*3+x*.017+j*.33))*clamp(1-j/53));
   c.drawImage(layer,0,cut+j,m,d,u+off,v+cut+j,m,d);j+=d
  }
 });
 if(h>.015)surfaceCurl(x,line,radius,h,kind)
}
function surfaceCurl(x,y,r,f,kind){
 alpha(f,()=>at(x,y,0,1,()=>{
  let scale=kind?1:1.06;
  c.scale(scale,scale);
  for(let dir of [-1,1]){
   saves(()=>{
    c.scale(dir,1);
    for(let j=0;j<3;j++){
     let ph=2*t+dir*1.7+j*.8,d=r+11*j+5*sin(ph);
     let x0=d*(.27+.14*j);
     let p='M'+x0+' '+(6+j*4)+' Q'+(d-4)+' '+(8+j*3+sin(ph)*3)+' '+(d+12)+' '+(3+1.6*sin(ph))+' Q'+(d+17)+' 0 '+(d+15)+' -1';
     c.strokeStyle=lin(x0,0,d+5,0,'#e9ffea0a','#deffff9a',j?'#a7fffb28':'#fffdec68');
     c.lineWidth=j?.93:1.86;c.stroke(new Path2D(p))
    }
    for(let i=0;i<4;i++){
     let a=i*2.32+dir*t*1.48,d=r+5+14*sin(a),v=3*cos(a*2)+4;
     oval(d,v,2.7-i*.26,1.15,'#defff5a1')
    }
   })
  }
 }))
}

function homeActor(a){
 if(!tide.on){person(a);return}
 let b=raft,z=tide,f=z.alpha;
 let u={...a};
 // The water can carry a swimmer down. The shell seat still supports its occupant.
 let waterline=seaY(a.x)-(a.id?17:6);
 if(a.id||!seat)u.y=mix(a.y,max(waterline-24,a.y-164),f);
 let p=rider();u.x=clamp(u.x+f*(a.tideOffset||0),109,849);
 if(!a.move)gaze(u,room.sleep?p:b);
 if(!calm&&z.laugh>t)u.pitch+=.08*sin((z.laugh-t)*12);
 inSea(u.x,u.y,163,161,waterline,0,()=>person(u))
}
function foxVoyage(p){

 at(p.x,p.y,p.angle,p.w/900,()=>{
  c.scale(p.sx||1,p.sy||1);
  c.translate(-450,-450);foxAct(p);
  alpha(p.nap,()=>{
   oval(200,280,23,36,'#ff960e',null,0,.46);oval(294,309,41,38,'#ff920e',null,0,.11);
   shape('M177 279 Q185 305 219 294 M267 308 Q285 340 324 314',null,'#3f1e15',12);
   shape('M136 345 Q185 396 258 363 Q191 515 136 345Z','#fff2e8');shape('M154 361 Q181 385 227 378',null,'#602112',8)
  })
 });
 if(p.nap>.4&&!calm)for(let i=0;i<2;i++){let a=(t*.47+i*.5)%1;bubble(p.x-47+a*19,p.y-5-a*47,4+a*6,(1-a)*p.nap)}
}
function voyage(){
 let b=raft,z=tide,p=rider(),passenger=room.sleep||z.flight||gesture?.ferry;
 let held=gesture?.kind==='lamp';
 if(!passenger)inSea(p.x,p.y,85,85,seaY(p.x)+5,0,()=>foxVoyage(p));
 if(!held)lantern();
 grounded(b.x,498,79,15,.15+.55*clamp((b.y-288)/218));
 let level=seaY(b.x)+12;
 inSea(b.x,b.y,115,71,level,1,()=>{
  pillow(b,b.tilt,b.weight);
  if(passenger&&!gesture?.ferry){
   at(b.x,b.y,b.tilt,1,()=>{let f=clamp(1-abs(b.y-p.y-51)/74);
    grounded(-6,-11*b.weight,50,11,.66*f);if(p.paw)grounded(p.paw,-15*b.weight,13,4,.96*f)})
  }
 });
 if(passenger)inSea(p.x,p.y,90,90,level-2,2,()=>foxVoyage(p));
 if(held)lantern();
 for(let s of z.spray){
  let a=t-s.t,x=s.x+s.vx*a,v=s.y+s.vy*a+506*a*a;
  if(v<seaY(x)+6)alpha(.86*clamp((.48-a)*6),()=>{oval(x,v,s.r*.86,s.r*1.31,'#90ffffc2','#f4ffef',.72,-s.vx*.005);oval(x-.54,v-1,s.r*.51,s.r*.32,'white')})
 }
}
function submergedLight(){
 let y=tide.level,level=clamp((390-y)/128)*tide.alpha;
 if(!level)return;
 alpha(level,()=>{
  // Ambient scattering affects the lower furnishings as well as the floor.
  let r=room.lamp;
  let wash=lin(0,329,0,516,'#9aefff00','#20c9db16','#087eae32');
  c.fillStyle=wash;c.fillRect(0,329,W,251);
  saves(()=>{
   c.globalAlpha*=.32;
   let net=art.reefNet;
   c.drawImage(net,34,40,132,42,706,405+4*sin(t*2),288,90)
  });
  if(!room.dark)glow(r.x-5,r.y+7,67,'#ffea9c60')
 })
}

let roomCache=null,lampCache=null;
function roomPlate(){
 if(!roomCache){
  roomCache=plate(canvas.width,canvas.height);
  roomCache.getContext('2d',{alpha:false}).drawImage(art.llar,0,0,canvas.width,canvas.height)
 }
 saves(()=>{c.resetTransform();c.drawImage(roomCache,0,0)})
}
function lampPlate(q){
 let k=canvas.width/W,r=Math.ceil(289*k);
 if(!lampCache){
  lampCache=plate(2*r,2*r);
  onPlate(lampCache,()=>{
   c.fillStyle=rad(r,r,r,'#ffe4a641','#ffa24b2c','#ff985717','#ffc97a00');
   c.fillRect(0,0,r*2,r*2)
  })
 }
 c.resetTransform();c.drawImage(lampCache,Math.round(q.x*k)-r,Math.round(q.y*canvas.height/H)-r)
}

// P07. A tray stays as the child left it. Transient movement has no persistence.
const dish=P(538,460),spots=[P(189,453),P(292,485),P(391,464)],edibles=['berry','cream','seaStar'];
const pic={active:false,fade:0,stack:[],learned:null,gift:null,doing:null,faces:[null,null,null],focus:-1,stage:0,joined:0,recall:0,when:0};
let diners=[],foxMeal;
function hamperPoint(){
 // Leave the moved furniture accessible.
 return (abs(room.pillow.x-98)<131&&room.pillow.y>365||abs(room.lamp.x-98)<100&&room.lamp.y>368)?P(136,519):P(91,460)
}
function basketHit(p){let q=hamperPoint();return abs(p.x-q.x)<62&&abs(p.y-q.y)<58}
function basket(f){
 let p=blend(hamperPoint(),P(80,476),f);
 let r=(p.y>495?76:115)*(1-f*.09),h=sin(t*1.8)*1.4;
 grounded(p.x,p.y+r*.45,r*.52,14,.91);
 stamp('hamper',p.x,p.y,r,1,.028*sin(t*1.6));
 if(!f&&pic.stack.length)stamp(edibles[pic.stack.at(-1)],p.x+6,p.y-r*.12+h,32)
}
function openMeal(){
 if(pic.active)return;
 pic.active=true;pic.focus=-1;pic.when=t;pic.stage=0;pic.joined=room.guest?1:0;
 pic.recall=room.guest&&pic.learned?.length&&!pic.gift?t+.95:0;
 hero.move=friend.move=null;
 diners=[hero,friend].map(a=>({...a,snack:true,front:true,open:0,fold:0,angle:0,lift:0,length:1,spin:0,dir:a.id?1:-1,rest:a.id?P(243,213):P(616,189),lean:0,chew:0,sway:0}));
 foxMeal={x:472,y:294,lean:0,chew:0,sway:0};
 pop(1.18)
}
function pack(quick=false){
 if(pic.doing?.kind==='add')settleSnack();
 if(pic.doing?.kind==='bite'&&!pic.doing.used){
   let b=pic.doing;if(b.from==='dish')pic.stack=b.recipe.slice();else if(b.from==='gift')pic.gift=b.recipe.slice();
 }
 pic.active=false;pic.next=null;pic.focus=-1;pic.doing=null;pic.recall=0;pic.ready=false;
 if(quick){pic.fade=0;diners=[]}
}
function joinMeal(){
 if(room.guest)return;
 room.guest=true;pic.joined=.01;friend.x=251;friend.y=213;friend.dir=1;
 if(pic.learned?.length&&!pic.gift)pic.recall=t+1.08;
 pop(1.31)
}
const atWindow=p=>near(p,441,166,91)&&p.y<221;
function getGuest(p){
 if(!room.guest&&atWindow(p))return 1;
 let best=150,id=-1;
 for(let i of [0,1,2]){
  if(i===1&&!room.guest)continue;
  let a=i===2?foxMeal:diners[i];if(!a)continue;
  let d=hypot((p.x-a.x)*1.18,(p.y-a.y)*(i===2?1.32:1.02));
  if(d<best&&d<(i===2?117:145)){best=d;id=i}
 }
 return id
}
function bowlAt(p){return spots.findIndex(q=>abs(q.x-p.x)<48&&abs(q.y-18-p.y)<59)}
function byDish(p){return abs(p.x-dish.x)<86&&p.y>359&&p.y<526}
function picnicZone(p){
 if(near(p,73,464,69))return 'food-basket';
 if(dist(p,helm())<43){pack(true);return 'tide'}
 if(p.x>725&&p.y>384||near(p,886,207,83)){pack(true);return zone(p)}
 for(let i of [2,1,0])if((i!==1||room.guest)&&pic.faces[i]&&dist(p,markAt(i,pic.faces[i].k))<(i===2&&flurry()>.2?47:27))return 'food-face'+i;
 if(pic.gift&&room.guest&&dist(p,offerPoint())<44)return 'food-gift';
 if(!room.guest&&atWindow(p))return 'food-invite';
 let k=bowlAt(p);if(k>=0)return 'food-add'+k;
 if(byDish(p))return 'food-tray';
 let a=getGuest(p);
 if(a>=0){
  let f=pic.faces[a];if(f&&dist(p,markAt(a,f.k))<28)return 'food-face'+a;
  return 'food-taste'+a
 }
 return 'food-out'
}
function foodStart(g){
 g.who=+g.kind.at(-1);g.began=t;
 if(g.kind==='food-gift')g.recipe=pic.gift?.slice();
 if(g.kind==='food-tray')g.recipe=pic.stack.slice();
 if(g.kind.startsWith('food-add'))g.recipe=[g.who];
 if(g.kind.startsWith('food-face'))g.stain=pic.faces[g.who].k
}
function offerPoint(){let a=diners[1];if(!a)return P(330,220);let u=palmOf(a);return P(u.x,u.y-14)}
function action(kind,span,props){pic.doing={kind,t,span,...props}}
function flew(k,origin,end,drop=true){
 if(drop&&pic.stack.length>=3)pic.stack.pop();
 action('add',calm?.1:.34,{k,origin,end,drop});pop(.93+k*.17,.48)
}
function settleSnack(){
 let b=pic.doing;if(!b)return;
 if(b.kind==='add'&&b.drop)pic.stack.push(b.k);
 if(b.kind==='offer')pic.gift=b.recipe.slice();
 pic.doing=null
}
function serveCake(id,recipe,origin,from='dish'){
 if(id<0||!recipe?.length)return;
 let late=id===1&&!room.guest;if(late)joinMeal();
 if(from==='dish')pic.stack=[];
 if(from==='gift')pic.gift=null;
 if(id===1&&from!=='gift'){pic.learned=recipe.slice();pic.recall=0;pic.gift=null}
 pic.faces[id]=null;pic.ready=false;
 action('bite',1.65+(late?.51:0),{id,recipe,origin,from,delay:late?.51:0});pop(1.12,.45)
}
function foodEnd(g){
 let p=g.p,k=g.kind,i=g.who,b=pic.doing;
 if(k==='food-basket'){if(pic.active)pack();else openMeal();return}
 if(!pic.active)return;
 if(k==='food-out'){pack();if(g.moved)swim(p);return}
 if(k==='food-invite'){joinMeal();return}
 let id=getGuest(p);
 if(g.stain!=null){
  if(!g.moved&&i===2&&g.stain===1&&!pic.stack.length){pic.faces[2].t=t;pop(.88);return}
  if(!g.moved&&pic.stack.length){if(b?.kind==='add')settleSnack();if(!pic.doing)serveCake(i,pic.stack.slice(),dish);return}
  let f=pic.faces[i];pic.faces[i]=null;
  if(f&&id>=0&&id!==i){
    if(id===1&&!room.guest)joinMeal();pic.faces[id]={k:f.k,t};diners[1].happy=t+.58;diners[0].happy=t+.62
  }else if(f&&id===i&&g.moved)pic.faces[i]={k:f.k,t};
  pop(1.49);return
 }
 if(b?.kind==='bite'&&b.t+b.span-t>.39){if(k.startsWith('food-add')){pic.next=i;pop(.92)}return}
 if(b)settleSnack();
 if(k.startsWith('food-add')){
  if(g.moved&&id>=0){serveCake(id,[i],P(p.x,p.y-22),'bowl');return}
  if(g.moved&&!byDish(p)&&p.y<376)return;
  let pos=spots[i];flew(i,g.moved?p:P(pos.x,pos.y-24),layerPlace(min(2,pic.stack.length)));return
 }
 if(k==='food-tray'){
  if(!pic.stack.length){pic.hint=t;return}
  if(g.moved&&(bowlAt(p)>=0||near(p,73,465,86))){
    let a=pic.stack.pop();flew(a,p,spots[a],false);return
  }
  if(g.moved&&id>=0){serveCake(id,pic.stack.slice(),P(p.x,p.y-22));return}
  if(!g.moved){pic.ready=!pic.ready;pic.hint=t;pop(1.15)}
  return
 }
 if(k==='food-gift'&&pic.gift){
  if(g.moved&&byDish(p)){let temp=pic.stack;pic.stack=pic.gift;pic.gift=temp.length?temp:null;pic.giftTime=t;pop(.89);return}
  if(!g.moved||id>=0)serveCake(g.moved?id:0,pic.gift.slice(),g.moved?P(p.x,p.y-22):offerPoint(),'gift');
  return
 }
 if(k.startsWith('food-taste')){
  if(pic.stack.length)serveCake(i,pic.stack.slice(),dish);
  else if(pic.gift&&room.guest)serveCake(i,pic.gift.slice(),offerPoint(),'gift');
  else {pic.hint=t;if(i===1&&pic.learned)pic.recall=t+.1;else if(i===2)foxMeal.nudge=t;else diners[i].happy=t+.54}
 }
}
function layerPlace(i){return P(dish.x,dish.y-19-i*16)}

function picPaper(src,path,negative=false){
 let layer=plate(394,512),ctx=layer.getContext('2d'),p=new Path2D(path);
 ctx.scale(.5,.5);if(negative)p.rect(-4,-4,1060,1060);
 ctx.clip(p,negative?'evenodd':'nonzero');ctx.drawImage(src,0,0,1024*src.width/src.height,1024);
 return layer
}
function mealMirror(){
 let a=diners[0],k=.469;
 at(880,207,0,k,()=>{c.translate(-a.x,-a.y);person(a);moustache(0);
  let b=pic.doing;
  if(b?.kind==='bite'&&b.id===0){
   let h=t-b.t;
   if(h>.29&&h<.95){let p=handCake(0);baked(b.recipe,p.x,p.y,.51,0,eased(h,.29,.48)*(1-eased(h,.76,.95)))}
  }
 })
}
function joint(a,x,y){
 let g=turns[a.id],u=turn((x-g.x)*a.w/1024,(y-g.y)*a.w/1024,rot(a));
 return P(a.x+a.dir*u.x,a.y+a.bob+u.y)
}
const elbows=[[624,533,715,573],[575,524,674,575]];
function palmOf(a){
 let [x,y,u,v]=elbows[a.id],r=turn(u-x,v-y,a.angle);
 return joint(a,x+a.length*r.x,y+r.y-a.lift)
}
function foxPoint(u,v){
 let a=foxMeal,q=turn((u-.5)*a.w,(v-.5)*a.w,a.angle);
 return P(a.x+q.x,a.y+q.y)
}
function mouthOf(i){return i===2?foxPoint(.23,.414):i?joint(diners[1],511,313):joint(diners[0],584,310)}
function flurry(){
 let m=pic.faces[2];if(!m||m.k!==1||calm)return 0;
 let d=t-m.t;
 return eased(d,.45,1.03)*(1-eased(d,2.74,3.61))
}
function markAt(i,k){
 if(i===2){
  if(k===1){let p=foxPoint(.22,.413),a=flurry();
   return blend(p,P(449+35*sin(t*2),114+8*cos(t*4)),a)}
  return k===2?foxPoint(.41,.111):foxPoint(.139,.347)
 }
 let a=diners[i];
 return k===2?joint(a,i?492:550,i?121:131):joint(a,i?519:585,k===1?304:293)
}
function restSnack(i){
 let meal=pic.doing,stage=meal?.kind==='bite'&&meal.id===i;
 let span=stage?t-meal.t-meal.delay:-1;
 let urge=pic.focus===i||pic.ready||!!(i===1&&pic.gift);
 let taste=eased(span,.43,.9)*(1-eased(span,1,1.43));
 let chewed=eased(span,.83,.97)*(1-eased(span,1.14,1.53));
 let press=sin(clamp((span-.36)/.68)*PI);
 let l=stage?eased(span,0,.32)*(1-eased(span,1.14,1.56)):urge?.86:0;
 return {l,taste,chewed,press,span}
}
function snackTime(dt){
 pic.fade=clamp(pic.fade+dt*(pic.active?2.15:-2.95)*(calm?3:1));
 let f=smooth(pic.fade),g=gesture,m=pic.doing;
 if(!f)return;
 if(room.guest)pic.joined=clamp(pic.joined+dt*1.73);
 pic.focus=g?.moved&&g.kind.startsWith('food-')?getGuest(g.p):-1;
 if(m){
   let d=t-m.t;
   if(m.kind==='bite'){
    let h=d-m.delay;
    if(h>.91&&!m.used){
     m.used=true;pic.faces[m.id]={k:m.recipe.at(-1),t};pop(1.68,.64);
     for(let a of diners)if(a.id!==m.id)a.happy=t+.55;
     if(m.id===1&&m.from!=='gift')pic.recall=t+.68
    }
   }
   if(d>=m.span)settleSnack()
 }
 if(!pic.doing&&pic.next!=null){let i=pic.next;pic.next=null;flew(i,spots[i],layerPlace(min(2,pic.stack.length)))}
 if(pic.recall&&room.guest&&t>=pic.recall&&!pic.doing&&!gesture&&pic.active){
  pic.recall=0;action('offer',.53+.26*pic.learned.length,{recipe:pic.learned.slice()})
 }
 let obj=pic.doing,st=obj&&obj.kind==='bite';
 let target=g?.moved?g.p:flurry()>.09?markAt(2,1):st?mouthOf(obj.id):obj?.kind==='offer'||pic.gift?offerPoint():dish;
 for(let a of diners){
  let i=a.id,u=i?friend:hero,{l,taste,chewed,press,span}=restSnack(i),v=t+i*2;
  let gift=i&&(pic.gift||pic.doing?.kind==='offer')&&!st;
  a.lean=mix(a.lean,gift?.87:l,1-exp(-dt*12));a.chew=taste;
  let x=a.rest.x+a.dir*(a.lean*31+press*6-10*chewed);
  let y=a.rest.y+21*a.lean+6*press-13*chewed;
  if(i&&obj?.kind==='offer'){let r=sin(PI*clamp((t-obj.t)/obj.span));x+=27*r;y+=42*r}
  if(flurry()>.05){x+=a.dir*12*flurry();y-=15*flurry()}
  let e=i?smooth(pic.joined):1;
  a.x=mix(u.x,mix(431,x,e),f);a.y=mix(u.y,mix(180,y,e)-39*sin(PI*e)-28*sin(PI*f),f);
  a.w=mix(u.w,mix(121,i?279:296,e),f);
  a.bob=calm?0:3.6*sin(2.3*v)+chewed*3*cos(16*span);
  a.pitch=.045*sin(1.66*v)+.105*a.lean+.14*taste-.21*chewed-.18*flurry();
  a.angle=-.03+.052*sin(v*3)-.55*a.lean-1.63*taste;
  a.lift=6*taste;
  a.length=1+.03*a.lean;
  a.tailBend=.063*sin(2*v)+.15*a.lean;
  a.fluke=.17*cos(2*v)-.19*chewed;
  a.happy=taste>.79?max(a.happy,t+.31):a.happy;
  gaze(a,target)
 }
 let a=foxMeal,p=foxPos(),{l,taste,chewed,press,span}=restSnack(2);
 let jump=a.nudge?sin(PI*clamp((t-a.nudge)/.65)):0;
 let tickle=pic.faces[2],d=tickle?t-tickle.t:6,bounce=sin(PI*clamp((d-.25)/.53));
 a.lean=mix(a.lean,l,1-exp(-dt*13));a.chew=taste;
 a.x=mix(p.x,457-12*a.lean-5*taste+16*chewed+7*bounce,f);
 a.y=mix(p.y,296+14*a.lean+14*taste-22*chewed-30*jump-21*bounce+4*cos(t*2.13),f)-52*sin(PI*f);
 a.w=mix(room.sleep?117:148,159,f);
 a.angle=-.04-.24*a.lean+.28*chewed+.37*bounce+.54*flurry()-.36*jump+.025*sin(t*3);
 a.bop=bounce;
}
function baked(recipe,x,y,z,tilt=0,f=1){
 alpha(f,()=>at(x,y,tilt,z,()=>{
  draw(art.crust,-42,-27,84,48);
  for(let j=0;j<recipe.length;j++){
   let k=recipe[j],v=-20-j*16;
   grounded(0,v+11,26,7,.61);
   stamp(edibles[k],j===1?5:-2,v,k===1?53:k===0?40:46,1,j%2?.18:-.1)
  }
  // The near edge of the pastry hides the base of the first filling.
  saves(()=>{c.beginPath();c.moveTo(-41,-5);c.quadraticCurveTo(0,16,41,-5);c.lineTo(42,26);c.lineTo(-42,26);c.closePath();c.clip();draw(art.crust,-42,-27,84,48)})
 }))
}
function crustAt(p,d){baked([],p.x,p.y,d)}
function placeSetting(){
 let f=smooth(pic.fade);
 at(370,465,0,max(.001,f),()=>{
  c.translate(-370,-465);
  grounded(531,487,112,36,.65);
  draw(art.mat,429,410,215,115);
  for(let i=0;i<3;i++){
    let p=spots[i],w=89,x=p.x,y=p.y;
    grounded(x,y+29,43,10,.88);
    draw(art.bowl,x-w/2,y-26,w,58);
    let n=pic.hint?clamp((t-pic.hint-i*.08)/.44):0;
    let up=(!pic.stack.length?6*sin(n*PI):0)+(gesture?.kind==='food-add'+i?4:0);
    for(let d of [-1,1])stamp(edibles[i],x+d*17,y-21-up,40,d,d*.31);
    stamp(edibles[i],x,y-22-up,i===1?64:52,1,-.1);
    saves(()=>{c.beginPath();c.moveTo(x-45,y-14);c.quadraticCurveTo(x,y+13,x+45,y-14);c.lineTo(x+46,y+35);c.lineTo(x-46,y+35);c.closePath();c.clip();draw(art.bowl,x-w/2,y-26,w,58)})
  }
  grounded(dish.x,dish.y+27,82,15,.8);
  draw(art.china,dish.x-87,dish.y-40,174,89);
  let moving=gesture?.kind==='food-tray'&&gesture.moved&&pic.stack.length;
  grounded(dish.x,dish.y+15,45,10,moving?.21:.91);
  if(!moving)baked(pic.stack,dish.x,dish.y-(pic.ready?8+3*sin(t*4):0),1.05)
 })
}
function moustache(i){
 let a=pic.faces[i];if(!a||gesture?.stain!=null&&gesture.who===i&&gesture.moved)return;
 let p=markAt(i,a.k),q=mouthOf(i),e=eased(t-a.t,0,.27),v=blend(q,p,e);
 let w=(a.k===1?34:a.k===2?32:14)*(i===2?1.16:1);
 if(i===2&&a.k===1&&flurry()>.02){w+=11*flurry();bubble(p.x,p.y,34*flurry(),.79)}
 let l=i===2?foxMeal.angle*(1-flurry()):diners[i].pitch*diners[i].dir;
 let arc=a.k===2?31:4;
 stamp(a.k===1?'whiskers':edibles[a.k],v.x,v.y-sin(PI*e)*arc,w*min(1,.06+e*2),1,l+.12*sin(4*t+i)+sin(PI*e))
}
function foxAtMeal(){
 let a=foxMeal,watch=pic.focus===2||a.lean>.35;
 at(a.x,a.y,a.angle,a.w/900,()=>{
  c.translate(-450,-450);
  foxAct({air:a.chew*.37,coil:a.lean*.24,wow:watch?(1-a.chew)*.83:0,joy:false});
  if(flurry()>.19){
   for(let [x,y,rx,ry] of [[101,141,13,21],[149,154,21,25]]){
    oval(x*2,y*2,rx*2.3,ry*2.26,'#fffef1','#6a2915',3,-.29);oval(x*2-3,y*2-13,rx*1.1,ry*1.29,'#351611');oval(x*2-7,y*2-20,5,6,'white')
   }
  }
  if(a.chew>.72||a.bop>.61){
   oval(200,280,23,36,'#ff960e',null,0,.46);oval(294,309,41,38,'#ff920e',null,0,.11);
   shape('M177 279 Q185 305 219 294 M267 308 Q285 340 324 314',null,'#3f1e15',12);
  }
 })
}

function handCake(i){
 let p=i===2?foxPoint(.116,.51):palmOf(diners[i]);
 return P(p.x,p.y-9)
}
function dishAnimation(){
 let m=pic.doing,g=gesture;
 if(pic.gift&&room.guest&&!(g?.moved&&g.kind==='food-gift')){
  let a=offerPoint();baked(pic.gift,a.x,a.y+5,.53,.022*sin(t*3))
 }
 if(m){
  let d=t-m.t;
  if(m.kind==='add'){
   let e=smooth(d/m.span),p=blend(m.origin,m.end,e);
   stamp(edibles[m.k],p.x,p.y-45*sin(e*PI),47,1,sin(e*PI)*.44)
  }
  if(m.kind==='bite'){
   let h=d-m.delay,u=eased(h,0,.43),p=handCake(m.id),v=blend(m.origin,p,u);
   let j=eased(h,.752,.965),eat=mouthOf(m.id);
   if(m.id===2){let lift=eased(h,.42,.89);v=blend(v,eat,lift);v.y-=29*sin(PI*lift)}
   else v=blend(v,eat,j*.96);
   if(h<.967)baked(m.recipe,v.x,v.y-31*sin(u*PI),mix(m.from==='dish'?1:.64,.5,u)*(1-.86*j),-.05-.19*sin(u*PI),1-eased(h,.89,.967))
  }
  if(m.kind==='offer'){
   let a=offerPoint(),e=eased(d,0,.36),p=blend(dish,a,e);
   let n=clamp(Math.floor((d-.31)/.26),0,m.recipe.length);
   baked(m.recipe.slice(0,n),p.x,p.y+5-40*sin(e*PI),.53);
   if(n<m.recipe.length&&d>=.31){
    let k=m.recipe[n],u=eased(d,.31+n*.26,.57+n*.26),v=blend(spots[k],P(a.x,a.y-7-n*8),u);
    stamp(edibles[k],v.x,v.y-47*sin(u*PI),mix(40,23,u),1,sin(PI*u)*.57)
   }
  }
 }
 if(!g?.moved||!g.kind.startsWith('food-'))return;
 let p=g.p,x=clamp(p.x,21,W-22),y=clamp(p.y-22,42,H-24);
 if(g.stain!=null){if(g.stain===1)bubble(x,y,33,.85);stamp(g.stain===1?'whiskers':edibles[g.stain],x,y,46)}
 else if(g.kind.startsWith('food-add'))stamp(edibles[g.who],x,y,54,1,-.19);
 else if(g.recipe?.length)baked(g.recipe,x,y,g.kind==='food-gift'?.6:.9,-.08)
}
function picnicDraw(){
 let f=smooth(pic.fade);
 portGlass();dresser();
 let lamp=blend(room.lamp,P(672,400),f);
 let v=blend(room.pillow,P(115,334),f);
 grounded(v.x,v.y+27,77,12,.72);
 at(v.x,v.y,-.04+.08*f,1-.22*f,()=>draw(art.velvet,-84,-35,168,70));at(lamp.x-room.lamp.x,lamp.y-room.lamp.y,0,1,()=>paintLantern());
 // Keep the camera and furnishings fixed while the family gathers around the mat.
 for(let i=0;i<(room.guest?2:1);i++){
  let a=diners[i],w=eased(pic.fade,0,.32);
  if(w<1)alpha(1-w,()=>person({...i?friend:hero,x:a.x,y:a.y}));
  alpha(w,()=>person(a))
 }
 foxAtMeal();pullShell();
 placeSetting();basket(f);
 for(let i of [0,1,2])if(i!==1||room.guest)moustache(i);
 dishAnimation();
 if(room.dark){c.fillStyle=rad(447,165,647,'#27539b33','#1535784f','#14235685','#181847aa');c.fillRect(0,0,W,H)}
 else saves(()=>{c.globalCompositeOperation='screen';lampPlate(lamp)})
}

function home(){
 roomPlate();let r=age();if(pic.active||pic.fade>0){picnicDraw();return}
 portGlass();
 if(tide.on)waterBack();else if(!roomCache.flecks&&age()>.28)glints();
 if(room.guest){if(!friend.move)face(friend,tide.on?raft.x-friend.x:hero.x-friend.x);homeActor(friend);if(!hero.move&&dist(hero,friend)<170&&!friend.move)go(friend,[P(hero.x<430?665:315,205)],165)}
 if(seat&&!hero.move){shade(141,356,75,.38)}
 homeActor(hero);
 dresser();
 if(tide.on){voyage();submergedLight()}else{
 for(let a of ['pillow','lamp'].sort((a,b)=>room[a].y-room[b].y)){if(a==='pillow'){pillow();if(room.sleep)fox()}else lantern()}
 if(!room.sleep)fox();
 }
 pullShell();if(!tide.on)basket(0);else if(tide.alpha<1)alpha(1-tide.alpha,()=>basket(0));
 // Unify the illumination of the room and all its inhabitants.
 saves(()=>{let q=room.lamp;
 if(room.dark){
  let dusk=rad(447,165,647,'#27539b33','#1535784f','#14235685','#181847aa');
  c.fillStyle=dusk;c.fillRect(0,0,W,H);
  glow(445,168,192,'#62f5fd35')
 }else{
  c.globalCompositeOperation='screen';
  lampPlate(q)
 }})

 if(gesture?.moved&&gesture.kind==='pillow'&&near(gesture.p,283,409,93))glow(282,408,61)
}


function touch(e){let r=canvas.getBoundingClientRect();return P((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)}
function zone(p){

 if(scene==='river'){
  if(call&&t-call>.56&&(near(p,631,244,116)||near(p,hand(invitation()).x,hand(invitation()).y,66)))return 'dive';
  if(p.x>790&&p.y<315)return 'ears';
  return p.y>292||near(p,318,159,100)?'reflect':'splash'
 }
 if(scene==='dive')return dive>1.83&&dist(p,tipPoint)<53?'fluff':'immerse';
 if(scene==='home'){
  if(pic.active)return picnicZone(p);if(!tide.on&&basketHit(p))return 'food-basket';
  let target=tideZone(p);if(target)return target;
  if(near(p,884,221,104))return 'mirror';

  for(let i=0;i<4;i++)if(((p.x-dyePos(i).x)/32)**2+((p.y-dyePos(i).y+7)/40)**2<1)return 'tint'+i;
  let order=['pillow','lamp'].sort((a,b)=>room[b].y-room[a].y);
  if(!tide.on&&Math.abs(room.pillow.x-p.x)<=67&&Math.abs(room.pillow.y-p.y)<=33)return 'pillow';
  if(!tide.on&&room.sleep&&near(p,room.pillow.x,room.pillow.y-58,44))return 'nap';
  for(let a of order)if(a==='pillow'?!tide.on&&(abs(p.x-room.pillow.x)<81&&abs(p.y-room.pillow.y)<38):(abs(p.x-room.lamp.x)<44&&abs(p.y-room.lamp.y)<58))return a;
  if(!tide.on&&dist(foxPos(),p)<68)return 'nap';
  if(near(p,455,197,122))return 'window';
  if(p.x<246&&p.y>272&&p.y<403)return 'sit';return 'swim'
 }
 if(race)return 'race';
 if(dist(p,ball)<43)return 'ball';
 if(selected)return 'target';
 if(nook){let action=leafPress(p);if(action)return action}
 if(!nook&&near(p,68,425,53))return 'sneak';if(!nook&&backwash>t&&!link&&near(p,friend.x,friend.y,85))return 'inviteHide';
 if(link&&(dist(p,hand(hero))<45||dist(p,headOf(friend))<55))return 'together';
 if(near(p,877,277,73)||near(p,944,186,45))return 'house';
 if(dist(p,tailPos())<33)return 'fluff';
 if(dist(p,foxPos())<68)return 'guide';
 if(link&&dist(p,hand(hero))<44)return 'together';
 if((firstStroke||memory.visit.pipa||age()>7)&&dist(p,pipaPos())<75)return 'pipa';
 if(dist(p,hand(friend))<35||dist(p,girlSpot(friend))<79)return 'together';
 if(near(p,fishX,fishY,38))return 'fish';
 if(p.y>361&&p.y<497&&p.x<280)return p.x<144?'sneak':'sit';
 if(dist(p,girlSpot(hero))<62)return 'spin';
 return 'swim'
}
function stopHands(){
 if(!gesture)return;let g=gesture;gesture=null;
 if(g.kind==='swing'&&nook?.wheel){let r=nook.wheel;r.fly=t;r.a=r.angle;r.origin=r.p}
 if(g.kind==='frond'&&g.peek&&nook?.side&&!nook.other)cueSide(nook.side);
 if(g.kind==='ball'){intent='';ball.state='free';Object.assign(ball,avoid(g.origin));selected=false}
 cancelTide(g);
 if(g.kind==='pillow'||g.kind==='lamp')Object.assign(room[g.kind],g.origin);
 if(g.kind==='swim')(link||hero).move=null
}
function freePath(v){
 let x=clamp(v.x,139,879),y=clamp(v.y,111,407);
 if(link){x=clamp(x,223,801);y=clamp(y,174,380)}
 return P(x,y)
}
function swim(p,append=false){
 if(scene==='home')seat=false;
 if(scene==='cala'){memory.visit.last='cala';if(!append)clearLesson()}
 if(mode==='join'){mode='free';friend.move=null}
 let v=freePath(p);seat=false;firstStroke=true;
 if(ball.state!=='free'){abandon();hero.watch=friend.watch=0}
 let driver=link||hero;if(!append||!driver.move)go(driver,[v],link?338:413);
 else{
 let m=driver.move,r=m.r,end=r.row.at(-1),d=dist(end,v);
 if(d>=3){
 if(r.row.length>=384){
 let tail=r.row.filter(q=>q.s>m.s);if(tail.length>=320)tail=tail.filter((q,j)=>j%2===0||j===tail.length-1);
 r=m.r=route([P(driver.x,driver.y),...tail]);m.s=0
 }
 r.length+=d;r.row.push({...v,s:r.length});m.speed=clamp(310+(r.length-m.s)*.40,320,link?405:534)}
 }
}
function down(e){
 if(gesture||!e.isPrimary||e.button!==0)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);
 let p=touch(e),kind=zone(p);gesture={id:e.pointerId,start:p,p,kind,moved:false,points:[p]};last=t;help=null;notice=0;
 if(kind.startsWith('food-')){foodStart(gesture);return}
 startTide(gesture);
 if(kind==='swing'){grasp(nook,p)}
 if(kind==='frond'){gesture.began=t;gesture.anchor=gripAt(p);gesture.angle=gesture.anchor?.angle||0}
 if(nook&&!['swing','tickle','frond','swap','leave'].includes(kind))foldNook();
 if(kind==='ball'){release();clearLesson();intent='';firstStroke=true;seat=false;hero.tempo=friend.tempo=0;gesture.origin={...ball};ball.state='drag';selected=false;link=0;mode='free';friend.move=null;dance=null;pop(1.13,.6)}
 if(kind==='pillow'||kind==='lamp')gesture.origin={...room[kind]};
 if(kind==='reflect'){if(p.y>290){mirrorTarget=P(clamp(p.x,129,856),clamp(p.y,410,458))}ripple(mirrorX,mirrorY);ear=t}
 if(kind==='immerse'){holdDepth=dive;ripple(p.x,p.y)}
 if(kind==='swim'||kind==='race')ripple(p.x,p.y)
}
function move(e){
 let g=gesture;if(!g||e.pointerId!==g.id)return;let p=touch(e);g.p=p;
 if(!g.moved&&dist(g.start,p)<=8)return;
 if(g.kind.startsWith('food-')){g.moved=true;return}
 if(dragTide(g,p))return;
 if(!g.moved&&g.kind==='dive'&&!calm&&p.y>g.start.y+6){
  pressed=hero.y-150;launchTilt=hero.pitch+.155;transition('dive');gesture=g;g.kind='immerse';g.handStart=true;holdDepth=0;pop(.56)
 }
 if(g.kind==='swing'&&nook){
   if(p.x>715||p.y>468||p.y<54){foldNook();g.kind='swim';g.moved=false}
   else{g.moved=true;return}
 }
 if(g.kind==='frond'&&nook){
   if(p.x>310||p.y<(g.anchor?.mid?159:209)||p.y>468){foldNook();g.kind='swim';g.moved=false}
   else{
   if(g.anchor&&abs(p.x-g.start.x)<(g.anchor.mid?46:105)&&p.y<392){
    pullBlade(g,p);g.moved=true;return
   }
   g.anchor=null;let side=pocket(p);if(g.side!==side){if(side!==nook.side)cueSide(side);g.side=side}g.moved=true;return}
 }
 if((g.kind==='swap'||g.kind==='leave')&&!g.moved){foldNook();g.kind='swim'}
 if(!g.moved&&g.kind==='target'){selected=false;g.kind='swim'}
 if(!g.moved&&['spin','fish','sit','together','pipa','guide','sneak','inviteHide','house'].includes(g.kind)&&scene==='cala')g.kind='swim';
 if(!g.moved&&g.kind==='swim')swim(g.start);
 g.moved=true;
 if(g.kind==='race'&&race&&t-race.start<2.8){race.high=clamp(215-p.y*.31,104,197);if(t-race.start>1.01&&t-race.start<1.6)race.start=t-1.6;}
 if(g.kind==='swim'&&dist(g.points.at(-1),p)>5){if(g.points.length>380)g.points=g.points.filter((q,i)=>!(i%2));g.points.push(p);swim(p,true)}
 if(g.kind==='ball'){
  if(dist(g.points.at(-1),p)>4){
   if(g.points.length>=128)g.points=g.points.filter((_,i)=>i%2===0);
   g.points.push(p)
  }
  intent=receiver(p);Object.assign(ball,avoid(P(p.x,p.y-15),4))}
 if(g.kind==='pillow'||g.kind==='lamp'){let q=room[g.kind];q.x=clamp(g.origin.x+p.x-g.start.x,85,658);q.y=clamp(g.origin.y+p.y-g.start.y,276,505)}
 if(g.kind==='immerse'&&!calm)dive=clamp(holdDepth+(p.y-g.start.y)*(g.handStart?.00635:.007),0,2.71);
 if(g.kind==='reflect'){mirrorTarget=P(clamp(p.x,129,865),clamp(p.y,408,459));if(t-water>.11){ripple(p.x,p.y);water=t}}
}
function up(e){
 let g=gesture;if(!g||g.id!==e.pointerId)return;move(e);gesture=null;last=t;let p=g.p,k=g.kind;
 if(k.startsWith('food-')){foodEnd(g);return}
 if(endTide(g))return;
 if(g.handStart&&dive<.07){transition('river');call=t-1.2;return}
 if(k==='swing'&&nook){let r=nook.wheel;if(r){r.fly=t;r.a=r.angle;r.origin=r.p;r.auto=!g.moved}return}
 if(k==='tickle'&&nook){if(nook.hat)shakeOff(nook);return}
 if(g.moved&&!['swim','ball','pillow','lamp','reflect','fluff'].includes(k))return;

 if(k==='splash'){ripple(p.x,p.y);if(p.y<343)peek=t+1.8;else water=t+1.8;return}
 if(k==='reflect'){
   if(!call)call=t;refSpin=t;ear=t;returning=false;$('#direct').hidden=$('#cala').hidden=true;
   ripple(mirrorX,mirrorY);pop(.76);return}
 if(k==='ears'){ear=t;pop(1.06);return}
 if(k==='immerse'){if(dive>1.73){arrive();if(near(p,684,207,87)){join();firstStroke=true}else swim(p)}else ripple(p.x,p.y);return}
 if(k==='dive'){pressed=hero.y-150;launchTilt=hero.pitch+.155;transition('dive');pop(.56);return}
 if(k==='next'){transition('cala');return}
 if(k==='fluff'){tip=tip>t?0:t+2.7;foam(p.x,p.y,22,1.3);pop(1.7);return}
 if(k==='house'){transition('home');pop(.82);return}
 if(k==='race'){if(race&&t-race.start<1.8){race.high=clamp(215-p.y*.31,104,197);if(t-race.start>1.01)race.start=t-1.6;foam(p.x,p.y);return}race=null;memory.visit.pipa=true;hero.happy=t+.5;swim(p);return}
 if(k==='pipa'){abandon();race={start:t,x:hero.x,y:hero.y,high:147};pop(.62);return}
 if(k==='guide'){help={start:t,from:P(ball.x,ball.y),to:hand(friend)};pop(.86);return}
 if(k==='ball'||k==='target'){
  if(k==='ball'&&!g.moved){selected=true;ball.state='free';ripple(ball.x,ball.y);return}
  let to=receiver(p);intent='';if(to){send(to,g.moved?clamp(dist(g.start,p)/505,.16,1):.48,g.moved&&to!=='hero'?passBend(g):null)}else{selected=false;ball.state='free';Object.assign(ball,avoid(p));foam(ball.x,ball.y,6,.5)}return
 }
 if(k==='together'){join();firstStroke=true;return}
 if(k==='swim'){
  if(!g.moved){swim(p);pop(.65,.39)}
  else if(scene==='cala')teach(g.points);
  foam(p.x,p.y,5,.54);return
 }
 if(k==='spin'){if(ball.state==='hero')abandon();if(!link)hero.tempo=t+.83;else{hero.happy=friend.happy=t+.8;foam(p.x,p.y)}pop(1.33);return}
 if(k==='fish'){swim(P(fishX+93,fishY+26));fishS*=-1;foam(fishX,fishY);pop(1.16);return}
 if(k==='sneak'||k==='inviteHide'){tuck(k==='inviteHide'||!!link);return}
 if(k==='frond'){let side=pocket(g.start);if(!g.moved&&(!g.peek||!nook.other||nook.side!==side)){if(g.peek&&!nook.other)nook.found=false;cueSide(side)}return}
 if(k==='swap'){tuck(!nook.other);return}
 if(k==='leave'){foldNook();swim(P(401,255));return}
 if(k==='sit'){
 let makeRoom=scene==='cala'&&dist(friend,P(200,343))<236;
 abandon();seat=true;
 if(makeRoom){friend.flip=0;friend.pending=null;go(friend,[P(273,211),P(456,163),P(622,209)],388,()=>face(friend,hero.x-friend.x))}
 go(hero,[scene==='home'?P(165,299):P(200,343)],372,()=>{face(hero,33);hero.happy=t+.5});return}
 if(k==='window'&&!g.moved&&near(p,455,197,122)){room.guest=!room.guest;if(room.guest)friend.happy=t+.72;foam(442,181);pop(1.07);return}
 if(k==='mirror'){memory.design.fan=!memory.design.fan;hero.happy=t+.55;foam(871,260);pop(1.4);return}
 if(k.startsWith('tint')){perfumeTime=t;memory.design.tail=Number(k.at(-1));hero.happy=t+.52;foam(p.x,p.y,12,.81);pop(1.2);return}
 if(k==='nap'||(k==='pillow'&&!g.moved)){room.sleep=!room.sleep;pop(.67);return}
 if(k==='pillow'&&g.moved&&near(p,280,416,93))room.sleep=true;
 if(k==='lamp'&&!g.moved){room.dark=!room.dark;pop(.63)}
 if(k==='pillow'&&g.moved&&room.sleep){secret.side=room.pillow.x<360?-1:1;secret.newGift=true}
 if(k==='pillow'||k==='lamp'){
 let a=room[k],b=room[k==='lamp'?'pillow':'lamp'];if(abs(a.x-b.x)<121&&abs(a.y-b.y)<92)a.x=clamp(b.x+(b.x<348?124:-124),85,658);
 }
}
canvas.addEventListener('pointerdown',down,{signal});canvas.addEventListener('pointermove',move,{signal});canvas.addEventListener('pointerup',up,{signal});
for(let s of ['pointercancel','lostpointercapture'])canvas.addEventListener(s,e=>{if(e.pointerId===gesture?.id)stopHands()},{signal});
function giveSpace(){
 let h=headOf(hero),f=headOf(friend),d=dist(h,f),minSpace=120;
 if(d<minSpace){
  let r=atan2(f.y-h.y,f.x-h.x);
  friend.x=clamp(friend.x+cos(r)*(minSpace-d),144,842);
  friend.y=clamp(friend.y+sin(r)*(minSpace-d),113,388);
 }
}
function cycle(dt){
 t+=dt;fx=fx.filter(p=>t-p.start<p.dur).slice(-90);
 if(scene==='home'&&(pic.active||pic.fade>0)){snackTime(dt);return}
 if(scene==='river'){
   let f=1-exp(-dt*24);
   mirrorX=mix(mirrorX,mirrorTarget.x,f);mirrorY=mix(mirrorY,mirrorTarget.y,f);
   braced=mix(braced,gesture?.kind==='dive'?1:0,1-exp(-dt*18))
 }
 if(scene==='dive'){
  if(gesture?.kind!=='immerse')dive+=dt*(calm?2.6:1);
  if(dive>=2.72&&!gesture)arrive();else return
 }
 if(scene==='cala'||scene==='home'||scene==='dive'){
  if(race&&t-race.start>4.75){race=null;memory.visit.pipa=true;face(friend,hero.x-friend.x);go(friend,[P(411,180)],260);foam(608,336)}
  if(scene==='cala'){
    watchRock(dt);company(dt);poseForBall(dt);
    if(nook){
      fishX=472+146*sin(t*.71);fishY=118+23*sin(t*1.6);fishS=cos(t*.71)>0?1:-1;
      swimNook(dt);updateBall(dt);return
    }
   }if(link)tandem(dt);else{cruise(hero,dt);cruise(friend,dt);connect(dt)}
  if(scene==='home'){runTide(dt);followPillow(dt);if(room.guest)giveSpace()}
  if(scene==='cala'&&!race){
   fishX=472+146*sin(t*.71);fishY=118+23*sin(t*1.6);fishS=cos(t*.71)>0?1:-1;
   if(!link&&mode==='free')giveSpace();
   updateBall(dt);echo();
   if(invite&&t>invite&&ball.state==='free'&&!gesture&&!selected&&!link&&mode==='free'){
    invite=0;if(memory.friend.greeting.length)imitate();else{friend.reach=t+1.15;friend.happy=t+.62}
   }
   if(!lesson&&!link&&!gesture&&!race&&mode==='free'&&ball.state==='free'&&!friend.move&&!selected){
    if(dist(friend,hero)<169){go(friend,[P(clamp(hero.x+(hero.x<500?254:-254),152,839),clamp(hero.y-67,127,344))],171,()=>face(friend,hero.x-friend.x))}
    else if(t-last>7&&t>notice){notice=t+8;
     let i=(step++)%3;
     if(i===2&&memory.friend.greeting.length)imitate();
     else if(i===0){friend.reach=t+1.04;friend.happy=t+.62}
     else go(friend,[P(hero.x<495?690:300,170+80*sin(t*.4)**2),P(hero.x<495?625:359,238)],130,()=>face(friend,hero.x-friend.x))
    }
   }
   if(hero.move&&Math.random()<dt*15)foam(hero.x-hero.dir*88,hero.y+72,1,.48);
  }
 }
}
function paint(){
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineJoin=c.lineCap='round';
 if(scene==='river')shore();if(scene==='dive')deep();if(scene==='cala')cove();if(scene==='home')home();
 effects();
 if(!calm&&age()<.27&&scene!=='dive'&&t-softEntry>.3){c.fillStyle='rgba(212,250,255,'+.46*(1-age()/.27)+')';c.fillRect(0,0,W,H)}
}
function size(){
 roomCache=lampCache=null;
 let r=canvas.getBoundingClientRect(),k=min(1.56,max(1,r.width*devicePixelRatio/W));canvas.width=Math.round(k*W);canvas.height=Math.round(k*H);
}
let tick=0,raf,started=false;
function frame(now){
 if(signal.aborted||document.hidden)return;
 let dt=tick?clamp((now-tick)/1000,0,.066):0;
 tick=now;cycle(dt);paint();raf=requestAnimationFrame(frame)
}
function suspend(){
 const id=gesture?.id;
 stopHands();
 if(id!=null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
 cancelAnimationFrame(raf);tick=0;
}
function visible(){
 suspend();
 if(document.hidden)ac?.suspend().catch(()=>{});
 else if(started){
   if(voice)ac?.resume().catch(()=>{});
   raf=requestAnimationFrame(frame)
 }
}
document.addEventListener('visibilitychange',visible,{signal});
window.addEventListener('resize',()=>{if(started){stopHands();size()}},{signal});
window.sirenesBack=back;
window.sirenesDispose=()=>{
 if(signal.aborted)return;
 life.abort();suspend();
 ac?.close().catch(()=>{});ac=null;
 roomCache=lampCache=pool=glass=lens=null;
 if(!started)return;
 if(scene==='home')pack(true);
 // Només valors de joc. El pare no reté cap objecte del document fill.
 return JSON.stringify({memory,meal:{stack:pic.stack,learned:pic.learned,gift:pic.gift},
   windowSide:visitor.learned,secret:{side:secret.side,newGift:secret.newGift,count:secret.count},
   sea:{on:tide.on,target:tide.target,homeX:raft.homeX}});
};
Promise.all(Object.entries(raw).map(async([name,src])=>{
 const i=new Image();art[name]=i;i.src=src;await i.decode()
})).then(()=>{
 if(signal.aborted)return;
 if(port.session){
  const previous=JSON.parse(port.session);
  for(const key of ['visit','design','room','friend'])Object.assign(memory[key],previous.memory[key]);
  Object.assign(pic,previous.meal);Object.assign(secret,previous.secret);
  visitor.learned=previous.windowSide;
  if(previous.sea.on){
    wakeTide();tide.target=previous.sea.target;raft.homeX=previous.sea.homeX;
  }
 }
 ink();size();$('#direct img').src=art.llar.src;transition('river');
 // Mateixa fase de repòs de la captura D. El rellotge no avança durant el film.
 t=2.96;paint();
 function launch(){
   if(signal.aborted||started)return;
   started=true;size();paint();
   if(!document.hidden)raf=requestAnimationFrame(frame)
 }
 function setVoice(on){
   if(signal.aborted || voice===on)return;
   voice=on;soundIcon();
   if(!voice)ac?.suspend().catch(()=>{});
   else if(!document.hidden)ac?.resume().catch(()=>{});
 }
 port.ready(launch,setVoice);
}).catch(()=>{if(!signal.aborted)port.failed()});
})();
