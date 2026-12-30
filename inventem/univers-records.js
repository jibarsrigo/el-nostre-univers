/* PAPA-RECORD-01 – fitxer local únic. No sincronitza ni transmet dades. */
function makeUniversRecords(M) {
 'use strict';
 const format='el-nostre-univers-records', db='univers-records-fitxer-v1', flag='univers-records-al-dispositiu-v1';
 const maxBytes=32*1024*1024, filename='el-nostre-univers-records.json';
 const supported=()=>isSecureContext&&typeof showDirectoryPicker==='function'&&typeof showOpenFilePicker==='function'&&typeof navigator.locks?.request==='function';
 let enabled=false,handle=null,record=null,last='',writable=false,busy=false;
 try{enabled=localStorage.getItem(flag)==='1';}catch{}
 function active(){
  if(!enabled&&localStorage.getItem(flag)==='1')enabled=true;
  return enabled;
 }
 const list=()=>record?record.records.map(canonical):[];
 const fail=t=>{throw Error(t)};
 const info=()=>({enabled:active(),writable,busy,loaded:!!record,handle:!!handle,name:handle?.name||'',count:record?.records.length??0,supported:supported()});
 function isRecord(x){try{return M.validate({...M.empty(),records:[x]});}catch{return false;}}
 function sort(x){if(Array.isArray(x))return x.map(sort);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])]));return x;}
 function eq(a,b){return !!a&&!!b&&a.id===b.id&&JSON.stringify(sort(a))===JSON.stringify(sort(b));}
 function canonical(x){return M.copy(x);}
 function parse(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  let x;try{x=JSON.parse(raw)}catch{fail('EL FITXER NO ÉS VÀLID.')}
  if(x?.format!==format||x.version!==1||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.records)||x.records.length>200||!x.records.every(isRecord)||new Set(x.records.map(d=>d.id)).size!==x.records.length)fail('NO ÉS UN FITXER VÀLID DE RECORDS.');
  x.records=x.records.map(canonical);return x;
 }
 function kv(mode,op){
  return new Promise((ok,no)=>{
   const req=indexedDB.open(db,1);req.onupgradeneeded=()=>req.result.createObjectStore('fitxer');req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('blocked'));
   req.onsuccess=()=>{const d=req.result;try{const tx=d.transaction('fitxer',mode),r=op(tx.objectStore('fitxer'));tx.oncomplete=()=>{d.close();ok(r.result)};tx.onabort=tx.onerror=()=>{d.close();no(tx.error)};}catch(e){d.close();no(e);}};
  });
 }
 function notifyChange(){window.dispatchEvent(new Event('univers-records-canvi'));}
 async function read(h){
  const f=await h.getFile();if(f.size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');return f.text();
 }
 async function write(h,raw,attempt){
  if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  const w=await h.createWritable();
  try{await w.write(raw);await w.close();}catch(e){try{await w.abort()}catch{}throw e;}
  // Després de tancar el fitxer, un reintent només pot verificar el record.
  if(attempt)attempt.submitted=true;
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
   const folder=await showDirectoryPicker({mode:'readwrite',id:'univers-records'});
   return locked(async()=>{
    if(localStorage.getItem(flag)==='1')fail('EL FITXER JA ESTÀ ACTIVAT.');
    const seed=seedReader().map(x=>M.copy(x));
    if(!Array.isArray(seed)||!seed.every(isRecord))fail('HI HA UN RECORD ANTIC QUE NO ES POT COPIAR AMB SEGURETAT.');
    const raw=JSON.stringify({format,version:1,revision:0,records:seed.map(canonical)});parse(raw);
    if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
    try{await folder.getFileHandle(filename);fail('JA HI HA UN FITXER DE RECORDS. TRIA «RECUPERA EL FITXER».');}catch(e){if(e.name!=='NotFoundError')throw e;}
    const h=await folder.getFileHandle(filename,{create:true});
    await write(h,raw);
    if(JSON.stringify(seedReader())!==JSON.stringify(seed))fail('ELS RECORDS HAN CANVIAT EN UNA ALTRA PESTANYA. NO S’HA ACTIVAT EL FITXER.');
    await bound(h,raw,true);
   });
  });
 }
 async function open(seedReader,keepFile=false){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER RECUPERAR EL FITXER.');
  return once(async()=>{
   const [h]=await showOpenFilePicker({id:'univers-records',multiple:false,types:[{description:'Records d’El Nostre Univers',accept:{'application/json':['.json']}}]});
   if(!h)return;
   await locked(async()=>{
    if(keepFile&&handle&&h!==handle&&!await handle.isSameEntry(h))fail('RECUPERA EL MATEIX FITXER DE RECORDS.');
    const raw=await read(h),data=parse(raw);
    if(!active()&&seedReader().some(d=>!data.records.some(x=>eq(x,d))))fail('HI HA RECORDS DEL NAVEGADOR QUE NO SÓN EN AQUEST FITXER. NO S’HA CANVIAT RES.');
    await bound(h,raw,true);
   });
  });
 }
 async function allow(){
  if(!handle)fail('Recupera el fitxer de records.');
  return once(async()=>{
   if(await handle.requestPermission({mode:'readwrite'})!=='granted')fail('No s’ha concedit el permís.');
   await bound(handle,await read(handle),true);
  });
 }
 async function mutate(fn,attempt){
  return once(()=>locked(async()=>{
   if(!handle||!writable||!record)fail('El record no s’ha desat. Recupera el fitxer o activa el permís.');
   let current;
   try{
    if(await handle.queryPermission({mode:'readwrite'})!=='granted')fail('Permís no concedit.');
    current=await read(handle);
   }catch{
    writable=false;
    fail('El fitxer ja no és accessible. Recupera’l o torna a donar permís. El record continua obert.');
   }
   if(current!==last){writable=false;fail('EL FITXER HA CANVIAT. RECUPERA’L ABANS DE CONTINUAR.');}
   const records=fn(record.records.map(canonical));if(!records)return;
   const next={format,version:1,revision:record.revision+1,records},raw=JSON.stringify(next);parse(raw);
   try{await write(handle,raw,attempt);}catch{writable=false;fail('No s’ha pogut confirmar el canvi al fitxer. Recupera’l abans de continuar.');}
   record=next;last=raw;notifyChange();
  }));
 }
 // Records are immutable. Repeating a failed read-back does not create duplicates.
 function save(r,attempt){
  if(!isRecord(r))fail('No s’ha pogut validar el record.');
  const next=canonical(r);
  return mutate(all=>{
   const before=all.find(x=>x.id===next.id);
   if(before){if(eq(before,next))return null;fail('Ja hi ha un record diferent amb el mateix identificador.');}
   if(attempt?.submitted)fail('EL RECORD JA NO HI ÉS. NO L’HEM TORNAT A CREAR.');
   return [...all,next];
  },attempt);
 }
 function remove(id,expected){return mutate(all=>{
  const before=all.find(x=>x.id===id);if(!before)return null;
  if(!expected||!eq(before,expected))fail('El record ha canviat. Torna’l a obrir abans d’esborrar-lo.');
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
 return Object.freeze({active,list,info,create,open,allow,save,remove,browserWrite,ready,eq});
}
if(typeof module!=='undefined')module.exports=makeUniversRecords;
