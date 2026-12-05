const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root={innerHTML:'',querySelectorAll(){return []},querySelector(){return null}};
const store=new Map(),makeNode=()=>({className:'',style:{},textContent:'',append(){},remove(){},setAttribute(){},addEventListener(){},dataset:{}});
const bmJSON=()=>JSON.parse(fs.readFileSync('data/bola-magica.json','utf8'));
const bmImg=p=>'imagenes/'+p+'.webp';
const bmSceneAssets=(s)=>{
  const paths=[];
  const push=v=>{if(typeof v==='string'&&v)paths.push(v)};
  Object.values(s.assets||{}).forEach(push);
  return paths;
};
const fetchMock=u=>{
  const s=String(u);
  return Promise.resolve({ok:true,json:()=>Promise.resolve(s.includes('bola-magica')?bmJSON():{})});
};
const body={append(){},querySelector(){return null},remove(){},classList:{toggle(){}}};
const ctx=vm.createContext({
  document:{getElementById:()=>root,body,addEventListener(){},fullscreenEnabled:false,fullscreenElement:null,querySelector(){return null},createElement:makeNode},
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  fetch:fetchMock,
  window:{devicePixelRatio:1},
  ResizeObserver:class{observe(){}},
  setTimeout(cb,ms){if(ms>=5000)return;cb()},
  clearTimeout(){},
  Promise,Math,JSON,String,Number,Array,Object,Error,Image:class{set src(_){if(this.onload)this.onload()}},
  console,
});
function run(s){return vm.runInContext(s,ctx)}
run(fs.readFileSync('js/app.js','utf8'));
run(fs.readFileSync('js/fase2.js','utf8'));
run(fs.readFileSync('js/jocs.js','utf8'));
run(fs.readFileSync('js/bola-magica.js','utf8'));
run(`NAV_PARENT.orb;`); /* orb parent tower */
assert.equal(run('NAV_PARENT.bolaMagicaPrep'),'tower');
assert.equal(run('NAV_PARENT.bolaMagicaHub'),'tower');
assert.equal(run('NAV_PARENT.bolaAmaga'),'bolaMagicaHub');
run(`go('tower');state.history=[];render()`);
run(`bm.data=${JSON.stringify(bmJSON())};bm.ready=true;`);
run(`hotspot('orb')`);
assert.equal(run('state.place'),'bolaMagicaPrep','orb → prep');
run('render()');
assert(root.innerHTML.includes('dif-ready-card')&&root.innerHTML.includes('bm-prep-begin'));
assert(root.innerHTML.includes('rosset-detectiu-investigant.webp'),'prep Rosset');
run(`action('bm-prep-begin');render()`);
assert.equal(run('state.place'),'bolaMagicaHub','prep → hub');
assert(root.innerHTML.includes('LA BOLA MÀGICA')&&root.innerHTML.includes('TRIA UN JOC IMPOSSIBLE'));
const hubBg=bmJSON().hub?.bg||'torre';
const hubBgFile=bmImg(hubBg);
assert(fs.existsSync(hubBgFile),'hub bg file: '+hubBgFile);
assert(root.innerHTML.includes('bola-hub-interior.webp'),'hub uses interior bg');
assert(root.innerHTML.includes('QUÈ S\'AMAGA?')&&root.innerHTML.includes('bm-mode-amaga'));
assert(root.innerHTML.includes('bola-hub-placa-amaga.webp'),'hub amaga thumb');
Object.entries(bmJSON().scenes).forEach(([id,s])=>{
  if(s.playable!==true)return;
  bmSceneAssets(s).forEach(p=>assert(fs.existsSync(p),`playable ${id}: ${p}`));
});
const midaOn=Object.values(bmJSON().scenes).some((s)=>s.mode==='mida'&&s.playable===true);
assert(midaOn===root.innerHTML.includes('bm-mode-mida'),'mida hub card matches playable mida scenes');
const bmModeOk=(mode)=>run(`Object.values(bm.data.scenes).some((s)=>s.mode==='${mode}'&&s.playable===true)`);
if(!bmModeOk('inreves'))assert(!root.innerHTML.includes('bm-mode-inreves'),'inreves hidden without playable');
if(!bmModeOk('disbarats'))assert(!root.innerHTML.includes('bm-mode-disbarats'),'disbarats hidden without playable');
assert.equal(run('state.unlocked.crystal'),true,'remember crystal on prep');
run(`action('bm-mode-amaga');render()`);
assert.equal(run('state.place'),'bolaAmaga');
assert(root.innerHTML.includes('bm-fog-canvas')&&root.innerHTML.includes('FREGA LA BOIRA MÀGICA'));
assert(root.innerHTML.includes('amaga-bosc-bolets-base.webp'));
const basePath='imagenes/bola-magica/amaga-bosc-bolets-base.webp';
assert(fs.existsSync(basePath),'placeholder base exists');
run(`bm.phase='invite';bm.mode='amaga';render()`);
assert(root.innerHTML.includes('TOCA EL CARAGOL')&&root.innerHTML.includes('data-bm-hotspot'));
run(`bm.phase='react';render()`);
assert(root.innerHTML.includes('amaga-bosc-bolets-resultat.webp'));
run(`action('bm-exit-hub');action('bm-mode-mida');render()`);
assert.equal(run('state.place'),'bolaMida');
assert(root.innerHTML.includes('mida-jardi-cargol-base.webp')||root.innerHTML.includes('mida-bosc-maduixa-base.webp'));
run(`action('bm-mida-gran');render()`);
assert(root.innerHTML.includes('gran.webp'));
run(`bm.phase='outro';render()`);
assert(root.innerHTML.includes('SEGÜENT ESCENA')||root.innerHTML.includes('UN ALTRE COP'));
console.log('checks_bola_magica.cjs OK');