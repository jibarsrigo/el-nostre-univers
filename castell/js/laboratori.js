/* Laboratori màgic — original art, local candidate. No external dependencies. */
(function(root){
 'use strict';
 const D=root.CPData,E=root.CPEngine;
 if(!D||!E)return;
 let session=null,fx=null;
 const before=(r,cls='')=>img(r.id==='bolet'?A.ingredientBolet:r.id==='peix'?A.nuvol:A[r.id],`cp-object ${cls}`);
 const el=(id)=>session?.host.querySelector(id);
 const A={background:'imagenes/laboratori-fons.webp',pot:'imagenes/laboratori-caldero.webp',spoon:'imagenes/laboratori-cullera.webp',ploma:'imagenes/laboratori-ploma.webp',gota:'imagenes/laboratori-gota.webp',ingredientBolet:'imagenes/laboratori-bolet.webp',estrella:'imagenes/laboratori-estrella.webp',nuvol:'imagenes/laboratori-nuvol.webp',bolet:'imagenes/laboratori-bolet-ballari.webp',tetera:'imagenes/laboratori-tetera.webp',paraigues:'imagenes/laboratori-paraigues.webp',fanalet:'imagenes/laboratori-fanalet.webp',fanaletOpen:'imagenes/laboratori-fanalet-obert.webp',peix:'imagenes/laboratori-peix.webp'};
 const ingredients=[A.ploma,A.gota,A.ingredientBolet,A.estrella];
 const img=(src,cls='')=>`<img class="${cls}" src="${src}" alt="" draggable="false">`;
 const icon=(i)=>`<span class="cp-token-icon" aria-hidden="true">${img(ingredients[i])}</span>`;
 const target=(r,cls='')=>img(A[r.id],`cp-object ${cls}`);
 let cached=null;
 function preload(){if(!cached){cached=Promise.all([...Object.values(A),...Object.values(art)].map(src=>{const i=new Image();i.src=src;return i.decode();})).catch(e=>{cached=null;throw e;});}return cached;}
 function load(s){s.host.innerHTML=`<section class="cp-world"><div class="cp-loading">${header('EL LABORATORI MÀGIC')}${card('PREPARAM EL LABORATORI...')}</div></section>`;on('[data-cp-back]',exit);bindFullscreen();const timeout=new Promise((_,reject)=>{s.timer=setTimeout(()=>reject(new Error('timeout')),18000);});Promise.race([preload(),timeout]).then(()=>{if(session!==s)return;clearMotion(s);render();}).catch(()=>{if(session!==s)return;clearMotion(s);s.host.innerHTML=`<section class="cp-world"><div class="cp-loading">${header('EL LABORATORI MÀGIC')}${card('NO HEM POGUT PREPARAR EL LABORATORI.')}<button class="cp-gold" data-cp-reload>TORNA-HO A PROVAR</button></div></section>`;on('[data-cp-back]',exit);bindFullscreen();on('[data-cp-reload]',()=>{cached=null;load(s);});});}
 const art={happy:'imagenes/castell-elf-felic.webp',surprised:'imagenes/castell-elf-sorpres.webp',celebrate:'imagenes/castell-elf-celebra.webp',book:'imagenes/castell-elf-llibre.webp'};
 const persist=()=>{try{localStorage.setItem(D.key,JSON.stringify({version:1,discovered:session.discovered}));}catch{}};
 const read=()=>{try{return E.cleanSaved(localStorage.getItem(D.key));}catch{return [];}};
 function stopArt(){fx?.dispose();fx=null;}
 function clearMotion(s){stopArt();if(s.timer!==null)clearTimeout(s.timer);s.timer=null;s.gesture=null;}
 function destroy(){
  if(!session)return;
  session.host.removeEventListener('pointerdown',freshTouch,true);
  session.host.removeEventListener('click',ignoreEcho,true);
  clearMotion(session);session=null;
 }
 // The synthetic click can land on a different recipe after a board change.
 // Capture only the echo of a handled tap inside this laboratory session.
 function freshTouch(e){if(e.isPrimary&&session)session.echo=null;}
 function ignoreEcho(e){
  const tap=session?.echo;
  if(!tap||!e.detail||performance.now()>tap.until)return;
  if((e.pointerId===tap.id&&e.pointerType===tap.type)||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<24){
   session.echo=null;e.preventDefault();e.stopImmediatePropagation();
  }
 }
 function exit(){if(!session)return;const cb=session.back;const host=session.host;destroy();cb();host.querySelector('[data-hotspot="pocions"]')?.focus({preventScroll:true});}
 function enter(host,back){destroy();session={host,back,screen:'hub',game:null,discovered:read(),timer:null,gesture:null,echo:null};
  host.addEventListener('pointerdown',freshTouch,true);
  host.addEventListener('click',ignoreEcho,true);
  load(session);
 }
 function change(screen){clearMotion(session);session.screen=screen;render();}
 function choose(recipe){session.game=E.initial(recipe);change('game');}
 function send(event){const s=session;if(!s?.game)return;const old=s.game;const next=E.action(old,event);if(next===old)return;s.game=next;
  if(next.phase==='mixing'){render();s.timer=setTimeout(()=>{if(session===s&&s.game.phase==='mixing'){s.timer=null;send({type:'reveal'});}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1950);return;}
  if(next.phase==='result'&&next.recipe&&!s.discovered.includes(next.recipe.id)){s.discovered.push(next.recipe.id);persist();}
  // Avoid replacing a tapped ingredient or dose button while the native click is still dispatching.
  if(next.phase===old.phase&&next.phase==='dose'){updateTray();return;}
  render();
 }
 function header(title){return `<header class="cp-head"><button class="pill" data-cp-back>← TORNAR</button><h1>${title}</h1><button class="pill" data-cp-full aria-label="Pantalla completa">⛶</button></header>`;}
 function elf(pose='happy'){return img(art[pose],'cp-elf');}
 function card(text,advance=false){return advance?`<button class="cp-cartela cp-advance" data-cp-advance>${text}<span aria-hidden="true"> ›</span></button>`:`<div class="cp-cartela" role="status">${text}</div>`;}
 function shelf(){return `<div class="cp-shelf" aria-label="Ingredients">${D.ingredients.map((ing,i)=>`<button class="cp-ingredient" data-cp-add="${i}" aria-label="AFEGIR ${ing.one}">${icon(i)}<span>${ing.name}</span><b aria-hidden="true">+</b></button>`).join('')}</div>`;}
 function goalMarkup(g){return `<div class="cp-goal" aria-label="Recepta"><span class="cp-panel-label">LA RECEPTA</span><div class="cp-goal-items">${D.ingredients.map((ing,i)=>g[i]||session.game.recipe.id==='peix'&&i===2?`<div class="cp-goal-item" data-goal="${i}"><b>${g[i]}</b><span class="${g[i]===0?'cp-no-ingredient':''}">${Array.from({length:Math.max(1,g[i])},()=>icon(i)).join('')}</span>${g[i]===0?'<span class="cp-zero">CAP</span>':''}</div>`:'').join('')}</div></div>`;}
 function trayMarkup(a){return D.ingredients.map((ing,i)=>a[i]?`<div class="cp-dose-group"><b>${a[i]}</b>${Array.from({length:a[i]},(_,j)=>`<button class="cp-dose" data-cp-remove="${i}" aria-label="TREURE ${ing.one} ${j+1}">${icon(i)}</button>`).join('')}</div>`:'').join('')||'<span class="cp-empty">LA SAFATA ÉS BUIDA</span>';}
 function cauldron(){return `<div class="cp-pot" aria-hidden="true"><svg viewBox="0 0 1536 1024"><image href="${A.pot}" width="1536" height="1024"/><defs><radialGradient id="cp-liquid-gradient"><stop offset="0" stop-color="#dbfaff"/><stop offset=".6" stop-color="#8edbd7"/><stop offset="1" stop-color="#7752b5"/></radialGradient><clipPath id="cp-mouth"><ellipse cx="762" cy="210" rx="447" ry="98"/></clipPath></defs><g clip-path="url(#cp-mouth)"><ellipse class="cp-liquid" cx="762" cy="241" rx="437" ry="72" fill="url(#cp-liquid-gradient)"/><g class="cp-ripples" fill="none" stroke="#fff0c3" stroke-width="12"><ellipse cx="762" cy="241" rx="128" ry="25"/><ellipse cx="762" cy="241" rx="248" ry="48"/></g></g></svg></div>`;}
 function sparkles(n=8){return `<div class="cp-sparks" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="--i:${i};--dx:${Math.round(Math.cos(i*2.399)*95)}%;--dy:${Math.round(Math.sin(i*2.399)*85)}%">✦</i>`).join('')}</div>`;}
 function resultArt(g){if(g.recipe){const r=g.recipe,fx=r.effect;return `<div class="cp-target cp-result-target cp-${fx}" aria-label="${r.name}"><div class="cp-result-frame ${r.id==='bolet'?'cp-square':''}">${target(r,fx==='glow'?'cp-closed':'')}${fx==='glow'?img(A.fanaletOpen,'cp-object cp-open'):''}${fx==='bubbles'?`<div class="cp-bubble-fx" aria-hidden="true">${Array.from({length:7},(_,i)=>`<i style="--i:${i};--dx:${(i%3-1)*65}%"></i>`).join('')}</div>`:''}${sparkles()}</div></div>`;}
 return `<div class="cp-free-effects">${E.effects(g.amounts).map(x=>{const index=D.ingredients.findIndex(i=>i.id===x.id);return `<div class="cp-eff cp-eff-${x.id}" style="--dose:${x.dose}">${Array.from({length:x.dose},(_,i)=>`<span style="--n:${i}">${img(ingredients[index])}</span>`).join('')}</div>`;}).join('')}</div>`;
 }
 function render(){stopArt();const s=session;if(!s)return;const g=s.game;let body='';let title='EL LABORATORI MÀGIC';
  if(s.screen==='hub')body=`${card('QUÈ VOLEM FER AVUI?')}<div class="cp-hub-content">${elf('book')}<button class="cp-hub-choice" data-cp-recipes><span>LLIBRE DE POCIONS</span></button><button class="cp-hub-choice" data-cp-free>${img(A.pot,'cp-hub-pot')}<span>EXPERIMENTS LLIURES</span></button></div>`;
  else if(s.screen==='book')body=`${card('TRIA UNA AVENTURA!')}<div class="cp-recipes">${D.recipes.map(r=>`<button class="cp-recipe" data-cp-recipe="${r.id}"><span class="cp-recipe-art" aria-hidden="true">${target(r)}</span><strong>${r.name}</strong>${s.discovered.includes(r.id)?'<span class="cp-found" aria-label="Descoberta">★</span>':''}</button>`).join('')}</div>`;
  else if(g){title=g.recipe?.name||'EXPERIMENTS LLIURES';
   if(g.phase==='story')body=`${card(g.recipe.story+' '+g.recipe.ask,true)}<div class="cp-story">${elf('surprised')}<div class="cp-target ${g.recipe.id==='paraigues'?'cp-inverted':''}">${before(g.recipe)}</div></div>`;
   else if(g.phase==='dose')body=`${card(g.recipe?'TOCA UN INGREDIENT PER AFEGIR-LO!':'QUINA MESCLA VOLS FER?')}<div class="cp-workspace">${shelf()}<div class="cp-center">${g.recipe?goalMarkup(g.recipe.goal):'<div class="cp-free-label">INVENTA UNA POCIÓ!</div>'}<div class="cp-stir" data-cp-stir aria-label="REMENA EL CALDERÓ">${cauldron()}${img(A.spoon,'cp-spoon')}<div class="cp-stir-guide" aria-hidden="true">↻</div></div><div class="cp-tray-panel"><span class="cp-panel-label">LA SAFATA · TOCA PER TREURE</span><div class="cp-tray" data-cp-tray aria-label="Safata">${trayMarkup(g.amounts)}</div></div></div><div class="cp-right">${elf()}<div class="cp-quantity" data-cp-count>${countLabel(g.amounts)}</div></div></div><footer class="cp-actions"><button class="pill" data-cp-reset>BUIDA</button><button class="cp-gold" data-cp-mix>REMENA LA POCIÓ!</button></footer>`;
   else if(g.phase==='mixing')body=`${card('REMENAM, REMENAM...')}<div class="cp-scene cp-mixing">${elf()}<div class="cp-mix-pot">${cauldron()}${img(A.spoon,'cp-spoon')}${sparkles(6)}</div></div>`;
   else if(g.phase==='feedback'){const diff=E.difference(g.amounts,g.recipe.goal);body=`${card('OH! ENCARA PODEM AJUSTAR LA RECEPTA.')}<div class="cp-feedback">${elf('surprised')}<div class="cp-feedback-list">${diff.map((n,i)=>n?`<div>${icon(i)}<span>${n>0?(n===1?'FALTA':'FALTEN'):(n===-1?'SOBRA':'SOBREN')} <b>${Math.abs(n)}</b> ${Math.abs(n)===1?D.ingredients[i].one:D.ingredients[i].many}</span></div>`:'').join('')}</div></div><footer class="cp-actions"><button class="cp-gold" data-cp-adjust>AJUSTAM LA SAFATA</button></footer>`;}
   else if(g.phase==='apply')body=`${card('TOCA EL DIBUIX I HI POSAREM LA POCIÓ!')}<div class="cp-scene">${elf('happy')}<button class="cp-apply" data-cp-apply aria-label="APLICA LA POCIÓ">${before(g.recipe,g.recipe.id==='paraigues'?'cp-inverted':'')}<span aria-hidden="true">✦</span></button></div>`;
   else if(g.phase==='result')body=`${card(g.recipe?.result||'MIRA QUÈ HEM FET!')}<div class="cp-scene cp-reveal">${elf('celebrate')}${resultArt(g)}</div><footer class="cp-actions"><button class="pill" data-cp-retry>UN ALTRE PIC!</button><button class="cp-gold" data-cp-other>${g.recipe?'UNA ALTRA RECEPTA':'TORNA AL LABORATORI'}</button></footer>`;
  }
  s.host.innerHTML=`<section class="cp-world"><div class="cp-board" data-cp-screen="${s.screen}" data-cp-phase="${s.screen==='game'?g.phase:''}">${img(A.background,'cp-bg')}${header(title)}${body}</div></section>`;
  bind();
  fx=root.CPElixirs?.mount(el('.cp-board'),s.screen==='game'?g:null,A,ingredients,bindTap);
 }
 function countLabel(a){const n=E.sum(a);return n===D.maxTotal?'LA SAFATA ÉS PLENA':n===1?'1 INGREDIENT':`${n} INGREDIENTS`;}
 function updateTray(){const s=session,g=s.game;const tray=el('[data-cp-tray]');if(!tray)return;tray.innerHTML=trayMarkup(g.amounts);tray.querySelectorAll('[data-cp-remove]').forEach(b=>b.onclick=()=>send({type:'adjust',index:+b.dataset.cpRemove,delta:-1}));el('.cp-stir').classList.toggle('cp-filled',E.sum(g.amounts)>0);el('[data-cp-count]').textContent=countLabel(g.amounts);el('[data-cp-mix]').disabled=E.sum(g.amounts)===0;el('[data-cp-reset]').disabled=E.sum(g.amounts)===0;s.host.querySelectorAll('[data-cp-add]').forEach((b,i)=>b.disabled=E.sum(g.amounts)>=D.maxTotal||g.amounts[i]>=D.maxEach);fx?.update(g.amounts);}
 function on(sel,fn){
  const b=el(sel);if(!b)return;
  if(session.screen==='game'&&sel!=='[data-cp-full]'&&['apply','feedback','result','mixing'].includes(session.game.phase))bindTap(b,fn);
  else b.addEventListener('click',fn);
 }
 function fullscreen(){root.nostreCastellFullscreen.toggle();}
 function bindFullscreen(){on('[data-cp-full]',fullscreen);root.nostreCastellFullscreen.sync();}
 function bind(){const s=session,g=s.game;
  on('[data-cp-back]',()=>{if(s.screen==='hub')exit();else if(s.screen==='book')change('hub');else change(g.recipe?'book':'hub');});
  bindFullscreen();
  on('[data-cp-recipes]',()=>change('book'));on('[data-cp-free]',()=>choose(null));
  s.host.querySelectorAll('[data-cp-recipe]').forEach(b=>b.onclick=()=>choose(D.recipes.find(r=>r.id===b.dataset.cpRecipe)));
  on('[data-cp-advance]',()=>send({type:'start'}));on('[data-cp-reset]',()=>send({type:'reset'}));on('[data-cp-mix]',()=>send({type:'mix'}));on('[data-cp-adjust]',()=>send({type:'adjustAgain'}));on('[data-cp-retry]',()=>send({type:'retry'}));on('[data-cp-other]',()=>change(g.recipe?'book':'hub'));
  s.host.querySelectorAll('[data-cp-add]').forEach(b=>b.onclick=()=>send({type:'adjust',index:+b.dataset.cpAdd,delta:1}));
  on('[data-cp-apply]',()=>send({type:'apply'}));
  if(g?.phase==='dose'&&s.screen==='game'){updateTray();bindStir(el('[data-cp-stir]'));}
 }
 // Chromium can suppress the first synthetic click after circular touch input.
 // Limit this to post-stir controls. Preserve keyboard, mouse and assistive clicks.
 function bindTap(button,run){
  let start;
  const apply=()=>{if(button.isConnected&&!button.disabled)run();};
  button.addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.button===0&&e.pointerType!=='mouse')start=e;
  });
  const cancel=e=>{if(start?.pointerId===e.pointerId)start=null;};
  button.addEventListener('pointermove',e=>{
   if(start?.pointerId===e.pointerId&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>18)cancel(e);
  });
  button.addEventListener('pointercancel',cancel);
  button.addEventListener('lostpointercapture',cancel);
  button.addEventListener('pointerup',e=>{
   if(start?.pointerId!==e.pointerId)return;
   const moved=Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY);
   cancel(e);
   const b=button.getBoundingClientRect();
   if(moved>=18||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)return;
   if(!button.isConnected||!session)return;
   session.echo={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,until:performance.now()+750};
   e.preventDefault();apply();
  });
  button.addEventListener('click',e=>{
   if(e.detail&&(e.pointerType==='touch'||e.pointerType==='pen'||e.sourceCapabilities?.firesTouchEvents))return;
   apply();
  });
 }
 // An approximate turn around the pot centre. No exact tracing requirement.
 // Native click handles ingredient doses and the alternative stirring button.
 function bindStir(zone){if(!zone)return;const s=session;
  const svg=zone.querySelector('svg');
  const point=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return {x:(q.x-762)/447,y:(q.y-210)/98};};
  zone.addEventListener('pointerdown',e=>{if(session!==s||s.gesture||!e.isPrimary||e.button!==0||E.sum(s.game.amounts)===0)return;const p=point(e);s.gesture={id:e.pointerId,angle:Math.atan2(p.y,p.x),turn:0,moved:0,prev:p};zone.setPointerCapture?.(e.pointerId);});
  zone.addEventListener('pointermove',e=>{const t=s.gesture;if(session!==s||!t||t.id!==e.pointerId)return;const p=point(e);if(Math.hypot(p.x,p.y)<.13)return;const a=Math.atan2(p.y,p.x);let d=a-t.angle;while(d>Math.PI)d-=2*Math.PI;while(d< -Math.PI)d+=2*Math.PI;if(Math.abs(d)<1.5){t.turn+=d;t.moved+=Math.hypot(p.x-t.prev.x,p.y-t.prev.y);}t.angle=a;t.prev=p;fx?.swirl(t.turn);zone.style.setProperty('--swirl',`${Math.round(22*Math.sin(t.turn))}deg`);});
  const cancel=e=>{if(s.gesture?.id===e.pointerId){s.gesture=null;zone.style.removeProperty('--swirl');}};
  zone.addEventListener('pointercancel',cancel);zone.addEventListener('lostpointercapture',cancel);
  zone.addEventListener('pointerup',e=>{const t=s.gesture;if(!t||t.id!==e.pointerId)return;const ok=Math.abs(t.turn)>=4.5&&t.moved>=1.1;cancel(e);if(ok&&session===s)send({type:'mix'});});
 }
 root.CPLaboratori=Object.freeze({enter,destroy});
})(window);
