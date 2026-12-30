'use strict';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const sound=query.get('so')!=='0', reduced=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='nostre-caniques-entrada-v1';
const names=[
 'EL CAPELL MÀGIC','LA BARCA DE PAPER','EL TUB AMAGAT',
 'EL SALT DE LA GRANOTA','LA MÚSICA DE NA MELI','ELS DOS ANEGUETS',
 'LA PLUJA DE PÈTALS','LA NÒRIA DE VIDRE','ELS CAMINS CREUATS',
 'PRIMER, EL TELÓ!','LA GRAN CARAMBOLA','EL TEATRE DEL PONT',
 'EL CORREU DEL BOSC','LA FIRA DEL RIU','EL JARDÍ DE LES ALES',
 'EL TREN DELS NÚVOLS','LA COVA DELS CRISTALLS','LA FESTA DEL PONT',
 'L’ILLA DEL TRESOR','LA PASTISSERIA DEL BOSC','EL PALAU DE CORALL',
 'ELS GLOBUS DE COLORS','EL TALLER DE LA NEU','EL BALL DE LES LLUERNES'
];
let bridge=null, current=null, lastCard=0, loader=0, cancelTrip, audio;
try{ if(parent!==window)bridge=parent.document.getElementById('stage'); }catch{}
if(!bridge)document.body.classList.add('solo');
function tell(action){if(bridge)parent.postMessage({joc:'caniques',action},location.origin)}
function exit(){
 if(bridge)tell('sortir');
 else location.replace('../pont01c.html');
}
const pages=$('pages'), grid=$('cards'), perPage=6;
const number=i=>String(i+1).padStart(2,'0');
const total=Math.ceil(names.length/perPage);
let page=0, requested=0;
// Només desam les peces i les opcions del darrer llançament.
const lastKey='nostre-caniques-darrer-v1';
function restore(){
 try{
  const {n,cfg}=JSON.parse(localStorage.getItem(lastKey));
  const checked=layout(n,cfg);
  if(checked)return {n,cfg:checked};
 }catch{}
 return null;
}
// El so i les estrelles dels experiments només duren aquesta visita.
let experimentsSound=sound;
const completed=new Set();
function mark(card){
 if(!card||card.querySelector('.star'))return;
 const star=new Image();star.className='star';star.alt='ACONSEGUIT';star.src='art/05-estrella.webp';
 card.style.position='relative';
 star.style.cssText='position:absolute;top:3%;right:2%;width:17%;aspect-ratio:1;border:0;background:none;pointer-events:none;filter:drop-shadow(0 2px 3px #402041)';
 card.append(star);
}
let lastRun=restore(),theatre=null,observer,parkedWorkshop=null;
const workshopKey='pont04-circuit-ampliat-1-';
const attemptsHere=new Map();
function remember(n,cfg){
 if(!cfg||JSON.stringify(attemptsHere.get(n))===JSON.stringify(cfg))return;
 attemptsHere.set(n,structuredClone(cfg));
 try{localStorage.setItem(workshopKey+'origin-'+n,JSON.stringify(cfg))}catch{}
}
function v2(n,r){
 if(n===13)return {height:r.height,piece:r.piece};
 if(n===24)return {height:r.height,wedge:r.wedge,rope:r.rope,open:r.open};
 return Array.isArray(r.active)?{v:r.active.slice()}:null;
}
function connect(card,n){
 if(!$('invent')||typeof layout!=='function')return;
 const win=card.contentWindow,doc=card.contentDocument,stage=doc.getElementById('stage');
 let attempts=0;
 function capture(){
  if(current!==card)return;
  const r=win.report();
  if(n>12){
   // La màquina nova i les còpies antigues tenen formats diferents.
   if(r.shots>0&&(r.phase==='playing'||r.phase==='result'))remember(n,v2(n,r));
   return;
  }
  if(n===6){
   if(r.phase!=='roll')return;
  }else{
   const count=r.gest??r.attempts??r.shots;
   if(!count||count===attempts)return;
   attempts=count;
  }
  const cfg=layout(n,r.cfg??r);
  if(!cfg)return;
  remember(n,cfg);lastRun={n,cfg};
  try{localStorage.setItem(lastKey,JSON.stringify(lastRun))}catch{}
 }
 if(n===4){
  // La granota pot deixar el tir en cua fins que acaba de pujar la rampa.
  observer=new MutationObserver(capture);
  observer.observe(stage,{attributes:true,attributeFilter:['data-phase']});
 }else if(n<=12)stage.addEventListener('pointerup',capture);
 else{
  // Després del gest, i també quan el resultat obre un camí nou.
  const readAttempt=()=>queueMicrotask(capture);
  for(const name of ['pointerup','click','keydown'])win.addEventListener(name,readAttempt);
  observer=new MutationObserver(capture);
  observer.observe(doc.querySelector('footer'),{attributes:true,attributeFilter:['class']});
 }
 if((n===12||n===18||n===24)&&win.pausaTeatre&&doc.getElementById('invent')){
  const button=doc.getElementById('invent');
  button.hidden=false;
  button.onclick=()=>{
   if(current!==card||!win.pausaTeatre(true))return;
   theatre=card;card.hidden=true;current=null;
   workshop();
  };
 }
}
async function chapter(n){
 requested=n;
 if(pages){
  $('prev').disabled=n===1;
  $('next').disabled=n===total;
  pages.querySelectorAll('.chapter').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i+1===n)));
 }
 if(n!==page){
  const start=(n-1)*perPage;
  const cards=names.slice(start,start+perPage).map((name,k)=>{
   const i=start+k,b=document.createElement('button'),pic=new Image(),label=document.createElement('span');
   b.dataset.repte=number(i);
   pic.src='art/menu-'+number(i)+'.webp';pic.alt='';label.textContent=name;
   b.append(pic,label);if(completed.has(i))mark(b);b.onclick=()=>open(i);return b;
  });
  // Mantén les sis imatges anteriors fins que les noves siguin a punt.
  if(page){
   grid.inert=true;
   grid.setAttribute('aria-busy','true');
   await Promise.allSettled(cards.map(b=>b.firstChild.decode()));
   if(requested!==n||page===n)return;
  }
  grid.replaceChildren(...cards);
  page=n;
 }
 grid.inert=false;
 grid.removeAttribute('aria-busy');
}
// Un document anterior a la memòria cau només té la primera pàgina.
if(pages){
 pages.hidden=false;
 if($('invent')&&typeof layout==='function'){
  $('invent').hidden=false;
  $('invent').onclick=()=>{if(!current)workshop()};
 }
 // L'HTML anterior també té els dos primers botons.
 for(const [id,n] of [['third',3],['fourth',4]]){
  const btn=$('more').cloneNode(false);
  btn.id=id;btn.textContent=n;btn.setAttribute('aria-label','Pàgina '+n);
  $('next').before(btn);
 }
 pages.querySelectorAll('.chapter').forEach((btn,i)=>btn.onclick=()=>chapter(i+1));
 $('prev').onclick=()=>chapter(Math.max(1,requested-1));
 $('next').onclick=()=>chapter(Math.min(total,requested+1));
}
const initial=Number(query.get('pagina'));
chapter(pages&&Number.isInteger(initial)&&initial>0&&initial<=total?initial:1);
function menu(focus=false){
 cancelTrip?.();cancelTrip=null;
 clearTimeout(loader);
 observer?.disconnect();observer=null;
 current?.remove();current=null;
 $('load').hidden=true;
 if(parkedWorkshop){
  current=parkedWorkshop;parkedWorkshop=null;current.hidden=false;
  current.contentWindow.resumeWorkshop?.();
  current.contentDocument.getElementById('legacy')?.focus({preventScroll:true});
  return;
 }
 const invent=window.obreInvent;
 attemptsHere.clear();
 delete window.obreInvent;
 if(theatre){
  current=theatre;theatre=null;current.hidden=false;
  current.contentWindow.pausaTeatre(false);
  current.contentDocument.getElementById('invent').focus({preventScroll:true});
  return;
 }
 $('entrada').hidden=true;$('menu').hidden=false;
 if(focus)(invent?$('invent'):grid.querySelector('[data-repte="'+number(lastCard)+'"]'))?.focus({preventScroll:true});
}
function mount(path,title,tag=''){
 $('menu').hidden=true;
 $('load').hidden=false;
 const frame=current=document.createElement('iframe');
 frame.title=title;frame.allow='autoplay';
 frame.style.visibility='hidden';
 const audible=Number(path)>=13||window.obreInvent?experimentsSound:sound;
 frame.src=path+'/index.html?so='+(audible?'1':'0')+tag;
 loader=setTimeout(()=>menu(true),25000);
 document.body.append(frame);
}
function open(i){
 if(current||i>=names.length)return;
 lastCard=i;
 mount(number(i),names[i],i>=12?'&v=caniquesv2':i===5?'&v=segona':i>=11?'&v=llargs1':'');
}
function workshop(){
 window.obreInvent={last:structuredClone(lastRun),theatre:false,
  fromGame:theatre?lastCard+1:0,attempts:structuredClone([...attemptsHere])};
 mount('taller','EL MEU CIRCUIT','&v=taller01');
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||!current||e.source!==current.contentWindow||e.data?.joc!=='caniques')return;
 switch(e.data.action){
  case 'antics':
   if(window.obreInvent&&!parkedWorkshop){
    parkedWorkshop=current;current.hidden=true;current=null;
    mount('lliure','INVENTS ANTERIORS','&v=gran1');
   }
   break;
  case 'so':
   if((window.obreInvent||lastCard>=12)&&typeof e.data.actiu==='boolean')experimentsSound=e.data.actiu;
   break;
  case 'fet':
   if(!window.obreInvent&&lastCard>=12){
    completed.add(lastCard);
    mark(grid.querySelector('[data-repte="'+number(lastCard)+'"]'));
   }
   break;
  case 'a_punt':
   if(current.style.visibility!=='hidden')break;
   if(!window.obreInvent)connect(current,lastCard+1);
   clearTimeout(loader);$('load').hidden=true;current.style.visibility='visible';current.focus();break;
  case 'error':case 'menu':menu(true);break;
  case 'seguent':
   if(window.obreInvent||lastCard+1===names.length)menu(true);
   else{
    observer?.disconnect();observer=null;
    current.remove();current=null;
    if((lastCard+1)%perPage===0)chapter((lastCard+1)/perPage+1);
    open(lastCard+1);
   }
   break;
 }
});
$('cancel').onclick=()=>menu(true);
$('back').onclick=exit;
$('replay').onclick=()=>travel(false);
const opacity=(id,v)=>$(id).setAttribute('opacity',v);
const clamp=t=>Math.max(0,Math.min(t,1));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
function note(f,end,d){
 if(!audio||audio.state!=='running'||document.hidden)return;
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);
 v.gain.value=0;v.gain.linearRampToValueAtTime(.135,t+.009);
 v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(audio.destination);o.start();o.stop(t+d+.02);
}
// El retall del mateix carril tapa la canica de la pintura mentre surt.
function prepareBridge(){
 if(!bridge)return null;
 const layer=document.createElementNS(bridge.namespaceURI,'g');
 layer.id='viatge-caniques';
 layer.innerHTML='<clipPath id="petjada"><circle cx="1508" cy="588" r="14.7"/></clipPath>'+
  '<g clip-path="url(#petjada)"><use href="#original" x="27" y="10"/></g>'+
  '<path id="pista-entrada" d="M1508 588Q1540 596 1564 608Q1584 615 1577 666" fill="none"/>'+
  '<g id="viatgera"><image href="caniques/art/01-vein.webp" x="-13" y="-13" width="26" height="26"/><image href="caniques/art/01-shine.webp" x="-13" y="-13" width="26" height="26"/></g>'+
  '<path id="topall" d="M1518 602L1528 583" stroke="#884316" stroke-width="6" stroke-linecap="round"/>'+
  '<clipPath id="llauto-entrada"><path d="M1530 625 Q1533 573 1580 578 L1580 594 Q1550 599 1547 629Z"/></clipPath>'+
  '<g clip-path="url(#llauto-entrada)"><use href="#original"/></g>';
 bridge.append(layer);
 const path=layer.querySelector('path#pista-entrada'),len=path.getTotalLength(),ball=layer.querySelector('#viatgera'),peg=layer.querySelector('#topall');
 bridge.style.transformOrigin='99% 65%';
 return t=>{
  const q=ease((t-.18)/1.44),p=path.getPointAtLength(q*len);
  ball.setAttribute("opacity",1-ease((p.y-627)/22));
  ball.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+q*400+')');
  peg.setAttribute('transform','rotate('+(-90*ease(t/.22))+' 1518 602)');
  bridge.style.transform='scale('+(1+3.45*ease((t-.32)/1.48))+')';
 };
}
function clearBridge(){
 if(!bridge)return;
 bridge.querySelector('#viatge-caniques')?.remove();
 bridge.style.removeProperty('transform');bridge.style.removeProperty('transform-origin');
}
const ready=Promise.all([...new Set(Array.from($('taller').querySelectorAll('image'),el=>el.href.baseVal))].map(src=>{
 const img=new Image();img.src=src;return img.decode();
})).then(()=>true,()=>false);
async function travel(short){
 $('menu').hidden=true;$('entrada').hidden=false;opacity('taller',0);
 const route=$('via'),length=route.getTotalLength();
 let t=0,last=0,raf,cancelled=false,clicked=false,rang=false,cleared=false;
 function pause(){last=0;if(document.hidden){audio?.suspend().catch(()=>{})}else audio?.resume().catch(()=>{})}
 document.addEventListener('visibilitychange',pause);
 cancelTrip=()=>{
  cancelled=true;cancelAnimationFrame(raf);clearBridge();
  document.removeEventListener('visibilitychange',pause);audio?.close().catch(()=>{});audio=null;
  $('entrada').style.background='';opacity('taller',0);
 };
 function finish(){
  if(cancelled)return;
  try{localStorage.setItem(KEY,'1')}catch{}
  menu();
 }
 $('skip').onclick=finish;
 if(sound&&window.AudioContext)try{audio=new AudioContext();audio.resume().catch(()=>{})}catch{}
 if(!await ready){finish();return}
 if(cancelled)return;
 const move=short||reduced.matches?null:prepareBridge();
 function tick(now){
  if(cancelled)return;
  if(!document.hidden&&last)t+=Math.min(.1,(now-last)/1000);
  last=now;
  if(reduced.matches){
   const a=Math.sin(Math.min(1,t/.42)*Math.PI);
   $('entrada').style.background='rgba(255,230,164,'+(a*.64)+')';
   if(t>.42)return finish();
  }else{
   const u=short?1.52+t*2.52:t;
   if(u>=4.5)return finish();
   if(u<1.88)move?.(u);else if(!cleared){cleared=true;clearBridge()}
   if(!clicked&&u>.15){clicked=true;note(340,115,.105)}
   const a=ease((u-1.42)/.43)*(1-ease((u-4.1)/.4));
   $('entrada').style.background='rgba(44,23,29,'+a+')';opacity('taller',a);
   const v=clamp((u-1.76)/1.74),d=length*(v*.8+.2*v*v);
   const p=route.getPointAtLength(d);
   $('bola').setAttribute('transform','translate('+p.x+' '+p.y+')');
   $('gir').setAttribute('transform','rotate('+(d*1.86)+')');
   if(p.x>=610&&!rang){rang=true;note(659,659,.52)}
   $('clau').setAttribute('transform','rotate('+(rang?Math.sin((p.x-610)/18)*14*Math.exp(-(p.x-610)/88):0)+' 610 341)');
   opacity('light1',ease((p.x-610)/42));opacity('light2',ease((p.x-725)/48));
   opacity('meli',+(u<3.51));opacity('happy',+(u>=3.51));
   const lift=ease((u-3.52)/.67);
   $('corda').setAttribute('transform','translate(0 '+lift*82+')');
   $('telo').setAttribute('transform','translate(0 '+(-lift*128)+')');
  }
  raf=requestAnimationFrame(tick);
 }
 raf=requestAnimationFrame(tick);
}
addEventListener('pagehide',()=>cancelTrip?.());
tell('obert');
let seen=false;
try{seen=localStorage.getItem(KEY)==='1'}catch{}
if(query.has('menu'))menu();else travel(seen);
