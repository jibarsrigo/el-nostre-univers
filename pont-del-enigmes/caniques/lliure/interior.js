'use strict';
// Exclusiu del document de la còpia. Es reutilitza el motor de cada repte,
// amb les seves pròpies trajectòries, contactes, gestos, pistes i efectes.
window.iniciaCopia = (n,initial,notify) => {
 const style=document.createElement('style');
 style.textContent='#frame header,#frame footer{display:none!important}';
 document.head.append(style);
 const picture=document.createElement('canvas'),pen=picture.getContext('2d');
 picture.width=384;picture.height=216;
 const svg=n<=6;
 let running=false,stopped=false,frameId,saved,revision=0,pending,settling,settled,down;
 const read=()=>{
  switch(n){
   case 1:return {side};
   case 2:return {fitted};
   case 3:return {pos};
   case 4:return {high};
   case 5:return {places:places.slice()};
   case 6:return {fitted:fitted.slice()};
   default:return {...cfg};
  }
 };
 const state=()=>!svg?sim.phase:n===1||n===6?phase:b.phase;

 // Convertim les imatges locals de l'SVG una sola vegada per obtenir
 // miniatures del muntatge real, sense cap captura del navegador.
 const pictures=new Map();
 async function prepareSVG(){
  for(const node of stage.querySelectorAll('image')){
   const src=node.getAttribute('href');
   if(!src||pictures.has(src))continue;
   const pending=(async()=>{
    const img=new Image();img.src=src;await img.decode();
    const tile=document.createElement('canvas'),scale=Math.min(1,640/img.width,420/img.height);
    tile.width=Math.ceil(img.width*scale);tile.height=Math.ceil(img.height*scale);
    tile.getContext('2d').drawImage(img,0,0,tile.width,tile.height);
    return tile.toDataURL('image/webp',.94);
   })();
   pictures.set(src,pending);
  }
  await Promise.all([...pictures].map(async([k,v])=>pictures.set(k,await v)));
 }
 async function snapshot(){
  const seq=++revision;
  if(!svg){
   // Dibuixam el resultat del gir, fins i tot si encara es mou el selector.
   const changing=controls.filter(a=>a.editedAt!==undefined).map(a=>[a,a.editedAt]);
   try{
    for(const [a] of changing)delete a.editedAt;
    render();
    pen.drawImage(stage,0,0,picture.width,picture.height);
   }finally{
    for(const [a,time] of changing)a.editedAt=time;
    if(changing.length)render();
   }
   return;
  }
  const copy=stage.cloneNode(true);
  copy.setAttribute('width',picture.width);copy.setAttribute('height',picture.height);
  for(const node of copy.querySelectorAll('image')){
   const src=pictures.get(node.getAttribute('href'));
   if(src)node.setAttribute('href',src);else node.remove();
  }
  const source=new Image();
  source.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
  await source.decode();
  if(!stopped&&seq===revision)pen.drawImage(source,0,0,picture.width,picture.height);
 }
 function updatePicture(){
  const task=pending=snapshot();
  task.then(()=>{if(!stopped&&task===pending)notify.preview?.()}).catch(()=>{});
  return task;
 }
 async function readyPicture(){
  let task;
  do{task=settling||pending;await task}while(!stopped&&task!==(settling||pending));
 }
 function finishEdit(){
  settled?.();settled=settling=null;
 }
 function restore(v){
  cancelAnimationFrame(frameId);
  running=false;down=null;finishEdit();Pont.atura();
  switch(n){
   case 1:side=v.side==='B'?'B':'A';init();break;
   case 2:fitted=!!v.fitted;reset();break;
   case 3:pos=v.pos===670?670:920;reset();break;
   case 4:high=v.high?1:0;reset();break;
   case 5:places=v.places.slice();reset();break;
   case 6:for(let i=0;i<2;i++)fitted[i]=!!v.fitted[i];reset();break;
   default:
    cancel();
    for(const key of Object.keys(cfg))cfg[key]=v[key];
    for(const a of controls)delete a.editedAt;
    retry();render();
  }
  saved=read();
 }
 // Els sis primers jocs tenen finals diferents. No s'allibera la segona
 // canica del taller fins que ha acabat l'acció que la posa en marxa.
 function check(){
  cancelAnimationFrame(frameId);
  if(stopped)return;
  const phaseNow=state();
  if(phaseNow==='switch'||n===4&&moving){
   if(!settling){
    // L'elecció és estable en aixecar el dit encara que l'animació no hagi acabat.
    settling=new Promise(resolve=>{settled=resolve});
    const v=n===1?{side:side==='A'?'B':'A'}:read();
    if(JSON.stringify(v)!==JSON.stringify(saved)){
     saved=v;notify.change?.(structuredClone(v));
    }
   }
   frameId=requestAnimationFrame(check);return;
  }
  const complete=!!settling;
  finishEdit();
  if(complete)updatePicture();
  const idle=phaseNow==='ready'||phaseNow==='done';
  // El llançament de la granota pot estar en cua durant el canvi d'altura.
  if(idle||n===4&&!running){
   const v=read();
   if(JSON.stringify(v)!==JSON.stringify(saved)){
    saved=v;
    updatePicture();
    notify.change?.(structuredClone(v));
   }
  }
  if(idle){
   if(!running)return;
   running=false;
   if(n===6&&phaseNow==='ready'&&turn===1)notify.next?.(freed[0]);
   else notify.finish?.(phaseNow==='done'||n===1&&events.at(-1)?.name==='stop');
   return;
  }
  if(!running){running=true;notify.start?.()}
  if(!stopped)frameId=requestAnimationFrame(check);
 }
 function fire(){
  if(stopped||running||n===4&&moving||!['ready','done'].includes(state()))return false;
  if(state()==='done')restore(read());
  if(!svg){cancel();chosen=null}
  if(n!==5)Pont.obre?.();
  launch();check();return true;
 }

 // En el taller també es pot llevar una rampa ja encaixada a les màquines 02 i 06.
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||running)return;
  if(state()==='done'&&svg)restore(read());
  if((n===2||n===6)&&state()==='ready'){
   const p=point(e);
   const i=n===2?(fitted&&inside(p,goal)?0:-1):target.findIndex((q,j)=>fitted[j]&&dist(q,p)<66);
   if(i>=0&&(n===2||!turn)){
    down={id:e.pointerId,x:e.clientX,y:e.clientY,i};
    stage.setPointerCapture(e.pointerId);e.stopImmediatePropagation();
   }
  }
 },true);
 stage.addEventListener('pointerup',e=>{
  if(down?.id!==e.pointerId)return;
  const d=down;down=null;
  if(Math.hypot(d.x-e.clientX,d.y-e.clientY)<10){
   if(n===2)fitted=false;else fitted[d.i]=false;
   reset();Pont.so('snap');
  }
 },true);
 for(const name of ['pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{if(down?.id===e.pointerId)down=null});
 stage.addEventListener('pointerup',check);
 restore(initial);
 const ready=pending=(svg?prepareSVG():Promise.resolve()).then(snapshot);
 return {
  ready,picture,fire,readyPicture,
  hint(){document.getElementById('hint').click()},
  reset(){restore(saved)},
  restore(v){restore(v);return updatePicture()},
  stop(){stopped=true;finishEdit();cancelAnimationFrame(frameId);Pont.atura();if(n===5)quiet()}
 };
};
