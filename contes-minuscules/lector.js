import {cataleg} from './cataleg.js?v=prestatges03';

const id = name => document.getElementById(name);
const app = id('app'), espera = id('espera');
const model = name => id(name).content.cloneNode(true);
const marc = 'art/frame.webp';
const imatges = new Map();
let actual = null, pendent = null, ajusta = null, darrer = '';
const cssURL = src => 'url("' + src + '")';

function imatge(src, baixa=false) {
 if (!imatges.has(src)) {
  const img = new Image();
  img.fetchPriority = baixa ? 'low' : 'auto';
  img.src = src;
  const p = img.decode().then(() => img);
  imatges.set(src,p);
  p.catch(() => { if (imatges.get(src)===p) imatges.delete(src); });
 }
 return imatges.get(src);
}
function art({llibre,n}) {
 return n<=3 ? 'art/'+cataleg[llibre].inici+'.webp' : llibre+'/'+String(n).padStart(2,'0')+'.webp';
}
function recursos(p) {
 const comuns = [...Object.values(cataleg).map(l=>l.base),...Array.from(id('prestatge').content.querySelectorAll('img[src]'),img=>img.getAttribute('src'))];
 if (!p.llibre) return comuns;
 if (!p.n) return [cataleg[p.llibre].base,'../imagenes/biblioteca.webp'];
 return [marc,art(p)];
}
const carregades = new Map();
async function tipus(family) {
 if (carregades.has(family)) return carregades.get(family);
 // Només registrem la font quan el WOFF ja s’ha validat.
 const weight = ['Lletra','Liter'].includes(family) ? '400' : '700';
 const pr = new FontFace(family,'url("fonts/'+family+'.woff")',{weight}).load();
 carregades.set(family,pr);
 try { document.fonts.add(await pr); }
 catch (e) {carregades.delete(family);throw e;}
}
function prepara(p) {
 const fonts = p.n ? ['Titol','Lletra','Negreta','Liter','Gesto'] : ['Titol'];
 return Promise.all([...recursos(p).map(src=>imatge(src)),...fonts.map(tipus)]);
}
function avanca(p) {
 // Un sol plec següent. En tornar, allibera les referències a les imatges llunyanes.
 const retin = new Set([...recursos({}),...recursos(p)]);
 if (p.llibre) {
  const last = cataleg[p.llibre].descripcions.length-1;
  retin.add('../imagenes/biblioteca.webp');
  if (p.n>1) retin.add(art({llibre:p.llibre,n:p.n-1}));
  if (p.n<last) for (const src of recursos({llibre:p.llibre,n:p.n+1})) {
   retin.add(src);
   imatge(src,true).catch(()=>{});
  }
 }
 for (const src of imatges.keys()) if (!retin.has(src)) imatges.delete(src);
}
function focus(el) { el?.focus({preventScroll:true}); }
function surt(desti='llegim') {
 if (pendent) cancella();
 document.dispatchEvent(new CustomEvent('tanca-minuscules',{detail:desti}));
}
function prestatge() {
 const vista = model('prestatge'), volums = vista.querySelector('.volums');
 for (const [key,fitxa] of Object.entries(cataleg)) {
  const boto = document.createElement('button'), img = new Image();
  boto.type='button'; boto.className='volum'; boto.id=key;
  boto.setAttribute('aria-label',fitxa.titol);
  img.src=fitxa.base;img.alt='';img.draggable=false;
  boto.append(img);
  boto.onclick=()=>anar({llibre:key,n:0});
  volums.append(boto);
 }
 app.replaceChildren(vista);
 const pla=id('pla');
 ajusta=()=>{pla.style.transform='scale('+Math.min(innerWidth/1672,innerHeight/941)+') translate(-50%,-50%)';};
 ajusta();focus(id(darrer||Object.keys(cataleg)[0]));
}
function llegir(p) {
 const {llibre,n}=p, fitxa=cataleg[llibre], total=fitxa.descripcions.length-1;
 const last=n===total, end=last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':'';
 const fade=n&&n>(actual?.n||0)&&actual?.llibre===llibre?' conte-fade':'';
 const body=n?`<figure class="conte-full${fade}"><img alt="" draggable="false"></figure>`:
  '<button type="button" class="conte-cover" data-action="contes-open"><img alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>';
 const controls=n?`<div class="conte-controls">
  <button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${n===1?'disabled':''}>‹</button>
  <p class="conte-progress" aria-live="polite" aria-label="Doble pàgina ${n} de ${total}">${n} / ${total}</p>
  <button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${end}</div>`:
  '<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=`<div class="conte-room" style="background-image:linear-gradient(#140e22c4,#140e22d0),url('../imagenes/biblioteca.webp')">
  <div class="topbar"><div><button type="button" class="pill" data-action="home">⌂ INICI</button></div>
  <div><button type="button" class="pill icon univers-nav-close" data-action="contes-shelf" aria-label="Tancar" title="← CONTES">×</button></div></div>
  <div class="conte-stage">${body}${controls}</div></div>`;
 darrer=llibre;
 const img=app.querySelector('.conte-stage img'),pare=img.parentElement;
 img.alt=fitxa.descripcions[n]; img.src=n?marc:fitxa.base;
 if (!n) {
  pare.setAttribute('aria-label','Obrir '+fitxa.titol);
  pare.classList.add('muntat');
  ajusta=null;
 } else {
  const pla=document.createElement('div');
  pla.className='planxa interior';
  pla.style.setProperty('--'+(n<=3?fitxa.inici:'art'+n),cssURL(art(p)));
  pla.append(model(llibre+n));pare.append(pla);
  ajusta=()=>{
   if (!img.isConnected||!img.naturalWidth||!img.width) return;
   const r=img.getBoundingClientRect();
   pla.style.transform='scale('+(r.width/1200)+','+(r.height/800)+') translate(-50%,-50%)';
   pare.classList.add('muntat');
  };
  img.addEventListener('load',ajusta,{once:true});
  ajusta();
 }
 const enrere=actual?.llibre===llibre&&actual.n>n&&n>1;
 focus(!n?pare:app.querySelector('[data-action="contes-'+(last?'close':enrere?'prev':'next')+'"]'));
}
function cancella() {
 if (!pendent) return;
 clearTimeout(pendent.espera);clearTimeout(pendent.limit);
 pendent=null;app.removeAttribute('aria-busy');
 if (espera.open) espera.close();
}
function avis(error) {
 id('estat').textContent=error?'No s’ha pogut obrir '+(pendent.p.n?'aquest plec.':pendent.p.llibre?'el llibre.':'la biblioteca.'):'Un moment…';
 id('retry').hidden=!error;
 if (!espera.open) espera.showModal();
 focus(error?id('retry'):id('enrere'));
}
async function anar(p) {
 if (pendent) return;
 const lot={p}; pendent=lot;
 app.setAttribute('aria-busy','true');
 lot.espera=setTimeout(()=>avis(false),350);
 try {
  await Promise.race([prepara(p),new Promise((_,reject)=>{lot.limit=setTimeout(reject,15000)})]);
  if (lot!==pendent) return;
 } catch {
  if (lot!==pendent) return;
  clearTimeout(lot.espera);clearTimeout(lot.limit);
  for (const src of recursos(p)) imatges.delete(src);
  avis(true);return;
 }
 cancella();
 if (p.llibre) llegir(p); else prestatge();
 actual=p;avanca(p);
}
function passa(dir) {
 if (pendent||!actual?.n) return;
 const {llibre,n}=actual;
 if (n+dir>0&&n+dir<cataleg[llibre].descripcions.length) anar({llibre,n:n+dir});
}
function torna() {
 if (pendent) {cancella();if (!actual) surt();return;}
 if (actual?.llibre) anar({});else surt();
}
id('enrere').onclick=torna;
id('retry').onclick=()=>{const p=pendent.p;cancella();anar(p);};
espera.oncancel=e=>{e.preventDefault();torna();};
app.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');
 if (!b||b.disabled) return;
 switch (b.dataset.action) {
  case 'home':surt('inici');break;
  case 'contes-library':surt('sala');break;
  case 'torna':case 'contes-shelf':case 'contes-close':torna();break;
  case 'contes-open':anar({llibre:actual.llibre,n:1});break;
  case 'contes-prev':passa(-1);break;
  case 'contes-next':passa(1);break;
 }
});
document.addEventListener('pointerdown',()=>document.documentElement.classList.add('tacte'),true);
document.addEventListener('keydown',e=>{
 document.documentElement.classList.remove('tacte');
 if (e.altKey||e.ctrlKey||e.metaKey) return;
 if (e.key==='Escape'||e.key==='Backspace') {e.preventDefault();if (!e.repeat) torna();}
 if (e.key==='ArrowRight'||e.key==='ArrowLeft') {e.preventDefault();if(!e.repeat)passa(e.key==='ArrowRight'?1:-1);}
});
window.addEventListener('resize',()=>ajusta?.());
new ResizeObserver(()=>ajusta?.()).observe(app);
document.documentElement.dataset.minuscules='llest';
document.addEventListener('mostra-minuscules',e=>{
 document.documentElement.classList.toggle('tacte',e.detail==='tacte');
 anar({});
},{once:true});
if (window===window.top) anar({});
