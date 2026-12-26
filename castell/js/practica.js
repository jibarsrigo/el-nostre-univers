'use strict';
/* ENCANTERIS13 — approved standalone view, adapted to the castle host. */
(()=>{
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function normalize(points){if(points.length<2)return null;const lens=[0];for(let i=1;i<points.length;i++)lens.push(lens[i-1]+d(points[i-1],points[i]));const length=lens.at(-1);if(length<1)return null;let j=1;const p=Array.from({length:48},(_,i)=>{const t=length*i/47;while(j<lens.length-1&&lens[j]<t)j++;const den=lens[j]-lens[j-1];const k=den?Math.min(1,Math.max(0,(t-lens[j-1])/den)):0;return points[j-1].map((v,a)=>v+k*(points[j][a]-v));});const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),scale=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));if(scale<1)return null;const cx=xs.reduce((a,b)=>a+b,0)/48,cy=ys.reduce((a,b)=>a+b,0)/48;return {p:p.map(([x,y])=>[(x-cx)/scale,(y-cy)/scale]),scale,length:length/scale};}
function recognize(stroke,template){const a=normalize(stroke),b=normalize(template);if(!a||!b||a.scale<38||a.length>b.length*1.65||a.length<b.length*.72)return false;const error=Math.sqrt(a.p.reduce((sum,p,i)=>sum+d(p,b.p[i])**2,0)/48);return error<=.17;}

'use strict';
/* ENCANTERIS11 — renderer visual independent. No controls, progress or recognizer. */
(() => {
 const path='imagenes/';
 const assets=Object.freeze(['practica-accio-bossa.webp','practica-accio-cristall-lila.webp','practica-accio-cristall-blau.webp','practica-accio-cristall-or.webp','practica-gel-floc.webp','castell-elf.webp','castell-fx-punt.webp','castell-fx-celebracio.webp'].map(x=>path+x));
 const img=(src,cls,style='')=>`<img class="${cls}" src="${src}" alt="" draggable="false"${style?` style="${style}"`:''}>`;
 const gem=(key,cls,style)=>img(path+`practica-accio-cristall-${key}.webp`,cls,style);
 function render(id,spell,reward,sceneArt){
  if(!spell||spell.id!==id||!reward[id])throw new Error('ENCANTERIS11: inconsistent spell '+id);
  const final=()=>img(reward[id],'pl11-final');
  const sparkle=()=>img(path+'castell-fx-celebracio.webp','pl11-burst');
  let content;
  if(id==='llum'||id==='vola'){
   content=`<div class="pl11-aura"></div>${img(reward[id],'pl11-object')}<div class="pl11-shadow"></div>${sparkle()}`;
  } else if(id==='accio'){
   const gems=[['lila',70,21,29,60,-12,0],['blau',86,43,29,60,8,.18],['or',76,72,29,60,18,.36]];
   content=`${img(path+'practica-accio-bossa.webp','pl11-bag')}<svg class="pl11-trails" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M1120 189 Q790 0 464 540 M1376 387 Q940 140 464 540 M1216 648 Q820 360 464 540"/></svg>${gems.map(([key,sx,sy,ex,ey,rot,delay])=>gem(key,'pl11-gem',`--sx:${sx}%;--sy:${sy}%;--ex:${ex}%;--ey:${ey}%;--mx:${(sx+ex)/2}%;--my:${Math.min(sy,ey)-9}%;--rot:${rot}deg;--delay:${delay}s`)).join('')}${img(path+'practica-accio-bossa.webp','pl11-bag pl11-bag-front')}<div class="pl11-mouth-glow"></div>`;
  }else if(id==='gel'){
   content=`<div class="pl11-ice-base">${[['lila',29,62,20,-28],['lila',50,47,24,0],['lila',71,62,20,28]].map(([key,x,y,w,rot])=>gem(key,'pl11-ice-crystal',`--x:${x}%;--y:${y}%;--w:${w}%;--rot:${rot}deg`)).join('')}</div><div class="pl11-freeze-ring"></div><div class="pl11-freeze-sweep"></div>${final()}${img(path+'practica-gel-floc.webp','pl11-flake','--x:12%;--y:15%;--delay:0s')}${img(path+'practica-gel-floc.webp','pl11-flake','--x:82%;--y:31%;--delay:.25s')}${img(path+'practica-gel-floc.webp','pl11-flake','--x:73%;--y:8%;--delay:.5s')}`;
  }else if(id==='protego'){
   // Preserve the pictorial shield mechanic from 09A; no change of character halfway through.
   content=`<div class="pl11-shield-back"></div>${img(path+'castell-elf.webp','pl11-elf')}<div class="pl11-shield-front"></div>${[ ['25%','15%'],['68%','19%'],['73%','64%'] ].map(([x,y])=>img(path+'castell-fx-punt.webp','pl11-shield-star',`--x:${x};--y:${y}`)).join('')}`;
  }else{
   const vector=sceneArt(spell).replace(/<rect x="14" y="14"[^>]*\/>/,'').replace(/<path d="M42 240Q200 280 358 240"[^>]*\/>/,'');
   content=`<div class="pl11-vector">${vector}</div>${final()}${sparkle()}`;
  }
  return `<div class="pl11-stage" data-pl11-spell="${id}" aria-hidden="true"><div class="pl11-frame">${content}</div></div>`;
 }
 window.CMPracticaFX=Object.freeze({render,assets});
})();
const assets=Object.freeze(["imagenes/castell-result-accio.webp", "imagenes/practica-gel-floc.webp", "imagenes/practica-accio-cristall-lila.webp", "imagenes/castell-result-vola.webp", "imagenes/practica-accio-bossa.webp", "imagenes/castell-result-protego.webp", "imagenes/castell-fx-punt.webp", "imagenes/castell-result-obliviate.webp", "imagenes/castell-result-expelliarmus.webp", "imagenes/castell-result-alohomora.webp", "imagenes/laboratori-fons.webp", "imagenes/castell-result-llum.webp", "imagenes/castell-vareta.webp", "imagenes/castell-elf.webp", "imagenes/practica-accio-cristall-or.webp", "imagenes/castell-fx-celebracio.webp", "imagenes/castell-result-gel.webp", "imagenes/castell-result-patronum.webp", "imagenes/practica-accio-cristall-blau.webp", "imagenes/castell-result-riddikulus.webp", "imagenes/castell-fx-vermell.webp", "imagenes/castell-result-stupefy.webp"]);
function open({app,spells,reward,sceneArt,bind:hostBind,progress,learn,isLearned,back,turn}){
if(typeof isLearned!=='function')throw new Error('ENCANTERIS13: missing isLearned host callback');
app.innerHTML=`<section class="pl13-board"><header class="header"><button class="pl13-back" data-pl-back>← TORNAR</button><h1>LA SALA DE PRÀCTICA</h1><div class="count" aria-label="Encanteris apresos">★ 0/11</div></header><div class="layout"><nav class="list" aria-label="ENCANTERIS"></nav><section class="practice"><div class="toolbar"><h2 id="spell-name"></h2><div class="tools"><button class="tool" id="retry" title="UN ALTRE PIC" aria-label="UN ALTRE PIC"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 11a7 7 0 1 1-3-6M16 2v5h5"/></svg></button><button class="tool" id="hint-btn" aria-label="PISTA" title="PISTA" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m4 20 12-12 3 3L7 23zM17 3v3m-1-1h3M21 5v4m-2-2h4M10 3v4M8 5h4"/></svg></button></div></div><div class="stage"><div class="stage-bg"></div><div class="prop cm-result" aria-hidden="true"></div><svg class="draw" preserveAspectRatio="none" viewBox="0 0 1000 600" aria-label="DIBUIXA AMB LA VARETA"><polyline class="trail"/></svg><aside class="hint" hidden><strong></strong><svg viewBox="0 0 400 300" aria-hidden="true"><polyline class="hpath"/><path class="arrow"/><circle class="end" r="8"/><circle class="start" r="12"/><circle class="mote" r="9"><animateMotion dur="2.8s" begin="indefinite" repeatCount="indefinite"/></circle></svg><small>COMENÇA PEL PUNT DAURAT</small></aside><div class="feedback" aria-live="polite"></div></div></section></div></section>${turn()}`;
const board=app.querySelector('.pl13-board');
const $=s=>board.querySelector(s), get=id=>spells.find(s=>s.id===id);
const groups=[['LLUM I MOVIMENT',['llum','vola','accio','gel']],['MÀGIA I SORPRESES',['alohomora','patronum','protego','riddikulus']],['REPTES',['expelliarmus','stupefy','obliviate']]];
let magic;const done=new Set();let selected='llum',active=null,stroke=[],hintOpen=false,timer=null;
$('.stage-bg').style.backgroundImage=`url(${'imagenes/laboratori-fons.webp'})`;
$('.list').innerHTML=groups.map(([name,ids])=>`<div class="group" style="--n:${ids.length}"><h2>${name}</h2>${ids.map(id=>`<button class="spell" data-id="${id}" aria-pressed="false"><img src="${reward[id]}" alt="" draggable="false"><span>${get(id).name}</span><b></b></button>`).join('')}</div>`).join('');
const prop=$('.prop'),svg=$('.draw'),trail=$('.trail'),hint=$('.hint'),hb=$('#hint-btn'),motion=hint.querySelector('animateMotion');
function hideHint(){hintOpen=false;hint.hidden=true;hb.setAttribute('aria-expanded','false');try{motion.endElement()}catch{}}
function showHint(){const s=get(selected),p=s.points;hint.dataset.spell=s.id;hint.querySelector('strong').textContent=s.name;hint.querySelector('polyline').setAttribute('points',p.map(v=>v.join(',')).join(' '));for(const [el,pt] of [[hint.querySelector('.start'),p[0]],[hint.querySelector('.end'),p.at(-1)]]){el.setAttribute('cx',pt[0]);el.setAttribute('cy',pt[1]);}hint.querySelector('.end').style.display=d(p[0],p.at(-1))<2?'none':'';const i=Math.max(0,Math.floor((p.length-1)*.52)),a=p[i],b=p[i+1],len=d(a,b)||1,ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len,m=[a[0]*.45+b[0]*.55,a[1]*.45+b[1]*.55];const tip=[m[0]+ux*11,m[1]+uy*11],l=[m[0]-ux*10-uy*11,m[1]-uy*10+ux*11],r=[m[0]-ux*10+uy*11,m[1]-uy*10-ux*11];hint.querySelector('.arrow').setAttribute('d',`M${l.join(' ')}L${tip.join(' ')}L${r.join(' ')}`);motion.setAttribute('path',`M${p.map(v=>v.join(' ')).join('L')}`);hintOpen=true;hint.hidden=false;hb.setAttribute('aria-expanded','true');if(!matchMedia('(prefers-reduced-motion:reduce)').matches)try{motion.beginElement()}catch{}}
function clear(){magic?.trace(null);const id=active;active=null;stroke=[];trail.setAttribute('points','');if(id!==null&&svg.hasPointerCapture(id))svg.releasePointerCapture(id)}
function feedback(t=''){clearTimeout(timer);$('.feedback').textContent=t;if(t)timer=setTimeout(()=>$('.feedback').textContent='',1700)}
function updateList(){board.querySelectorAll('.spell').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.id===selected));b.querySelector('b').textContent=isLearned(b.dataset.id)?'★':''});$('.count').textContent=progress();}
function render(){magic?.dispose();clear();hideHint();feedback();$('#spell-name').textContent=get(selected).name;prop.dataset.spell=selected;prop.className='prop cm-result'+(done.has(selected)?' is-magic':'');prop.innerHTML=window.CMPracticaFX.render(selected,get(selected),reward,sceneArt);magic=window.CMVareta?.mount(prop,selected,done.has(selected),hostBind);$('.stage').classList.toggle('lit',selected==='llum'&&done.has(selected));updateList()}
function cast(pt){magic?.cast(pt);done.add(selected);learn(selected);hideHint();feedback();prop.classList.add('is-magic','pl-casting');$('.stage').classList.toggle('lit',selected==='llum');updateList()}
function append(e){const r=svg.getBoundingClientRect();const p=[(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*600/r.height];if(stroke.length<1600&&(!stroke.length||d(p,stroke.at(-1))>=1)){stroke.push(p);magic?.trace([e.clientX,e.clientY],stroke.length/32);trail.setAttribute('points',stroke.map(v=>v.join(',')).join(' '))}}
svg.addEventListener('pointerdown',e=>{if(active!==null||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();clear();if(done.has(selected)){if(magic)magic.cast([e.clientX,e.clientY]);else feedback('PITJA PER REPETIR!');return;}active=e.pointerId;append(e);svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(e.pointerId===active){e.preventDefault();append(e)}});
svg.addEventListener('pointerup',e=>{if(e.pointerId!==active)return;e.preventDefault();append(e);const r=svg.getBoundingClientRect(),px=stroke.map(([x,y])=>[x*r.width/1000,y*r.height/600]),ok=recognize(px,get(selected).points);clear();if(ok)cast([e.clientX,e.clientY]);else if(px.length>3)feedback('HO PROVAM UN ALTRE PIC?')});for(const type of ['pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(e.pointerId===active)clear()});
function bind(el,run){let start=null,last=-Infinity;el.addEventListener('pointerdown',e=>{if(e.isPrimary&&['touch','pen'].includes(e.pointerType))start={id:e.pointerId,x:e.clientX,y:e.clientY}});el.addEventListener('pointercancel',()=>start=null);el.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const s=start;start=null;if(Math.hypot(s.x-e.clientX,s.y-e.clientY)>18)return;last=performance.now();e.preventDefault();run()});el.addEventListener('click',e=>{if(e.detail!==0&&(['touch','pen'].includes(e.pointerType)||e.sourceCapabilities?.firesTouchEvents||performance.now()-last<500))return;run()})}
board.querySelectorAll('.spell').forEach(b=>bind(b,()=>{selected=b.dataset.id;render()}));bind(hb,()=>{clear();hintOpen?hideHint():showHint()});bind($('#retry'),()=>{done.delete(selected);render()});hostBind($('[data-pl-back]'),()=>{clear();hideHint();feedback();back();});render();
}
window.CMPractica=Object.freeze({open,recognize,assets});
})();
