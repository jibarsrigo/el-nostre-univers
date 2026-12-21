'use strict';
(()=>{
 const el=id=>document.getElementById(id),link=window.enllac,msg=el('wait');
 const native=document.createElement('canvas');native.width=1280;native.height=720;
 let main=null,nested=null,preload=null,active=false,disposed=false,epoch=0,scenePending=false;
 const catalog=[0,4,3,2,1,0],where=[0,1,2,3,3,2];
 function notify(type,detail){if(!disposed)frameElement?.dispatchEvent(new CustomEvent(type,{detail}))}
 function memory(f){try{const q=native.getContext('2d');q.clearRect(0,0,1280,720);f.contentWindow.llavor01F.paint10(q)}catch{}}
 function paint(q){const W=q.canvas.width,H=q.canvas.height;q.drawImage(native,0,0,W,H);q.drawImage(el('records08'),0,0,W,H)}
 function refresh(){link.state();try{memories()}catch(e){console.warn(e)}notify('world-update')}
 function memories(){
   const q=el('records08').getContext('2d')
   q.clearRect(0,0,1672,941)
   function img(k,x,y,w,a=0){
     const f=link.art(k);if(!f)return;const h=w*f.height/f.width;q.save();q.translate(x,y);q.rotate(a)
     q.shadowColor='#52230bb0';q.shadowBlur=4;q.shadowOffsetY=3
     q.drawImage(f,-w/2,-h/2,w,h);q.restore()
   }
   const state=link.state(),box=state.boxes.find(b=>b.place==='ready')||state.boxes.find(b=>b.place==='aboard');
   if(box)img('box'+box.kind,610,476,97);
   if(state.seeds.some(Boolean)){
     img('bag',483,612,82);
     state.seeds.forEach((v,i)=>{if(v)img('seed'+(i+3),459+i*45,574,42)})
   }
   if(link.has(2,0))img("flower0",954,243,108)
   if(link.has(3,1)){
     img('flower1',154,275,74,.11)
     img('lady',144,230,43,-.22)
   }
   if(link.has(1,4)){
     img('sail',988,505,49);img('sail',1053,505,45)
     if(link.state().sail)img('sail',952,540,36)
   }
   if(link.has(2,3)){
     for(let j=0;j<3;j++)img('violet',749+41*j,209-12*Math.sin(Math.PI*j/2),40,(j-1)*.34)
     img('firefly',858,243,40,.3)
   }
   for(const a of [['estacio',461,445,100,44,-.055],['vela',1062,511,61,44,.05],['tren',583,470,55,31,-.04],['cau',371,582,57,38,.10]])obra09.draw(q,...a)
   if(link.has(3,2)){
     img('pod08',639,297,85,-.16);img('pea',685,323,25);img('pea',711,344,22)
   }
 }
 window.navega08=fn=>{
    const f=document.createElement('iframe');nested=f;
    f.className='llavor';f.id='navegar';f.allowFullscreen=true;f.title='LA VELA DE ROSELLA'
    msg.hidden=false;msg.textContent='UN MOMENT…'
    let done=false
    const end=(quiet,error=false)=>{
      if(done)return
      done=true;clearTimeout(timer);f.remove();nested=null;msg.hidden=true;link.quiet=quiet;fn()
      if(error){msg.textContent='TORNA-HO A PROVAR';msg.hidden=false}
    }
    const timer=setTimeout(()=>end(link.quiet,true),30000)
    f.addEventListener('llavor-ready',()=>{
       clearTimeout(timer)
       try{
         if(!(window.trip13?.train?f.contentWindow.llavor01F.train(link.quiet):f.contentWindow.llavor01F.start(link.quiet)&&f.contentWindow.apropaPort08()))return end(link.quiet,true)
         msg.hidden=true;f.classList.add('barca');f.focus()
       }catch(e){end(link.quiet,true);console.error(e)}
    },{once:true})
    f.addEventListener('llavor-return',e=>end(e.detail));f.addEventListener('llavor-error',()=>end(link.quiet,true))
    window.enframe(f,'diminut/llavor-01f/index.html?v=autonomia04');document.body.append(f)
 }

 function waitFrame(f,ant){
  return new Promise(resolve=>{
   let done=false;
   const finish=ok=>{if(done)return;done=true;clearTimeout(timer);resolve(ok)};
   const timer=setTimeout(()=>finish(false),40000);
   f.addEventListener((ant?'formiguer':'llavor')+'-ready',()=>finish(true),{once:true});
   f.addEventListener((ant?'formiguer':'llavor')+'-error',()=>finish(false),{once:true});
   f.addEventListener('error',()=>finish(false),{once:true});
   window.enframe(f,ant?'diminut/formiguer/index.html?v=autonomia04':'diminut/llavor-01f/index.html?v=autonomia04');
   document.body.append(f);
  })
 }
 function end(quiet,error=false){
  if(disposed||!active)return;
  link.quiet=!!quiet;active=false;msg.hidden=true;refresh();notify('world-return',{quiet:link.quiet,error})
 }
 async function open(id,returnHort=false,enterHort=false,wish=''){
  const seq=++epoch,ant=id==='ants',f=document.createElement('iframe');
  if(returnHort && id==='seed')f.dataset.hort='1';
  if(wish==='3'||wish==='4')f.dataset.desig=wish;
  if(!ant)f.className='llavor';f.id='aventura';f.title=ant?'EL FORMIGUER':id==='train'?'LA VOLTA DEL TRÈVOL':'EL VIATGE DE LA LLAVOR';f.allowFullscreen=true;
  msg.textContent='UN MOMENT…';msg.hidden=false;main=f;
  let done=false;
  async function close(quiet,dest){
   if(done||disposed||main!==f)return;
   done=true;if(!ant)memory(f);f.remove();main=null;link.quiet=!!quiet;refresh();
   if(dest||returnHort){
    const crop=dest==='seed'||(returnHort&&id==='seed')?f.dataset.desig:'';
    if(!await open(dest||'ants',!!dest,!dest,crop))end(link.quiet,true);
   }else end(quiet);
  }
  f.addEventListener((ant?'formiguer':'llavor')+'-return',e=>close(e.detail));
  f.addEventListener('formiguer-flight',e=>close(e.detail,'seed'));
  f.addEventListener('formiguer-train',e=>close(e.detail,'train'));
  try{
   await Promise.all([link.ready,obra09.ready]);
   if(disposed||seq!==epoch)return false;
   if(!await waitFrame(f,ant)||disposed||seq!==epoch||done)throw Error('No s’ha pogut carregar');
   if(!ant){memory(f);if(!f.contentWindow.llavor01F[id==='train'?'train':'start'](link.quiet))throw Error('No s’ha pogut començar')}
   else if(enterHort)f.contentWindow.hort14.open();
   f.classList.add('on');msg.hidden=true;f.focus();return true
  }catch(e){console.error(e);done=true;f.remove();if(main===f)main=null;msg.hidden=true;return false}
 }
 async function start(id,quiet){
  if(disposed||active)return false;
  active=true;link.quiet=quiet;
  if(preload){preload.remove();preload=null}
  let ok=false;
  if(id.startsWith('invent')){
   const i=Number(id.slice(6));link.state();
   if(link.has(where[i],catalog[i])){
    scenePending=true;
    ok=await escena08.open(i,q=>{if(!scenePending)end(q)});
    scenePending=false
   }
  }else ok=await open(id);
  if(!ok)active=false;
  return !!ok
 }
 function back(){
  if(nested){nested.contentWindow.llavor01F?.back();return}
  if(escena08.live){escena08.back();return}
  if(main?.contentWindow.hort14){main.contentWindow.hort14.back();return}
  main?.contentWindow.llavor01F?.back()
 }
 function dispose(){disposed=true;epoch++;active=false;main?.remove();nested?.remove();preload?.remove();main=nested=preload=null;try{escena08.close()}catch{}}
 // Keep the published garden souvenirs available before the first adventure, only if saved.
 function prime(){
  let marks=false,returning=false;
  try{
    marks=!!localStorage.getItem('enu.jardi.viatges.08.v1')
    const saved=JSON.parse(link.storage.getItem('enu.diminut.formiguer.09.v1'))
    returning=!!(saved?.deep?.pending||saved?.garden?.plots?.some(p=>p&&!p.picked)||saved?.garden?.pendingSeed>=0)
  }catch{}
  const s=link.state();if(returning||Object.keys(s.delivered).length||s.seeds.some(Boolean)||s.boxes.length)Promise.all([link.ready,obra09.ready]).then(refresh).catch(()=>{});
  if(!marks||navigator.connection?.saveData)return;
  const f=preload=document.createElement('iframe');f.hidden=true;f.className='llavor';f.title='Records del jardí';
  waitFrame(f,false).then(ok=>{if(disposed||preload!==f)return;if(ok){memory(f);notify('world-update')}f.remove();preload=null})
 }
 window.DiminutWorld={start,back,dispose,paint,state:link.state};
 notify('world-ready');prime();
})();
