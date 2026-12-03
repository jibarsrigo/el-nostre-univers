'use strict';
/* EL TRADUCTOR MÀGIC — integració biblioteca (hotspot book) */
const TRADUCTOR_BANC_URL='data/traductor-magic-banc.json';

if(!jocs.traductor){
  jocs.traductor={data:null,load:null,mountGen:0};
}

function ensureTraductor(cb){
  const t=jocs.traductor;
  if(t.data)return cb();
  if(t.load){t.load.then(cb);return}
  t.load=fetch(TRADUCTOR_BANC_URL).then(r=>r.json()).then(d=>{t.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR EL TRADUCTOR');cb()});
}

function tmF2Wrap(stage,actions){
  const bib=`background-image:linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${IMG('biblioteca')}');background-size:cover;background-position:center`;
  return `<div class="f2-scene f2-scene--traductor" style="${bib}">${topbar(state.place)}<div class="f2-window f2-window--traductor"><div class="f2-illustrated f2-illustrated--traductor">${stage}</div><div class="f2-actions f2-actions--traductor">${actions}</div></div></div>`;
}

function tmLeaveToLibrary(){
  if(typeof TraductorMagic!=='undefined'&&TraductorMagic.loadPersist){
    const tmPersist=TraductorMagic.loadPersist();
    if(tmPersist.partida){
      tmPersist.partida=null;
      TraductorMagic.savePersist(tmPersist);
    }
  }
  jocs.traductor.mountGen+=1;
  leaveTo('library');
}

function jocsTraductorMagicScene(){
  if(!jocs.traductor.data){
    ensureTraductor(()=>{if(state.place==='jocsTraductorMagic')render()});
    return tmF2Wrap('<p class="conte-wait">CARREGANT...</p>','');
  }
  const gen=jocs.traductor.mountGen;
  return tmF2Wrap(`<div id="tm-mount" class="tm-mount" data-tm-gen="${gen}"></div>`,'');
}

function tmMount(){
  if(state.place!=='jocsTraductorMagic'||!jocs.traductor.data||typeof TraductorMagic==='undefined')return;
  const root=app.querySelector('#tm-mount');
  if(!root||root.dataset.tmReady==='1')return;
  root.dataset.tmReady='1';
  TraductorMagic.init(root,jocs.traductor.data,{resolveAsset:p=>p});
}

const hotspotTraductor=hotspot;
hotspot=function(id){
  if(state.place==='library'&&id==='book'){
    remember('book');
    ensureTraductor(()=>go('jocsTraductorMagic'));
    return;
  }
  return hotspotTraductor(id);
};

Object.assign(SCENES,{jocsTraductorMagic:jocsTraductorMagicScene});

const actionTraductor=action;
action=function(id){
  switch(id){
  case'traductor-library':
    tmLeaveToLibrary();
    return;
  }
  return actionTraductor(id);
};

const backTraductor=back;
back=function(){
  if(state.place==='jocsTraductorMagic'){tmLeaveToLibrary();return}
  return backTraductor();
};

const renderTraductor=render;
render=function(){renderTraductor();tmMount()};