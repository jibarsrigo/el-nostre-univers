const $=id=>document.getElementById(id),stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,k,v)=>{if($(id).getAttribute(k)!==String(v))$(id).setAttribute(k,v)};
const transform=(id,v)=>set(id,'transform',v);
const tr=(id,x,y)=>transform(id,'translate('+x+' '+y+')');
const offset=(p,r)=>[p.x-r*p.ty,p.y+r*p.tx];
const rotate=theta*180/Math.PI;
const dCurve=c=>'M'+c[0]+' C'+c.slice(1).join(' ');
function line(d,w,color,extra=''){
 return '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
}
$('grip').innerHTML= '<g transform="translate(514 319) rotate('+rotate+')"><rect x="-34" y="-19" width="68" height="38" rx="13" fill="#652516" stroke="#f8b948" stroke-width="3"/>'+
 [-18,-9,0,9,18].map(x=>line('M'+x+' -10v20',4,'#ffce72','stroke-linecap="round"')).join('')+'</g>';
const corners=[-1,1].flatMap((side,i)=>(i?[1200,600]:[600,1200]).map(k=>offset(rail[k],side*39)));
set('guide','d','M'+corners.join(' L')+'Z');
const cords=Array.from($('netting').querySelectorAll('path'));
let b=newBall(),fitted=false,selected=false,held=null,previous=null,shots=0,trace=[],last=0,acc=0;
let help='',hintTime=0,nextHint=false,exited=false,ack=0,next=0;
function recovery(){
 const hit=b.phase==='net', x=b.x;
 const pulse=hit?Math.max(0,1-b.age/.65):0;
 const sag=!hit||reduced.matches?0:12*pulse*Math.sin(b.age*17);
 const y=net+sag;
 if(hit||stage.dataset.phase==='net'||!stage.dataset.phase){
  const d=sag?'M390 510 H'+(x-86)+' C'+(x-44)+' 510 '+(x-38)+' '+y+' '+x+' '+y+' S'+(x+48)+' 510 '+(x+86)+' 510 H720':'M390 510H720';
  cords.forEach((el,i)=>el.setAttribute('d',d+(i<2?' Q669 569 438 544Z':'')));
  set('strike','cx',x);set('strike','cy',y);set('strike','opacity',pulse);
 }
 set('returnLight','opacity',b.phase==='ready'&&previous?Math.max(0,1-b.age/.68):0);
 return sag;
}
function locate(c){
 tr('ramp',c.x-goal.x,c.y-goal.y);
 tr('rampEdge',c.x-goal.x,c.y-goal.y);
}
function ui(){
 const ready=b.phase==='ready',edit=ready&&!fitted;
 const show=edit&&(selected||held?.drag||help==='gap');
 $('guide').style.display=edit||b.phase==='net'||b.phase==='air'?'':'none';
 $('guide').classList.toggle('lit',!!show);
 $('ramp').classList.toggle('active',!!(edit&&(selected||held?.drag||help==='ramp')));
 $('ramp').style.cursor=edit?'grab':'default';
 $('ball').classList.toggle('hint',help==='ball');
 $('mission').hidden=!(ready&&fitted);
 $('secondary').hidden=b.phase!=='done';
 $('secondary').style.opacity=ack>0?.6:1;
}
function draw(){
 const sag=recovery();
 tr('ball',b.x,b.y+sag);
 transform('vein','rotate('+b.angle*180/Math.PI+')');
 const grounded=b.phase!=='air'&&b.phase!=='net';
 const p=sample(b.s),angle=grounded?Math.atan2(p.ty,p.tx)*180/Math.PI:0;
 const [sx,sy]=grounded?offset(p,R):[b.x,net+sag];
 const fade=grounded?1:clamp(1-(sy-b.y-R)/140,0,1);
 transform('shadow','translate('+sx+' '+sy+') rotate('+angle+') scale('+(1.35-.35*fade)+' 1)');
 set('shadow','opacity',fade);
 $('ball').style.opacity=b.phase==='net'&&!reduced.matches?clamp((.88-b.age)*4,0,1):1;
 const travel=b.phase==='done'?1:b.phase==='sail'?clamp(b.age/1.55,0,1):0;
 const x=171*smooth(travel),y=24*smooth(travel),wave=reduced.matches?0:Math.sin(travel*4*Math.PI)*Math.sin(travel*Math.PI);
 tr('pin',0,pinDrop(b));
 transform('boat','translate('+x+' '+(y+wave*3)+') rotate('+wave*3+' 955 480)');
 tr('wake',x,y);set('wake','opacity',reduced.matches?0:Math.sin(Math.PI*travel));
 if(stage.dataset.phase!==b.phase){stage.dataset.phase=b.phase;ui()}
}
function clearHelp(){help='';hintTime=0}
function reset(){
 cancel();b=newBall();trace=[];acc=last=ack=0;previous=null;nextHint=false;clearHelp();
 $('trail').replaceChildren();draw();ui();
}
function launch(){
 reset();shots++;b.phase='rail';b.section=0;mark(b,'start');draw();
}
function tick(){
 if(hintTime>0&&(hintTime-=DT)<=0){clearHelp();ui()}
 if(ack>0&&(ack-=DT)<=0)ui();
 if(b.phase==='net'){
  b.age+=DT;
  if(b.age>=.9){
   previous={trace,events:b.events};
   const pts=trace.filter(p=>p.phase==='air').filter((_,i)=>i%5===0);
   $('trail').innerHTML=line('M'+pts.map(p=>[p.x,p.y]).join(' L'),5,'#ffe6ff','stroke-dasharray="2 13" stroke-linecap="round"');
   b=newBall();trace=[];nextHint=false;
  }
 }else if(b.phase==='ready'&&previous){
  b.age+=DT;if(b.age>3)$('trail').replaceChildren();
 }else if(['rail','air','press','sail'].includes(b.phase)){
  advance(b,fitted);trace.push({x:b.x,y:b.y,t:b.t,phase:b.phase,s:b.s});
 }
}
function frame(now){
 if(exited)return;
 if(!document.hidden&&last&&(hintTime>0||ack>0||b.phase==='ready'&&previous&&b.age<=3||!['ready','done'].includes(b.phase))){
  acc+=Math.min(.1,(now-last)/1000);
  while(acc>=DT){tick();acc-=DT}
  draw();
 }
 last=now;requestAnimationFrame(frame);
}
function cancel(){
 if(exited)return;
 const d=held;held=null;selected=false;locate(fitted?goal:park);
 if(d&&stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);
 ui();
}
function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
 return {x:p.x,y:p.y};
}
function inside(p,c){
 const x=p.x-c.x,y=p.y-c.y;
 return Math.hypot(Math.max(0,Math.abs((x*dx+y*dy)/bridge)-bridge/2),Math.abs((y*dx-x*dy)/bridge))<=50;
}
const moved=(p,d)=>({x:park.x+p.x-d.x,y:park.y+p.y-d.y});
const fits=c=>Math.hypot(c.x-goal.x,c.y-goal.y)<=52;
stage.onpointerdown=e=>{
 if(held||!e.isPrimary||e.button!==0||b.phase!=='ready')return;
 const p=point(e);
 const kind=Math.hypot(p.x-start.x,p.y-start.y)<=50?'launch':
 !fitted&&inside(p,park)?'move':selected&&inside(p,goal)?'place':'none';
 clearHelp();held={id:e.pointerId,kind,...p};stage.setPointerCapture(e.pointerId);ui();
};
stage.onpointermove=e=>{
 if(e.pointerId!==held?.id)return;
 const p=point(e);
 if(Math.hypot(p.x-held.x,p.y-held.y)>9)held.drag=true;
 if(held.kind==='move'&&held.drag){
  const c=moved(p,held);locate(fits(c)?goal:c);ui();
 }
};
stage.onpointerup=e=>{
 if(e.pointerId!==held?.id)return;
 const p=point(e),d=held;held=null;
 const drag=d.drag||Math.hypot(p.x-d.x,p.y-d.y)>9;
 const wasSelected=selected;selected=false;
 if(d.kind==='launch'&&!drag){launch();return}
 if(d.kind==='move'&&drag&&fits(moved(p,d))||d.kind==='place'&&!drag&&inside(p,goal)){
  fitted=true;previous=null;nextHint=false;$('trail').replaceChildren();
 }else if(d.kind==='move'&&!drag)selected=!wasSelected;
 locate(fitted?goal:park);draw();ui();
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(held?.id===e.pointerId)cancel()};
$('retry').onclick=reset;
function showHint(){
 if(b.phase!=='ready'||held)return;
 help=fitted?'ball':selected?'gap':previous?(nextHint?'ramp':'gap'):(nextHint?'gap':'ramp');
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
window.report=()=>structuredClone({fitted,selected,shots,help,phase:exited?'exit':b.phase,events:b.events,previous,next});
async function startGame(){
 const files=['ui-boto-lila.webp','ui-cartela-instruccio.webp','ui-cartela-titol.webp','ui-cartela-secundaria.webp'];
 await Promise.all(files.map(src=>{const img=new Image();img.src='../../assets/'+src;return img.decode()}));
 const art=new Set(Array.from(stage.querySelectorAll('image'),el=>el.getAttribute('href')));
 await Promise.all([...art].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 locate(park);draw();ui();$('app').classList.add('loaded');requestAnimationFrame(frame);
}
startGame().catch(Pont.error);
