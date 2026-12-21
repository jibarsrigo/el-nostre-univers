let trainFrame=null,frog;
const isTrain=p=>((p.x-402)/96)**2+((p.y-387)/59)**2<1;
const storageKey='enu.granota.port.06.v1';
function warnStorage(){
 if(document.querySelector('#localWarn'))return;
 const w=document.createElement('div');w.id='localWarn';w.textContent='NOMÉS ES GUARDA DURANT AQUESTA PARTIDA';
 w.style.cssText='position:fixed;left:1%;bottom:1%;background:#ffefcf;color:#632911;padding:8px;z-index:200;font:bold 13px system-ui;pointer-events:none';document.body.append(w)
}
const bridge=window.bridge={loc:'home',save(l){
 this.loc=l;try{parent.enllac.storage.setItem(storageKey,l)}catch{warnStorage()}
},mute10:false,quiet10(){silence()},ready10(b){
 clearTimeout(trainTimer)
 if(ac&&master&&!this.mute10&&trainFrame){
 
 const src=ac.createBufferSource(), gain=ac.createGain(),now=ac.currentTime
 src.buffer=b;src.connect(gain).connect(master);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.14,now+.03);gain.gain.setValueAtTime(.14,now+.77);gain.gain.linearRampToValueAtTime(0,now+.95);src.start(now,0,.958)
 }
},exit(){
 if(!trainFrame)return
 document.body.classList.remove("driving10");clearTimeout(trainTimer);silence();trainFrame.remove();trainFrame=null;last=0;restartFrog();canvas.getAnimations().forEach(a=>a.cancel())
 if(ac&&ac.state!=='closed')ac.close().catch(()=>{})
 ac=master=null
 outer.dispatchEvent(new CustomEvent('llavor-return',{detail:bridge.mute10}))
}};
let trainTimer
function startTrain(quiet){
 if(trainFrame||!ready||!outer)return false
 document.body.classList.add('driving10');muted=bridge.mute10=quiet;window.gardenBird=bird;window.shell11=buit;loadArt11();silence();audio()
 c.drawImage(map,0,0,1280,720);memoryMap8()
 canvas.style.transformOrigin='32% 54%'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{transform:'scale(1)'},{transform:'scale(1.13)'}],{duration:760,easing:'ease-in-out',fill:'forwards'})
 const f=trainFrame=document.createElement('iframe')
 f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#151408;z-index:100;opacity:0;transition:opacity .55s .52s'
 f.title='La volta del trèvol';f.allowFullscreen=true;f.src='../trevol/index.html?v=autonomia04';document.body.append(f)
 trainTimer=setTimeout(()=>bridge.exit(),30000)
 return true
}
try{const l=parent.enllac.storage.getItem(storageKey);if(['out','in','port','pier','boat'].includes(l))bridge.loc=l}catch{warnStorage()}
const atPier=()=>bridge.loc==='port'||bridge.loc==='pier';
const pads=[[424,486],[784,596],[1238,466],[1504,570],[1772,492]];
function restartFrog(){frog={state:atPier()?'port':'boat',x:1238,y:466,jump:null,drag:null,since:t,clock:t}}
function whereFrog(k,x,y){
 const P=port;
 if(k==='port')return [1238,466+4*Math.sin(t*3)];
 if(k==='nose')return [conill.nx,conill.ny-9];
 if(k==='boat')return [P.x+P.dir*boatWidth(P.y)*.406,P.y+P.bob-32+P.dir*P.angle*73];
 return [x,y]
}
function jumpTo(k,x,y){
 const F=frog;F.drag=null;F.jump={k,x,y,a:F.x,b:F.y,start:t};bayCroak(1);
}
function landingPoint(p){
 let d=frog.drag,X=clamp(frog.x+2.35*(d.x-p.x),Math.max(port.cam+40,95),Math.min(port.cam+1240,2020)),Y=clamp(frog.y+1.65*(d.y-p.y),405,657);
 for(let [x,y] of pads)if(dist(x-X,y-Y)<83)return [x,y];
 return [X,Y]
}
function frogTouch(p){
 if(port.mode!=='sail'||bay.place!=='lake'||bay.travel||(!atPier()&&bridge.loc!=='boat'))return false;
 const F=frog,X=p.x+port.cam;
 if(F.jump)return false;
 if(dist(X-F.x,p.y-F.y+36)<63||(atPier()&&dist(X-F.x,p.y-F.y+98)<52)){
   F.drag=p;port.aim=null;bay.approach=false;return true
 }
 if(!guia.guests&&bridge.loc==='boat'&&dist(X-1240,p.y-339)<58){
   port.aim=waterGoal(1060,506);bay.approach=false;jumpTo('port');return true
 }
 return false
}
function frogMotion(p,up){
 const F=frog;if(!F?.drag)return false;
 F.to=p;
 if(up){
 guiaDone();
 if(bridge.loc==="boat")F.tried=true;
 if(dist(F.drag.x-p.x,F.drag.y-p.y)>25)jumpTo('swim',...landingPoint(p));
 else if(F.state==='boat')jumpTo('swim',clamp(port.x+202*port.dir,110,1970),Math.min(631,port.y+42));
 else jumpTo('boat');
 F.drag=F.to=null
 }
 return true
}
function frogDraw(){
 if(!atPier()&&bridge.loc!=='boat')return;
 let F=frog,P=port,J=F.jump,dt=clamp(t-F.clock,0,.07);F.clock=t;
 c.save();
 for(let [x,y] of pads){
  c.save();c.translate(x,y+3*Math.sin(t*2+x));c.scale(1,.38);
  const a=c.createRadialGradient(-12,-16,3,0,0,56);a.addColorStop(0,'#def584');a.addColorStop(.63,'#7cb634');a.addColorStop(1,'#377531');
  c.beginPath();c.moveTo(0,0);c.arc(0,0,51,.42,6.17);c.closePath();c.fillStyle=a;c.fill();c.strokeStyle='#ffec94';c.lineWidth=2;c.stroke();
  for(let i=1;i<10;i++){c.rotate(.61);c.beginPath();c.moveTo(0,0);c.lineTo(45,0);c.strokeStyle='#fff9ab66';c.stroke()}
  c.restore();beadWater(x-18,y-6,5,1)
 }
 if(!guia.guests&&bridge.loc==='boat'){
 c.save();c.translate(1240,339);c.fillStyle='#774114';c.fillRect(-6,35,12,70);
 dot(0,0,42,'#672f12');c.lineWidth=4;c.strokeStyle='#ffda84';c.stroke();c.fillStyle='#ffeab0';c.fillRect(-25,-8,46,19);c.fillRect(-23,-20,20,19);c.fillRect(10,-18,8,15);c.fillRect(-26,-23,27,5);
 for(let x of [-15,12])dot(x,16,7,'#ffcb65');c.restore()
 }
 if(J){
 const u=clamp((t-J.start)/.7,0,1),[x,y]=whereFrog(J.k,J.x,J.y);
 F.x=mix(J.a,x,u);F.y=mix(J.b,y,u)-Math.sin(pi*u)*Math.min(165,Math.min(J.b,y)-85);
 if(u===1){
 F.jump=null;F.state=J.k;F.since=t;
 if(J.k==='port')bridge.save('pier');else if(atPier())bridge.save('boat');
 if(['swim','port'].includes(J.k)){
 splash(x,y,21,174);ripple(x,y,220,true,.53);ploc(440);
 if(surfing()&&P.board.stage==='ride'){P.board.vz=360;P.board.z+=4}
 let i=pads.findIndex(a=>dist(a[0]-x,a[1]-y)<8);
 if(i>=0&&J.k==='swim'){F.state='pad';bayCroak(i);note([523,587,659,784,880][i],.8,.18)}
 }}
 }else if(!F.drag){
 if(F.state==='swim'||F.state==='pad'){
 if((t-F.since>1.3&&F.state==='swim')||Math.abs(F.x-P.x)>476){
 let X=P.x-157*P.dir,Y=clamp(P.y+54,420,648);
 if(P.x>1510&&P.dir===1){X=P.x+155;Y=486}
 F.x+=clamp(X-F.x,-365*dt,365*dt);F.y+=clamp(Y-F.y,-165*dt,165*dt);
 if(F.x<P.cam+35||F.x>P.cam+1245)jumpTo('boat')
 }
 }else [F.x,F.y]=whereFrog(F.state);
 if(F.state==='nose'&&conill.stage!=='sneeze')jumpTo('boat')
 }
 if(F.drag&&F.to){
 const [x,y]=landingPoint(F.to);
 for(let i=1;i<=13;i++){let u=i/13;dot(mix(F.x,x,u),mix(F.y,y,u)-165*Math.sin(pi*u),4,'#fff9c7')}
 ovalLine(x,y,29,12,'#fffed9',4)
 }
 if(F.state==='swim'&&!J)ovalLine(F.x,F.y,41+6*Math.sin(7*t),9,'#defafa',2);
 bayFrog(F.x,F.y+3*Math.sin(5*t),F.state==='nose'?68:86,J?2:F.drag?3:F.state==='swim'?1:Math.floor(t*1.6)%6===1?1:0,F.x>P.x?-1:1,.05*Math.sin(t*4));
 if(atPier()&&!J)point(F.x,F.y-98);
 c.restore()
}

const gardenKey8='enu.jardi.viatges.08.v1',keepsake8={0:0,1:0,5:0,6:0};
try{const m=JSON.parse(parent.enllac.storage.getItem(gardenKey8));for(let id in keepsake8)if(Number.isInteger(m?.[id]))keepsake8[id]=Math.max(0,Math.min(3,m[id]))}catch{warnStorage()}
window.garden8={book:keepsake8,finish(id){
 if(!Object.hasOwn(keepsake8,id))return;
 keepsake8[id]=Math.min(3,keepsake8[id]+1);
 try{parent.enllac.storage.setItem(gardenKey8,JSON.stringify(keepsake8))}catch{warnStorage()}
},draw:memoryArt8};
function memoryArt8(q,id,X,Y,k,time,count=keepsake8[id],speed=1){
 if(!count||k<=0)return;
 q.save();q.translate(X,Y);q.scale(k,k);q.lineCap='round';q.lineJoin='round';
 function eclipse(x,y,w,h,fill,edge,angle=0){q.beginPath();q.ellipse(x,y,w,h,angle,0,Math.PI*2);q.fillStyle=fill;q.fill();if(edge){q.lineWidth=2;q.strokeStyle=edge;q.stroke()}}
 function rod(x,y,u,v,col,w){q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.strokeStyle=col;q.lineWidth=w;q.stroke()}
 const gold='#ffdc59',edge='#8c4417',ivory='#fffad4',dark='#482016';
 if(id===0){
 for(let j=count-1;j>=0;j--){
 q.save();q.translate([0,-51,49][j],0);q.rotate(.067*Math.sin(time*2+j)+(j===1?-.22:j===2?.21:0));if(j)q.scale(.75,.75);
 rod(0,0,0,-94,'#365614',10);rod(2,-1,2,-95,'#b3cf42',4);
 eclipse(-19,-36,25,11,'#8dc23b','#486018',.58);eclipse(19,-51,24,10,'#b5df42','#56701a',-.48);
 q.translate(0,-95);
 for(let i=0;i<11;i++){q.rotate(Math.PI*2/11);eclipse(0,-25,9,21,[ivory,'#ffb7bd','#ede1ff'][j],'#da9542');rod(0,-18,0,-36,'#ffffffaa',3)}
 eclipse(0,0,19,19,gold,edge);eclipse(-5,-5,9,7,'#ffef9d');for(let j of [-7,7])eclipse(j,0,2,3,dark);
 q.restore()}
 }else if(id===1){
 rod(0,0,0,-89,edge,11);rod(-2,0,-2,-90,gold,3);q.translate(0,-92);q.rotate(time*speed*1.6);
 for(let j=0;j<4;j++){q.rotate(Math.PI/2);q.beginPath();q.moveTo(0,0);q.lineTo(-38,-51);q.quadraticCurveTo(19,-62,21,-40);q.lineTo(0,0);q.fillStyle=['#e84937','#52cece','#ffca26','#986fc9'][(j+count-1)%4];q.fill();q.strokeStyle='#7d3c15';q.lineWidth=2;q.stroke();rod(-33,-49,0,-3,'#fff2bf',3);eclipse(5,-40,6,9,'#ffffff8e')}
 eclipse(0,0,12,12,gold,edge);eclipse(-3,-4,4,4,ivory);
 }else if(id===6){
 plinth11(q,0,0,1)
 clock11(q,0,-90,105,time)
 }else if(id===5){
 for(let j=0;j<4+count*2;j++){let a=j*2.4+time*.36,x=77*Math.sin(a),y=-74+53*Math.cos(a*2+time*.3),r=28+10*Math.sin(a*3+time*3),gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'#ffffb9');gr.addColorStop(.4,'#ffd22d96');gr.addColorStop(1,'#ff9b0a00');eclipse(x,y,r,r,gr);eclipse(x,y,6,7,ivory);rod(x-10,y,x+10,y,ivory,2);rod(x,y-11,x,y+11,ivory,2)}
 }
 q.restore()
}
function memoryMap8(){
 for(const [id,X,Y,k] of [[0,557,314,.37],[1,682,417,.38],[5,603,215,.46],[6,340,389,.35]])memoryArt8(c,id,X,Y,k,t)
}
function memorySky8(){
 for(const [id,X,Y,k] of [[0,928,321,.40],[1,1192,487,.48],[5,1094,219,.6],[6,855,612,.43]])memoryArt8(c,id,X,Y,k,t)
}

// The same clock is used for the snail, the platform, the lookout and the sky.
const treasures11=window.treasures11=new Image()
function loadArt11(){if(!treasures11.src)treasures11.src='../trevol/tresors.webp'}
if(keepsake8[6])loadArt11()
function clock11(q,x,y,w,time,angle=0){
 if(!treasures11.naturalWidth)return
 q.save();q.translate(x,y);q.rotate(angle);q.scale(w/500,w/500)
 q.drawImage(treasures11,46,581,535,670,-267,-414,535,670)
 function hand(a,length,r){
  q.save();q.rotate(a);q.lineCap='round'
  for(const [color,n] of [['#f6b340',r+5],['#482010',r]]){
   q.strokeStyle=color;q.lineWidth=n;q.beginPath();q.moveTo(0,20);q.lineTo(0,-length);q.stroke()
  }
  q.restore()
 }
 let minute=Math.floor(time*1.6)*Math.PI/30
 hand(-Math.PI/3+minute/12,93,22);hand(1.05+minute,129,14)
 q.fillStyle='#622813';q.beginPath();q.arc(0,0,23,0,7);q.fill()
 q.fillStyle='#ffcb53';q.beginPath();q.arc(-2,-3,14,0,7);q.fill()
 q.restore()
}
window.clock11=clock11
function plinth11(q,x,y,k){
 q.save();q.translate(x,y);q.scale(k,k)
 const brass=q.createLinearGradient(-14,0,14,0)
 ;['#6b2a09','#df7f1e','#fff591','#e9952f','#753005'].forEach((a,i)=>brass.addColorStop(i/4,a))
 function ring(y,rx,ry){q.beginPath();q.ellipse(0,y,rx,ry,0,0,7);q.fillStyle=brass;q.fill();q.strokeStyle='#692709';q.lineWidth=1.6;q.stroke()}
 q.fillStyle='#29110066';q.beginPath();q.ellipse(3,2,43,9,0,0,7);q.fill()
 ring(0,34,7);ring(-6,25,6);q.fillStyle=brass;q.fillRect(-8,-57,16,50);ring(-14,13,4);ring(-34,13,4);ring(-42,21,5)
 q.restore()
}
window.plinth11=plinth11
