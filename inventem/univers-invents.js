/* PAPA-INVENT-01 – fitxer local únic. No sincronitza ni transmet dades. */
function makeUniversInvents(M) {
 'use strict';
 const format='el-nostre-univers-invents', db='univers-invents-fitxer-v1', flag='univers-invents-al-dispositiu-v1';
 const maxBytes=1024*1024, filename='el-nostre-univers-invents.json';
 const supported=()=>isSecureContext&&typeof showDirectoryPicker==='function'&&typeof showOpenFilePicker==='function'&&typeof navigator.locks?.request==='function';
 let enabled=false,handle=null,record=null,last='',writable=false,busy=false;
 try{enabled=localStorage.getItem(flag)==='1';}catch{}
 function active(){
  if(!enabled&&localStorage.getItem(flag)==='1')enabled=true;
  return enabled;
 }
 const list=()=>record?record.inventions.map(canonical):[];
 const fail=t=>{throw Error(t)};
 const info=()=>({enabled:active(),writable,busy,loaded:!!record,handle:!!handle,name:handle?.name||'',count:record?.inventions.length??0,supported:supported()});
 function isInvention(x){return x?.kind==='object'&&M.validCreation(x);}
 function eq(a,b){return isInvention(a)&&isInvention(b)&&a.id===b.id&&a.name===b.name&&M.fields.object.every(f=>a[f]===b[f]);}
 function canonical(x){return {kind:'object',schema:1,id:x.id,name:x.name,...Object.fromEntries(M.fields.object.map(f=>[f,x[f]]))};}
 function parse(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  let x;try{x=JSON.parse(raw)}catch{fail('EL FITXER NO ÉS VÀLID.')}
  if(x?.format!==format||x.version!==1||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.inventions)||x.inventions.length>300||!x.inventions.every(isInvention)||new Set(x.inventions.map(d=>d.id)).size!==x.inventions.length)fail('NO ÉS UN FITXER VÀLID DE INVENTS.');
  x.inventions=x.inventions.map(canonical);return x;
 }
 function kv(mode,op){
  return new Promise((ok,no)=>{
   const req=indexedDB.open(db,1);req.onupgradeneeded=()=>req.result.createObjectStore('fitxer');req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('blocked'));
   req.onsuccess=()=>{const d=req.result;try{const tx=d.transaction('fitxer',mode),r=op(tx.objectStore('fitxer'));tx.oncomplete=()=>{d.close();ok(r.result)};tx.onabort=tx.onerror=()=>{d.close();no(tx.error)};}catch(e){d.close();no(e);}};
  });
 }
 function notifyChange(){window.dispatchEvent(new Event('univers-invents-canvi'));}
 async function read(h){
  const f=await h.getFile();if(f.size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');return f.text();
 }
 async function write(h,raw){
  if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  const w=await h.createWritable();
  try{await w.write(raw);await w.close();}catch(e){try{await w.abort()}catch{}throw e;}
  if(await read(h)!==raw)fail('NO S’HA POGUT COMPROVAR EL DESAT.');
 }
 async function bound(h,raw,persist){
  const next=parse(raw),allow=(await h.queryPermission({mode:'readwrite'}))==='granted';
  if(persist){
   // First ensure the opt-in survives a storage restriction; never import into old storage.
   localStorage.setItem(flag,'1');enabled=true;
   try{await kv('readwrite',s=>s.put(h,'actual'));}catch{/* file remains recoverable from the picker */}
  }
  handle=h;record=next;last=raw;writable=allow;enabled=true;notifyChange();
 }
 async function once(fn){
  if(busy)fail('ESPERA QUE ACABI EL DESAT.');
  busy=true;try{return await fn();}finally{busy=false;}
 }
 const locked=fn=>navigator.locks?navigator.locks.request(db,fn):fn();
 // The same cross-tab lock protects the last browser write and first file activation.
 function browserWrite(fn){return locked(()=>{if(active())return false;fn();return true;});}
 window.addEventListener('storage',e=>{
  if(e.storageArea===localStorage&&e.key===flag&&e.newValue==='1'){enabled=true;notifyChange();}
 });
 async function create(seedReader){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER ENLLAÇAR UN FITXER.');
  if(active())fail('EL FITXER JA ESTÀ ACTIVAT. RECUPERA EL MATEIX FITXER.');
  return once(async()=>{
   const folder=await showDirectoryPicker({mode:'readwrite',id:'univers-invents'});
   return locked(async()=>{
    if(localStorage.getItem(flag)==='1')fail('EL FITXER JA ESTÀ ACTIVAT.');
    const seed=seedReader().map(x=>M.copy(x));
    if(!Array.isArray(seed)||!seed.every(isInvention))fail('HI HA UN INVENT ANTIC QUE NO ES POT COPIAR AMB SEGURETAT.');
    const raw=JSON.stringify({format,version:1,revision:0,inventions:seed.map(canonical)});parse(raw);
    if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
    try{await folder.getFileHandle(filename);fail('JA HI HA UN FITXER DE INVENTS. TRIA «RECUPERA EL FITXER».');}catch(e){if(e.name!=='NotFoundError')throw e;}
    const h=await folder.getFileHandle(filename,{create:true});
    await write(h,raw);
    if(JSON.stringify(seedReader())!==JSON.stringify(seed))fail('ELS INVENTS HAN CANVIAT EN UNA ALTRA PESTANYA. NO S’HA ACTIVAT EL FITXER.');
    await bound(h,raw,true);
   });
  });
 }
 async function open(seedReader){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER RECUPERAR EL FITXER.');
  return once(async()=>{
   const [h]=await showOpenFilePicker({id:'univers-invents',multiple:false,types:[{description:'Dibuixos d’El Nostre Univers',accept:{'application/json':['.json']}}]});
   if(!h)return;
   await locked(async()=>{
    const raw=await read(h),data=parse(raw);
    if(!active()&&seedReader().some(d=>!data.inventions.some(x=>eq(x,d))))fail('HI HA INVENTS DEL NAVEGADOR QUE NO SÓN EN AQUEST FITXER. NO S’HA CANVIAT RES.');
    await bound(h,raw,true);
   });
  });
 }
 async function allow(){
  if(!handle)fail('Recupera el fitxer de invents.');
  return once(async()=>{
   if(await handle.requestPermission({mode:'readwrite'})!=='granted')fail('No s’ha concedit el permís.');
   await bound(handle,await read(handle),true);
  });
 }
 async function mutate(fn){
  return once(()=>locked(async()=>{
   if(!handle||!writable||!record)fail('L’invent no s’ha desat. Recupera el fitxer o activa el permís.');
   let current;
   try{
    if(await handle.queryPermission({mode:'readwrite'})!=='granted')fail('Permís no concedit.');
    current=await read(handle);
   }catch{
    writable=false;
    fail('El fitxer ja no és accessible. Recupera’l o torna a donar permís. L’invent continua obert.');
   }
   if(current!==last){writable=false;fail('EL FITXER HA CANVIAT. RECUPERA’L ABANS DE CONTINUAR.');}
   const inventions=fn(record.inventions.map(canonical));if(!inventions)return;
   const next={format,version:1,revision:record.revision+1,inventions},raw=JSON.stringify(next);parse(raw);
   try{await write(handle,raw);}catch{writable=false;fail('No s’ha pogut confirmar el canvi al fitxer. Recupera’l abans de continuar.');}
   record=next;last=raw;notifyChange();
  }));
 }
 // Expected state is captured by the editor; reject stale edits rather than overwrite them.
 function save(d,expected=null){
  if(!isInvention(d))fail('No s’ha pogut validar l’invent.');
  const next=canonical(d);
  return mutate(all=>{
   const i=all.findIndex(x=>x.id===next.id);
   if(i<0){if(expected)fail('L’invent ja no és al fitxer.');return [...all,next];}
   if(eq(all[i],next))return null;
   if(!expected||!eq(all[i],expected))fail('L’invent ha canviat. Torna’l a obrir abans d’editar-lo.');
   all[i]=next;return all;
  });
 }
 function remove(id,expected){return mutate(all=>{
  const before=all.find(x=>x.id===id);if(!before)return null;
  if(!expected||!eq(before,expected))fail('L’invent ha canviat. Torna’l a obrir abans d’esborrar-lo.');
  return all.filter(x=>x.id!==id);
 });}
 async function boot(){
  if(!supported())return;
  try{
   const h=await kv('readonly',s=>s.get('actual'));if(!h)return;
   handle=h;enabled=true;
   if(await h.queryPermission({mode:'read'})!=='granted'){notifyChange();return;}
   await bound(h,await read(h),false);
  }catch{notifyChange();}
 }
 const ready=boot();
 return Object.freeze({active,list,info,create,open,allow,save,remove,browserWrite,ready});
}
if(typeof module!=='undefined')module.exports=makeUniversInvents;
