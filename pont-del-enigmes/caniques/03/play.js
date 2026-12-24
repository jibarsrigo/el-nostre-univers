const $=id=>document.getElementById(id),stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,k,v)=>{if($(id).getAttribute(k)!==String(v))$(id).setAttribute(k,v)};
const transform=(id,v)=>set(id,'transform',v);
const tr=(id,x,y)=>transform(id,'translate('+x+' '+y+')');
const offset=(p,r)=>[p.x-r*p.ty,p.y+r*p.tx];
const dCurve=c=>'M'+c[0]+' C'+c.slice(1).join(' ');
function line(d,w,color,extra=''){
 return '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
}

let pos=920,moved=false;
const cords=Array.from($('netting').querySelectorAll('path'));
let b=newBall(),selected=false,held=null,previous=null,shots=0,trace=[],last=0,acc=0;
let help='',hintTime=0,nextHint=false,exited=false,ack=0,next=0;
function recovery(){
 const hit=b.phase==='net', x=b.x;
 const pulse=hit?Math.max(0,1-b.age/.65):0;
 const sag=!hit||reduced.matches?0:12*pulse*Math.sin(b.age*17);
 const y=net+sag;
 if(hit||stage.dataset.phase==='net'||!stage.dataset.phase){
  const d=sag?'M534 520 H'+(x-86)+' C'+(x-44)+' 520 '+(x-38)+' '+y+' '+x+' '+y+' S'+(x+48)+' 520 '+(x+86)+' 520 H1008':'M534 520H1008';
  cords.forEach((el,i)=>el.setAttribute('d',d+(i<2?' Q908 581 565 548Z':'')));
  set('strike','cx',x);set('strike','cy',y);set('strike','opacity',pulse);
 }
 set('returnLight','opacity',b.phase==='ready'&&previous?Math.max(0,1-b.age/.68):0);
 return sag;
}

function locate(x,y=0){tr('basket',x,y);tr('basketBack',x,y);
 // Solo queda visible el encaje que no pisa la cesta.
 set('leftSlot','visibility',Math.abs(x-slots[0])<156?'hidden':'visible');
 set('rightSlot','visibility',Math.abs(x-slots[1])<156?'hidden':'visible');
}
function ui(){
 const edit=b.phase==='ready';
 for(const id of ['basket','ball','marks','realMark','leftSlot','rightSlot','trail']){
  const target=id===(pos===920?'leftSlot':'rightSlot');
  $(id).classList.toggle('lit',edit&&(id===help||id==='basket'&&selected||target&&(selected||held?.drag||help==='target')));
 }
 $('secondary').hidden=b.phase!=='done';$('secondary').style.opacity=ack>0?.6:1;
}
function draw(){
 const sag=recovery(),phase=b.phase;
 const pull=phase==='pull'?smooth(b.age/.16):['spin','lower','done'].includes(phase)?1:0;
 // El brazo de 36 px convierte la carrera del carro en retirada del seguro.
 const travel=13*pull, angle=Math.asin(travel/36);
 const end=995+36*Math.cos(angle);
 const linkY=475+travel;
 const cord='M'+end+' '+(213+travel)+'L1031 '+linkY;
 for(const id of ['trigger','triggerLight'])set(id,'d',cord);
 transform('latch','translate(995 213) rotate('+(angle*180/Math.PI)+')');
 tr('clevis',1031,linkY);tr('carriage',0,travel);
 // Primer giro y bajada comparten el mismo desenrollado, sin deslizamiento.
 const lead=51*DT, duration=lead+1.35;
 const elapsed=phase==='spin'?b.age:phase==='lower'?lead+b.age:phase==='done'?duration:0;
 const length=194*smooth(elapsed/duration);
 transform('wheel','rotate('+(length/34*180/Math.PI)+')');
 for(const id of ['load','loadLight'])set(id,'d','M1102 154V'+(229+length));
 tr('snack',0,length);
 if(!held)locate(pos,13*pull);
 tr('ball',b.x,b.y+sag+pull*13);
 transform('vein','rotate('+b.angle*180/Math.PI+')');
 const p=sample(b.s),[x,y]=offset(p,R);
 transform('shadow','translate('+x+' '+y+') rotate('+Math.atan2(p.ty,p.tx)*180/Math.PI+')');
 set('shadow','opacity',b.s<joints[1]?1:0);
 $('ball').style.opacity=phase==='net'&&!reduced.matches?clamp((.88-b.age)*4,0,1):1;
 if(stage.dataset.phase!==phase){stage.dataset.phase=phase;ui()}
}
function clearHelp(){help='';hintTime=0}
function reset(){
 cancel();b=newBall();trace=[];acc=last=ack=0;previous=null;nextHint=false;clearHelp();
 $('trail').replaceChildren();draw();ui();
}
function launch(){
 reset();moved=false;shots++;b.phase='rail';b.section=0;mark(b,'start');draw();
}
function tick(){
 if(hintTime>0&&(hintTime-=DT)<=0){clearHelp();ui()}
 if(ack>0&&(ack-=DT)<=0)ui();
 if(b.phase==='net'){
  b.age+=DT;
  if(b.age>=.9){
   previous={trace,events:b.events};
   const pts=trace.filter(p=>p.phase==='air').filter((_,i)=>i%2===0);
   $('trail').innerHTML=line('M'+pts.map(p=>[p.x,p.y]).join(' L'),8,'#ffe6ff','stroke-dasharray="2 13" stroke-linecap="round"');
   b=newBall();trace=[];nextHint=false;
  }
 }else if(b.phase==='ready'&&previous){
  b.age+=DT;if(b.age>4)$('trail').replaceChildren();
 }else if(['rail','air','pull','spin','lower'].includes(b.phase)){
  advance(b,pos);trace.push({x:b.x,y:b.y,t:b.t,phase:b.phase,s:b.s,angle:b.angle});
 }
}
function frame(now){
 if(exited)return;
 if(!document.hidden&&last&&(hintTime>0||ack>0||b.phase==='ready'&&previous&&b.age<=4||!['ready','done'].includes(b.phase))){
  acc+=Math.min(.1,(now-last)/1000);
  while(acc>=DT){tick();acc-=DT}
  draw();
 }
 last=now;requestAnimationFrame(frame);
}
function cancel(){
 if(exited)return;
 const d=held;held=null;selected=false;locate(pos);
 if(d&&stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);
 ui();
}
function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
 return {x:p.x,y:p.y};
}

const nearest=x=>Math.abs(x-slots[0])<Math.abs(x-slots[1])?slots[0]:slots[1];
const zone=p=>p.x>=570&&p.x<=1018&&p.y>=385&&p.y<=526;
const medallions=[[421,204],[599,375],[849,375]];
const onMedal=p=>medallions.some(([x,y])=>Math.hypot(p.x-x,p.y-y)<=29);
const target=p=>!onMedal(p)&&zone(p)&&Math.abs(p.x-nearest(p.x))<96?nearest(p.x):null;
stage.onpointerdown=e=>{
 if(held||!e.isPrimary||e.button!==0||b.phase!=='ready')return;
 const p=point(e);
 if(onMedal(p))return;
 const kind=Math.hypot(p.x-start.x,p.y-start.y)<=50?'launch':target(p)===pos?'move':selected&&target(p)!==null?'place':'none';
 clearHelp();held={id:e.pointerId,kind,...p};stage.setPointerCapture(e.pointerId);ui();
};
stage.onpointermove=e=>{
 if(e.pointerId!==held?.id)return;
 const p=point(e);
 if(Math.hypot(p.x-held.x,p.y-held.y)>9)held.drag=true;
 if(held.kind==='move'&&held.drag){
  const x=clamp(pos+p.x-held.x,670,920);
  locate(zone(p)?(Math.abs(nearest(x)-x)<42?nearest(x):x):pos);ui()
 }
};
stage.onpointerup=e=>{
 if(e.pointerId!==held?.id)return;
 const p=point(e),d=held;held=null;
 const drag=d.drag||Math.hypot(p.x-d.x,p.y-d.y)>9;
 if(!drag&&onMedal(p)){locate(pos);ui();return}
 const wasSelected=selected;selected=false;
 if(d.kind==='launch'&&!drag){launch();return}
 const old=pos;
 if(d.kind==='move'&&drag&&zone(p))pos=nearest(pos+p.x-d.x);
 else if(d.kind==='place'&&!drag&&target(p)===target(d))pos=target(p);
 else if(d.kind==='move'&&!drag)selected=!wasSelected;
 if(pos!==old){previous=null;moved=true;nextHint=false;$('trail').replaceChildren()}
 locate(pos);ui();
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(held?.id===e.pointerId)cancel()};
$('retry').onclick=reset;
function showHint(){
 if(b.phase!=='ready'||held)return;

 help=selected?'target':previous?(nextHint?'basket':'realMark'):moved?(nextHint?'marks':'ball'):(nextHint?'basket':'marks');
 if(previous&&!nextHint&&!selected)b.age=0;
 nextHint=!nextHint;hintTime=2;ui();
}
// Tras arrastrar, Chromium puede entregar el toque completo sin generar click.
// Un toque real termina aquí. Ratón y teclado conservan el click del botón.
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
$('secondary').onclick=()=>{if(b.phase==='done'&&!ack){Pont.sortir(true)}};
$('back').onclick=()=>{cancel();exited=true;Pont.sortir()};
document.addEventListener('visibilitychange',()=>{last=0;cancel()});
window.addEventListener('blur',cancel);
window.addEventListener('resize',cancel);
window.report=()=>structuredClone({pos,selected,shots,help,phase:exited?'exit':b.phase,events:b.events,previous,next});
async function startGame(){
 const files=['ui-boto-lila.webp','ui-cartela-instruccio.webp','ui-cartela-titol.webp','ui-cartela-secundaria.webp'];
 await Promise.all(files.map(src=>{const img=new Image();img.src='../../assets/'+src;return img.decode()}));
 const art=new Set(Array.from(stage.querySelectorAll('image'),el=>el.getAttribute('href')));
 await Promise.all([...art].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 locate(pos);draw();ui();$('app').classList.add('loaded');requestAnimationFrame(frame);
}
startGame().catch(Pont.error);
