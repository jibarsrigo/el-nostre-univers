/* PAPA-CRIATURA-01 – fitxer local únic. No sincronitza ni transmet dades. */
function makeUniversCriatures(M) {
 'use strict';
 const format='el-nostre-univers-criatures', db='univers-criatures-fitxer-v1', flag='univers-criatures-al-dispositiu-v1';
 const maxBytes=1024*1024, filename='el-nostre-univers-criatures.json';
 const supported=()=>isSecureContext&&typeof showDirectoryPicker==='function'&&typeof showOpenFilePicker==='function'&&typeof navigator.locks?.request==='function';
 let enabled=false,handle=null,record=null,last='',writable=false,busy=false;
 try{enabled=localStorage.getItem(flag)==='1';}catch{}
 function active(){
  if(!enabled&&localStorage.getItem(flag)==='1')enabled=true;
  return enabled;
 }
 const list=()=>record?record.creatures.map(canonical):[];
 const fail=t=>{throw Error(t)};
 const info=()=>({enabled:active(),writable,busy,loaded:!!record,handle:!!handle,name:handle?.name||'',count:record?.creatures.length??0,supported:supported()});
 function isCreature(x){return x?.kind==='creature'&&M.validCreation(x);}
 function eq(a,b){return isCreature(a)&&isCreature(b)&&a.id===b.id&&a.name===b.name&&M.fields.creature.every(f=>a[f]===b[f]);}
 function canonical(x){return {kind:'creature',schema:1,id:x.id,name:x.name,...Object.fromEntries(M.fields.creature.map(f=>[f,x[f]]))};}
 function parse(raw){
  if(typeof raw!=='string'||raw.length>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
  let x;try{x=JSON.parse(raw)}catch{fail('EL FITXER NO ÉS VÀLID.')}
  if(x?.format!==format||x.version!==1||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.creatures)||x.creatures.length>300||!x.creatures.every(isCreature)||new Set(x.creatures.map(d=>d.id)).size!==x.creatures.length)fail('NO ÉS UN FITXER VÀLID DE CRIATURES.');
  x.creatures=x.creatures.map(canonical);return x;
 }
 function kv(mode,op){
  return new Promise((ok,no)=>{
   const req=indexedDB.open(db,1);req.onupgradeneeded=()=>req.result.createObjectStore('fitxer');req.onerror=()=>no(req.error);req.onblocked=()=>no(Error('blocked'));
   req.onsuccess=()=>{const d=req.result;try{const tx=d.transaction('fitxer',mode),r=op(tx.objectStore('fitxer'));tx.oncomplete=()=>{d.close();ok(r.result)};tx.onabort=tx.onerror=()=>{d.close();no(tx.error)};}catch(e){d.close();no(e);}};
  });
 }
 function notifyChange(){window.dispatchEvent(new Event('univers-criatures-canvi'));}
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
   const folder=await showDirectoryPicker({mode:'readwrite',id:'univers-criatures'});
   return locked(async()=>{
    if(localStorage.getItem(flag)==='1')fail('EL FITXER JA ESTÀ ACTIVAT.');
    const seed=seedReader().map(x=>M.copy(x));
    if(!Array.isArray(seed)||!seed.every(isCreature))fail('HI HA UNA CRIATURA ANTIGA QUE NO ES POT COPIAR AMB SEGURETAT.');
    const raw=JSON.stringify({format,version:1,revision:0,creatures:seed.map(canonical)});parse(raw);
    if(new Blob([raw]).size>maxBytes)fail('EL FITXER ÉS MASSA GROS.');
    try{await folder.getFileHandle(filename);fail('JA HI HA UN FITXER DE CRIATURES. TRIA «RECUPERA EL FITXER».');}catch(e){if(e.name!=='NotFoundError')throw e;}
    const h=await folder.getFileHandle(filename,{create:true});
    await write(h,raw);
    if(JSON.stringify(seedReader())!==JSON.stringify(seed))fail('ELS CRIATURES HAN CANVIAT EN UNA ALTRA PESTANYA. NO S’HA ACTIVAT EL FITXER.');
    await bound(h,raw,true);
   });
  });
 }
 async function open(seedReader){
  if(!supported())fail('OBRE EL NOSTRE UNIVERS EN CHROME PER RECUPERAR EL FITXER.');
  return once(async()=>{
   const [h]=await showOpenFilePicker({id:'univers-criatures',multiple:false,types:[{description:'Dibuixos d’El Nostre Univers',accept:{'application/json':['.json']}}]});
   if(!h)return;
   await locked(async()=>{
    const raw=await read(h),data=parse(raw);
    if(!active()&&seedReader().some(d=>!data.creatures.some(x=>eq(x,d))))fail('HI HA CRIATURES DEL NAVEGADOR QUE NO SÓN EN AQUEST FITXER. NO S’HA CANVIAT RES.');
    await bound(h,raw,true);
   });
  });
 }
 async function allow(){
  if(!handle)fail('Recupera el fitxer de criatures.');
  return once(async()=>{
   if(await handle.requestPermission({mode:'readwrite'})!=='granted')fail('No s’ha concedit el permís.');
   await bound(handle,await read(handle),true);
  });
 }
 async function mutate(fn){
  return once(()=>locked(async()=>{
   if(!handle||!writable||!record)fail('La criatura no s’ha desat. Recupera el fitxer o activa el permís.');
   let current;
   try{
    if(await handle.queryPermission({mode:'readwrite'})!=='granted')fail('Permís no concedit.');
    current=await read(handle);
   }catch{
    writable=false;
    fail('El fitxer ja no és accessible. Recupera’l o torna a donar permís. La criatura continua oberta.');
   }
   if(current!==last){writable=false;fail('EL FITXER HA CANVIAT. RECUPERA’L ABANS DE CONTINUAR.');}
   const creatures=fn(record.creatures.map(canonical));if(!creatures)return;
   const next={format,version:1,revision:record.revision+1,creatures},raw=JSON.stringify(next);parse(raw);
   try{await write(handle,raw);}catch{writable=false;fail('No s’ha pogut confirmar el canvi al fitxer. Recupera’l abans de continuar.');}
   record=next;last=raw;notifyChange();
  }));
 }
 // Expected state is captured by the editor; reject stale edits rather than overwrite them.
 function save(d,expected=null){
  if(!isCreature(d))fail('No s’ha pogut validar la criatura.');
  const next=canonical(d);
  return mutate(all=>{
   const i=all.findIndex(x=>x.id===next.id);
   if(i<0){if(expected)fail('La criatura ja no és al fitxer.');return [...all,next];}
   if(eq(all[i],next))return null;
   if(!expected||!eq(all[i],expected))fail('La criatura ha canviat. Torna-la a obrir abans d’editar-la.');
   all[i]=next;return all;
  });
 }
 function remove(id,expected){return mutate(all=>{
  const before=all.find(x=>x.id===id);if(!before)return null;
  if(!expected||!eq(before,expected))fail('La criatura ha canviat. Torna-la a obrir abans d’esborrar-la.');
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
if(typeof module!=='undefined')module.exports=makeUniversCriatures;
