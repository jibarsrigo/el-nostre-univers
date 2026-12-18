'use strict';
/* La lectura compartida reutilitza el lector. Només les fletxes giren pàgina. */
window.VeusContes=(()=>{
 // Frase i dibuix en percentatges del plec imprès. El darrer parell situa la llumeta.
 const turns={
  boira:{
   2:['BUF!',[66,10,16,10],[52,30,35,29],[71,51]],
   3:['PER ALLÀ!',[60,19,30,10],[56,33,36,33],[76,61]],
   5:['PUJA, PUJA, PUJA!',[8,19,40,10],[48,34,44,43],[72,48]],
   7:['PER QUÈ?',[60,18,29,10],[45,31,31,36],[65,56]],
   8:['EI, TU!',[16,18,24,11],[47,34,46,36],[70,56]],
   10:['TOC, TOC! QUI HI HA?',[51,18,46,11],[50,32,48,46],[58,57]],
   12:['WIII!',[50,18,12,10],[41,45,43,38],[60,61]]
  },
  bosc:{
   4:['UN CONILL BLANC!',[53,18,42,10],[67,56,23,31],[78,66]],
   5:['HAMACA',[81,11,15,9],[64,27,25,39],[74,58]],
   10:['PARAIGUA',[74,10,21,10],[69,43,25,40],[81,50]]
  }
 };
 let current=null,reading=null,context=null;
 function sound(){
  try{
   if(!context||context.state==='closed')context=new (window.AudioContext||window.webkitAudioContext)();
   if(context.state!=='running')context.resume().catch(()=>{});
  }catch{}
  return context
 }
 function stopPage(){
  if(!current)return;
  const old=current;current=null;
  old.observer.disconnect();old.resize?.disconnect();old.abort.abort();
  old.nodes.forEach(node=>{node.onended=null;try{node.stop();node.disconnect()}catch{}});
  old.layer?.remove()
 }
 function leave(){
  stopPage();
  if(reading?.silenced)reading.silenced.muted=false;
  reading=null
 }
 function live(page){return page===current&&page.stage.isConnected}
 function insert(parent,name,label,tap){
  const button=document.createElement('button');
  button.type='button';button.className=name;button.setAttribute('aria-label',label);
  button.onclick=e=>{e.stopPropagation();tap()};
  parent.append(button);return button
 }
 function place(el,coords){
  const [x,y,w,h]=coords;
  Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 }
 // Ajusta la capa als píxels visibles, també amb franges laterals o en pantalla completa.
 function onImage(page,holder,img,ready){
  const layer=document.createElement('div');page.layer=layer;
  layer.className='cv-layer';holder.append(layer);
  let loaded=false;
  function fit(){
   if(!live(page)||!img.naturalWidth)return;
   const box=img.getBoundingClientRect(),base=holder.getBoundingClientRect();
   const k=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
   if(k<=0)return;
   const width=img.naturalWidth*k,height=img.naturalHeight*k;
   Object.assign(layer.style,{left:(box.x-base.x+(box.width-width)/2)+'px',top:(box.y-base.y+(box.height-height)/2)+'px',width:width+'px',height:height+'px'});
   if(!loaded){loaded=true;ready(layer)}
  }
  img.addEventListener('load',fit,{signal:page.abort.signal});
  if(typeof ResizeObserver==='function'){
   page.resize=new ResizeObserver(fit);page.resize.observe(img);page.resize.observe(holder)
  }else window.addEventListener('resize',fit,{signal:page.abort.signal});
  fit()
 }
 function play(page,letter,then){
  if(!live(page))return;
  const blob=reading.clips[page.key+letter];
  if(!blob||!context){then();return}
  blob.arrayBuffer().then(data=>live(page)?context.decodeAudioData(data):null).then(buffer=>{
   if(!live(page))return;
   const src=context.createBufferSource();src.buffer=buffer;src.connect(context.destination);
   page.nodes.add(src);
   src.onended=()=>{page.nodes.delete(src);src.disconnect();if(live(page))then()};
   src.start()
  }).catch(()=>{if(live(page))then()})
 }
 function knock(page){
  if(!context||context.state!=='running')return;
  for(const gap of [0,.24]){
   const at=context.currentTime+gap,o=context.createOscillator(),gain=context.createGain();
   o.frequency.setValueAtTime(340,at);o.frequency.exponentialRampToValueAtTime(130,at+.07);
   gain.gain.setValueAtTime(.32,at);gain.gain.exponentialRampToValueAtTime(.0001,at+.14);
   o.connect(gain);gain.connect(context.destination);page.nodes.add(o);
   o.onended=()=>{page.nodes.delete(o);o.disconnect();gain.disconnect()};
   o.start(at);o.stop(at+.15)
  }
 }
 function offer(page,layer,turn){
  if(!live(page)||!turn)return;
  const [line,word,obj,light]=turn;
  let waiting=true;
  function answer(){
   if(!live(page)||!waiting)return;
   waiting=false;layer.replaceChildren();sound();
   if(page.key==='boira-10'){knock(page);return}
   play(page,'b',()=>{if(page.key==='boira-08')play(page,'c',()=>{})})
  }
  const text=insert(layer,'cv-word',line,answer);
  const target=insert(layer,'cv-spot',line,answer);
  place(text,word);place(target,obj);
  target.style.setProperty('--x',100*(light[0]-obj[0])/obj[2]+'%');
  target.style.setProperty('--y',100*(light[1]-obj[1])/obj[3]+'%');
 }
 function cover(page,id,open){
  const img=page.stage.querySelector('.conte-cover img');
  if(!img||!window.VeusLocals)return;
  window.VeusLocals.read(id).then(clips=>{
   if(!live(page)||!Object.keys(clips).length)return;
   onImage(page,page.stage,img,layer=>{
    const button=insert(layer,'cv-voice',id==='boira'?'Avui llegim juntes?':'Papà, t’has equivocat!',()=>{
     if(!live(page)||reading)return;
     const m=document.getElementById('music');
     reading={id,clips,silenced:m&&!m.muted?m:null};
     if(reading.silenced)reading.silenced.muted=true;
     sound();open()
    });
    button.innerHTML=SOUND_ICON
   })
  }).catch(()=>{}) // Sense emmagatzematge continua disponible el conte habitual.
 }
 function mount(root,id,n,open){
  const stage=root.querySelector('.conte-stage');
  if(!stage){leave();return}
  stopPage();
  const isCover=stage.querySelector('.conte-cover');
  if(isCover||reading?.id!==id)leave();
  if(!isCover&&!reading)return;
  const page=current={stage,abort:new AbortController(),nodes:new Set(),key:id+'-'+String(n).padStart(2,'0')};
  page.observer=new MutationObserver(()=>{if(current===page&&!stage.isConnected)leave()});
  page.observer.observe(root,{childList:true});
  if(isCover){cover(page,id,open);return}
  const fig=stage.querySelector('.conte-full');
  if(!fig||!(page.key+'a' in reading.clips))return;
  if(!document.hidden)sound();
  onImage(page,fig,fig.querySelector('img'),layer=>{
   play(page,'a',()=>offer(page,layer,turns[id][n]))
  })
 }
 // Si s'amaga la lectura, s'atura. Un toc al mateix full la reprèn.
 function suspend(){
  const page=current;
  if(!reading||!page||page.paused||!context)return;
  page.paused=true;context.suspend().catch(()=>{});
  const fig=page.stage.querySelector('.conte-full');
  if(!fig)return;
  fig.addEventListener('click',()=>{if(live(page)){page.paused=false;sound()}},{capture:true,once:true,signal:page.abort.signal})
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 window.addEventListener('pagehide',suspend);
 return {mount,firstPage:id=>reading?.id===id&&!reading.clips[id+'-01a']&&reading.clips[id+'-10a']?9:0}
})();
