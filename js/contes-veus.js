'use strict';
/* Veu familiar a demanda: un únic control per plec, sense mode de lectura. */
window.VeusContes=(()=>{
 let current=null;
 // Gestos vinculats a la història de cada plec, no sincronització labial.
 // Cada parell indica el gest de la part central i el del final de la lectura.
 const poses={
  boira:[['surprise','think'],['point','wink'],['surprise','point'],['laugh','think'],
         ['point','joy'],['surprise','tender'],['think','point'],['think','wink'],
         ['surprise','shush'],['shush','think'],['surprise','joy'],['joy','heart']],
  bosc:[['think','think'],['surprise','think'],['surprise','joy'],['point','tender'],
        ['laugh','wink'],['think','laugh'],['think','tender'],['surprise','joy'],
        ['surprise','laugh'],['laugh','wink'],['tender','joy'],['surprise','heart']]
 };
 function setPose(page,pose){
  if(page.button&&page.pose!==pose){page.pose=pose;page.button.setAttribute('data-pose',pose)}
 }
 function follow(page,session,audio){
  if(!live(page)||page.session!==session||session.audio!==audio||!Number.isFinite(audio.duration)||audio.duration<=0)return;
  // Els plecs d'un únic clip segueixen els gestos indicats per plec.
  if(page.clips.length!==1)return;
  const fraction=audio.currentTime/audio.duration;
  const pair=poses[page.id]?.[page.n-1];
  setPose(page,!pair||fraction<.24?'book':fraction<.70?pair[0]:pair[1])
 }
 function live(page){return page===current&&page.stage.isConnected}
 const ICON_PLAY='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M12 24h10l13-11v38L22 40H12z"/><path d="M42 22q10 10 0 20m7-27q18 17 0 34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
 const ICON_STOP='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="17" y="17" width="30" height="30" rx="5" fill="currentColor"/></svg>';
 function paint(page,playing,pose='book'){
  if(!page.button||!page.sound)return;
  setPose(page,pose);
  page.button.classList.toggle('cv-playing',playing);
  for(const button of [page.sound,page.button]){
   button.setAttribute('aria-pressed',String(playing));
   button.setAttribute('aria-label',playing?'Atura la veu':'Escolta aquesta doble pàgina');
   button.title=playing?'ATURA':'ESCOLTA';
  }
  page.sound.innerHTML=playing?ICON_STOP:ICON_PLAY
 }
 function showMama(page,show){
  if(!page.button)return;
  if(!show&&document.activeElement===page.button)page.sound?.focus({preventScroll:true});
  page.button.hidden=!show;page.stage.classList.toggle('cv-has-mama',show)
 }
 function clearFinish(page){if(page.finishTimer){clearTimeout(page.finishTimer);page.finishTimer=null}}
 function release(session){
  if(session.audio){
   session.audio.onended=null;session.audio.onerror=null;session.audio.ontimeupdate=null;
   try{session.audio.pause();session.audio.removeAttribute('src');session.audio.load()}catch{}
   session.audio=null
  }
  if(session.url){URL.revokeObjectURL(session.url);session.url=null}
 }
 function stopVoice(page,finished=false){
  if(!page)return;
  clearFinish(page);
  const session=page.session;
  if(session){
   page.session=null;release(session);
   if(session.music&&session.music.muted)session.music.muted=false
  }
  if(finished&&live(page)){
   paint(page,false,page.n===12?'heart':'listen');
   page.finishTimer=setTimeout(()=>{page.finishTimer=null;if(live(page)&&!page.session)showMama(page,false)},1400)
  }else{
   paint(page,false);showMama(page,false)
  }
 }
 function leave(){
  if(!current)return;
  const page=current;current=null;
  stopVoice(page);page.observer.disconnect();page.button?.remove();page.sound?.remove()
 }
 function toggle(page){
  if(!live(page)||document.hidden)return;
  if(page.session){stopVoice(page);return}
  clearFinish(page);showMama(page,true);
  const music=document.getElementById('music');
  const session=page.session={music:music&&!music.muted?music:null,audio:null,url:null,i:0};
  if(session.music)session.music.muted=true;
  paint(page,true);
  function next(){
   if(!live(page)||page.session!==session)return;
   release(session);
   const clip=page.clips[session.i++];
   if(!clip){stopVoice(page,true);return}
   try{
    session.url=URL.createObjectURL(clip);
    const audio=session.audio=new Audio();
    audio.preload='auto';
    audio.ontimeupdate=()=>follow(page,session,audio);
    audio.onended=()=>{if(page.session===session&&session.audio===audio)next()};
    audio.onerror=()=>{if(page.session===session&&session.audio===audio)stopVoice(page)};
    audio.src=session.url;
    Promise.resolve(audio.play()).catch(()=>{if(page.session===session&&session.audio===audio)stopVoice(page)})
   }catch{stopVoice(page)}
  }
  next()
 }
 function mount(root,id,n){
  leave();
  const stage=root.querySelector('.conte-stage');
  if(!stage||!stage.querySelector('.conte-full')||!window.VeusLocals)return;
  const controls=stage.querySelector('.conte-controls');
  if(!controls)return;
  const page=current={stage,id,n,button:null,sound:null,session:null,clips:[],pose:null,finishTimer:null};
  page.observer=new MutationObserver(()=>{if(current===page&&!stage.isConnected)leave()});
  page.observer.observe(root,{childList:true});
  const key=id+'-'+String(n).padStart(2,'0');
  window.VeusLocals.read(id).then(clips=>{
   if(!live(page)||!clips[key+'a'])return;
   // v2 té un clip complet per plec. Les còpies v1 continuen sent compatibles.
   page.clips=['a','b','c'].map(letter=>clips[key+letter]).filter(Boolean);
   const button=page.button=document.createElement('button');
   button.type='button';button.className='cv-page-voice';button.hidden=true;
   const sound=page.sound=document.createElement('button');
   sound.type='button';sound.className='cv-sound';
   for(const control of [sound,button])control.onclick=e=>{e.stopPropagation();toggle(page)};
   paint(page,false);
   controls.insertBefore(sound,controls.querySelector('.conte-end'));stage.append(button)
  }).catch(()=>{}) // Sense veus instal·lades el llibre no canvia.
 }
 function suspend(){if(current)stopVoice(current)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 window.addEventListener('pagehide',suspend);
 return {mount,firstPage:()=>0}
})();
