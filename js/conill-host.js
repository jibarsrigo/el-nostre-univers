'use strict';
/* CONILL01-R3 — isolate the illustrated room in a same-origin frame. Legacy rabbit code remains as a recoverable fallback, not an active route. */
(() => {
 let seq=0;
 // CONILL-AUDIO01: session-scoped ambient playlist, no change to the room engine.
 const tracks=['audio/conill/es-cau-des-meu-conill-01.mp3','audio/conill/es-cau-des-meu-conill-02.mp3'];
 let musicSession=null, muted=false;
 function paintAmbient(){
  const s=musicSession;if(!s?.button)return;
  const playing=!s.audio.paused&&!s.audio.ended;
  s.button.setAttribute('aria-pressed',String(playing));
  s.button.setAttribute('aria-label',playing?'Atura la música del cau':'Posa la música del cau');
  s.button.style.opacity=playing?'1':'.65';
 }
 function playAmbient(s){
  if(s!==musicSession||muted||document.hidden||state.place!=='rabbit')return;
  const a=s.audio;
  try{const p=a.play();if(p?.catch)p.catch(()=>{if(s===musicSession)paintAmbient()});}catch{}paintAmbient();
 }
 function track(s,n){s.index=n;s.audio.src=tracks[n];playAmbient(s)}
 function beginAmbient(){
  if(musicSession)return;
  const global=document.getElementById('music'),wasPlaying=!!(global&&!global.paused&&!global.ended);
  const a=new Audio();a.preload='none';a.volume=.28;a.setAttribute('playsinline','');
  const s={audio:a,global,wasPlaying,index:0,button:null,errors:0,guard:null};musicSession=s;
  if(global){s.guard=()=>{if(musicSession===s)global.pause()};global.addEventListener('play',s.guard);global.pause();}
  a.addEventListener('play',()=>{if(s!==musicSession||muted||document.hidden||state.place!=='rabbit'){a.pause();return}s.errors=0;paintAmbient()});
  a.addEventListener('pause',()=>{if(s===musicSession)paintAmbient()});
  a.addEventListener('ended',()=>{if(s===musicSession)track(s,(s.index+1)%tracks.length)});
  a.addEventListener('error',()=>{if(s!==musicSession)return;if(++s.errors<tracks.length)track(s,(s.index+1)%tracks.length);else{a.pause();paintAmbient()}});
  track(s,0);
 }
 function endAmbient(restore=true){
  const s=musicSession;if(!s)return;musicSession=null;s.audio.pause();s.audio.removeAttribute('src');s.audio.load();
  if(s.global){s.global.removeEventListener('play',s.guard);if(restore&&s.wasPlaying){try{const p=s.global.play();if(p?.catch)p.catch(()=>{})}catch{}}}
 }
 function addAmbientButton(f){
  const s=musicSession;if(!s)return;
  try{const doc=f.contentDocument,help=doc?.getElementById('help');if(!help)return;
   let b=doc.getElementById('conill-ambient');if(!b){b=doc.createElement('button');b.type='button';b.id='conill-ambient';b.className='pill icon';b.textContent='♫';b.title='Música del cau';help.before(b);b.addEventListener('click',()=>{if(s!==musicSession||f!==frame())return;if(!s.audio.paused&&!s.audio.ended){muted=true;s.audio.pause()}else{muted=false;if(s.errors>=tracks.length){s.errors=0;track(s,0)}else playAmbient(s)}paintAmbient()})}s.button=b;paintAmbient();
  }catch{}
 }
 // Covers all parent navigation, including paths other than the two iframe buttons.
 new MutationObserver(()=>{if(musicSession&&(state.place!=='rabbit'||!frame()))endAmbient()}).observe(app,{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{const s=musicSession;if(!s)return;if(document.hidden)s.audio.pause();else playAmbient(s)});
 window.addEventListener('pagehide',()=>{if(musicSession)musicSession.audio.pause()});
 window.addEventListener('pageshow',()=>{if(musicSession)playAmbient(musicSession)});
 function frame(){return app.querySelector('iframe[data-conill-session]')}
 function origin(){return state.history[state.history.length-1]==='school'?'school':'library'}
 function exit(){if(state.place!=='rabbit')return;endAmbient();leaveTo(origin())}
 function scene(){
  beginAmbient();
  const id=`c${Date.now().toString(36)}_${++seq}`;
  let craft=false;try{craft=typeof f3!=='undefined'&&f3.gallery.findLast(x=>x.kind==='object')?.power==='curar'}catch{}
  return `<div data-conill-host style="position:relative;width:100%;height:100%;min-height:0;background:#302438;overflow:hidden"><iframe title="EL CAU DEL CONILL" data-conill-session="${id}" allow="fullscreen; camera 'self'" allowfullscreen src="conill/index.html?v=conill01r31-mr01-nav01r2-papa-conill01r2-llengua01&host=1&s=${id}${craft?'&craft=1':''}" style="display:block;position:absolute;inset:0;width:100%;height:100%;border:0"></iframe><button type="button" class="pill" data-conill-fallback style="position:absolute;left:8px;top:8px;z-index:2">← TORNAR</button></div>`
 }
 SCENES.rabbit=scene;
 app.addEventListener('click',e=>{if(state.place==='rabbit'&&e.target.closest('[data-conill-fallback]'))exit()});
 window.addEventListener('message',e=>{
  if(state.place!=='rabbit'||e.origin!==location.origin)return;
  const f=frame(),d=e.data;
  if(!f||e.source!==f.contentWindow||!d||d.type!=='nostre:conill:v1'||d.session!==f.dataset.conillSession)return;
  switch(d.act){
   case 'ready':{const b=app.querySelector('[data-conill-fallback]');if(b)b.hidden=true;addAmbientButton(f);break;}
   case 'met':if(!state.unlocked.rabbit)remember('rabbit');break;
   case 'craft':if(new URL(f.src,location.href).searchParams.get('craft')==='1'&&!state.unlocked['f3-used'])remember('f3-used');break;
   case 'exit':exit();break;
   case 'home':endAmbient();state.history=[];nav('map');break;
  }
 });
})();
