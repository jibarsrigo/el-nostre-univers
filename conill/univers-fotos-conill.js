/* PAPA-CONILL-01 – fitxer local únic. No sincronitza ni transmet dades. */
function makeUniversConillPhotos() {
 'use strict';
 const format='el-nostre-univers-fotos-conill', db='univers-fotos-conill-fitxer-v1', flag='univers-fotos-conill-al-dispositiu-v1';
 const maxBytes=25*1024*1024, filename='el-nostre-univers-fotos-conill.json';
 const supported=()=>isSecureContext&&typeof showDirectoryPicker==='function'&&typeof showOpenFilePicker==='function'&&typeof navigator.locks?.request==='function';
 let enabled=false,handle=null,record=null,last='',writable=false,busy=false;
 try{enabled=localStorage.getItem(flag)==='1';}catch{}
 function active(){
  if(!enabled&&localStorage.getItem(flag)==='1')enabled=true;
  return enabled;
 }
 const list=()=>record?record.photos.map(canonical):[];
 const fail=t=>{throw Error(t)};
 const info=()=>({enabled:active(),writable,busy,loaded:!!record,handle:!!handle,name:handle?.name||'',count:record?.photos.length??0,supported:supported()});
 // Keep exactly the shape written by the existing Conill album.
 function isRecord(x){
  return x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=150&&
   typeof x.label==='string'&&x.label.length<=150&&Number.isSafeInteger(x.when)&&x.when>=0&&
   typeof x.data==='string'&&x.data.length<=1200000&&
   /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x.data);
 }
 function canonical(x){return {id:x.id,data:x.data,label:x.label,when:x.when};}
 function eq(a,b){return !!a&&!!b&&a.id===b.id&&a.data===b.data&&a.label===b.label&&a.when===b.when;}
 function parse(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  let x;try{x=JSON.parse(raw)}catch{fail('EL FITXER NO ÉS VÀLID.')}
  if(x?.format!==format||x.version!==1||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.photos)||x.photos.length>20||!x.photos.every(isRecord)||new Set(x.photos.map(d=>d.id)).size!==x.photos.length)fail('NO ÉS UN FITXER VÀLID DE FOTOS DEL CONILL.');
  x.photos=x.photos.map(canonical);return x;
 }
 function kv(mode,op){
  return new Promise((ok,no)=>{
   const req=indexedDB.open(db,1);req.onupgradeneeded=()=>req.result.createObjectStore('fitxer');req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('blocked'));
   req.onsuccess=()=>{const d=req.result;try{const tx=d.transaction('fitxer',mode),r=op(tx.objectStore('fitxer'));tx.oncomplete=()=>{d.close();ok(r.result)};tx.onabort=tx.onerror=()=>{d.close();no(tx.error)};}catch(e){d.close();no(e);}};
  });
 }
 function notifyChange(){window.dispatchEvent(new Event('univers-fotos-conill-canvi'));}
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
 function browserWrite(fn){return locked(async()=>{if(active())return false;await fn();return true;});}
 window.addEventListener('storage',e=>{
  if(e.storageArea===localStorage&&e.key===flag&&e.newValue==='1'){enabled=true;notifyChange();}
 });
 async function create(seedReader){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER ENLLAÇAR UN FITXER.');
  if(active())fail('EL FITXER JA ESTÀ ACTIVAT. RECUPERA EL MATEIX FITXER.');
  return once(async()=>{
   const folder=await showDirectoryPicker({mode:'readwrite',id:'univers-fotos-conill'});
   return locked(async()=>{
    if(localStorage.getItem(flag)==='1')fail('EL FITXER JA ESTÀ ACTIVAT.');
    const seed=await seedReader();
    if(!Array.isArray(seed)||!seed.every(isRecord))fail('HI HA UNA FOTO ANTIGA QUE NO ES POT COPIAR AMB SEGURETAT.');
    const raw=JSON.stringify({format,version:1,revision:0,photos:seed.map(canonical)});parse(raw);
    if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
    try{await folder.getFileHandle(filename);fail('JA HI HA UN FITXER DE FOTOS DEL CONILL. TRIA «RECUPERA EL FITXER».');}catch(e){if(e.name!=='NotFoundError')throw e;}
    const h=await folder.getFileHandle(filename,{create:true});
    await write(h,raw);
    if(JSON.stringify(await seedReader())!==JSON.stringify(seed))fail('LES FOTOS HAN CANVIAT EN UNA ALTRA PESTANYA. NO S’HA ACTIVAT EL FITXER.');
    await bound(h,raw,true);
   });
  });
 }
 async function open(seedReader){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER RECUPERAR EL FITXER.');
  return once(async()=>{
   const [h]=await showOpenFilePicker({id:'univers-fotos-conill',multiple:false,types:[{description:'Fotos del Conill',accept:{'application/json':['.json']}}]});
   if(!h)return;
   await locked(async()=>{
    const raw=await read(h),data=parse(raw);
    if(!active()&&(await seedReader()).some(d=>!data.photos.some(x=>eq(x,d))))fail('HI HA FOTOS DEL NAVEGADOR QUE NO SÓN EN AQUEST FITXER. NO S’HA CANVIAT RES.');
    await bound(h,raw,true);
   });
  });
 }
 async function allow(){
  if(!handle)fail('Recupera el fitxer de fotos del Conill.');
  return once(async()=>{
   if(await handle.requestPermission({mode:'readwrite'})!=='granted')fail('No s’ha concedit el permís.');
   await bound(handle,await read(handle),true);
  });
 }
 async function mutate(fn){
  return once(()=>locked(async()=>{
   if(!handle||!writable||!record)fail('La foto no s’ha desat. Recupera el fitxer o activa el permís.');
   let current;
   try{
    if(await handle.queryPermission({mode:'readwrite'})!=='granted')fail('Permís no concedit.');
    current=await read(handle);
   }catch{
    writable=false;
    fail('El fitxer ja no és accessible. Recupera’l o torna a donar permís. La foto continua pendent.');
   }
   if(current!==last){writable=false;fail('EL FITXER HA CANVIAT. RECUPERA’L ABANS DE CONTINUAR.');}
   const photos=fn(record.photos.map(canonical));if(!photos)return;
   const next={format,version:1,revision:record.revision+1,photos},raw=JSON.stringify(next);parse(raw);
   try{await write(handle,raw);}catch{writable=false;fail('No s’ha pogut confirmar el canvi al fitxer. Recupera’l abans de continuar.');}
   record=next;last=raw;notifyChange();
  }));
 }
 // Photos are immutable. Repeating a failed read-back does not create duplicates.
 function save(r){
  if(!isRecord(r))fail('No s’ha pogut validar la foto.');
  const next=canonical(r);
  return mutate(all=>{
   const before=all.find(x=>x.id===next.id);
   if(before){if(eq(before,next))return null;fail('Ja hi ha una foto diferent amb el mateix identificador.');}
   if(all.length>=20)fail('limit');
   return [...all,next];
  });
 }
 function remove(id,expected){return mutate(all=>{
  const before=all.find(x=>x.id===id);if(!before)return null;
  if(!expected||!eq(before,expected))fail('La foto ha canviat. Torna-la a obrir abans d’esborrar-lo.');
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
// Shared with El Racó de Papà; IndexedDB remains the source until opt-in.
function readConillLegacyAlbum(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('nostre-conill-album-v1',1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('photos'))req.result.createObjectStore('photos',{keyPath:'id'});};
  req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('No es pot llegir l’àlbum.'));
  req.onsuccess=()=>{
   const db=req.result;
   try{
    const tx=db.transaction('photos','readonly'),get=tx.objectStore('photos').getAll();
    tx.oncomplete=()=>{db.close();resolve(get.result);};
    tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||get.error||Error('No es pot llegir l’àlbum.'));};
   }catch(e){db.close();reject(e);}
  };
 });
}
if(typeof module!=='undefined')module.exports=makeUniversConillPhotos;
