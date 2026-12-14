'use strict';
/* CONILL01-R3 — isolate the illustrated room in a same-origin frame. Legacy rabbit code remains as a recoverable fallback, not an active route. */
(() => {
 let seq=0;
 function frame(){return app.querySelector('iframe[data-conill-session]')}
 function origin(){return state.history[state.history.length-1]==='school'?'school':'library'}
 function exit(){if(state.place!=='rabbit')return;leaveTo(origin())}
 function scene(){
  const id=`c${Date.now().toString(36)}_${++seq}`;
  let craft=false;try{craft=typeof f3!=='undefined'&&f3.gallery.findLast(x=>x.kind==='object')?.power==='curar'}catch{}
  return `<div data-conill-host style="position:relative;width:100%;height:100%;min-height:0;background:#302438;overflow:hidden"><iframe title="EL CAU DEL CONILL" data-conill-session="${id}" allow="fullscreen; camera 'self'" allowfullscreen src="conill/index.html?v=conill01r31&host=1&s=${id}${craft?'&craft=1':''}" style="display:block;position:absolute;inset:0;width:100%;height:100%;border:0"></iframe><button type="button" class="pill" data-conill-fallback style="position:absolute;left:8px;top:8px;z-index:2">← TORNAR</button></div>`
 }
 SCENES.rabbit=scene;
 app.addEventListener('click',e=>{if(state.place==='rabbit'&&e.target.closest('[data-conill-fallback]'))exit()});
 window.addEventListener('message',e=>{
  if(state.place!=='rabbit'||e.origin!==location.origin)return;
  const f=frame(),d=e.data;
  if(!f||e.source!==f.contentWindow||!d||d.type!=='nostre:conill:v1'||d.session!==f.dataset.conillSession)return;
  switch(d.act){
   case 'ready':{const b=app.querySelector('[data-conill-fallback]');if(b)b.hidden=true;break;}
   case 'met':if(!state.unlocked.rabbit)remember('rabbit');break;
   case 'craft':if(new URL(f.src,location.href).searchParams.get('craft')==='1'&&!state.unlocked['f3-used'])remember('f3-used');break;
   case 'exit':exit();break;
   case 'home':state.history=[];nav('map');break;
  }
 });
})();
