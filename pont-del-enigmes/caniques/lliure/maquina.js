'use strict';
// Una màquina al taller viu en un document propi. No comparteix objectes,
// controls, tirades ni navegació amb la partida que n'ha fet la còpia.
window.Maquina = (() => {
 let current;
 function close(){
  const item=current;
  if(!item)return;
  current=null;
  item.cancel?.();
  item.inside?.stop();
  item.frame.remove();
 }
 async function open(el,{n,cfg},callbacks={}){
  close();
  if(!Number.isInteger(n)||n<1||n>24)throw new Error('Màquina desconeguda');
  const frame=document.createElement('iframe'),item=current={frame};
  const source=new URL('../'+String(n).padStart(2,'0')+'/index.html',location.href);
  source.searchParams.set('so',new URLSearchParams(location.search).get('so')==='0'?'0':'1');
  source.searchParams.set('copia','1');
  if(n>=18)source.searchParams.set('v','gran1');
  frame.title='MÀQUINA';frame.allow='autoplay';
  frame.style.cssText='display:block;width:100%;height:100%;border:0;visibility:hidden';
  try{
   return await new Promise((resolve,reject)=>{
    const done=(error=null)=>{
     clearTimeout(limit);removeEventListener('message',onMessage);
     item.cancel=null;
     if(error){reject(error);return}
     if(current===item)frame.style.visibility='visible';
     resolve(current===item);
    };
    const failed=()=>done(new Error('No s’ha pogut obrir la màquina'));
    const limit=setTimeout(failed,35000);
    item.cancel=()=>done();
    function onMessage(e){
     if(e.origin!==location.origin||current!==item||e.source!==frame.contentWindow||e.data?.joc!=='caniques')return;
     if(e.data.action==='error'){failed();return}
     if(e.data.action!=='a_punt')return;
     removeEventListener('message',onMessage);
     const doc=frame.contentDocument,script=doc.createElement('script');
     script.src=new URL('interior.js',location.href).href;
     script.onerror=failed;
     script.onload=async()=>{
      if(item!==current)return;
      try{
       const inside=frame.contentWindow.iniciaCopia(n,structuredClone(cfg),callbacks);
       item.inside=inside;
       await inside.ready;
       done();
      }catch(error){done(error)}
     };
     doc.head.append(script);
    }
    addEventListener('message',onMessage);
    frame.src=source.href;
    el.append(frame);
   });
  }catch(error){
   if(current===item)close();
   throw error;
  }
 }
 return {
  open,close,
  reset:()=>current?.inside?.reset(),
  hint:()=>current?.inside?.hint(),
  restore:cfg=>current?.inside?.restore(structuredClone(cfg)),
  launch:()=>current?.inside?.fire()??false,
  async readyPicture(){
   const item=current;
   await item?.inside?.readyPicture();
   return item===current?item?.inside?.picture??null:null;
  },
  preview:()=>current?.inside?.picture??null
 };
})();
