/* QUADERN02C-C — isolated host bridge. Parent retains ownership of existing gallery. */
const Quadern02Host = (() => {
 'use strict';
 const CHANNEL='quadern02-v1';
 const validId=id=>typeof id==='string' && /^dibuix-q02-[a-zA-Z0-9-]{8,100}$/.test(id);
 function validPNG(image){
  if(typeof image!=='string'||image.length>5_000_000||!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(image))return false;
  try{const b=atob(image.slice(22,54));if(b.slice(0,8)!=='\x89PNG\r\n\x1a\n'||b.slice(12,16)!=='IHDR')return false;
   const u=i=>b.charCodeAt(i)*16777216+b.charCodeAt(i+1)*65536+b.charCodeAt(i+2)*256+b.charCodeAt(i+3);const w=u(16),h=u(20);return w>0&&h>0&&w<=960&&h<=960;
  }catch{return false;}
 }
 function attach(iframe,{save,load,normalizeName,onSaved,onExit}){
  let closed=false;
  const receive=async e=>{
   if(closed||!iframe.isConnected||e.source!==iframe.contentWindow||e.origin!==location.origin||e.data?.channel!==CHANNEL)return;
   const d=e.data;
   if(d.type==='exit'){onExit();return;}
   if(d.type!=='save'||!validId(d.requestId))return;
   const reply=ok=>e.source.postMessage({channel:CHANNEL,type:'save-result',requestId:d.requestId,ok},location.origin);
   if(!validPNG(d.image)){reply(false);return;}
   const record={kind:'drawing',id:d.requestId,name:normalizeName(d.name,'EL MEU DIBUIX'),image:d.image};
   const match=x=>x?.id===record.id&&x.kind==='drawing'&&x.image===record.image&&x.name===record.name;
   try{
    const existing=load().find(x=>x?.id===record.id);
    if(existing&&!match(existing)){reply(false);return;}
    if(!existing){try{await save(record);}catch(err){if(!load().some(match))throw err;}}
    if(!load().some(match))throw Error('Desament no confirmat');
   }catch{reply(false);return;}
   if(!closed&&iframe.isConnected){reply(true);onSaved(record);}
  };
  window.addEventListener('message',receive);
  return ()=>{closed=true;window.removeEventListener('message',receive);};
 }
 return Object.freeze({attach});
})();
