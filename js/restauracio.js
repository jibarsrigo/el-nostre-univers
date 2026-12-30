'use strict';
// Còpia general v1. El rebut de control no conté imatges ni obre fitxers de Papà.
// Rebre l'esdeveniment complete d'IndexedDB no confirma l'escriptura de localStorage.
const Restauracio = (() => {
  const diari='nostre-restauracio-v1', comprovant='nostre-restauracio-verificada-v2';
  const db='nostre-restauracio-v2', taula='control', fila='pendent';
  const dibuixos='nostre-creacions-v3', vincle='univers-dibuixos-al-dispositiu-v1';
  const pany='univers-dibuixos-fitxer-v1', visites='nostre-restauracio-visita-v1';
  const id=k=>document.getElementById(k);
  const joc=id('app'), avís=id('restauracio'), continua=id('restauracio-segueix');
  let tancat=true, revisio=null, visita, canviEnCarregar=false;
  function mostra(text,estat='error'){
    tancat=true;
    revisio=null;
    joc.inert=true;
    avís.hidden=false;
    id('restauracio-text').textContent=text;
    continua.hidden=estat!=='llest'&&estat!=='pendent';
    continua.textContent=estat==='pendent'?'TORNA A OBRIR':'CONTINUA';
    id('restauracio-reintent').hidden=estat!=='error';
    id('restauracio-rescat').hidden=estat!=='error';
  }
  const pendent=()=>mostra('Papà, hi ha hagut un problema de lectura o de desament. No podem comprovar la recuperació. No esborris cap dada. Desa les dades de rescat i conserva la còpia original. Després, torna-ho a provar.');
  const conflicte=()=>mostra('Papà, hi ha canvis que no podem distingir de la recuperació. Hem aturat el joc. Desa les dades de rescat i demana ajuda. No esborris res.');
  const malmes=()=>mostra('Papà, no podem verificar el registre de recuperació. Conserva la còpia original i desa les dades de rescat. No esborris res.');
  const altre=()=>mostra('Les dades poden haver canviat en una altra pestanya. Torna a obrir el joc per comprovar-les.','pendent');
  function llegeix(k){
    const s=localStorage.getItem(k);
    if(s!==localStorage.getItem(k)||(s===null&&Object.keys(localStorage).includes(k)))throw Error('Lectura incerta');
    return s;
  }
  function comprova(k,valor){
    if(llegeix(k)!==valor)throw Error('Canvi inesperat');
  }
  function escriu(k,valor){
    if(valor===null)localStorage.removeItem(k);
    else localStorage.setItem(k,valor);
    comprova(k,valor);
  }
  function comprovaTot(valors){
    for(const [k,v] of Object.entries(valors))comprova(k,v);
  }
  function mateixVincle(claus){
    return !claus.includes(dibuixos)||(llegeix(vincle)===null&&!UniversDibuixos.active());
  }
  async function empremta(text){
    if(text===null)return null;
    const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function resum(valors){
    const hashes={};
    for(const [k,v] of Object.entries(valors))hashes[k]=await empremta(v);
    return hashes;
  }
  const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
  const testimoni=s=>s===null||typeof s==='string'&&/^[0-9a-f]{32}:[AB]$/.test(s);
  async function valid(r){
    if(!r||r.v!==2||typeof r.token!=='string'||!/^[0-9a-f]{32}$/.test(r.token)||
      !testimoni(r.previ)||!hash(r.diari)||!hash(r.sha)||!r.abans||!r.despres)return false;
    const {sha,...cos}=r, claus=Object.keys(r.abans);
    return claus.length>0&&igual(claus,Object.keys(r.despres))&&
      claus.every(k=>BACKUP_KEYS.includes(k)&&(r.abans[k]===null||hash(r.abans[k]))&&hash(r.despres[k]))&&
      claus.some(k=>r.abans[k]!==r.despres[k])&&await empremta(JSON.stringify(cos))===sha;
  }

  // Una única fila petita. Compareu dins la mateixa transacció abans de
  // substituir el rebut anterior. Cap escriptura tardana si l'obertura falla.
  function control(canvi){
    return new Promise((resolve,reject)=>{
      let cancel=false;
      const obre=indexedDB.open(db,1);
      obre.onblocked=()=>{cancel=true;reject(Error('Obertura blocada'))};
      obre.onerror=()=>reject(obre.error);
      obre.onupgradeneeded=()=>{
        if(cancel)obre.transaction.abort();
        else obre.result.createObjectStore(taula);
      };
      obre.onsuccess=()=>{
        const base=obre.result;
        if(cancel){base.close();return}
        let tx;
        try{
          tx=canvi?base.transaction(taula,'readwrite',{durability:'strict'}):base.transaction(taula,'readonly');
          if(canvi&&tx.durability!=='strict')throw Error('Cal una transacció estricta');
          const store=tx.objectStore(taula), peticio=store.get(fila);
          tx.onabort=()=>reject(tx.error||Error('No s’ha pogut desar el rebut'));
          tx.oncomplete=()=>resolve(peticio.result);
          if(canvi)peticio.onsuccess=()=>{
            try{
              if(!igual(peticio.result,canvi.antic)){tx.abort();return}
              if(canvi.nou===undefined)store.delete(fila);
              else store.put(canvi.nou,fila);
            }catch{tx.abort()}
          };
        }catch(error){try{tx?.abort()}catch{}reject(error)}
        finally{base.close()}
      };
    });
  }
  async function canvia(antic,nou){
    await control({antic,nou});
    if(!igual(await control(),nou))throw Error('No s’ha pogut rellegir el rebut');
  }
  const acceptat=(r,m)=>m===r.token+':A'||m===r.token+':B';

  // Només desfeim un prefix reconegut amb diari íntegre i sense acceptació.
  // L'ordre invers manté aquesta propietat si hi ha un segon tall.
  function desfes(raw,files,actual,n,previ){
    if(!mateixVincle(Object.keys(actual)))throw Error('Vincle canviat');
    comprovaTot(actual);
    for(let i=n-1;i>=0;i--){
      const {k,abans}=files[i];
      comprova(comprovant,previ);
      comprova(diari,raw);
      comprova(k,actual[k]);
      escriu(k,abans);
      actual[k]=abans;
    }
    comprovaTot(actual);
    comprova(comprovant,previ);
    comprova(diari,raw);
    escriu(diari,null);
  }
  async function dadesDiari(raw,r){
    if(await empremta(raw)!==r.diari)return null;
    const {v,files,fixes,token,sha}=JSON.parse(raw);
    if(v!==1||token!==r.token||!Array.isArray(files)||!files.length||
      sha!==await empremta(JSON.stringify({files,fixes,token})))return null;
    const canvis=Object.keys(r.abans).filter(k=>r.abans[k]!==r.despres[k]);
    if(!igual(canvis,files.map(f=>f.k)))return null;
    for(const f of files){
      if((typeof f.abans!=='string'&&f.abans!==null)||await empremta(f.abans)!==r.abans[f.k]||
        f.despres!==r.despres[f.k])return null;
    }
    return files;
  }
  async function recupera(r,raw){
    const actual={},claus=Object.keys(r.abans);
    if(!mateixVincle(claus))return conflicte();
    for(const k of claus)actual[k]=llegeix(k);
    const h=await resum(actual);
    let files;
    if(raw!==null){
      try{files=await dadesDiari(raw,r)}catch{return malmes()}
      if(!files)return malmes();
    }
    if(!igual(r,await control()))return conflicte();
    comprovaTot(actual);
    comprova(comprovant,r.previ);
    comprova(diari,raw);
    if(!mateixVincle(claus))return conflicte();
    const complet=igual(h,r.despres);
    if(files){
      if(claus.some(k=>r.abans[k]===r.despres[k]&&h[k]!==r.abans[k]))return conflicte();
      let n=0;
      for(const [i,{k}] of files.entries()){
        if(h[k]===r.abans[k])continue;
        if(i!==n||h[k]!==r.despres[k])return conflicte();
        n++;
      }
      if(complet)escriu(diari,null);
      else desfes(raw,files,actual,n,r.previ);
    }else if(!complet&&!igual(h,r.abans))return conflicte();
    // Sense diari no intentam reconstruir ni reintroduir mai cap creació.
    mostra(complet?'Les dades coincideixen amb el resultat previst en aquesta obertura. Conserva la còpia original.':
      'En tornar a obrir el joc hi ha les dades anteriors. La còpia no s’ha aplicat. Papà pot tornar-ho a provar amb l’original.','llest');
    revisio={r,actual,complet};
  }
  async function confirma(){
    if(!revisio){location.reload();return}
    const {r,actual,complet}=revisio;
    mostra('Tornam a comprovar les dades…','espera');
    try{
      await navigator.locks.request(pany,async()=>{
        if(!igual(r,await control())||!mateixVincle(Object.keys(actual)))return conflicte();
        comprovaTot(actual);
        comprova(diari,null);
        comprova(comprovant,r.previ);
        // El testimoni és posterior a la comprovació. El rebut estricte queda
        // en vigor fins a la propera operació, fins i tot després de recarregar.
        escriu(comprovant,r.token+(complet?':B':':A'));
        location.reload();
      });
    }catch{pendent()}
  }

  async function desa(abans,despres,vigent){
    const files=[],fixes={},claus=Object.keys(despres);
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    const entrada=await resum(abans),sortida=await resum(despres);
    for(const k of claus){
      if(abans[k]!==despres[k])files.push({k,abans:abans[k],despres:sortida[k]});
      else fixes[k]=sortida[k];
    }
    const dades={files,fixes,token};
    const raw=JSON.stringify({v:1,...dades,sha:await empremta(JSON.stringify(dades))});
    const antic=await control(),previ=llegeix(comprovant);
    if(antic===undefined?previ!==null:!await valid(antic)||!acceptat(antic,previ)){
      pendent();return {ok:false,reason:'pendent'};
    }
    const r={v:2,token,previ,abans:entrada,despres:sortida,diari:await empremta(raw)};
    r.sha=await empremta(JSON.stringify(r));
    function obstacle(held){
      if(held.filter(p=>p.name===visites).length>1)return 'pestanyes';
      if(tancat||!visita||!vigent()||!mateixVincle(claus))return 'canvi';
      if(llegeix(diari)!==null||llegeix(comprovant)!==previ)return 'pendent';
      try{comprovaTot(abans)}catch{return 'canvi'}
      return '';
    }
    const primera=obstacle((await navigator.locks.query()).held);
    if(primera){if(primera==='pendent')pendent();return {ok:false,reason:primera}}
    if(!files.length)return {ok:true,igual:true};
    try{
      await canvia(antic,r);
    }catch(error){
      try{
        if(igual(await control(),antic))return {ok:false,reason:error.name==='QuotaExceededError'?'espai':'rebut'};
      }catch{}
      pendent();return {ok:false,reason:'pendent'};
    }
    let iniciat=false;
    try{
      const motiu=obstacle((await navigator.locks.query()).held);
      if(motiu){
        await canvia(r,antic);
        if(motiu==='pendent')pendent();
        return {ok:false,reason:motiu};
      }
      escriu(diari,raw);
      comprovaTot(abans);
      for(const {k} of files){
        comprova(comprovant,previ);
        comprova(diari,raw);
        comprova(k,abans[k]);
        iniciat=true;
        escriu(k,despres[k]);
      }
      comprovaTot(despres);
      comprova(comprovant,previ);
      comprova(diari,raw);
      escriu(diari,null);
      return {ok:true};
    }catch(error){
      try{
        const ara=llegeix(diari);
        if(ara===null)comprovaTot(abans);
        else{
          if(ara!==raw)throw Error('Diari diferent');
          const actual={};
          for(const k of Object.keys(fixes)){comprova(k,abans[k]);actual[k]=abans[k]}
          let n=0;
          for(const [i,{k}] of files.entries()){
            const valor=actual[k]=llegeix(k);
            if(valor===abans[k])continue;
            if(i!==n||valor!==despres[k])throw Error('Conflicte');
            n++;
          }
          desfes(raw,files,actual,n,previ);
          comprovaTot(abans);
        }
        if(!iniciat)await canvia(r,antic);
        else mostra('No s’ha pogut completar el desament. Tornam a veure les dades anteriors. Conserva la còpia i torna a obrir el joc per comprovar-les.','pendent');
        return {ok:false,reason:error.name==='QuotaExceededError'?'espai':'escriptura'};
      }catch{
        pendent();
        return {ok:false,reason:'pendent'};
      }
    }
  }
  async function aplica(fn){
    if(tancat||!navigator.locks?.query||!window.crypto?.subtle||!visita)return {ok:false,reason:'suport'};
    return navigator.locks.request(pany,async()=>{
      if(tancat||llegeix(diari)!==null){pendent();return {ok:false,reason:'pendent'}}
      return fn();
    });
  }
  function avisa(text){
    mostra('APLICADA EN AQUESTA SESSIÓ. PENDENT DE COMPROVAR. '+text+
      ' Conserva la còpia original. Torna a obrir el joc per comprovar les dades.','pendent');
  }
  async function rescat(){
    if(typeof RACO_PAPA_CODE==='undefined'||(prompt('Papà, escriu el codi del teu racó.')||'').trim().toUpperCase()!==RACO_PAPA_CODE)return;
    try{
      const errors=[],actuals={};
      function llegir(k){try{return llegeix(k)}catch{errors.push(k);return null}}
      for(const k of BACKUP_KEYS)actuals[k]=llegir(k);
      const data={format:'rescat-manual-v1',diari:llegir(diari),actuals,comprovant:llegir(comprovant),errors};
      try{data.rebut=await control()??null}catch{errors.push('rebut')}
      if(errors.length>=BACKUP_KEYS.length+3)throw Error('Sense dades');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      a.download='rescat-privat-univers.json';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      mostra((errors.length?'Rescat parcial. Hi ha dades que no s’han pogut llegir. ':'')+
        'Comprova la descàrrega. Guarda el fitxer en privat amb la còpia original. No esborris res.');
    }catch{mostra('No s’han pogut llegir les dades de rescat. No esborris res. Torna-ho a provar.')}
  }
  function anuncia(){
    if(!navigator.locks)return;
    navigator.locks.request(visites,{mode:'shared'},()=>new Promise(resolve=>{visita=resolve})).catch(()=>{});
  }
  id('restauracio-rescat').onclick=rescat;
  continua.onclick=confirma;
  id('restauracio-reintent').onclick=()=>location.reload();
  anuncia();
  let inici;
  try{inici=llegeix(comprovant);canviEnCarregar=llegeix(diari)!==null}catch{canviEnCarregar=true}
  window.addEventListener('storage',e=>{
    if(e.storageArea!==localStorage||![diari,comprovant,null].includes(e.key))return;
    canviEnCarregar=true;
    if(!tancat)altre();
  });
  window.addEventListener('pagehide',()=>{visita?.();visita=null});
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    anuncia();
    if(!tancat)location.reload();
  });
  async function inicia(){
    try{
      const arrenca=async()=>{
        const r=await control(),raw=llegeix(diari),marca=llegeix(comprovant);
        if(r===undefined){
          if(raw!==null||marca!==null)return malmes();
        }else{
          if(!window.crypto?.subtle||!navigator.locks)return pendent();
          if(!await valid(r))return malmes();
          if(!acceptat(r,marca)){
            if(marca!==r.previ)return conflicte();
            mostra('Comprovam la recuperació. Espera un moment…','espera');
            await UniversDibuixos.ready;
            return recupera(r,raw);
          }
          if(raw!==null)return conflicte();
        }
        if(canviEnCarregar||marca!==inici)return altre();
        avís.hidden=true;joc.inert=false;tancat=false;
      };
      if(navigator.locks)await navigator.locks.request(pany,arrenca);
      else await arrenca();
    }catch{pendent()}
  }
  document.addEventListener('DOMContentLoaded',inicia,{once:true});
  return Object.freeze({aplica,desa,llegeix,avisa,disponible:()=>!tancat&&llegeix(diari)===null});
})();
