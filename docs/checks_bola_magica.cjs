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
assert(root.innerHTML.includes('bm-prep-orb-crop'),'prep: torre orb crop');
assert(!root.innerHTML.includes('bm-prep-demo'),'prep: no demo overlay');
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
const amagaFogCopy=bmJSON().copy?.amagaFog||'FREGA LA BOIRA MÀGICA!';
assert(root.innerHTML.includes('bm-fog-canvas')&&root.innerHTML.includes(amagaFogCopy));
const amagaLiterals=[
  ['amaga-bosc-bolets','UN CARAGOL AMB UNA CASA!','TOCA EL CARAGOL!','QUINA CASETA MÉS MÀGICA!'],
  ['amaga-cel-castell','UN CASTELL QUE VOLA!','TOCA LA PORTA!','ARA VOLA AMB MOLTA MÀGIA!'],
  ['amaga-interior-tassa-drac','HI HA UN DRAC DINS LA TASSA!','TOCA EL DRAC!','QUIN DRACET MÉS SIMPÀTIC!'],
  ['amaga-jardi-criatura',"QUÈ S'AMAGA DINS LA FLOR?",'TOCA LA CRIATURA!','QUINA SORPRESA, EN ROSSET!'],
];
amagaLiterals.forEach(([id,base,invite,outro])=>{
  const sc=bmJSON().scenes[id];
  assert.equal(sc.copy.base,base,`${id} base JSON`);
  assert.equal(sc.copy.invite,invite,`${id} invite JSON`);
  assert.equal(sc.copy.outro,outro,`${id} outro JSON`);
});
assert.equal(amagaFogCopy,'FREGA LA BOIRA MÀGICA!','amagaFog JSON');
assert(root.innerHTML.includes('amaga-bosc-bolets-base.webp'));
const basePath='imagenes/bola-magica/amaga-bosc-bolets-base.webp';
assert(fs.existsSync(basePath),'placeholder base exists');
assert(!root.innerHTML.includes('MIRA! LA BOIRA'),'amaga: no clearing copy');
run(`bm.phase='base';bm.mode='amaga';render()`);
assert(root.innerHTML.includes('UN CARAGOL AMB UNA CASA!')&&root.innerHTML.includes('data-bm-cartela'));
assert(root.innerHTML.includes('bm-cartela--advance'),'amaga discover: › cartela');
assert(!root.innerHTML.includes('bm-fog-canvas'),'amaga base: fog canvas gone');
run(`bmAmagaAdvance();render()`);
assert.equal(run('bm.phase'),'invite','amaga cartela → invite');
assert(root.innerHTML.includes('TOCA EL CARAGOL')&&root.innerHTML.includes('data-bm-hotspot'));
assert(!root.innerHTML.includes('bm-exit-hub'),'amaga play: no ← LA BOLA');
run(`bm.phase='react';render()`);
assert(root.innerHTML.includes('amaga-bosc-bolets-resultat.webp'));
assert(root.innerHTML.includes('QUINA CASETA MÉS MÀGICA!'),'amaga react: outro cartela text');
assert(root.innerHTML.includes('bm-cartela--slot'),'amaga react: cartela below stage');
assert(!root.innerHTML.match(/bm-stage[^>]*>[\s\S]*data-bm-cartela/),'amaga: no cartela inside stage');
assert(root.innerHTML.includes('UN ALTRE COP?'),'amaga react: replay row');
assert(root.innerHTML.includes('bm-another'),'amaga react: SEGÜENT ›');
assert(!root.innerHTML.includes('bm-amaga-outro'),'amaga: no bm-amaga-outro');
assert(!root.innerHTML.includes('bm-cartela-arrow'),'amaga react: no › on final cartela');
const amagaOutros=[
  ['amaga-bosc-bolets','QUINA CASETA MÉS MÀGICA!'],
  ['amaga-cel-castell','ARA VOLA AMB MOLTA MÀGIA!'],
  ['amaga-interior-tassa-drac','QUIN DRACET MÉS SIMPÀTIC!'],
  ['amaga-jardi-criatura','QUINA SORPRESA, EN ROSSET!'],
];
amagaOutros.forEach(([id,text])=>{
  run(`bm.sceneId='${id}';bm.phase='react';bm.mode='amaga';render()`);
  assert(root.innerHTML.includes(text),`amaga outro ${id}`);
});
run(`go('bolaMagicaHub');action('bm-mode-mida');render()`);
assert.equal(run('state.place'),'bolaMida');
assert(root.innerHTML.includes('mida-jardi-cargol-base.webp')||root.innerHTML.includes('mida-bosc-maduixa-base.webp'));
assert(root.innerHTML.includes('bm-mida-normal'),'mida toolbar NORMAL');
assert(root.innerHTML.includes('bm-mida-seguent'),'mida toolbar SEGÜENT › slot');
assert(root.innerHTML.includes('CANVIA\'M DE MIDA!'),'mida intro copy');
const midaStageChunk=(root.innerHTML.split('data-bm-mode="mida"')[1]||'').split('bm-mida-btns')[0]||'';
assert(!midaStageChunk.includes('bm-cartela'),'mida: no cartela inside stage');
assert(root.innerHTML.includes('bm-cartela--slot'),'mida: cartela in f2-story');
assert(!root.innerHTML.includes('TINY TINY'),'mida: no obsolete TINY copy');
assert(!root.innerHTML.includes('bm-exit-hub'),'mida play: no ← LA BOLA');
assert(root.innerHTML.includes('bm-mida-btn--locked')||root.innerHTML.includes(' disabled'),'mida: SEGÜENT locked initially');
run(`action('bm-mida-petit');render()`);
assert(root.innerHTML.includes('bm-mida-petit')||run('bm.mida.sawPetit')===true);
run(`action('bm-mida-gran');render()`);
assert(root.innerHTML.includes('QUINA MADUIXA MÉS GROSSA!')||root.innerHTML.includes('MÉS GROS'),'mida gran copy');
assert(!root.innerHTML.includes('bm-mida-btn--locked'),'mida: SEGÜENT unlocked after petit+gran');
run(`action('bm-mida-normal');render()`);
assert(root.innerHTML.includes('ARA ÉS COM ABANS!'),'mida normal restore copy');
const inrevesIds=Object.entries(bmJSON().scenes)
  .filter(([,s])=>s.mode==='inreves'&&s.playable===true)
  .sort((a,b)=>(a[1].sequence||99)-(b[1].sequence||99))
  .map(([id])=>id);
assert.equal(inrevesIds.length,4,'inreves: 4 playable scenes');
run(`go('bolaMagicaHub');action('bm-mode-inreves');render()`);
assert.equal(run('state.place'),'bolaInreves');
assert.equal(run('bm.sceneId'),inrevesIds[0],'inreves starts habitació');
assert(root.innerHTML.includes('inreves-interior-habitacio-normal.webp'));
assert(root.innerHTML.includes('CAPGIRAM L\'HABITACIÓ?'));
assert(root.innerHTML.includes('bm-inreves-capgirem')&&root.innerHTML.includes('bm-inreves-normal'));
assert(root.innerHTML.includes('bm-inreves-seguent'),'inreves: SEGÜENT slot reserved');
assert(root.innerHTML.includes('bm-mida-btn--locked')||root.innerHTML.includes(' disabled'),'inreves: SEGÜENT locked initially');
assert(!root.innerHTML.includes('bm-exit-hub'),'inreves play: no ← LA BOLA');
run(`action('bm-inreves-capgirem');render()`);
assert(root.innerHTML.includes('class="bm-stage-img bm-inreves-img--invertit"'));
assert(root.innerHTML.includes('bm-stage-img--off'));
assert(root.innerHTML.includes('inreves-interior-habitacio-invertit.webp'));
assert(root.innerHTML.includes('TOT PENJA DEL SOSTRE!'));
assert(!root.innerHTML.includes('bm-mida-btn--locked'),'inreves: SEGÜENT unlocked after flip');
run(`action('bm-inreves-normal');render()`);
assert(root.innerHTML.includes('TOT TORNA A SER COM ABANS!'));
assert(root.innerHTML.includes('inreves-interior-habitacio-normal.webp'));
run(`action('bm-inreves-capgirem');action('bm-inreves-seguent');render()`);
assert.equal(run('bm.sceneId'),inrevesIds[1],'inreves scene 2');
assert.equal(run('bm.inreves.flipped'),false,'inreves: reset flip on scene change');
assert.equal(run('bm.inreves.sawInvertit'),false,'inreves: reset següent lock on scene change');
assert(root.innerHTML.includes('I SI CAPGIRAM EL CEL?'));
run(`action('bm-inreves-capgirem');render()`);
assert(root.innerHTML.includes('QUIN CEL MÉS ESTRANY!'));
run(`action('bm-inreves-seguent');render()`);
assert.equal(run('bm.sceneId'),inrevesIds[2]);
run(`action('bm-inreves-capgirem');action('bm-inreves-seguent');render()`);
assert.equal(run('bm.sceneId'),inrevesIds[3],'inreves scene 4 berenar');
run(`action('bm-inreves-capgirem');action('bm-inreves-seguent');render()`);
assert.equal(run('bm.sceneId'),inrevesIds[0],'inreves: 4th següent cycles to scene 1');
assert.equal(run('bm.phase'),'play','inreves: no empty outro screen');
assert(!root.innerHTML.includes('HAS CAPGITRAT TOT EL MÓN!'),'inreves: no global outro copy');
assert(root.innerHTML.includes('CAPGIRAM L\'HABITACIÓ?'));
run(`action('bm-replay');render()`);
assert.equal(run('bm.sceneId'),inrevesIds[0],'inreves replay from scene 1');
assert.equal(run('bm.phase'),'play');
const disIds=Object.entries(bmJSON().scenes)
  .filter(([,s])=>s.mode==='disbarats'&&s.playable===true)
  .sort((a,b)=>(a[1].sequence||99)-(b[1].sequence||99))
  .map(([id])=>id);
assert.equal(disIds.length,3,'disbarats: 3 playable scenes');
run(`go('bolaMagicaHub');action('bm-mode-disbarats');render()`);
assert.equal(run('state.place'),'bolaDisbarats');
assert.equal(run('bm.sceneId'),disIds[0]);
const disNuvol=bmJSON().scenes['disbarat-1-nuvol-tassa']?.objects?.find(o=>o.id==='nuvol');
assert.equal(disNuvol?.x,34,'disbarats nuvol x');
assert(root.innerHTML.includes('disbarat-1-obj-nuvol.webp'),'disbarats: object img visible');
assert(root.innerHTML.includes('disbarat-1-obj-tassa.webp'));
assert(root.innerHTML.includes('QUIN DISBARAT FARÀS?'));
assert(!root.innerHTML.includes('bm-exit-hub'),'disbarats pick: no ← LA BOLA');
assert(!root.innerHTML.includes('MIRA!'),'disbarats: no MIRA step');
run(`bm.disbarats.picked=['nuvol'];render()`);
assert(root.innerHTML.includes('bm-disbarat-pick--on'));
run(`bm.disbarats.picked=['tassa','nuvol'];bm.phase='result';render()`);
assert(root.innerHTML.includes('disbarat-1-resultat-tassa-pluja.webp'));
assert(root.innerHTML.includes('PLUJA DINS LA TASSA!'));
assert(root.innerHTML.includes('bm-disbarats-seguent'));
assert(root.innerHTML.includes('UN ALTRE COP?'));
run(`action('bm-replay');render()`);
assert.equal(run('bm.disbarats.picked.length'),0,'disbarats replay clears picks');
assert.equal(run('bm.phase'),'pick');
run(`bm.disbarats.picked=['nuvol','tassa'];bm.phase='result';render()`);
run(`action('bm-disbarats-seguent');render()`);
assert.equal(run('bm.sceneId'),disIds[1]);
assert(root.innerHTML.includes('disbarat-2-obj-bolet.webp'));
run(`bm.disbarats.picked=['sabata','bolet'];bm.phase='result';render()`);
assert(root.innerHTML.includes('QUINA SABATA MÉS ESTRANYA!'));
run(`action('bm-disbarats-seguent');render()`);
assert.equal(run('bm.sceneId'),disIds[2]);
run(`bm.disbarats.picked=['globus','peix'];bm.phase='result';render()`);
assert(root.innerHTML.includes('UN PEIX QUE VOLA!'));
run(`action('bm-disbarats-seguent');render()`);
assert.equal(run('bm.sceneId'),disIds[0],'disbarats: scene 3 SEGÜENT → scene 1 (no outro)');
assert.equal(run('bm.phase'),'pick','disbarats: no global outro screen');
assert(root.innerHTML.includes('QUIN DISBARAT FARÀS?'));
assert(!root.innerHTML.includes('QUINS DISBARATS MÉS DIVERTITS!'),'disbarats: no complete outro copy');
console.log('checks_bola_magica.cjs OK');