'use strict';
/* FASE 3 — Inventem! Un taller real, dibuix amb llapis, àlbum i memòria local.
   No modifica les activitats ni la navegació de les fases anteriors. */
const F3_KEY='nostre-creacions-v3';
const F3_GALLERY_UI_MAX=12;
function f3NormalizeGallery(a){return(Array.isArray(a)?a:[]).filter(x=>x&&['creature','drawing','object'].includes(x.kind))}
function f3DiskGallery(data){const raw=f3NormalizeGallery(data);return UniversDibuixos.active()?[...raw.filter(x=>x.kind!=='drawing'),...UniversDibuixos.list()]:raw}
function f3LoadGalleryFromStorage(data){f3.gallery=f3DiskGallery(data!=null?data:JSON.parse(localStorage.getItem(F3_KEY)||'[]'))}
function f3LegacyDrawings(){return f3RawGallery().filter(x=>x?.kind==='drawing')}
window.addEventListener('univers-dibuixos-canvi',()=>{try{f3LoadGalleryFromStorage();if(state.place==='f3gallery'&&!f3DrawingBusy)render()}catch{}});
const f3={gallery:[],draft:null,object:null,selected:null,color:'#7652c8',brush:8,eraser:false,paintDirty:false};
const palette3=['#7b57d5','#ffab4b','#63bdd0','#ef6ca0','#76c36c','#e7c873','#e8e1f5','#393452'];
const formats3={creature:'CRIATURA',drawing:'DIBUIX',object:'OBJECTE MÀGIC'};
const safe3=strip;
const newCreature3=()=>({kind:'creature',name:'',species:'drac',body:'#7b57d5',belly:'#f1d58a',wings:'ales',ears:'banyes',tail:'llarga',mark:'estrelles'});
const newObject3=()=>({kind:'object',name:'',shape:'vareta',gem:'#63bdd0',power:'llum'});
try{f3LoadGalleryFromStorage()}catch{}
f3.draft=newCreature3(); f3.object=newObject3();
const i3=(name,val,selected)=>`<button type="button" class="f3-option ${selected?'active':''}" data-f3-option="${name}" data-f3-value="${safe3(val)}" aria-pressed="${selected}">${safe3(val)}</button>`;
function creatureSVG3(d,small=false){
 const tail=d.tail==='llarga'?'<path d="M605 313Q750 248 710 373Q679 413 631 394" stroke="'+d.body+'" stroke-width="56" fill="none" stroke-linecap="round"/><path d="M690 377q-25 3-48-7" stroke="#fff4d2" stroke-width="13" fill="none"/>':d.tail==='rodona'?'<circle cx="635" cy="330" r="62" fill="'+d.body+'" stroke="#d9c4f6" stroke-width="10"/>':'<path d="M612 332Q735 267 724 347L648 398Z" fill="'+d.body+'"/>';
 const wings=d.wings==='ales'?'<path d="M270 276Q172 113 99 249L115 362 185 316 230 361Z" fill="'+d.body+'" stroke="#503a75" stroke-width="9"/><path d="M516 280Q629 133 696 224L690 331 628 314 587 362Z" fill="'+d.body+'" stroke="#503a75" stroke-width="9"/>':d.wings==='papallona'?'<g fill="'+d.body+'" stroke="#fff2cc" stroke-width="7"><ellipse cx="206" cy="259" rx="105" ry="82" transform="rotate(-28 206 259)"/><ellipse cx="580" cy="259" rx="105" ry="82" transform="rotate(28 580 259)"/></g>':'';
 const ears=d.ears==='banyes'?'<path d="M303 153L291 23Q351 69 372 140M480 150L501 23Q447 60 431 139" fill="#f5c981" stroke="#8f5b6b" stroke-width="8"/>':d.ears==='orelles'?'<ellipse cx="303" cy="76" rx="33" ry="98" transform="rotate(-19 303 76)" fill="'+d.body+'" stroke="#f2c2ca" stroke-width="11"/><ellipse cx="489" cy="76" rx="33" ry="98" transform="rotate(19 489 76)" fill="'+d.body+'" stroke="#f2c2ca" stroke-width="11"/>':'<path d="M293 156L268 32 362 130M492 153L510 29 437 128" fill="'+d.body+'" stroke="#e7cc94" stroke-width="7"/>';
 const body=d.body, belly=d.belly;
 const speciesDetails=d.species==='conill'?'<path d="M377 246v14M414 246v14" stroke="#7b5261" stroke-width="5"/><circle cx="378" cy="250" r="5" fill="#7b5261"/><circle cx="415" cy="250" r="5" fill="#7b5261"/>':d.species==='monstret'?'<path d="M373 270l11 15 11-14 11 14 11-15" stroke="white" stroke-width="9" fill="none"/>':'<path d="M378 264l15 12 18-12" stroke="#fff8e5" stroke-width="7" fill="none"/>';
 const mark=d.mark==='estrelles'?'<g fill="#ffe7a0"><path d="M293 280l9 18 20 3-15 13 4 20-18-9-18 9 4-20-15-13 20-3Z"/><path d="M515 283l5 11 12 1-9 9 2 12-10-6-11 6 3-12-10-9 12-1Z"/></g>':d.mark==='cors'?'<path d="M305 303C254 254 262 234 285 239C304 242 310 262 310 262C333 231 359 244 345 270Z" fill="#ffb2c7"/>':'<g fill="#f5e9c5"><circle cx="290" cy="278" r="12"/><circle cx="325" cy="311" r="9"/><circle cx="520" cy="288" r="12"/></g>';
 return `<svg class="f3-creature-svg" viewBox="0 0 800 520" role="img" aria-label="Criatura màgica: ${safe3(d.species)}"><defs><radialGradient id="f3halo"><stop stop-color="#b8a6ff" stop-opacity=".8"/><stop offset="1" stop-color="#44305e" stop-opacity="0"/></radialGradient></defs><ellipse cx="397" cy="294" rx="340" ry="228" fill="url(#f3halo)"/><ellipse cx="415" cy="470" rx="230" ry="26" fill="#160e2f" opacity=".38"/>${tail}${wings}<ellipse cx="390" cy="336" rx="185" ry="146" fill="${body}" stroke="#493360" stroke-width="9"/><ellipse cx="390" cy="352" rx="111" ry="102" fill="${belly}" opacity=".96"/><path d="M284 431q-30 44-7 50h72q18-5-3-46M453 432q-17 49 5 49h70q22-14-15-52" fill="${body}" stroke="#493360" stroke-width="8"/>${mark}${ears}<ellipse cx="395" cy="194" rx="152" ry="139" fill="${body}" stroke="#493360" stroke-width="9"/><ellipse cx="343" cy="199" rx="35" ry="44" fill="white"/><ellipse cx="453" cy="199" rx="35" ry="44" fill="white"/><ellipse cx="350" cy="209" rx="17" ry="25" fill="#25314a"/><ellipse cx="460" cy="209" rx="17" ry="25" fill="#25314a"/><circle cx="355" cy="202" r="7" fill="white"/><circle cx="465" cy="202" r="7" fill="white"/><ellipse cx="401" cy="258" rx="60" ry="39" fill="${belly}"/><path d="M369 257q32 33 66 0" stroke="#533954" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="396" cy="239" r="9" fill="#5a3f59"/>${speciesDetails}<circle cx="305" cy="265" r="16" fill="#ffb4a7" opacity=".75"/><circle cx="494" cy="265" r="16" fill="#ffb4a7" opacity=".75"/><path d="M250 355q-60-25-82 23M544 355q60-25 77 23" fill="none" stroke="${body}" stroke-width="30" stroke-linecap="round"/>${small?'':'<g fill="#fff5b8"><path d="M120 91l7 18 18 7-18 7-7 18-7-18-18-7 18-7Z"/><path d="M661 137l7 15 15 7-15 7-7 15-7-15-15-7 15-7Z"/></g>'}</svg>`;
}
function objectSVG3(d){const gem=d.gem;const handle='<path d="M365 355L472 108" stroke="#7d4a42" stroke-width="30" stroke-linecap="round"/><path d="M365 355L472 108" stroke="#edc779" stroke-width="10" stroke-linecap="round"/>';
 let shape=d.shape==='vareta'?`${handle}<path d="M474 69l18 29 34 6-24 25 5 35-33-18-31 18 5-35-24-25 33-6Z" fill="${gem}" stroke="#fff2ba" stroke-width="9"/>`:d.shape==='escut'?`<path d="M310 115Q410 59 520 115V260Q505 351 414 410Q326 355 310 260Z" fill="${gem}" stroke="#f6d68a" stroke-width="19"/><path d="M348 157Q414 133 485 157V254Q474 318 415 358Q363 317 348 254Z" fill="#fdf1ce" opacity=".65"/>`:`<path d="M305 120L518 120 563 249 410 410 255 249Z" fill="${gem}" stroke="#ffdb98" stroke-width="17"/><path d="M410 113v285M260 249h300M307 120l103 129 106-129" stroke="#ffffff77" stroke-width="8"/>`;
 let power=d.power==='llum'?'✦':d.power==='protecció'?'❀':'♡';return `<svg viewBox="0 0 800 510" class="f3-creature-svg" role="img" aria-label="Objecte màgic"><defs><radialGradient id="f3aura"><stop stop-color="${gem}" stop-opacity=".48"/><stop offset="1" stop-color="#26143e" stop-opacity="0"/></radialGradient></defs><circle cx="411" cy="246" r="237" fill="url(#f3aura)"/>${shape}<text x="411" y="245" text-anchor="middle" dominant-baseline="central" font-size="65" fill="#fff8cf" paint-order="stroke" stroke="#774e69" stroke-width="3">${power}</text><g fill="#fbe69c"><path d="M163 133l12 25 25 12-25 12-12 25-12-25-25-12 25-12Z"/><path d="M647 294l12 25 25 12-25 12-12 25-12-25-25-12 25-12Z"/></g></svg>`}
function hero3(inner,subtitle='',cls=''){return `<div class="f3-scene ${cls}" style="background-image:linear-gradient(#1d1338c2,#1d1338b8),url('${IMG('taller')}')">${topbar(state.place)}<div class="f3-panel"><header class="f3-head"><div class="f3-overline">✦ EL NOSTRE UNIVERS ✦</div><h2>🎨 ${inner}</h2>${subtitle?`<p>${subtitle}</p>`:''}</header><div class="f3-body" id="f3-slot"></div></div></div>`}
function button3(label,action,extra=''){return `<button class="f3-btn" type="button" data-f3="${action}" ${extra}>${label}</button>`}
function color3(prop,val,active){return `<button class="f3-swatch ${active?'chosen':''}" type="button" data-f3-color="${prop}" data-f3-value="${val}" style="--swatch:${val}" aria-label="Color ${val}" aria-pressed="${active}"></button>`}
function optionGroup3(label,prop,values,chosen){return `<div class="f3-choice"><span class="f3-label">${label}</span><div class="f3-row">${values.map(v=>i3(prop,v,v===chosen)).join('')}</div></div>`}
function creator3(){let d=f3.draft;let colors=palette3.map(c=>color3('body',c,c===d.body)).join('');return hero3('EL TALLER DE CRIATURES','COM SERÀ LA TEVA CRIATURA?','f3-creator') .replace('<div class="f3-body" id="f3-slot"></div>',`<div class="f3-body f3-columns"><div class="f3-preview"><div class="f3-svg-holder" id="f3-creature-art">${creatureSVG3(d)}</div><label class="f3-name-label" for="f3-name">COM ES DIU?</label><input id="f3-name" class="f3-name" maxlength="22" autocomplete="off" placeholder="NOM DE LA CRIATURA" value="${safe3(d.name)}"></div><div class="f3-controls">${optionGroup3('QUI ÉS?','species',['drac','conill','monstret'],d.species)}<div class="f3-choice"><span class="f3-label">COLOR</span><div class="f3-row">${colors}</div></div>${optionGroup3('ORELLES O BANYES','ears',['banyes','orelles','punxes'],d.ears)}${optionGroup3('ALES','wings',['ales','papallona','cap'],d.wings)}${optionGroup3('COA','tail',['llarga','rodona','punxa'],d.tail)}${optionGroup3('DIBUIXOS','mark',['estrelles','cors','taques'],d.mark)}<div class="f3-row f3-footer">${button3('✦ DESA LA CRIATURA','save-creature')}${button3('↻ UNA ALTRA','new-creature')}${button3('← TALLER','exit')}</div><p class="f3-help" id="f3-feedback" role="status"></p></div></div>`)}
function maker3(){let d=f3.object;return hero3('ELS OBJECTES MÀGICS','INVENTA UN OBJECTE AMB PODERS!','f3-maker').replace('<div class="f3-body" id="f3-slot"></div>',`<div class="f3-body f3-columns"><div class="f3-preview"><div class="f3-svg-holder" id="f3-object-art">${objectSVG3(d)}</div><label class="f3-name-label" for="f3-object-name">POSA-LI NOM</label><input class="f3-name" id="f3-object-name" maxlength="22" placeholder="NOM DE L’OBJECTE" value="${safe3(d.name)}"></div><div class="f3-controls">${optionGroup3('QUÈ INVENTAM?','shape',['vareta','escut','cristall'],d.shape)}<div class="f3-choice"><span class="f3-label">COLOR MÀGIC</span><div class="f3-row">${palette3.map(c=>color3('gem',c,d.gem===c)).join('')}</div></div>${optionGroup3('QUIN PODER TÉ?','power',['llum','protecció','curar'],d.power)}<p class="f3-description" id="f3-powertext">${powerText3(d.power)}</p><div class="f3-row f3-footer">${button3('✦ DESA L’OBJECTE','save-object')}${button3('↻ UN ALTRE','new-object')}${button3('← TALLER','exit')}</div><p class="f3-help" id="f3-feedback" role="status"></p></div></div>`)}
function powerText3(p){return ({llum:'IL·LUMINA ELS LLOCS FOSCOS.',protecció:'CUIDA ELS AMICS DEL BOSC.',curar:'AJUDA LES CRIATURES A RECUPERAR-SE.'})[p]||''}
function draw3(){return QuadernUI.html(topbar(state.place))}
function quadernHub3(){return `<div class="f3-scene f3-quadern-hub nav-quadern-hub" style="${universVidreSceneBg('taller')}"><div class="f3-panel univers-vidre-panel">${universVidreCloseBtn('back')}${universVidreHeading('EL QUADERN MÀGIC')}<div class="f3-body f3-quadern-hub">${button3('🖌️ DIBUIX LLIURE','quadern-free')}${button3('📖 APRENEM A DIBUIXAR','quadern-learn')}<p class="f3-help" id="f3-feedback" role="status"></p></div>${universNavGuide('TRIA UNA AVENTURA DE DIBUIX')}</div></div>`}
function learn3(){return `<div class="f3-learn-scene" aria-label="APRENEM A DIBUIXAR"><iframe id="quadern02-frame" class="q02-frame" title="APRENEM A DIBUIXAR" src="quadern02/index.html?integrat=1&v=quadern02c-nav01r2-aprenemart01" allowfullscreen></iframe></div>`}
let q02Detach=null;
function q02Unmount(){q02Detach?.();q02Detach=null;}
function f3RawGallery(){const serialized=localStorage.getItem(F3_KEY);if(serialized===null)return [];const raw=JSON.parse(serialized);if(!Array.isArray(raw))throw Error('Galeria no vàlida');return raw;}
function q02LoadGallery(){return f3DiskGallery(f3RawGallery());}
function q02ReturnHub(){q02Unmount();leaveTo('f3quadernhub');}
function q02ParentBack(){const frame=app.querySelector('#quadern02-frame');if(frame?.contentWindow)frame.contentWindow.postMessage({channel:'quadern02-v1',type:'parent-back'},location.origin);else q02ReturnHub();}
function q02SavedToGallery(){f3LoadGalleryFromStorage();q02Unmount();notify('✦ DIBUIX DESAT!');state.history=state.history.filter(p=>p!=='f3learn');if(state.history.lastIndexOf('f3gallery')>=0){leaveTo('f3gallery');return}const hubIdx=state.history.lastIndexOf('f3quadernhub');if(hubIdx>=0)state.history=state.history.slice(0,hubIdx);state.previous=state.place;nav('f3gallery');}
function q02Mount(){
 if(state.place!=='f3learn')return;
 const frame=app.querySelector('#quadern02-frame');
 if(!frame||q02Detach)return;
 q02Detach=Quadern02Host.attach(frame,{
  save:f3Save,
  load:q02LoadGallery,
  normalizeName:f3Name,
  onSaved(){q02SavedToGallery();},
  onExit(){q02ReturnHub();}
 });
}
function gallery3(){const disk=UniversDibuixos.info(),diskNote=disk.enabled&&!disk.loaded?'<p class="f3-help">Recupera el fitxer de dibuixos al Racó de Papà.</p>':'';const shown=f3.gallery.slice(-F3_GALLERY_UI_MAX);let out=shown.length?`<div class="f3-gallery-grid">${[...shown].reverse().map(x=>`<article class="f3-card">${x.kind==='drawing'?`<img src="${x.image}" alt="Dibuix ${safe3(x.name)}" loading="lazy">`:x.kind==='object'?objectSVG3(x):creatureSVG3(x,true)}<h3>${safe3(x.name)}</h3><small>${formats3[x.kind]}</small><div class="f3-row">${x.kind!=='drawing'?button3('✎ CANVIA','edit-'+x.id):''}${button3('✕ ESBORRA','delete-'+x.id)}</div></article>`).join('')}</div>`:`<div class="f3-empty">✨<p>AQUÍ GUARDARÀS LES TEVES CREACIONS!</p></div>`;
 return hero3('EL MEU RACÓ','LES COSES QUE HAS INVENTAT','f3-gallery').replace('<div class="f3-body" id="f3-slot"></div>',`<div class="f3-body">${diskNote}${out}<div class="f3-row f3-bottom-actions">${button3('🐉 CREA UNA CRIATURA','creator')}${button3('🖌️ DIBUIXA','quadern-hub')}${button3('← TALLER','exit')}</div><p class="f3-help" id="f3-feedback" role="status"></p></div>`)}
Object.assign(SCENES,{f3creator:creator3,f3maker:maker3,f3draw:draw3,f3gallery:gallery3,f3quadernhub:quadernHub3,f3learn:learn3});
// Un sol taller: objectes de la imatge, no tres menús de "posar nom".
const hotspotF2=hotspot;hotspot=function(id){if(state.place==='workshop'){
 if(id==='creature')return go('f3creator');
 if(id==='colors')return go('f3quadernhub');
 if(id==='stars')return go('f3maker');
 if(id==='chest')return go('f3gallery');
 }return hotspotF2(id)};
// Manté visibles les escenes aprovades i canvia només les accions del taller.
const backF3=back;
back=function(){if(state.place==='f3learn'){q02ParentBack();return}if(state.place==='f3draw'){leaveTo('f3quadernhub');return}if(state.place==='f3quadernhub'){while(state.history.at(-1)==='f3quadernhub')state.history.pop();}return backF3()};
const actionF2=action;
action=function(id){if(id==='back'&&state.place==='f3draw'&&state.history[state.history.length-1]==='f3gallery'){state.history.pop();return nav('f3gallery')}if(id==='back'&&state.place==='f3draw'){leaveTo('f3quadernhub');return}if(id==='finish-atelier'){nav('f3draw');return}if(id==='finish-dragon'){nav('f3creator');return}return actionF2(id)};
// També es pot tornar a entrar en una creació de l'àlbum.
const renderF2=render;
render=function(){QuadernUI.unmount();q02Unmount();renderF2();f3bind();f3Continuity();q02Mount();};
function f3Continuity(){
 const kind=state.place;
 const latest=f3.gallery.findLast(x=>x.kind==='creature');const craft=f3.gallery.findLast(x=>x.kind==='object');
 if(kind==='workshop'){
  const foot=app.querySelector('.footer');if(foot){foot.textContent='🦊 TOCA EL DRAC PER CREAR · LES PINTURES PER DIBUIXAR · LES ESTRELLES PER FER MÀGIA · LA CAIXA PER VEURE LES TEVES CREACIONS';foot.classList.add('f3-workshop-footer')}
 }
 if(kind==='school'||kind==='quest'||kind==='finale'){
   const anchor=app.querySelector('.f2-story');if(anchor&&(latest||craft)){
     const el=document.createElement('div');el.className='f3-return-creations';el.innerHTML=`<div class="f3-tiny">${latest?`<span>🐉 ${safe3(latest.name)} T’ACOMPANYA!</span>`:''}${craft?`<span>✨ ${safe3(craft.name)} JA ÉS TEU!</span>`:''}</div>`;
     anchor.append(el);
   }
 }
 if(latest&&['school','finale'].includes(kind)){
   const panel=app.querySelector('.f2-window');if(panel){const el=document.createElement('div');el.className='f3-companion';el.innerHTML=creatureSVG3(latest,true)+`<span>💜 ${safe3(latest.name)}</span>`;const parent=panel.querySelector('.f2-story');if(parent)panel.insertBefore(el,parent)}
 }
 if(kind==='school'&&craft){const links=app.querySelector('.f2-school-links');if(links){const b=document.createElement('button');b.textContent='✨ USAM '+craft.name;b.addEventListener('click',()=>{remember('f3-used');const next=craft.power==='curar'?'rabbit':craft.power==='protecció'?'nest':'spell';state.history.push('school');nav(next);notify(powerText3(craft.power))});links.append(b)}}
 if(craft&&((kind==='rabbit'&&craft.power==='curar')||(kind==='nest'&&craft.power==='protecció')||(kind==='spell'&&craft.power==='llum'))&&state.step===0){
   const actions=app.querySelector('.f2-actions');if(actions){const b=document.createElement('button');b.className='f2-btn';b.textContent='✨ '+craft.name.toLocaleUpperCase('ca');b.addEventListener('click',()=>{remember('f3-used');if(kind==='rabbit'||kind==='nest')state.step=2;else{f2.starlit.add(0);state.step=1}render()});actions.prepend(b)}
 }

}
function f3Save(x){
 if(x.kind==='drawing')return (async()=>{
  if(await UniversDibuixos.browserWrite(()=>f3SaveBrowser(x)))return;
  await UniversDibuixos.save(x);f3LoadGalleryFromStorage();remember('f3-drawing');
 })();
 return f3SaveBrowser(x);
}
function f3SaveBrowser(x){
 // Commit storage before publishing the replacement gallery in memory.
 const serialized=localStorage.getItem(F3_KEY);
 const raw=serialized===null?[]:JSON.parse(serialized);
 if(!Array.isArray(raw))throw Error('Galeria no vàlida');
 const next=raw.slice();const old=next.findIndex(a=>a&&a.id===x.id);if(old>=0)next.splice(old,1);
 next.push(x);localStorage.setItem(F3_KEY,JSON.stringify(next));f3.gallery=f3DiskGallery(next);
 remember(x.kind==='creature'?'f3-creature':x.kind==='drawing'?'f3-drawing':'f3-object');
}
function f3Name(v,defaultName){const name=String(v||'').trim().replace(/\s+/g,' ').slice(0,22);return name||defaultName}
function f3Message(t){const el=app.querySelector('#f3-feedback');if(el)el.textContent=t;else notify(t)}
function f3NavBack(){state.history=[];nav('workshop')}
let f3DrawingBusy=false;
function f3DrawingFileUI(){
 const group=app.querySelector('[data-f3-file-help]');if(!group)return;
 const info=UniversDibuixos.info(),needs=info.enabled&&!info.writable;
 group.style.display=needs?'flex':'none';
 group.querySelector('[data-f3="file-permission"]').hidden=!info.handle;
 if(needs&&!app.querySelector('#f3-feedback')?.textContent)f3Message(info.handle?'Falta permís per guardar al fitxer. El dibuix continua obert.':'Recupera el fitxer per poder guardar. El dibuix continua obert.');
}
async function f3DrawingFileAction(act){
 if(f3DrawingBusy)return;
 const scene=app.querySelector('.qm-scene'),again=scene?.querySelector('[data-f3="save-drawing"]');
 f3DrawingBusy=true;
 try{
  if(act==='file-permission')await UniversDibuixos.allow();else await UniversDibuixos.open(f3LegacyDrawings);
  if(!scene?.isConnected)return;
  f3Message(UniversDibuixos.info().writable?'Fitxer connectat. Ara prem Desa.':'Fitxer obert. Prem «Permet guardar» per poder desar.');
 }catch(e){if(scene?.isConnected&&e.name!=='AbortError')f3Message(e.message||'No s’ha pogut obrir el fitxer. El dibuix continua obert.');}
 finally{f3DrawingBusy=false;if(again?.isConnected)again.disabled=false;f3DrawingFileUI();}
}
async function f3Event(act){
 if(act==='file-permission'||act==='file-open'){await f3DrawingFileAction(act);return;}
 if(act==='exit'){f3NavBack();return}
 if(act==='quadern-hub'){go('f3quadernhub');return}
 if(act==='quadern-free'){go('f3draw');return}
 if(act==='quadern-learn'){go('f3learn');return}
 if(act==='creator'||act==='draw'||act==='maker'||act==='gallery'){go(({creator:'f3creator',draw:'f3draw',maker:'f3maker',gallery:'f3gallery'})[act]);return}
 if(act==='new-creature'){f3.draft=newCreature3();nav('f3creator');return}
 if(act==='new-object'){f3.object=newObject3();nav('f3maker');return}
 if(act==='save-creature'||act==='save-object'){
  const creature=act==='save-creature';let obj=creature?f3.draft:f3.object;let input=app.querySelector(creature?'#f3-name':'#f3-object-name');obj.name=f3Name(input?.value,creature?'LA MEVA CRIATURA':'EL MEU OBJECTE');obj.id=obj.id||'creacio-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
  try{f3Save({...obj});notify('✦ CREACIÓ DESADA!');go('f3gallery')}catch{f3Message('NO HI HA ESPAI PER DESAR. REVISA ELS DIBUIXOS ANTICS.')}return
 }
 if(act==='save-drawing'){
  if(f3DrawingBusy||!QuadernUI.ready())return;
  f3DrawingBusy=true;
  const screen=app.querySelector('.qm-scene'),button=screen?.querySelector('[data-f3="save-drawing"]');
  if(button)button.disabled=true;
  try{
   const img=QuadernUI.exportImage();
   const x={kind:'drawing',name:f3Name(app.querySelector('#f3-drawing-name')?.value,'EL MEU DIBUIX'),image:img,id:QuadernUI.saveId()};
   await f3Save(x);
   if(!screen?.isConnected)return;
   QuadernUI.saved();notify('✦ DIBUIX DESAT!');go('f3gallery');
  }catch(e){if(screen?.isConnected){f3Message(UniversDibuixos.active()?e.message:'No s’ha pogut desar. El dibuix continua obert.');f3DrawingFileUI();}}
  finally{f3DrawingBusy=false;if(button?.isConnected)button.disabled=false;}
  return;
 }
 if(act.startsWith('delete-')){
   const id=act.slice(7),item=f3.gallery.find(x=>x.id===id);
   if(!item||f3DrawingBusy)return;
   if(item.kind==='drawing'&&UniversDibuixos.active()&&!UniversDibuixos.info().writable){f3Message('Per esborrar-lo, activa el permís al Racó de Papà. No s’ha esborrat res.');return;}
   if(!window.confirm('VOLS ESBORRAR AQUESTA CREACIÓ?'))return;
   f3DrawingBusy=true;
   try{
    const fromBrowser=()=>localStorage.setItem(F3_KEY,JSON.stringify(f3RawGallery().filter(x=>x?.id!==id)));
    if(item.kind==='drawing'){
     if(!await UniversDibuixos.browserWrite(fromBrowser))await UniversDibuixos.remove(id);
    }else fromBrowser();
    f3LoadGalleryFromStorage();if(state.place==='f3gallery')nav('f3gallery');
   }catch(e){if(state.place==='f3gallery')f3Message(e.message||'NO S’HA POGUT ESBORRAR.');}
   finally{f3DrawingBusy=false;}
   return;
 }
 if(act.startsWith('edit-')){let x=f3.gallery.find(x=>x.id===act.slice(5));if(!x)return;if(x.kind==='creature'){f3.draft={...x};nav('f3creator')}else if(x.kind==='object'){f3.object={...x};nav('f3maker')}return}

}
function f3bind(){
 app.querySelectorAll('[data-f3]').forEach(el=>el.addEventListener('click',()=>f3Event(el.dataset.f3)));
 app.querySelectorAll('[data-f3-option]').forEach(el=>el.addEventListener('click',()=>{let prop=el.dataset.f3Option,v=el.dataset.f3Value,obj=state.place==='f3maker'?f3.object:f3.draft;obj[prop]=v;if(prop==='species'){if(v==='conill'){obj.ears='orelles';obj.wings='cap';obj.tail='rodona'}else if(v==='monstret'){obj.ears='punxes';obj.wings='cap';obj.tail='punxa'}else{obj.ears='banyes';obj.wings='ales';obj.tail='llarga'}f3ChoiceSelected('ears',obj.ears);f3ChoiceSelected('wings',obj.wings);f3ChoiceSelected('tail',obj.tail)}f3UpdatePreview();f3ChoiceSelected(prop,v)}));
 app.querySelectorAll('[data-f3-color]').forEach(el=>el.addEventListener('click',()=>{const obj=state.place==='f3maker'?f3.object:f3.draft;obj[el.dataset.f3Color]=el.dataset.f3Value;f3UpdatePreview();for(let b of app.querySelectorAll(`[data-f3-color="${el.dataset.f3Color}"]`)){b.classList.toggle('chosen',b===el);b.setAttribute('aria-pressed',b===el)}}));
 if(state.place==='f3creator'){let el=app.querySelector('#f3-name');el?.addEventListener('input',()=>f3.draft.name=el.value)}
 if(state.place==='f3maker'){let el=app.querySelector('#f3-object-name');el?.addEventListener('input',()=>f3.object.name=el.value)}
 if(state.place==='f3draw')QuadernUI.mount(app.querySelector('.qm-scene'));
}
function f3ChoiceSelected(prop,v){app.querySelectorAll(`[data-f3-option="${prop}"]`).forEach(b=>{const a=b.dataset.f3Value===v;b.classList.toggle('active',a);b.setAttribute('aria-pressed',a)})}
function f3UpdatePreview(){let elem=app.querySelector(state.place==='f3maker'?'#f3-object-art':'#f3-creature-art');if(elem)elem.innerHTML=state.place==='f3maker'?objectSVG3(f3.object):creatureSVG3(f3.draft);let pt=app.querySelector('#f3-powertext');if(pt)pt.textContent=powerText3(f3.object.power)}
render();
