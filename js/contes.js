'use strict';
/* Biblioteca dels Contes Vius. Un lector per a tots els contes del JSON.
   Les il·lustracions interiors no existeixen: no se simulen. */
const CONTES_URL='biblioteca-contes-vius-para-cursor/biblioteca-contes-vius/contenido/contes.json';
const SHELF_URL='biblioteca-contes-vius-para-cursor/biblioteca-contes-vius/recursos/prestatgeria-contes-vius-bruna01.webp';
const PIPA_PORTADA='pipa-portada.webp';
const SOPAR_PORTADA='sopar-portada.webp';
const BOSC_PORTADA='bosc-portada.webp';
const BOIRA_PORTADA='boira-portada.webp';
const TROC_PORTADA='troc-portada.webp';
const NUS_PORTADA='nus-portada.webp';
const BRUNA_PORTADA='bruna-portada.webp';
const PIPA_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-01-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-02-mateix-tamany.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-03-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-04-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-05-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-06-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-07-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pipa-08-nomes-pagines.webp'
];
const SOPAR_PAGINES=[
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-01-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-02-nomes-pagines.webp',solapa:{text:"GELAT DE CERA D'ORELLA!",x:30,y:60,w:16,h:26}},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-03-nomes-pagines.webp',solapa:{text:"QUI L'HA AGAFAT?",x:70,y:56,w:13,h:14}},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-04-nomes-pagines.webp',solapa:{text:'NOMÉS ERA SOPA!',x:11,y:38,w:15,h:16}},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-05-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-06-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-07-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-08-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-09-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-10-nomes-pagines.webp'},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-11-nomes-pagines.webp',solapa:{text:"ME L'HE BEGUT!",x:28,y:73,w:16,h:11}},
 {src:'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/sopar-12-nomes-pagines.webp'}
];
const BOSC_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-01-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-02-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-03-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-04-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-05-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-06-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-07-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-08-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-09-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-10-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-11-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bosc-12-nomes-pagines.webp'
];
const BOIRA_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-01-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-02-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-03-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-04-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-05-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-06-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-07-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-08-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-09-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-10-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-11-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/boira-12-nomes-pagines.webp'
];
const TROC_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-01-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-02-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-03-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-04-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-05-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-06-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-07-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-08-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-09-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-10-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-11-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/troc-12-amb-lletres.webp'
];
const NUS_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-01-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-02-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-03-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-04-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-05-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-06-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-07-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-08-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-09-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-10-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-11-amb-lletres.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/nus-12-amb-lletres.webp'
];
const BRUNA_PAGINES=[
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-01-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-02-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-03-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-04-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-05-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-06-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-07-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-08-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-09-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-10-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-11-nomes-pagines.webp',
 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/bruna-12-nomes-pagines.webp'
];
const SHELF=[
 ['sopar','EL SOPAR DELS EMBULLS',340,228,592,547],
 ['pipa','PIPA I EL MAPA DEL MAR',605,230,906,547],
 ['bosc','EL BOSC DE LES SABATES',948,230,1216,547],
 ['boira','EL NÚVOL PERDUT DE NA BOIRA',1267,225,1576,542],
 ['troc','TROC I LA MUNTANYA DE LLIBRES',460,587,750,885],
 ['nus','NUS FA MIL COSES ALHORA',798,587,1088,886],
 ['bruna','BRUNA I LA POCIÓ SORPRESA',1107,586,1455,887]
];
hotspots.library.push(['contes','ELS CONTES VIUS','rect',[500,155,1095,405]]);
FIREFLY.library.contes=[694,255];
let contesData=null,contesError='',contesLoading=null,conteId='',contePage=0,conteMotion='',pipaObert=false,soparObert=false,boscObert=false,boiraObert=false,trocObert=false,nusObert=false,brunaObert=false,solapaOberta=false;
function conteList(){return contesData&&Array.isArray(contesData.llibres)?contesData.llibres:[]}
function conteBook(){return conteList().find(b=>b&&b.id===conteId)||null}
function ensureContes(){
 if(contesData||contesLoading||contesError)return;
 if(typeof fetch!=='function'){contesError='NO PUC OBRIR ELS CONTES.';return}
 contesLoading=fetch(CONTES_URL).then(r=>{if(!r.ok)throw new Error('contes');return r.json()}).then(data=>{
  contesData=data;contesLoading=null;contesError='';
  if(state.place==='lector'||state.place==='contes')render();
 }).catch(()=>{contesLoading=null;contesError='NO PUC OBRIR ELS CONTES.';if(state.place==='lector')render()});
}
function openShelf(){conteMotion='';go('contes')}
function leaveShelf(){if(state.history[state.history.length-1]==='library')state.history.pop();nav('library')}
function openBook(id){if(id==='pipa'||id==='sopar'||id==='bosc'||id==='boira'||id==='troc'||id==='nus'||id==='bruna'||conteId!==id)contePage=0;if(id==='pipa'){pipaObert=false;const primer=new Image();primer.src=PIPA_PAGINES[0]}if(id==='sopar'){soparObert=false;const primer=new Image();primer.src=SOPAR_PAGINES[0].src}if(id==='bosc'){boscObert=false;const primer=new Image();primer.src=BOSC_PAGINES[0]}if(id==='boira'){boiraObert=false;const primer=new Image();primer.src=BOIRA_PAGINES[0]}if(id==='troc'){trocObert=false;const primer=new Image();primer.src=TROC_PAGINES[0]}if(id==='nus'){nusObert=false;const primer=new Image();primer.src=NUS_PAGINES[0]}if(id==='bruna'){brunaObert=false;const primer=new Image();primer.src=BRUNA_PAGINES[0]}conteId=id;conteMotion='';solapaOberta=false;go('lector')}
function backToShelf(){conteMotion='';if(state.history[state.history.length-1]==='contes')state.history.pop();nav('contes')}
function turnPage(dir){
 if(conteId==='sopar'){if(!soparObert)return;const n=SOPAR_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';solapaOberta=false;render();return}
 if(conteId==='pipa'){if(!pipaObert)return;const n=PIPA_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 if(conteId==='bosc'){if(!boscObert)return;const n=BOSC_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 if(conteId==='boira'){if(!boiraObert)return;const n=BOIRA_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 if(conteId==='troc'){if(!trocObert)return;const n=TROC_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 if(conteId==='nus'){if(!nusObert)return;const n=NUS_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 if(conteId==='bruna'){if(!brunaObert)return;const n=BRUNA_PAGINES.length,next=contePage+dir;if(next<0||next>=n)return;contePage=next;conteMotion=dir>0?'forward':'back';render();return}
 const book=conteBook();if(!book)return;
 const n=(book.doblesPagines||[]).length,next=contePage+dir;
 if(next<0||next>=n)return;
 contePage=next;conteMotion=dir>0?'forward':'back';render();
}
function renderPipa(){
 const n=PIPA_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=pipaObert?`<figure class="conte-full${fade}"><img src="${PIPA_PAGINES[contePage]}" alt="Doble pàgina il·lustrada de Pipa i el mapa del mar" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${PIPA_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=pipaObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function renderSopar(){
 const n=SOPAR_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 if(!soparObert){app.innerHTML=conteRoom(`<div class="conte-stage"><button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${SOPAR_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p><div class="conte-controls" aria-hidden="true"></div></div>`,'← CONTES','contes-shelf');return}
 const page=SOPAR_PAGINES[contePage];
 const solapa=page.solapa;
 const flap=solapa?`<button type="button" class="conte-flap" data-action="contes-flap" data-x="${solapa.x}" data-y="${solapa.y}" data-w="${solapa.w}" data-h="${solapa.h}" aria-pressed="${solapaOberta?'true':'false'}" aria-label="${solapaOberta?solapa.text:'TOCA PER DESCOBRIR'}">${solapaOberta?solapa.text:'TOCA'}</button>`:'';
 const body=`<figure class="conte-full${fade}"><img src="${page.src}" alt="Doble pàgina il·lustrada d'El sopar dels embulls" draggable="false">${flap}</figure>`;
 const controls=`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`;
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
 placeSoparFlap();
}
function placeSoparFlap(){
 if(typeof document.querySelector!=='function')return;
 const img=document.querySelector('.conte-full img');
 const btn=document.querySelector('.conte-flap');
 if(!img||!btn||typeof img.getBoundingClientRect!=='function')return;
 const fit=()=>{
  const r=img.getBoundingClientRect();
  if(!r.width)return;
  btn.style.position='fixed';
  btn.style.left=(r.left+r.width*btn.dataset.x/100)+'px';
  btn.style.top=(r.top+r.height*btn.dataset.y/100)+'px';
  btn.style.width=(r.width*btn.dataset.w/100)+'px';
  btn.style.height=(r.height*btn.dataset.h/100)+'px';
 };
 const run=()=>{fit();if(typeof requestAnimationFrame==='function')requestAnimationFrame(fit)};
 if(img.complete)run();
 else img.addEventListener('load',run);
 if(typeof window.addEventListener==='function'&&!placeSoparFlap.bound){window.addEventListener('resize',placeSoparFlap);placeSoparFlap.bound=true}
}
function renderBosc(){
 const n=BOSC_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=boscObert?`<figure class="conte-full${fade}"><img src="${BOSC_PAGINES[contePage]}" alt="Doble pàgina il·lustrada d'El bosc de les sabates" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${BOSC_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=boscObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function renderBoira(){
 const n=BOIRA_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=boiraObert?`<figure class="conte-full${fade}"><img src="${BOIRA_PAGINES[contePage]}" alt="Doble pàgina il·lustrada de La nuvol perduda de Na Boira" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${BOIRA_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=boiraObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function renderTroc(){
 const n=TROC_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=trocObert?`<figure class="conte-full${fade}"><img src="${TROC_PAGINES[contePage]}" alt="Doble pàgina il·lustrada de Troc i la muntanya de llibres" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${TROC_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=trocObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function renderNus(){
 const n=NUS_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=nusObert?`<figure class="conte-full${fade}"><img src="${NUS_PAGINES[contePage]}" alt="Doble pàgina il·lustrada de Nus fa mil coses alhora" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${NUS_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=nusObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function renderBruna(){
 const n=BRUNA_PAGINES.length;
 if(contePage<0)contePage=0;
 if(contePage>n-1)contePage=n-1;
 const last=contePage===n-1;
 const fade=conteMotion==='forward'?' conte-fade':'';
 const body=brunaObert?`<figure class="conte-full${fade}"><img src="${BRUNA_PAGINES[contePage]}" alt="Doble pàgina il·lustrada de Bruna i la poció sorpresa" draggable="false"></figure>`:`<button type="button" class="conte-cover" data-action="contes-open" aria-label="Obrir el llibre"><img src="${BRUNA_PORTADA}" alt="" draggable="false"></button><p class="conte-hint">TOCA EL LLIBRE PER OBRIR-LO</p>`;
 const controls=brunaObert?`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${last?'<button type="button" class="conte-end" data-action="contes-close">TANCAR EL LLIBRE</button>':''}</div>`:'<div class="conte-controls" aria-hidden="true"></div>';
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
}
function conteBar(label,id){
 return `<div class="topbar"><div><button type="button" class="pill" data-action="home">⌂ INICI</button></div><div><button type="button" class="pill icon univers-nav-close" data-action="${id}" aria-label="Tancar" title="${strip(label)}">×</button></div></div>`;
}
function conteRoom(inner,label,id){
 return `<div class="conte-room" style="background-image:linear-gradient(#140e22c4,#140e22d0),url('${IMG('biblioteca')}')">${conteBar(label,id)}${inner}</div>`;
}
function renderShelf(){
 const zones=SHELF.map(([id,label,x,y,x2,y2])=>`<rect tabindex="0" role="button" aria-label="${strip(label)}" data-hotspot="${id}" class="hit" x="${x}" y="${y}" width="${x2-x}" height="${y2-y}"><title>${strip(label)}</title></rect>`).join('');
 app.innerHTML=`<div class="world"><div class="art shelf-art"><img src="${SHELF_URL}" alt="La biblioteca dels contes vius" draggable="false"><svg class="hit-layer" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid meet">${zones}</svg><enu-ambient-contes></enu-ambient-contes></div>${conteBar('← LLEGIM!','contes-library')}<div class="footer">🦊 TOCA UNA PORTADA</div></div>`;
 muntaPrestatgesContes();
}
function renderReader(){
 ensureContes();
 const book=conteBook();
 if(!book){
  app.innerHTML=conteRoom(`<div class="conte-wait">OBRINT EL CONTE...</div>`,'← CONTES','contes-shelf');
  return;
 }
 const pages=Array.isArray(book.doblesPagines)?book.doblesPagines:[];
 if(!pages.length){app.innerHTML=conteRoom(`<p class="conte-wait">AQUEST CONTE ENCARA NO TÉ PÀGINES.</p>`,'← CONTES','contes-shelf');return}
 if(book.id==='pipa'){renderPipa();conteMotion='';return}
 if(book.id==='sopar'){renderSopar();conteMotion='';return}
 if(book.id==='bosc'){renderBosc();conteMotion='';return}
 if(book.id==='boira'){renderBoira();conteMotion='';return}
 if(book.id==='troc'){renderTroc();conteMotion='';return}
 if(book.id==='nus'){renderNus();conteMotion='';return}
 if(book.id==='bruna'){renderBruna();conteMotion='';return}
 if(contePage<0)contePage=0;
 if(contePage>pages.length-1)contePage=pages.length-1;
 const page=pages[contePage]||{};
 const n=pages.length,last=contePage===n-1;
 const motion=conteMotion==='forward'||conteMotion==='back'?conteMotion:'';
 const end=last?`<button type="button" class="conte-end" data-action="contes-reread">TORNAM A LLEGIR</button><button type="button" class="conte-end" data-action="contes-shelf">ALTRES CONTES</button>`:'';
 const controls=`<div class="conte-controls"><button type="button" class="conte-turn" data-action="contes-prev" aria-label="Pàgina anterior" ${contePage===0?'disabled':''}>‹</button><p class="conte-progress" aria-label="Doble pàgina ${contePage+1} de ${n}">${contePage+1} / ${n}</p><button type="button" class="conte-turn" data-action="contes-next" aria-label="Pàgina següent" ${last?'disabled':''}>›</button>${end}</div>`;
 const body=`<div class="conte-book ${motion}" aria-live="polite"><div class="conte-pages"><div class="conte-page"><p>${strip(page.esquerra||'')}</p></div><div class="conte-page"><p>${strip(page.dreta||'')}</p></div><p class="conte-pending">IL·LUSTRACIÓ PENDENT</p></div></div>`;
 app.innerHTML=conteRoom(`<div class="conte-stage">${body}${controls}</div>`,'← CONTES','contes-shelf');
 conteMotion='';
}
function showConteRetry(stage,message,retry){
 const card=document.createElement('div');
 card.className='conte-retry';
 card.innerHTML=`<img src="imagenes/jocs-cartes/darrera-rosset-loss.webp" alt="Rosset" draggable="false">
  <div><p role="alert">${message}</p>
  <button class="conte-end" type="button"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>TORNA-HO A PROVAR</button></div>`;
 card.querySelector('img').onerror=event=>{event.target.hidden=true};
 const button=card.querySelector('button');
 button.onclick=()=>{
  button.disabled=true;
  card.querySelector('p').textContent='UN MOMENT…';
  retry();
 };
 stage.prepend(card);
 return card;
}
function watchConteImage(){
 const img=app.querySelector('.conte-full > img, .conte-cover > img');
 if(!img)return;
 const stage=img.closest('.conte-stage');
 const message=img.closest('.conte-cover')?'NO S’HA OBERT LA PORTADA.':'NO S’HA OBERT LA PÀGINA.';
 const src=img.src;
 let card;
 function failed(){
  if(!stage.isConnected)return;
  stage.classList.add('conte-failed');
  card?.remove();
  card=showConteRetry(stage,message,()=>{
   const url=new URL(src);
   url.searchParams.set('retry',Date.now());
   img.src=url.href;
  });
 }
 img.addEventListener('error',failed);
 img.addEventListener('load',()=>{
  if(!card||!stage.isConnected)return;
  card.remove();
  stage.classList.remove('conte-failed');
  if(conteId==='sopar')placeSoparFlap();
 });
 if(img.complete&&!img.naturalWidth)failed();
}
function renderContes(){
 if(state.place==='contes')renderShelf();
 else{
  renderReader();
  if(contesError){
   const stage=app.querySelector('.conte-wait');
   stage.textContent='';
   showConteRetry(stage,contesError,()=>{contesError='';render()});
  }else watchConteImage();
 }
 bindF1();
 if(state.place==='lector'&&(conteId==='boira'||conteId==='bosc')){
  window.VeusContes?.mount(app,conteId,contePage+1,()=>action('contes-open'));
 }
}
const hotspotContesPrev=hotspot;
hotspot=function(id){if(state.place==='library'&&id==='contes')return openShelf();if(state.place==='contes'&&id)return openBook(id);return hotspotContesPrev(id)};

let soparIntro=null;
function startSoparIntro(){
 if(soparIntro||matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)return;
 const room=app.querySelector('.conte-room');
 if(!room)return;
 const film=document.createElement('video');
 film.src='https://jibarsrigo.github.io/el-nostre-univers-biblioteca/videos/contes/sopar-intro.mp4';
 film.playsInline=true;film.preload='auto';film.disablePictureInPicture=true;
 film.setAttribute('disableremoteplayback','');
 const overlay=document.createElement('button');
 overlay.type='button';overlay.className='sopar-intro';overlay.setAttribute('aria-label','Salta el vídeo i obre el conte');
 overlay.append(film);
 const music=document.getElementById('music');
 const wasPlaying=!!music&&!music.paused&&!music.ended;
 film.muted=!!music?.muted||music?.volume===0||(typeof mapNatureOn!=='undefined'&&!mapNatureOn);
 film.volume=music?.volume??1;
 if(wasPlaying)music.pause();
 const oldInert=room.inert;
 room.inert=true;
 const listeners=new AbortController(),opts={signal:listeners.signal};
 let closing=false,timeout=0,fade=0,observer;
 const restore=()=>{
  if(soparIntro!==restore)return;
  soparIntro=null;listeners.abort();observer?.disconnect();
  clearTimeout(timeout);clearTimeout(fade);film.pause();film.removeAttribute('src');film.load();
  overlay.remove();room.inert=oldInert;
  if(wasPlaying&&!document.hidden)music.play().catch(()=>{});
 };
 const finish=()=>{
  if(closing)return;
  closing=true;clearTimeout(timeout);film.pause();
  overlay.classList.add('sopar-intro-ending');fade=setTimeout(restore,350);
 };
 soparIntro=restore;
 overlay.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();finish()},opts);
 film.addEventListener('ended',finish,opts);
 film.addEventListener('error',finish,opts);
 film.addEventListener('playing',()=>{clearTimeout(timeout);timeout=setTimeout(finish,14000)},opts);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();restore();action('contes-shelf')}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true,signal:listeners.signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)restore()},opts);
 window.addEventListener('pagehide',restore,opts);
 app.append(overlay);
 observer=new MutationObserver(()=>{if(!overlay.isConnected||state.place!=='lector'||conteId!=='sopar')restore()});
 observer.observe(app,{childList:true});
 overlay.focus({preventScroll:true});
 timeout=setTimeout(finish,5000);
 film.play().catch(error=>{
  if(closing||soparIntro!==restore)return;
  if(error.name==='NotAllowedError'&&!film.muted){film.muted=true;film.play().catch(finish)}
  else finish();
 });
}

const actionContesPrev=action;
action=function(id){
 if(id==='contes-library'){leaveShelf();return}
 if(id==='contes-shelf'||id==='contes-close'){pipaObert=false;soparObert=false;boscObert=false;boiraObert=false;trocObert=false;nusObert=false;brunaObert=false;backToShelf();return}
 if(id==='contes-open'){const soparFirst=conteId==='sopar'&&!soparObert;if(conteId==='sopar')soparObert=true;else if(conteId==='bosc')boscObert=true;else if(conteId==='boira')boiraObert=true;else if(conteId==='troc')trocObert=true;else if(conteId==='nus')nusObert=true;else if(conteId==='bruna')brunaObert=true;else pipaObert=true;contePage=window.VeusContes?.firstPage(conteId)??0;conteMotion='forward';render();if(soparFirst)startSoparIntro();return}
 if(id==='contes-prev'){turnPage(-1);return}
 if(id==='contes-next'){turnPage(1);return}
 if(id==='contes-flap'){const page=SOPAR_PAGINES[contePage];if(conteId!=='sopar'||!page||!page.solapa)return;solapaOberta=!solapaOberta;conteMotion='';render();return}
 if(id==='contes-reread'){contePage=0;conteMotion='back';render();return}
 return actionContesPrev(id);
};
const renderContesPrev=render;
render=function(){
 if(state.place==='contes'||state.place==='lector'){document.body?.classList.toggle('welcome-open',false);renderContes();return}
 renderContesPrev();
 if(state.place==='library'){const foot=app.querySelector('.footer');if(foot)foot.textContent='🦊 LLEGIM! · CONTES A DAMUNT · LLIBRES MOSSEGATS AL TERRA'}
};
document.addEventListener('keydown',e=>{
 if(state.place==='contes'&&!app.inert&&e.key==='ArrowRight'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
  const entry=app.querySelector('#contes-minuscules');
  if(entry){e.preventDefault();entry.click()}
  return;
 }
 if(state.place!=='lector')return;
 if(e.key==='ArrowRight'){e.preventDefault();turnPage(1)}
 else if(e.key==='ArrowLeft'){e.preventDefault();turnPage(-1)}
});

// L’ordre dels prestatges és independent del nombre de llibres que té cada un.
const PRESTATGES_CONTES=[
 {nom:'La biblioteca dels contes vius'},
 {nom:'Segon prestatge. Contes en minúscules',src:'contes-minuscules/index.html?v=prestatges03-tacte01'}
];
function fletxaPrestatge(doc,dir,nom){
 const b=doc.createElement('button');
 b.type='button';
 b.setAttribute('aria-label',(dir>0?'Prestatge següent. ':'Prestatge anterior. ')+nom);
 b.dataset.prestatge=dir>0?'seguent':'anterior';
 // El llom de Na Boira acaba a x=1576. El botó ocupa x=1580…1672 al dibuix.
 b.style.cssText='position:absolute;z-index:6;top:44.6%;'+(dir>0?'right':'left')+':0;width:5.5%;height:12.32%;transform:translateY(-50%);padding:0;margin:0;border:0;border-radius:40%;outline-offset:-4px;background:transparent;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
 b.innerHTML=`<svg aria-hidden="true" viewBox="0 0 92 116" width="100%" height="100%" style="display:block;overflow:visible;pointer-events:none;filter:drop-shadow(0px 2px 2px #371006ba)">
 <defs><linearGradient id="or-prestatge" x2="0" y2="1">
  <stop stop-color="#fff9c0"/><stop offset=".43" stop-color="#ffdc69"/>
  <stop offset="1" stop-color="#e98b20"/>
 </linearGradient></defs>
 <path d="M29 25 Q33 20 40 25 L70 52 Q76 58 70 64 L40 91 Q33 96 29 91 Q25 87 29 81 L49 58 29 35 Q25 29 29 25Z" fill="url(#or-prestatge)" stroke="#562516" stroke-width="4" stroke-linejoin="round"/>
 <path d="M32 29 Q34 26 38 29 L66 54 M53 61 33 85" stroke="#fff9c6" fill="none" stroke-linecap="round" stroke-width="4"/>
</svg>`;
 if(dir<0)b.firstElementChild.style.transform='scaleX(-1)';
 return b;
}

function muntaPrestatgesContes(){
 const art=app.querySelector('.shelf-art');
 if(!art||!PRESTATGES_CONTES[1])return;
 const entry=fletxaPrestatge(document,1,PRESTATGES_CONTES[1].nom);
 entry.id='contes-minuscules';
 entry.setAttribute('aria-haspopup','dialog');
 art.append(entry);
 entry.addEventListener('click',e=>open(e.detail>0));
 function open(touch=false){
  if(!entry.isConnected||state.place!=='contes'||app.inert||document.querySelector('dialog[open]'))return;
  const dialog=document.createElement('dialog');
  dialog.setAttribute('aria-label','Prestatges de contes');
  dialog.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;border:0;background:transparent;color:#ffe9af;overflow:hidden;text-align:center';
  dialog.innerHTML=`<style>dialog[data-prestatges]::backdrop{background:transparent}</style>
   <section style="position:absolute;left:50%;bottom:8px;transform:translateX(-50%);white-space:nowrap;padding:5px 14px;border-radius:26px;background:#25162ef5;box-shadow:0 0 0 2px #d6a258"><p style="display:inline;margin:0 12px 0 0" role="status"></p>
   <button type="button" class="pill">← Contes vius</button>
   <button type="button" class="pill" hidden>Torna-ho a provar</button></section>`;
  dialog.dataset.prestatges='';
  const info=dialog.querySelector('section'),[back,retry]=info.querySelectorAll('button');
  let frame,timer,delay,index=0,ready,closing=false;
  const reduit=matchMedia('(prefers-reduced-motion: reduce)');
  // Si 0A7 bloqueja el joc des d’una altra pestanya, l’avís té prioritat.
  const avis=document.getElementById('restauracio');
  const bloquejat=()=>avis?.hidden===false;
  const watch=new MutationObserver(()=>{if(!entry.isConnected||bloquejat())leave()});
  function clear(){
   clearTimeout(timer);clearTimeout(delay);ready?.disconnect();
  }
  function leave(home=false){
   if(!dialog.isConnected)return;
   watch.disconnect();clear();
   dialog.close();dialog.remove();
   if(bloquejat())return;
   app.inert=false;
   if(!entry.isConnected)return;
   if(home)action(home);else entry.focus({preventScroll:true});
  }
  function load(i){
   if(closing)return;
   if(i===0){
    if(!frame?.contentDocument?.getElementById('sala')||reduit.matches||!frame.animate)return leave();
    closing=true;frame.inert=true;
    const fi=frame.animate([{opacity:1},{opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'});
    fi.finished.then(()=>leave(),()=>leave());
    return;
   }
   const dest=PRESTATGES_CONTES[i];
   if(!dest||bloquejat())return;
   index=i;
   clear();frame?.remove();
   const next=document.createElement('iframe');
   frame=next;next.title=dest.nom;next.inert=true;
   next.style.cssText='width:100%;height:100%;border:0;vertical-align:top;opacity:0;pointer-events:none';
   info.hidden=true;info.firstElementChild.textContent='Obrim la biblioteca…';
   retry.hidden=true;back.textContent='← Tornar';
   const show=()=>{info.hidden=false;back.focus()};
   delay=setTimeout(show,950);
   function error(){
    if(!next.isConnected)return;
    clear();next.remove();
    info.firstElementChild.textContent='No s’ha pogut obrir la biblioteca.';
    info.hidden=false;retry.hidden=false;retry.focus();
   }
   next.onload=()=>{
    if(!next.isConnected)return;
    const doc=next.contentDocument,plantilla=doc?.getElementById('prestatge')?.content;
    const pla=plantilla?.getElementById('pla'),antic=plantilla?.getElementById('tornar');
    if(!pla||!antic||doc.documentElement.dataset.minuscules!=='llest'||[...doc.querySelectorAll('link[rel=stylesheet]')].some(l=>!l.sheet))return error();
    clearTimeout(timer);
    // La plantilla es clona en tornar de cada conte. Les fletxes només viuen a l’estant.
    const prev=fletxaPrestatge(doc,-1,PRESTATGES_CONTES[i-1].nom);
    prev.id='tornar';prev.dataset.action='torna';
    antic.remove();pla.append(prev);
    if(PRESTATGES_CONTES[i+1]){
     pla.append(fletxaPrestatge(doc,1,PRESTATGES_CONTES[i+1].nom));
     doc.addEventListener('click',e=>{if(e.target.closest('[data-prestatge="seguent"]'))load(i+1)});
    }
    doc.addEventListener('keydown',e=>{
     if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||doc.querySelector('dialog[open]')||!doc.getElementById('sala'))return;
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();load(i+(e.key==='ArrowLeft'?-1:1));
     }
    });
    doc.addEventListener('tanca-minuscules',e=>e.detail==='inici'?leave('home'):e.detail==='sala'?leave('contes-library'):load(i-1),{once:true});
    ready=new MutationObserver(()=>{
     const primer=doc.querySelector('#sala .volum')||doc.querySelector('#espera[open] #retry:not([hidden])');
     if(!next.isConnected||!primer)return;
     clear();info.hidden=true;next.inert=false;next.style.opacity='1';next.style.pointerEvents='auto';
     if(!reduit.matches)
      next.animate?.([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});
     primer.focus({preventScroll:true});
    });
    ready.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
    doc.dispatchEvent(new CustomEvent('mostra-minuscules',{detail:touch?'tacte':'teclat'}));
   };
   next.onerror=error;
   timer=setTimeout(error,16000);
   next.src=dest.src;
   dialog.append(next);
  }
  retry.onclick=()=>load(index);back.onclick=()=>load(index-1);
  dialog.oncancel=e=>{e.preventDefault();load(index-1)};
  document.body.append(dialog);dialog.showModal();app.inert=true;
  watch.observe(app,{childList:true,subtree:true});
  if(avis)watch.observe(avis,{attributes:true,attributeFilter:['hidden']});
  load(1);
 }
}
