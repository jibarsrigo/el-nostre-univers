const $=id=>document.getElementById(id),stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,k,v)=>{if($(id).getAttribute(k)!==String(v))$(id).setAttribute(k,v)};
const tr=(id,x,y,extra='')=>set(id,'transform','translate('+x+' '+y+') '+extra);
const path=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>';
const smooth=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));
const palette=['gold','teal'],freq=[392,659.255];
let places=[null,null,0,1],b=fresh(),selected=null,held=null,miss=[],hint=[],hintAge=0,second=false;
let repeatedPair=false,exchange=false;
let shots=0,next=0,last=0,acc=0,exited=false,muted=Pont.silenci,ctx,bus,frameID;
const voices=new Set();
function unlock(){
 if(muted||document.hidden)return;
 try{
  if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{muted=true;draw()}
}
function quiet(){
 for(const o of voices){o.disconnect();o.stop()}
 voices.clear()
}
function strike(e){
 e.audible=false;
 if(muted||ctx?.state!=='running'||!bus||document.hidden)return;
 const t=ctx.currentTime;
 for(const [ratio,amp,decay] of [[1,.20,.89],[2.015,.064,.48],[3.91,.029,.24]]){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=freq[e.piece]*ratio;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+decay);
  o.connect(g).connect(bus);voices.add(o);
  o.onended=()=>{voices.delete(o);g.disconnect()};o.start(t);o.stop(t+decay+.01)
 }
 e.audible=true
}
function draw(){
 stage.dataset.phase=b.phase;
 tr('ball',b.x,b.y);set('vein','transform','rotate('+b.s/R*180/Math.PI+')');
 tr('shadow',b.x-30*b.ty,b.y+30*b.tx,'rotate('+Math.atan2(b.ty,b.tx)*180/Math.PI+')');
 const complete=b.hits.length===2,open=complete?smooth((b.t-b.hits[1].t)/.54):0;
 for(let i=0;i<2;i++){
  const h=b.hits.find(e=>e.slot===i),piece=places.indexOf(i),hit=b.hits.find(e=>e.piece===i);
  set('bloom'+i,'transform','rotate('+(reduced.matches?0:open*35)+') scale('+(.49+.51*open)+')');
  set('aura'+i,'opacity',h?.5+.5*open:0);
  set('gem'+i,'fill',h?'url(#'+palette[h.piece]+')':'#54250c');
  const drag=held?.drag&&held.from===piece;
  tr('piece'+i,...(drag?[held.x,held.y]:sockets[piece]));
  const dt=hit?b.t-hit.t:0;
  set('note'+i,'transform','rotate('+(hit&&!reduced.matches?18*Math.exp(-dt*5)*Math.sin(dt*49):0)+')');
  set('glow'+i,'opacity',hit?.52+.48*Math.exp(-dt*4):selected===piece||drag?.85:0);
 }
 const somriu=complete && b.t-b.hits[1].t>=.27;
 set('meli','opacity',somriu?0:1);set('happy','opacity',somriu?1:0);
 set('waves','opacity',+!muted);set('mute','opacity',+muted);set('sound','aria-pressed',!muted);
 $('secondary').hidden=b.phase!=='done';
 sockets.forEach((s,i)=>{
  if(i>=2){
   const returning=selected!==null&&selected<2&&places[i]==null&&!hint.length;
   set('ring'+i,'stroke',returning?'#ffcd79':'#a46337');
   set('ring'+i,'stroke-width',returning?5:3);
   return
  }
  const focus=hint.includes(i)||selected===i||miss.includes(i);
  set('ring'+i,'stroke',focus?'white':'#ffe599');
  set('ring'+i,'stroke-width',focus?7:4);
 });
 set('exchange','display',exchange?'inline':'none');
 if(exchange)set('exchange','opacity',reduced.matches?1:.77+.23*Math.cos((2.4-hintAge)*Math.PI*2));
 const circles=exchange?[]:hint.length?hint:selected!==null?[selected,...sockets.map((s,i)=>i).filter(i=>i<2&&i!==selected)]:miss;
 const key=circles.join(',')+':'+hint.length;
 if($('guide').dataset.key!==key){
  $('guide').dataset.key=key;
  $('guide').innerHTML=circles.map(i=>{
   const [x,y]=i===4?[110,165]:sockets[i];
   return '<circle cx="'+x+'" cy="'+y+'" r="'+(i===4?43:54)+'" fill="none" stroke="'+(hint.length?'#ffff95':'#fffde4')+'" stroke-width="5" stroke-dasharray="'+(hint.length||i>=2?'none':'10 5')+'"/>'
  }).join('')
 }
 $('ball').classList.toggle('lit',hint.includes(4));
 sockets.forEach((s,i)=>$('hole'+i).classList.toggle('lit',hint.includes(i)||miss.includes(i)||(exchange&&i<2)));
 for(let i=0;i<2;i++)$('piece'+i).classList.toggle('lit',hint.includes(places.indexOf(i)));
}
function clear(){hint=[];hintAge=0;exchange=false}
function signal(){
 hint=[];hintAge=2.4;exchange=true;draw()
}
function cancel(){
 const d=held;held=null;
 if(d&&stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);
 if(!exited)draw()
}
function reset(){
 repeatedPair=false;quiet();b=fresh();miss=[];selected=null;last=acc=0;second=false;clear();cancel()
}
function launch(){
 reset();unlock();shots++;b.phase='rail';draw()
}
function tick(){
 if(hintAge>0&&(hintAge-=DT)<=0)clear();
 if(b.phase==='rail')step(b,places,strike);
 else if(b.phase==='collect'){
  b.age+=DT;b.t+=DT;
  if(b.age>=.72){
   if(b.hits.length===2)b.phase='done';
   else{
    miss=[0,1].filter(i=>places[i]==null);
    Object.assign(b,sample(0),{s:0,phase:'ready',v:0})
   }
  }
 }
}
function frame(now){
 if(exited)return;
 if(last&&!document.hidden&&(hintAge>0||['rail','collect'].includes(b.phase))){
  acc+=Math.min(.1,(now-last)/1000);
  while(acc>=DT){tick();acc-=DT}
  draw()
 }
 last=now;frameID=requestAnimationFrame(frame)
}
function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
 return [p.x,p.y]
}
const near=([x,y],[a,b],r)=>Math.hypot(x-a,y-b)<=r;
function socket(p){
 let best=-1,dist=Infinity;
 sockets.forEach(([x,y],i)=>{
  const d=Math.hypot(x-p[0],y-p[1]);
  if((d<=61||i<2&&near(p,[x,y-58],43))&&d<dist){best=i;dist=d}
 });
 return best
}
stage.onpointerdown=e=>{
 if(held||!e.isPrimary||e.button!==0)return;
 const p=point(e),from=socket(p);
 const kind=near(p,[78,566],43)?'sound':b.phase!=='ready'?null:near(p,[110,165],49)?'launch':from>=0?'piece':null;
 if(!kind)return;
 if(exchange){clear();draw()}
 held={id:e.pointerId,kind,from,p};stage.setPointerCapture(e.pointerId)
};
stage.onpointermove=e=>{
 if(held?.id!==e.pointerId||held.kind!=='piece'||places[held.from]==null)return;
 const p=point(e);
 if(!near(p,held.p,12)){
  held.drag=true;clear();
  $('pieces').append($('piece'+places[held.from]))
 }
 if(held.drag){[held.x,held.y]=p;draw()}
};
stage.onpointerup=e=>{
 if(held?.id!==e.pointerId)return;
 const d=held,p=point(e),tap=near(p,d.p,13),to=socket(p);held=null;
 if(d.kind==='sound'&&tap){muted=!muted;if(muted)quiet();else unlock()}
 if(d.kind==='launch'&&tap)launch();
 if(d.kind==='piece'){
  clear();second=false;
  const from=d.drag?d.from:selected;
  if(from!==null&&to>=0&&from!==to&&(d.drag||tap)){
   [places[from],places[to]]=[places[to],places[from]];reset()
  }else if(tap&&!d.drag)selected=to<0||selected===to||places[to]==null?null:to;
  else selected=null
 }
 draw()
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(held?.id===e.pointerId)cancel()};
function showHint(){
 if(b.phase!=='ready'||held)return;
 if(repeatedPair&&selected===null&&!second){
  second=true;signal();return
 }
 clear();
 const empty=[0,1].filter(i=>places[i]==null),free=[2,3].filter(i=>places[i]!=null);
 hint=selected!==null?(selected>=2&&empty.length?empty:[0,1].filter(i=>i!==selected)):!empty.length?[4]:miss.length?(second?free:miss):(second?empty:free);
 second=!second;hintAge=2.4;draw()
}
const hintButton=$('hint');
let hintTouch=null;
hintButton.onpointerdown=e=>{
 if(e.pointerType==='touch'&&e.isPrimary)hintTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
};
hintButton.onpointercancel=e=>{if(hintTouch?.id===e.pointerId)hintTouch=null};
hintButton.onpointerup=e=>{
 if(e.pointerId!==hintTouch?.id)return;
 const start=hintTouch;hintTouch=null;
 if(Math.hypot(start.x-e.clientX,start.y-e.clientY)>12)return;
 if(hintButton.contains(document.elementFromPoint(e.clientX,e.clientY)))showHint();
};
hintButton.onclick=e=>{
 if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;
 showHint();
};
$('retry').onclick=()=>{
 const offer=b.phase==='done'&&b.hits.length===2;
 reset();
 if(offer){repeatedPair=true;signal()}
};
$('secondary').onclick=()=>{if(b.phase==='done'){Pont.sortir(true)}};
$('back').onclick=()=>{
 clear();repeatedPair=false;exited=true;cancelAnimationFrame(frameID);cancel();quiet();ctx?.close().catch(()=>{});Pont.sortir()
};
function pause(){last=acc=0;quiet();cancel();hintTouch=null}
document.addEventListener('visibilitychange',pause);
window.addEventListener('pagehide',pause);window.addEventListener('pageshow',pause);
window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);
window.report=()=>structuredClone({exchange,repeatedPair,phase:exited?'exit':b.phase,shots,places,selected,miss,hint,muted,events:b.events,hits:b.hits,next,voices:voices.size});
async function startGame(){
 const files=['ui-boto-lila.webp','ui-cartela-instruccio.webp','ui-cartela-titol.webp','ui-cartela-secundaria.webp'];
 await Promise.all(files.map(src=>{const img=new Image();img.src='../../assets/'+src;return img.decode()}));
 const art=new Set(Array.from(stage.querySelectorAll('image'),el=>el.getAttribute('href')));
 await Promise.all([...art].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 reset();$('app').classList.add('loaded');frameID=requestAnimationFrame(frame);
}
startGame().catch(Pont.error);
