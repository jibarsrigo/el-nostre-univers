'use strict';
/* LLEGIR FA MÀGIA v2 — motor producció (integrat biblioteca) */
const MM_LM_UI = 'imagenes/jocs-monstre/ui/';
const MM_LM_DATA_URL = 'data/monstre-menja.json?v=monstre02';
const MM_LM_DEMANDES_URL = 'data/demandes-llegir-magia-v1.json?v=monstre02';
const MM_LM_REACTIONS_URL = 'data/monstre-menja-reaccions-prototip.json';
const MM_LM_LAYOUT_URL = 'data/monstre-menja-layout.json';
function mmLmAsset(name){return MM_LM_UI + name;}
function mmLmRepoUrl(rel){
  if(!rel)return '';
  const s=String(rel).replace(/^\//,'');
  if(/^https?:\/\//i.test(s))return s;
  return s;
}

const FLY_MS = 460;
const CHEW_MS = 350;
const REACTION_MS = 1450;
const REACTION_MS_FASTIC = 1650;
const WRONG_SHAKE_MS = 420;
const MM_LM_STENCH_OVERLAY = {
  fitxer: 'imagenes/jocs-monstre/monstret-acc-nuvolet-olor.webp',
  mode: 'overlay',
  clau: 'nuvolet-olor',
  ancoratgePct: { x: 60, y: 24 },
};
function accessoryHasStench(acc) {
  const f = String(acc?.fitxer || '').toLowerCase();
  return f.includes('nuvolet-olor') || f.includes('fum-nasal');
}
function ensureFasticStenchAccessories(react) {
  if (!react || react.postura !== 'fastic') return;
  if (!Array.isArray(react.accessoris)) react.accessoris = [];
  if (react.accessoris.some(accessoryHasStench)) return;
  react.accessoris = [MM_LM_STENCH_OVERLAY, ...react.accessoris];
}
function reactionDurationMs(postura) {
  return postura === 'fastic' ? REACTION_MS_FASTIC : REACTION_MS;
}
let mmLmGameTimers = [], mmLmEpoch = 0, mmLmFx = null;
const MM_PARTY_IDS=['menja-07','D-029','D-030'];
const MM_PARTY_TEXT=[
 'QUÈ DU UN REI DAMUNT EL CAP?',
 'ARA VULL UN DOLÇ QUE COMENCI PER P I ACABI EN ET!',
 'VULL UNA COSA DE FESTA QUE COMENCI PER C I CAIGUI COM LA PLUJA!'
];
const MM_PARTY_HINT=['UNA COSA DAURADA QUE ES POSA AL CAP.','ÉS UN DOLÇ PETIT.','SÓN PAPERETS DE COLORS.'];
const MM_FX={'aneguet-de-goma':'nadal/audio/fx-duck.mp3','bombolla':'nadal/audio/fx-bubble.mp3','confeti':'nadal/audio/fx-collect.mp3','pastisset':'nadal/audio/fx-cake.mp3'};
const MM_REACTION_EXCL={"clau":"CLINC! A OBRIR PORTES!","barret":"ARA SOM UN MAG!","ulleres":"ARA HO VEIG TOT!","flors":"MMM, QUINA OLOR!","cor":"BUM-BUM!","lluna":"BONA NIT!","roda":"RODA QUE RODA!","coet":"FIIIIU! CAP AL CEL!","barca":"XAP-XAP!","vela":"BUFA, VENT!","bufanda":"ARA NO TENC FRED!","bandera":"FLAP-FLAP!","cristall":"QUINA LLUM!","caragol":"A POC A POC!","vareta":"ABRACADABRA!","carabassa":"PUM! QUINA CARABASSA!","lletuga":"CRIC-CRAC!",'drac':'XFFFF!','gat':'MIAU!','ploma':'ATXÍS!','aneguet-de-goma':'QUAC, QUAC!','olla':'XUP-XUP!','cullera':'CLINC!','pastanaga':'CRIC-CRAC!','llimona':'AI, AI!','sabata':'PUAF!','bombolla':'PLOP!','confeti':'VISCA!','corona':'MIRA QUINA CORONA!','pastisset':'MMMM!'};
const MM_SYLLABLES={"clau":"CLAU","barret":"BAR·RET","ulleres":"U·LLE·RES","flors":"FLORS","cor":"COR","lluna":"LLU·NA","roda":"RO·DA","coet":"CO·ET","barca":"BAR·CA","vela":"VE·LA","bufanda":"BU·FAN·DA","bandera":"BAN·DE·RA","cristall":"CRIS·TALL","caragol":"CA·RA·GOL","vareta":"VA·RE·TA","carabassa":"CA·RA·BAS·SA","lletuga":"LLE·TU·GA",niu:'NIU',fum:'FUM',gat:'GAT',drac:'DRAC',llac:'LLAÇ',mitjo:'MIT·JÓ',clauer:'CLAU·ER',cervol:'CÉR·VOL',bolet:'BO·LET',mussol:'MUS·SOL',olla:'O·LLA',mapa:'MA·PA',fulla:'FU·LLA',tassa:'TAS·SA',ploma:'PLO·MA',corona:'CO·RO·NA',sabata:'SA·BA·TA',pilota:'PI·LO·TA',taronja:'TA·RON·JA',cullera:'CU·LLE·RA',bombeta:'BOM·BE·TA',estrella:'ES·TRE·LLA',pastanaga:'PAS·TA·NA·GA','aneguet-de-goma':'A·NE·GUET\nDE GO·MA',candelabre:'CAN·DE·LA·BRE',magdalena:'MAG·DA·LE·NA',pastisset:'PAS·TIS·SET',conill:'CO·NILL',llibre:'LLI·BRE',paper:'PA·PER',fanalet:'FA·NA·LET',tapis:'TA·PÍS',llimona:'LLI·MO·NA',bombolla:'BOM·BO·LLA',confeti:'CON·FE·TI'};
let mmLmAudioCtx=null, mmLmAudioNodes=new Set(), mmLmNoise=null;
const MM_SOUND_GROUPS={
 gat:'cat',drac:'fire',bolet:'thump',mussol:'owl',olla:'boil',mapa:'paper',fulla:'flutter',tassa:'glass',ploma:'sneeze',
 corona:'magic',sabata:'foot',pilota:'bounce',taronja:'water',cullera:'metal',bombeta:'spark',estrella:'dream',pastanaga:'crunch',
 'aneguet-de-goma':'duck',candelabre:'spark',clauer:'metal',llac:'cloth',magdalena:'crunch',mitjo:'cloth',pastisset:'sweet',
 conill:'bounce',cervol:'foot',llibre:'paper',paper:'paper',fanalet:'spark',niu:'bird',tapis:'cloth',llimona:'sour',bombolla:'pop',confeti:'party',fum:'wind',

"clau":"metal","barret":"magic","ulleres":"glass","flors":"flutter","cor":"heart","lluna":"dream","roda":"roll","coet":"rocket","barca":"water","vela":"wind","bufanda":"cloth","bandera":"flutter","cristall":"glass","caragol":"slide","vareta":"magic","carabassa":"thump","lletuga":"crunch"
};
function mmLmUnlockAudio(){
 if(!mmLmState.soundEnabled)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  if(!mmLmAudioCtx){mmLmAudioCtx=new AC();const b=mmLmAudioCtx.createBuffer(1,mmLmAudioCtx.sampleRate,mmLmAudioCtx.sampleRate);const a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;mmLmNoise=b;}
  if(mmLmAudioCtx.state==='suspended')mmLmAudioCtx.resume().catch(()=>{});
 }catch{}
}
function mmLmStopFx(){
 if(mmLmFx){try{mmLmFx.pause();mmLmFx.currentTime=0}catch{}mmLmFx=null;}
 for(const n of mmLmAudioNodes){try{n.stop()}catch{}}mmLmAudioNodes.clear();
}
function mmLmTone(f1,f2,start,dur,vol=.09,type='sine'){
 const c=mmLmAudioCtx;if(!c||!mmLmState.soundEnabled||c.state==='closed')return;const t=c.currentTime+start;
 const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(30,f1),t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*1.6,t+Math.min(.018,dur*.22));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(c.destination);mmLmAudioNodes.add(o);o.onended=()=>{mmLmAudioNodes.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+dur+.015);
}
function mmLmRustle(freq,start,dur,vol=.055,kind='bandpass',endFreq=freq){
 const c=mmLmAudioCtx;if(!c||!mmLmNoise||!mmLmState.soundEnabled||c.state==='closed')return;const t=c.currentTime+start;
 const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=mmLmNoise;f.type=kind;f.Q.value=1.1;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,endFreq),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*2.7,t+Math.min(.025,dur*.24));g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f);f.connect(g);g.connect(c.destination);
 mmLmAudioNodes.add(n);n.onended=()=>{mmLmAudioNodes.delete(n);n.disconnect();f.disconnect();g.disconnect()};n.start(t,Math.random()*.15);n.stop(t+dur+.015);
}
function mmLmCue(kind,id='',ok=true){
 if(!mmLmState.soundEnabled)return;mmLmUnlockAudio();if(!mmLmAudioCtx)return;
 try{
 const hash=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0),p=1+(hash%7-3)*.035;
 const T=(a,b,s,d,v=.085,k='sine')=>mmLmTone(a*p,b*p,s,d,v,k),N=mmLmRustle;
 if(kind==='feed'){N(1050,0,.24,.065,'bandpass',370);T(780,220,0,.19,.055);return;}
 if(kind==='chew'){for(let i=0;i<2;i++){N(690,i*.12,.09,.11,'lowpass',300);T(145,82,i*.12,.09,.06,'triangle');}return;}
 if(kind==='hint'){N(1900,0,.11,.04);T(550,750,.03,.13,.04);return;}
 if(kind==='near'){T(480,760,0,.10,.045);return;}
 // Each reaction has a characteristic timbre, not a generic success beep.
 switch(kind){
 case 'cat':T(530,250,0,.48,.12,'triangle');T(800,390,.015,.42,.045);break;
 case 'owl':T(360,270,0,.19,.11);T(350,255,.26,.23,.10);break;
 case 'fire':N(480,0,.48,.10,'lowpass',180);T(160,70,0,.36,.065,'triangle');break;
 case 'boil':for(let i=0;i<6;i++)T(230+i*34,95,i*.065,.075,.09);N(400,0,.35,.04);break;
 case 'water':for(let i=0;i<4;i++){T(550-i*72,180,i*.10,.11,.09);N(1000,i*.10,.08,.04,'bandpass',400);}break;
 case 'paper':case 'cloth':case 'flutter':for(let i=0;i<3;i++)N(kind==='cloth'?550:2100,i*.08,.14,.08,'bandpass',kind==='cloth'?300:900);if(kind==='flutter')T(700,850,.12,.19,.035);break;
 case 'wind':N(550,0,.50,.10,'bandpass',1400);break;
 case 'glass':case 'metal':T(kind==='metal'?1250:1050,kind==='metal'?1180:1040,0,.26,.10);T(1850,1730,.035,.23,.045);T(720,700,.14,.28,.05);break;
 case 'sneeze':N(1700,0,.12,.08,'bandpass',2200);N(2400,.16,.22,.11,'bandpass',600);T(330,125,.16,.23,.09,'triangle');break;
 case 'foot':case 'thump':for(let i=0;i<(kind==='foot'?2:1);i++){N(240,i*.18,.13,.10,'lowpass',110);T(115,50,i*.18,.14,.1,'triangle');}break;
 case 'bounce':case 'roll':for(let i=0;i<3;i++)T(220+i*70,90+i*55,i*.13,.14-i*.025,.10-i*.02,'triangle');break;
 case 'rocket':N(450,0,.52,.09,'bandpass',1850);T(150,920,0,.46,.075,'triangle');break;
 case 'spark':case 'magic':case 'dream':case 'sweet':{const seq=kind==='dream'?[660,550,440]:kind==='sweet'?[410,520,660]:kind==='spark'?[880,1320,1040]:[523,659,784,1047];seq.forEach((f,i)=>T(f,f*.99,i*.115,.28,.06));break;}
 case 'crunch':for(let i=0;i<4;i++){N(2600-i*250,i*.085,.085,.12,'bandpass',700);T(130,70,i*.085,.06,.04,'triangle');}break;
 case 'duck':T(270,180,0,.18,.10,'sawtooth');T(310,180,.23,.16,.08,'triangle');break;
 case 'pop':T(630,150,0,.085,.13);N(1600,.025,.07,.07);break;
 case 'bird':for(let i=0;i<3;i++)T(1300+i*120,900+i*120,i*.13,.13,.08);break;
 case 'sour':T(500,180,0,.22,.11,'triangle');T(180,285,.23,.18,.06,'triangle');break;
 case 'party':for(let i=0;i<4;i++){N(2000,i*.095,.10,.055);T([523,660,784,1047][i], [523,660,784,1047][i], i*.095,.18,.06);}break;
 case 'heart':T(105,65,0,.10,.13);T(95,55,.15,.13,.11);break;
 case 'slide':T(340,150,0,.35,.08,'triangle');T(150,240,.35,.15,.05);break;
 default:T(440,600,0,.18,.06);T(600,760,.17,.18,.06);break;
 }
 // Gentle little "try again", after the funny reaction; no harsh buzzer.
 if(!ok){T(350,280,.61,.12,.045);T(285,330,.75,.11,.04);}
 }catch{}
}
function mmLmPlayFx(id,ok){
 if(!mmLmState.soundEnabled)return;
 // Keep the original real recorded effects. A short synth fallback guarantees a reaction if playback fails.
 const file=MM_FX[id];
 if(file&&!(mmLmState.partyMode&&!ok)){
  try{const a=new Audio(file);a.volume=.34;mmLmFx=a;const epoch=mmLmEpoch;a.play().catch(()=>{if(mmLmEpoch===epoch&&mmLmState.soundEnabled)mmLmCue(MM_SOUND_GROUPS[id]||'magic',id,ok)});return;}catch{}
 }
 mmLmCue(MM_SOUND_GROUPS[id]||'magic',id,ok);
}

function mmLmClearGesture(){
 const d=mmLmState.drag;if(d){d.ghost?.remove();d.el?.classList.remove('mmpt-drag-source');}
 mmLmState.drag=null;mmLmState.focusCard=null;
 document.querySelectorAll('.mmpt-drag-ghost,.mmpt-flight-ghost').forEach(el=>el.remove());
 root?.querySelector('[data-stage]')?.classList.remove('mmpt-near-mouth');
}
function clearGameTimers() {
  mmLmEpoch++;
  mmLmGameTimers.forEach((t) => clearTimeout(t));
  mmLmGameTimers = [];
  mmLmStopFx();mmLmClearGesture();
}
function scheduleGame(ms, fn) {
  const id = setTimeout(fn, ms);
  mmLmGameTimers.push(id);
  return id;
}
function mergeReactionBranch(base, patch) {
  const out = { ...(base || {}) };
  if (!patch) return out;
  if (patch.postura) out.postura = patch.postura;
  if (patch.text) out.text = patch.text;
  if (patch.movimentProposat && (!out.movimentProposat || out.movimentProposat === 'cap')) {
    out.movimentProposat = patch.movimentProposat;
  }
  if (Array.isArray(patch.accessoris) && patch.accessoris.length && !(out.accessoris?.length)) {
    out.accessoris = patch.accessoris;
  }
  if (!out.accessoris) out.accessoris = [];
  if (!out.movimentProposat) out.movimentProposat = 'cap';
  return out;
}
function mergePrototypeReactions(official, proto) {
  const merged = JSON.parse(JSON.stringify(official?.reaccionsPerParaula || {}));
  for (const [id, branches] of Object.entries(proto?.reaccionsPerParaula || {})) {
    merged[id] = merged[id] || {};
    for (const branch of ['encert', 'error']) {
      merged[id][branch] = mergeReactionBranch(merged[id][branch], branches[branch]);
    }
  }
  return merged;
}
function mmLmRequestRender() {
  mmLmProdRender();
}
function mmLmHasData() {
  return !!(mmLmState.data && mmLmState.layout);
}
const LEVEL_NAMES = ['EXPLORADORA', 'AVENTURERA', 'INVESTIGADORA', 'MESTRA DE LA MÀGIA'];
const CARD_SKINS = {
  default: 'assets/monstret-ui-card-frame.svg',
  focus: 'assets/monstret-ui-card-focus.svg',
  drag: 'assets/monstret-ui-card-drag.svg',
  correcte: 'assets/monstret-ui-card-correcte.svg',
  incorrecte: 'assets/monstret-ui-card-incorrecte.svg',
  revelada: 'assets/monstret-ui-card-revelada.svg'
};

const mmLmState = {
  data: null,
  layout: null,
  screen: 'menu',
  level: 0,
  roundStars: 0,
  roundIndex: 0,
  sessionCompleted: [],
  demanda: null,
  slotIds: [],
  revealed: {},
  pistaUsed: false,
  posture: 'famolenc',
  reactionText: '',
  blockInput: false,
  accessories: [],
  moviment: '',
  usedDemandes: [],
  freeDecks:{},freeRecentWords:[],
  focusCard: null,
  drag: null,
  showHelp: false,
  devNavOpen: false,
  chewPhase: false,
  reactionPhase: false,
  eatenCardId: null,
  lastVerdictOk: null,
  reactionCanContinue: false,
  reactionVerdictOk: null,
  pendingReactionOk: null,
  overlay: null,
  demandHadError: false,
  gaMode: false,
  gaEncerts: 0,
  lastSuccessWordId: null,
  errorBanner: false,
  wrongPickCardId: null,
  postWrongShake: false,
  partyMode:false,partyProps:[],hintStep:0,feedingPhase:false,soundEnabled:true
};

function mmLmRoot(){return app.querySelector('[data-mm-lm-host]');}
const root = { get innerHTML(){return mmLmRoot()?.innerHTML||''}, set innerHTML(v){const el=mmLmRoot();if(el)el.innerHTML=v}, querySelector(s){return mmLmRoot()?.querySelector(s)}, querySelectorAll(s){return mmLmRoot()?.querySelectorAll(s)||[]}};
const mmLmNavStub = { get innerHTML(){return ''}, set innerHTML(_){}, querySelector(){return null}, querySelectorAll(){return []}};

function pctBox(box, refW, refH) {
  const [x, y, w, h] = box;
  return {
    left: (x / refW) * 100,
    top: (y / refH) * 100,
    width: (w / refW) * 100,
    height: (h / refH) * 100
  };
}

function cardWordClass(word) {
  const t = String(word || '');
  if (t.includes(' ')) return ' mmpt-card-word--multiline';
  if (t.length >= 10) return ' mmpt-card-word--wide';
  if (t.length >= 7) return ' mmpt-card-word--med';
  return '';
}

/** Màxim 2 línies: salt només entre paraules (mai partir lletres). */
function formatCardWord(word) {
  const t = String(word || '').trim().toUpperCase();
  if (!t.includes(' ')) return t;
  const parts = t.split(/ +/).filter(Boolean);
  if (parts.length <= 2) return parts.join('\n');
  const mid = Math.ceil(parts.length / 2);
  return `${parts.slice(0, mid).join(' ')}\n${parts.slice(mid).join(' ')}`;
}

function poolMap() {
  const m = {};
  (mmLmState.data?.pool?.entrades || []).forEach((e) => { m[e.id] = e; });
  return m;
}

function demandesNivell(n) {
  return (mmLmState.protoDemandes || mmLmState.data?.demandes || []).filter((d) => d.nivell === n);
}

function pickDemanda() {
  if(mmLmState.partyMode&&!mmLmState.gaMode){
    const i=mmLmState.roundIndex,id=MM_PARTY_IDS[i];
    const d=(mmLmState.protoDemandes||[]).find(x=>x.id===id);
    return d?{...d,text:MM_PARTY_TEXT[i],pista:MM_PARTY_HINT[i]}:null;
  }
  const lvl = mmLmState.gaMode ? (mmLmState.protoGa?.nivellForcat || 1) : mmLmState.level + 1;
  const pool = demandesNivell(lvl);
  const qaFix = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('qaDemanda') : '';
  if (qaFix) {
    const fix = pool.find((d) => d.id === qaFix);
    if (fix) {
      if (!mmLmState.usedDemandes.includes(fix.id)) mmLmState.usedDemandes.push(fix.id);
      return fix;
    }
  }
  if(!mmLmState.gaMode){
    const deck=mmLmState.freeDecks[lvl]||(mmLmState.freeDecks[lvl]={ids:[],words:[]});
    let cand=pool.filter(d=>!deck.ids.includes(d.id));
    if(!cand.length){deck.ids=[];deck.words=[];cand=pool.slice();}
    let fresh=cand.filter(d=>!deck.words.includes(d.correcte));
    if(!fresh.length){deck.words=[];fresh=cand;}
    const distant=fresh.filter(d=>!mmLmState.freeRecentWords.includes(d.correcte));
    const choices=distant.length?distant:fresh;
    const pick=choices[Math.floor(Math.random()*choices.length)];
    if(pick){deck.ids.push(pick.id);deck.words.push(pick.correcte);mmLmState.freeRecentWords=[...mmLmState.freeRecentWords.slice(-2),pick.correcte];}
    return pick;
  }
  if(typeof gaPreguntes==='function' && f2.granMissio?.activitatId==='monstre-menja'){
    const ga=f2.granMissio;
    ga.preguntes??=jocsShuffle(gaPreguntes(pool));
    const pick=ga.preguntes[mmLmState.gaEncerts];
    if(pick)return pick;
  }
  let cand = pool.filter((d) => !mmLmState.usedDemandes.includes(d.id));
  if (!cand.length) {
    mmLmState.usedDemandes = [];
    cand = pool.slice();
  }
  const pick = cand[Math.floor(Math.random() * cand.length)];
  if (pick) mmLmState.usedDemandes.push(pick.id);
  return pick;
}

function reactionFor(wordId, ok) {
  const rx = mmLmState.data?.reaccionsPerParaula?.[wordId];
  const branch = rx?.[ok ? 'encert' : 'error'] || (ok ? rx?.encert : rx?.error);
  if (branch) return { ...branch };
  return ok
    ? { postura: 'content', accessoris: [], movimentProposat: 'cap' }
    : { postura: 'fastic', accessoris: [], movimentProposat: 'shake' };
}

/** Només postura, accessoris i moviment — sense globus de text JSON. */
function applyReactionVisual(react) {
  const branch = react
    ? { ...react, accessoris: Array.isArray(react.accessoris) ? react.accessoris.slice() : [] }
    : { accessoris: [] };
  ensureFasticStenchAccessories(branch);
  mmLmState.reactionText = '';
  mmLmState.posture = branch.postura || mmLmState.posture;
  mmLmState.accessories = branch.accessoris;
  mmLmState.moviment = branch.movimentProposat || '';
}

function clearReactionVisual() {
  mmLmState.reactionPhase = false;
  mmLmState.reactionText = '';
  mmLmState.accessories = [];
  mmLmState.moviment = '';
  mmLmState.reactionVerdictOk = null;
}

function dismissSuccessOverlay() {
  if (!mmLmState.overlay) return;
  clearGameTimers();
  const kind = mmLmState.overlay;
  mmLmState.overlay = null;
  mmLmState.blockInput = false;
  mmLmApplyToJocs();
  const mm=jocs.monstreMenja;
  if(kind==='party'){
    mmLmState.partyMode=false;mmLmState.partyProps=[];
    clearReactionVisual();jocs.monstreMenja.phase='pickLevel';mmLmRequestRender();return;
  }
  if (kind === 'ga') {
    if(!mm.missionVictoryRecorded){
      mm.missionVictoryRecorded=true;
      const sid=mm.sessionId;
      if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,mode:'missio',missioId:mm.context?.missioId||null,nivell:0});
    }
    mm.phase='gaVictory';
    mmLmRequestRender();
    return;
  }
  if (kind === 'level') {
    if(!mm.levelVictoryRecorded){
      mm.levelVictoryRecorded=true;
      mmApplyLevelUnlock(mmLmState.level);
      const sid=mm.sessionId;
      if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,nivell:mmLmState.level,mode:'lliure'});
    }
  }
  if (kind === 'level') {
    if (mmLmState.level < 3) {
      mmLmStartLevel(mmLmState.level + 1);
      return;
    }
    mm.phase='levelDone';
    mmLmRequestRender();
    return;
  }
  setupRound();
  mmLmRequestRender();
}

function postureSrc(name) {
  const p = mmLmState.data?.postures?.[name];
  return mmLmRepoUrl(p || `imagenes/jocs-monstre/monstret-${name}.webp`);
}

function optCount() {
  const ov = mmLmState.protoOpcions || mmLmState.data?.opcionsPerNivell;
  return ov?.[String(mmLmState.level + 1)] || 3;
}

function layoutSlots() {
  const n = optCount();
  const key = String(Math.min(6, Math.max(3, mmLmState.slotIds.length || n)));
  return mmLmState.layout?.cards?.[key] || mmLmState.layout.cards['6'];
}

function setupRound() {
  const d = pickDemanda() || demandesNivell(mmLmState.level + 1)[0];
  if (!d) return false;
  mmLmState.demanda = d;
  const ids = d.opcions.slice();
  for (let i = ids.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  mmLmState.slotIds = ids;
  mmLmState.revealed = {};
  mmLmState.pistaUsed = false;mmLmState.hintStep=0;mmLmState.feedingPhase=false;
  mmLmState.posture = 'famolenc';
  mmLmState.reactionText = '';
  mmLmState.blockInput = false;
  mmLmState.accessories = [];
  mmLmState.moviment = '';
  mmLmState.focusCard = null;
  mmLmState.chewPhase = false;
  mmLmState.reactionPhase = false;
  mmLmState.eatenCardId = null;
  mmLmState.lastVerdictOk = null;
  mmLmState.reactionCanContinue = false;
  mmLmState.pendingReactionOk = null;
  mmLmState.demandHadError = false;
  mmLmState.overlay = null;
  mmLmState.errorBanner = false;
  mmLmState.wrongPickCardId = null;
  mmLmState.lastSuccessWordId = null;
  clearGameTimers();
  return true;
}

function mmLmStartLevel(idx) {
  clearGameTimers();mmLmState.partyMode=false;mmLmState.partyProps=[];
  const mmGa = jocs.monstreMenja;
  mmLmState.gaMode = typeof mmGaActive === 'function' ? mmGaActive() : false;
  mmLmState.gaEncerts = mmGa?.encerts || 0;
  mmLmState.level = Math.max(0, Math.min(3, idx));
  mmLmState.roundStars = 0;
  mmLmState.roundIndex = 0;
  mmLmState.screen = 'play';
  const mm=jocs.monstreMenja;
  mm.playingLevel=mmLmState.level;
  mm.stars=0;
  mm.phase='playing';
  mm.levelVictoryRecorded=false;
  setupRound();
  mmLmRequestRender();
}


function mmLmStartParty(){
 clearGameTimers();const mm=jocs.monstreMenja;
 if(typeof mmGaActive==='function'&&mmGaActive())return;
 mmLmState.gaMode=false;mmLmState.gaEncerts=0;mmLmState.partyMode=true;mmLmState.partyProps=[];mmLmState.level=3;mmLmState.roundStars=0;mmLmState.roundIndex=0;mmLmState.screen='play';
 mm.playingLevel=3;mm.stars=0;mm.encerts=0;mm.phase='playing';mm.levelVictoryRecorded=false;
 setupRound();mmLmRequestRender();
}
function mmLmHintHtml(){
 const d=mmLmState.demanda;
 if(!d)return '';
 if(mmLmState.gaMode)return mmLmState.pistaUsed&&d.pista?'<p class="mmpt-pista-text">'+d.pista+'</p>':'';
 const step=mmLmState.hintStep;
 if(!step)return '';
 const ent=poolMap()[d.correcte],w=String(ent?.paraula||d.correcte.toUpperCase());
 if(step===1)return '<p class="mmpt-pista-text">'+(d.pista||'LLEGEIX LES PARAULES A POC A POC.')+'</p>';
 if(step===2)return '<p class="mmpt-pista-text">COMENÇA PER <strong>'+w[0]+'</strong>!</p>';
 return '<p class="mmpt-pista-text">LLEGEIX LES SÍL·LABES A POC A POC.</p>';
}
function mmLmCardText(id,wordRaw,word){
 if(mmLmState.gaMode||mmLmState.hintStep<2)return word;
 if(mmLmState.hintStep>=3&&MM_SYLLABLES[id])return '<span class="mmpt-syllables">'+MM_SYLLABLES[id]+'</span>';
 return '<span class="mmpt-first-letter">'+word[0]+'</span>'+word.slice(1);
}
function mmLmConfettiHtml(){
 const good=(mmLmState.reactionPhase&&mmLmState.reactionVerdictOk===true&&mmLmState.lastChoiceWordId==='confeti')||(mmLmState.overlay&&!mmLmState.gaMode&&mmLmState.lastSuccessWordId==='confeti');
 if(!good)return '';
 const burst=mmLmState.reactionPhase;
 const bits=Array.from({length:24},(_,i)=>{
  const x=5+(i*17%38),y=26+(i*13%42),delay=(i%7)*.07,angle=(-85+(i*37)%175),asset='imagenes/jocs-monstre/monstret-fx-confeti-0'+(i%6+1)+'.webp';
  return `<img alt="" src="${asset}" style="left:${x}%;top:${y}%;--cf-delay:${delay}s;--cf-dx:${(i%2?-1:1)*(15+i%5*11)}px;--cf-rot:${angle}deg" draggable="false">`;
 }).join('');
 return '<div class="mmpt-confetti '+(burst?'mmpt-confetti--burst':'mmpt-confetti--settled')+'" aria-hidden="true">'+bits+'</div>';
}
function mmLmKeepPartyProp(wordId,ok,react){
 if(!mmLmState.partyMode||!ok||!['corona','pastisset'].includes(wordId))return;
 for(const a of react?.accessoris||[]){
  if(mmLmState.partyProps.some(p=>p.fitxer===a.fitxer))continue;
  const prop={...a,ancoratgePct:{...(a.ancoratgePct||{})},partyProp:wordId};
  if(wordId==='pastisset'){prop.ancoratgePct={x:83,y:88};prop.mode='al-costat';}
  mmLmState.partyProps.push(prop);
 }
}

function renderNav() {
  const extra = mmLmState.devNavOpen
    ? `
    <button type="button" data-nav="menu">MENÚ PROVA</button>
    <button type="button" data-nav="gallery">35 PARAULES</button>
    <button type="button" data-nav="0">NIVELL 1</button>
    <button type="button" data-nav="1">NIVELL 2</button>
    <button type="button" data-nav="2">NIVELL 3</button>
    <button type="button" data-nav="3">NIVELL 4</button>`
  : '';
  mmLmNavStub.innerHTML = `
    <button type="button" data-nav="toggle-dev" aria-expanded="${mmLmState.devNavOpen}">PROVA</button>${extra}
  `;
  mmLmNavStub.querySelector('[data-nav="toggle-dev"]')?.addEventListener('click', () => {
    mmLmState.devNavOpen = !mmLmState.devNavOpen;
    });
  mmLmNavStub.querySelectorAll('button[data-nav]:not([data-nav="toggle-dev"])').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-nav');
      if (v === 'menu') { clearGameTimers(); mmLmState.screen = 'menu'; mmLmRequestRender(); return; }
      if (v === 'gallery') { mmLmState.screen = 'gallery'; mmLmRequestRender(); return; }
      startLevel(Number(v));
    });
  });
}

function renderMenu() {
  return `
    <div class="mmpt-stage-wrap mmpt-stage-wrap--prod">
      <div class="mmpt-panel mmpt-gallery" style="max-width:560px;margin:20px auto">
        <h2>LLEGIR FA MÀGIA — prototip aïllat</h2>
        <p>Targetes només paraula · encert pantalla Ombres · error amb banner · pista després del primer error.</p>
        <div class="mmpt-panel-btns">
          ${[0, 1, 2, 3].map((i) => `<button type="button" data-lvl="${i}">NIVELL ${i + 1} · ${LEVEL_NAMES[i]}</button>`).join('')}
        </div>
        <p style="margin-top:14px"><button type="button" data-go="ga">MODE GRAN AVENTURA (simulat)</button></p>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-lvl]').forEach((b) => b.addEventListener('click', () => {
    mmLmState.gaMode = false;
    startLevel(Number(b.getAttribute('data-lvl')));
  }));
  root.querySelector('[data-go="ga"]')?.addEventListener('click', () => {
    mmLmState.gaMode = true;
    mmLmState.gaEncerts = 0;
    startLevel(0);
  });
}

function renderGallery() {
  const entries = mmLmState.data?.pool?.entrades || [];
  root.innerHTML = `
    <div class="mmpt-gallery">
      <h2>${entries.length} paraules — lectura en targeta (majúscules, fins 2 línies)</h2>
      <div class="mmpt-gallery-grid">
        ${entries.map((e) => `<div class="mmpt-gallery-item${cardWordClass(e.paraula)}">${formatCardWord(e.paraula)}</div>`).join('')}
      </div>
    </div>
  `;
}

function starsHtml(lit, max = 3) {
  return [0, 1, 2].slice(0, max).map((i) =>
    `<span class="mmpt-lm-star ${i < lit ? 'mmpt-lm-star--on' : ''}" aria-hidden="true"></span>`
  ).join('');
}

function sessionStarsHtml(lit) {
  return [0, 1, 2, 3].map((i) =>
    `<span class="mmpt-lm-star mmpt-lm-star--sess ${i < lit ? 'mmpt-lm-star--on' : ''}" aria-hidden="true"></span>`
  ).join('');
}

function renderLevelDone() {
  const lvl = mmLmState.level;
  const head = lvl === 3 ? 'HAS SUPERAT TOTS ELS NIVELLS!' : `NIVELL ${lvl + 1} SUPERAT!`;
  return `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-lm-done" role="region">
        <div class="mmpt-lm-done-card">
          <p class="mmpt-lm-headline">${head}</p>
          <div class="mmpt-lm-stars" aria-label="Nivells">${sessionStarsHtml(lvl + 1)}</div>
          <div class="mmpt-lm-btns">
            ${lvl < 3 ? '<button type="button" data-next="1">SEGÜENT NIVELL</button>' : ''}
            <button type="button" data-next="menu">TORNA AL MENÚ</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('[data-next="1"]')?.addEventListener('click', () => startLevel(lvl + 1));
  root.querySelector('[data-next="menu"]')?.addEventListener('click', () => { mmLmState.screen = 'menu'; mmLmState.gaMode = false; mmLmRequestRender(); });
}

function boxStyle(box) {
  const refW = mmLmState.layout.stage[0];
  const refH = mmLmState.layout.stage[1];
  const p = pctBox(box, refW, refH);
  return `left:${p.left}%;top:${p.top}%;width:${p.width}%;height:${p.height}%`;
}

function mmLmBuildPlayHtml() {
  const L = mmLmState.layout;
  const refW = L.stage[0];
  const refH = L.stage[1];
  const bg = mmLmRepoUrl(mmLmState.data?.escenari?.fons || 'imagenes/jocs-monstre/monstret-escenari-fons.webp');
  const slots = layoutSlots();
  const pmap = poolMap();
  const demandTail = L.demandTail;
  const tailP = pctBox([demandTail[0], demandTail[1], demandTail[2], demandTail[3]], refW, refH);

  const decors = (mmLmState.data?.decorAnimable || []).map((d, i) =>
    `<img class="mmpt-dec mmpt-dec--${d.anim || 'none'}" src="${mmLmRepoUrl(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;--mmpt-dec-delay:${(i * 0.32).toFixed(2)}s" draggable="false">`
  ).join('');

  const postures = ['famolenc', 'menjant', 'content', 'sorpres', 'fastic'];
  const postureLayers = postures.map((p) =>
    `<img class="mmpt-posture ${p === mmLmState.posture ? 'is-on' : ''}" data-posture="${p}" src="${postureSrc(p)}" alt="" draggable="false">`
  ).join('');

  const partyProps=mmLmState.partyMode?mmLmState.partyProps:[];
  const visibleAcc=[...partyProps,...mmLmState.accessories.filter(a=>!partyProps.some(p=>p.fitxer===a.fitxer)&&!((mmLmState.lastChoiceWordId==='confeti')&&a.fitxer?.includes('monstret-fx-confeti')))];
  const accHtml = visibleAcc.map((a) => {
    const x = a.ancoratgePct?.x ?? 50;
    const y = a.ancoratgePct?.y ?? 50;
    let cls = 'mmpt-acc';
    if (a.mode === 'overlay') cls += ' mmpt-acc--overlay';
    if (a.clau === 'bigotis') cls += ' mmpt-acc--bigotis';
    if (a.clau === 'catalog-mini') cls += ' mmpt-acc--catalog-mini';
    if (a.clau === 'r2-mini') cls += ' mmpt-acc--r2-mini';
    if (a.clau === 'nuvolet-olor' || accessoryHasStench(a)) cls += ' mmpt-acc--stench';
    if (a.mode === 'al-costat') cls += ' mmpt-acc--costat';
    if (a.mode === 'volant' || a.mode === 'particules') cls += ' mmpt-acc--volant';
    if (a.variant === 'error') cls += ' mmpt-acc--error';
    if(a.partyProp)cls+=' mmpt-party-prop mmpt-party-prop--'+a.partyProp;
    const postureAttr = mmLmState.posture ? ` data-posture="${mmLmState.posture}"` : '';
    return `<img class="${cls}"${postureAttr} src="${mmLmRepoUrl(a.fitxer)}" alt="" style="left:${x}%;top:${y}%" draggable="false">`;
  }).join('');

  let movCls = '';
  if (mmLmState.chewPhase) movCls = ' mmpt-figure--chew';
  else if (mmLmState.moviment && mmLmState.moviment !== 'cap') movCls = ` mmpt-figure--${mmLmState.moviment}`;

  const cards = (mmLmState.overlay&&!mmLmState.gaMode?[]:mmLmState.slotIds).map((id, idx) => {
    const ent = pmap[id];
    const wordRaw = ent?.paraula || id.toUpperCase();
    const word = formatCardWord(wordRaw);
    const box = slots[idx] || slots[slots.length - 1];
    let extra = ' mmpt-card--llegir';
    if (mmLmState.focusCard === id) extra += ' mmpt-card--focus';
    if (mmLmState.drag?.moved && mmLmState.drag?.id === id) extra += ' mmpt-card--drag';
    if (mmLmState.eatenCardId === id) extra += ' mmpt-card--eaten';
    if (mmLmState.wrongPickCardId === id) extra += ' mmpt-card--wrong-pick f2-pick-shake';
    return `<button type="button" class="mmpt-card${extra}" data-card="${id}" style="${boxStyle(box)}" ${mmLmState.blockInput || mmLmState.overlay ? 'disabled' : ''}><span class="mmpt-card-word mmpt-card-word--llegir${cardWordClass(wordRaw)}">${mmLmCardText(id,wordRaw,word)}</span></button>`;
  }).join('');

  const pista = mmLmHintHtml();

  const hudStars = mmLmState.gaMode
    ? `<span class="mmpt-hud-ga">ENCERTS: ${mmLmState.gaEncerts} / ${mmLmState.protoGa?.objectiuEncerts || 4}</span>`
    : starsHtml(mmLmState.roundStars);

  const hintStyle = boxStyle(L.hint);
  const pistaHidden = mmLmState.gaMode ? !mmLmState.demandHadError : false;
  const pistaDisabled=mmLmState.gaMode?mmLmState.pistaUsed:mmLmState.hintStep>=3;
  const pistaCls = `mmpt-btn-pista mmpt-layer--interactive${pistaHidden ? ' mmpt-btn-pista--ocult' : ''}`;

  const stageCls = [
    'mmpt-stage--llegir',
    mmLmState.reactionPhase ? 'mmpt-stage--reaction' : '',
    mmLmState.reactionPhase && mmLmState.reactionVerdictOk === false ? 'mmpt-stage--verdict-error' : '',
    mmLmState.reactionPhase && mmLmState.posture ? `mmpt-stage--posture-${mmLmState.posture}` : '',
    mmLmState.chewPhase ? 'mmpt-stage--chew' : '',
    mmLmState.feedingPhase?'mmpt-feeding':'',
    mmLmState.overlay&&!mmLmState.gaMode&&mmLmState.posture?'mmpt-stage--posture-'+mmLmState.posture:'',
    mmLmState.partyMode?'mmpt-party':'',
    mmLmState.overlay&&!mmLmState.gaMode?'mmpt-result-in-scene':'',
    mmLmState.overlay ? 'mmpt-stage--overlay' : '',
    (mmLmState.gaMode&&((mmLmState.reactionPhase && mmLmState.reactionVerdictOk === false) || mmLmState.postWrongShake))
      ? 'f2-stage-shake'
      : ''
  ].filter(Boolean).join(' ');

  return `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-stage${stageCls ? ` ${stageCls}` : ''}" data-stage>
        <img class="mmpt-bg" src="${bg}" alt="" draggable="false" decoding="async">
        ${decors}
        <div class="mmpt-figure-wrap" style="${boxStyle(L.figure)}">
          <div class="mmpt-figure${movCls}" data-figure>
            <div class="mmpt-postures">${postureLayers}</div>
            ${accHtml}
            <span class="mmpt-mouth-zone" data-drop aria-hidden="true"></span>
          </div>
        </div>
        <div class="mmpt-demand-box mmpt-layer" style="${boxStyle(L.demand)}">
          <p class="mmpt-demand-text">${mmLmState.demanda?.text || ''}</p>${pista}
        </div>
        <img class="mmpt-tail-demand mmpt-layer" src="${mmLmAsset('monstret-ui-globus-cua-demand.svg')}" alt="" style="left:${tailP.left}%;top:${tailP.top}%;width:${tailP.width}%" draggable="false">
        <div class="mmpt-hud mmpt-hud--min mmpt-layer" style="${boxStyle(L.hud)}">${hudStars}</div>
        <button type="button" class="${pistaCls}" style="${hintStyle}" ${pistaDisabled || mmLmState.blockInput || pistaHidden ? 'disabled' : ''} data-pista>${!mmLmState.gaMode&&mmLmState.hintStep>0?'MÉS PISTES':'UNA PISTA'}</button>
        ${mmLmState.partyMode&&!mmLmState.overlay?'<div class="mmpt-party-step">✦ LA FESTA · '+(mmLmState.roundIndex+1)+'/3</div>':''}
        ${!mmLmState.gaMode&&mmLmState.reactionPhase&&mmLmState.reactionVerdictOk!==false&&MM_REACTION_EXCL[mmLmState.lastChoiceWordId]?'<div class="mmpt-exclam">'+MM_REACTION_EXCL[mmLmState.lastChoiceWordId]+'</div>':''}
        ${!mmLmState.gaMode&&mmLmState.wrongPickCardId&&!mmLmState.blockInput?'<div class="mmpt-try-again">ENCARA NO! PROVA UNA ALTRA.</div>':''}
        ${mmLmConfettiHtml()}
        ${cards}
        ${successOverlayHtml()}
      </div>
    </div>
  `;
}

let decorPulseLoopStarted = false;

/** Decor ocasional sense distreure (només prototip). */
function scheduleDecorPulse() {
  if (decorPulseLoopStarted) return;
  decorPulseLoopStarted = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const decs = () => [...(root.querySelector('[data-stage]')?.querySelectorAll('.mmpt-dec') || [])];
  const tick = () => {
    if (mmLmState.screen !== 'play' || mmLmState.reactionPhase || mmLmState.chewPhase || mmLmState.focusCard || mmLmState.drag) {
      setTimeout(tick, 4000 + Math.random() * 5000);
      return;
    }
    const list = decs();
    if (list.length) {
      const el = list[Math.floor(Math.random() * list.length)];
      el.classList.add('mmpt-dec--pulse-once');
      setTimeout(() => el.classList.remove('mmpt-dec--pulse-once'), 1400);
    }
    setTimeout(tick, 5500 + Math.random() * 6500);
  };
  setTimeout(tick, 3200);
}

/** Actualitza focus de targetes sense re-render (evita trencar pointer/touch). */
function syncCardFocusVisual(stage, activeBtn) {
  if (!stage) return;
  const activeId = activeBtn?.getAttribute?.('data-card') || mmLmState.focusCard;
  stage.querySelectorAll('[data-card]').forEach((c) => {
    const isDrag = mmLmState.drag?.id === c.getAttribute('data-card') && mmLmState.drag.moved;
    const isFocus = !isDrag && activeId === c.getAttribute('data-card');
    c.classList.toggle('mmpt-card--drag', isDrag);
    c.classList.toggle('mmpt-card--focus', isFocus);
  });
}

function mouthTargetEl() {
  return root.querySelector('[data-drop]') || root.querySelector('[data-figure]');
}

function inDropZone(clientX, clientY) {
  const el = mouthTargetEl();
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const nx = (clientX - cx) / (r.width / 2);
  const ny = (clientY - cy) / (r.height / 2);
  return nx * nx + ny * ny <= 1.08;
}

function flyCard(source, onDone) {
  const round=mmLmState.slotIds,epoch=mmLmEpoch;
  let settled=false;
  const finish=()=>{
    if(settled||epoch!==mmLmEpoch||round!==mmLmState.slotIds||state.place!=='jocsMonstreMenja'||jocs.monstreMenja.phase!=='playing')return;
    settled=true;onDone();
  };
  if(!source||window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
  const stage=root.querySelector('[data-stage]'),drop=mouthTargetEl();
  if(!stage||!drop){finish();return;}
  const sr=stage.getBoundingClientRect(),dr=drop.getBoundingClientRect(),br=source.box;
  const ghost=source.el;ghost.removeAttribute('disabled');ghost.removeAttribute('data-card');ghost.className='mmpt-card mmpt-card--llegir mmpt-flight-ghost';
  ghost.setAttribute('aria-hidden','true');ghost.tabIndex=-1;
  Object.assign(ghost.style,{left:(br.left-sr.left)+'px',top:(br.top-sr.top)+'px',width:br.width+'px',height:br.height+'px',pointerEvents:'none'});
  stage.append(ghost);
  const dx=dr.left+dr.width/2-(br.left+br.width/2),dy=dr.top+dr.height/2-(br.top+br.height/2);
  const cleanup=()=>{ghost.remove();finish();};
  const safety=scheduleGame(FLY_MS+140,cleanup);
  try{
   const a=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.58+'px,'+(dy*.58-12)+'px) scale(.8)',opacity:1,offset:.62},{transform:'translate('+dx+'px,'+dy+'px) scale(.14)',opacity:.12}],{duration:FLY_MS,easing:'ease-in-out',fill:'forwards'});
   a.onfinish=()=>{clearTimeout(safety);cleanup();};
   a.oncancel=()=>{clearTimeout(safety);cleanup();};
  }catch{clearTimeout(safety);cleanup();}
}

function showSuccessOverlay() {
  const gaTarget = mmLmState.protoGa?.objectiuEncerts || 4;
  if (mmLmState.gaMode) {
    mmLmState.overlay = mmLmState.gaEncerts >= gaTarget ? 'ga' : null;
    return;
  }
  if(mmLmState.partyMode&&mmLmState.roundStars>=3){mmLmState.overlay='party';return;}
  if (mmLmState.roundStars >= 3) {
    if (!mmLmState.sessionCompleted.includes(mmLmState.level)) mmLmState.sessionCompleted.push(mmLmState.level);
    mmLmState.overlay = 'level';
    return;
  }
  mmLmState.overlay = 'success';
}

function afterSuccessCelebrationReady() {
  if (mmLmState.gaMode && !mmLmState.overlay) {
    clearReactionVisual();
    mmLmState.posture = 'famolenc';
    setupRound();
    mmLmState.blockInput = false;
    mmLmRequestRender();
    return;
  }
  mmLmState.blockInput = true;
  mmLmRequestRender();
}

function confirmChoice(wordId, btn) {
  if(mmLmState.blockInput||mmLmState.reactionPhase||mmLmState.overlay||!mmLmState.demanda||!mmLmState.slotIds.includes(wordId))return;
  // Capture before render. The old production node was disconnected after render, causing zero-size animation.
  const drag=mmLmState.drag;
  const visual=drag?.ghost||btn;
  const source=visual?{box:visual.getBoundingClientRect(),el:(btn||visual).cloneNode(true)}:null;
  clearGameTimers();
  mmLmState.errorBanner=false;mmLmState.wrongPickCardId=null;mmLmState.postWrongShake=false;mmLmState.blockInput=true;
  const ok=wordId===mmLmState.demanda.correcte;
  mmLmState.lastChoiceWordId=wordId;mmLmState.lastVerdictOk=ok;
  mmLmState.feedingPhase=true;mmLmState.chewPhase=false;mmLmState.reactionPhase=false;
  mmLmState.reactionText='';mmLmState.posture='famolenc';mmLmState.eatenCardId=wordId;
  mmLmRequestRender();mmLmCue("feed",wordId);
  flyCard(source,()=>{
   mmLmState.feedingPhase=false;mmLmState.chewPhase=true;mmLmState.posture='menjant';mmLmRequestRender();mmLmCue('chew',wordId);
   scheduleGame(CHEW_MS,()=>{
    mmLmState.chewPhase=false;mmLmState.lastVerdictOk=null;
    let react=reactionFor(wordId,ok);
    // In the party, a wrong word may have a comic face, but cannot create or keep a party reward.
    if(!ok&&(mmLmState.partyMode||wordId==='confeti'))react={...react,accessoris:[],movimentProposat:'shake'};
    applyReactionVisual(react);mmLmKeepPartyProp(wordId,ok,react);
    mmLmState.reactionVerdictOk=ok;mmLmState.reactionPhase=true;
    mmLmPlayFx(wordId,ok);mmLmRequestRender();
    scheduleGame(reactionDurationMs(mmLmState.posture),()=>{
     mmLmState.eatenCardId=null;
     if(ok){
      if(!mmLmState.gaMode)mmLmState.roundStars++;
      mmLmState.roundIndex++;
      if(mmLmState.gaMode)mmLmState.gaEncerts++;
      mmLmApplyToJocs();mmLmState.lastSuccessWordId=wordId;
      // Preserve the actual reaction and props for free-play until the child chooses to continue.
      // Keep playing motion brief: the pose and FX remain, not an endless shake.
      mmLmState.reactionPhase=false;mmLmState.moviment='';mmLmState.reactionVerdictOk=null;
      showSuccessOverlay();afterSuccessCelebrationReady();return;
     }
     clearReactionVisual();mmLmState.posture='famolenc';const repeated=mmLmState.demandHadError;mmLmState.demandHadError=true;
     mmLmState.errorBanner=false;mmLmState.wrongPickCardId=wordId;
     const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
     if(!mmLmState.gaMode&&mmLmState.hintStep===0&&repeated){mmLmState.pistaUsed=true;mmLmState.hintStep=1;}
     if(reduced){mmLmState.postWrongShake=false;mmLmState.blockInput=false;mmLmRequestRender();return;}
     mmLmState.postWrongShake=true;mmLmState.blockInput=true;mmLmRequestRender();
     scheduleGame(WRONG_SHAKE_MS,()=>{mmLmState.postWrongShake=false;mmLmState.blockInput=false;mmLmRequestRender();});
    });
   });
  });
}

function successOverlayHtml() {
  if (!mmLmState.overlay) return '';
  const pmap = poolMap();
  const wid = mmLmState.lastSuccessWordId || mmLmState.demanda?.correcte;
  const ent = pmap[wid];
  const word = formatCardWord(ent?.paraula || wid);
  if (mmLmState.overlay === 'ga') {
    return `
      <div class="mmpt-lm-done mmpt-lm-done--ga mmpt-layer--interactive" role="dialog" aria-labelledby="mmpt-lm-title">
        <div class="mmpt-lm-done-card">
          <p class="mmpt-lm-headline" id="mmpt-lm-title">HO HAS ENCERTAT!</p>
          <p class="mmpt-lm-sub">EL MONSTRET ESTÀ CONTENT A LA GRAN AVENTURA.</p>
          <p class="mmpt-lm-word">${word}</p>
          <div class="mmpt-lm-stars" aria-label="Progrés GA">${sessionStarsHtml(mmLmState.gaEncerts)}</div>
          <div class="mmpt-lm-btns"><button type="button" data-lm-continue>CONTINUAR</button></div>
        </div>
      </div>`;
  }
  const levelDone=mmLmState.overlay==='level',partyDone=mmLmState.overlay==='party';
  const headline=partyDone?'VISCA, QUINA FESTA!':levelDone?'NIVELL '+(mmLmState.level+1)+' SUPERAT!':'MOLT BÉ!';
  const note=MM_REACTION_EXCL[wid]||'HAS TROBAT LA PARAULA!';
  const next=partyDone?'TORNA ALS NIVELLS':levelDone?(mmLmState.level<3?'SEGÜENT NIVELL':'RESULTATS'):'SEGÜENT PARAULA';
  return `<div class="mmpt-scene-result" role="region" aria-live="polite">
   <div class="mmpt-scene-result-head">${headline}</div>
   ${ent?.img?`<img class="mmpt-result-img" src="${ent.img}" alt="">`:''}
   <p class="mmpt-result-word">${word.replace(/\n/g,' ')}</p>
   <p class="mmpt-result-note">${note}</p>
   <button type="button" class="mmpt-next-word" data-lm-continue>${next}</button>
  </div>`;
}

function mmLmBindPlay() {
 const stage=root.querySelector('[data-stage]');
 if(!stage||stage.dataset.bound)return;stage.dataset.bound='1';
 const pistaBtn=stage.querySelector('[data-pista]');
 pistaBtn?.addEventListener('click',()=>{
  if(mmLmState.blockInput||!mmLmState.demanda)return;
  if(mmLmState.gaMode){if(mmLmState.pistaUsed||!mmLmState.demanda.pista)return;mmLmState.pistaUsed=true;}
  else{mmLmState.hintStep=Math.min(3,mmLmState.hintStep+1);mmLmState.pistaUsed=true;}
  mmLmRequestRender();mmLmCue('hint');
 });
 stage.querySelectorAll('[data-lm-continue]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();dismissSuccessOverlay();}));
 stage.querySelectorAll('[data-card]').forEach(btn=>{
  const id=btn.getAttribute('data-card'),slop=12;
  let suppressUntil=0;
  btn.addEventListener('click',e=>{
   if(e.detail!==0&&performance.now()<suppressUntil)return;
   if(!mmLmState.blockInput&&!mmLmState.reactionPhase)confirmChoice(id,btn);
  });
  btn.addEventListener('pointerdown',e=>{
   if(mmLmState.blockInput||mmLmState.reactionPhase||mmLmState.drag||(e.pointerType==='mouse'&&e.button!==0))return;
   mmLmUnlockAudio();suppressUntil=0;mmLmState.focusCard=id;
   mmLmState.drag={id,x:e.clientX,y:e.clientY,el:btn,pointer:e.pointerId,moved:false,box:btn.getBoundingClientRect(),ghost:null};
   try{btn.setPointerCapture(e.pointerId)}catch{}
   syncCardFocusVisual(stage,btn);
  });
  btn.addEventListener('pointermove',e=>{
   const d=mmLmState.drag;if(!d||d.el!==btn||d.pointer!==e.pointerId)return;
   const dx=e.clientX-d.x,dy=e.clientY-d.y;
   if(!d.moved&&Math.hypot(dx,dy)>slop){
    d.moved=true;const g=btn.cloneNode(true),r=stage.getBoundingClientRect();
    g.className='mmpt-card mmpt-card--llegir mmpt-drag-ghost';g.removeAttribute('data-card');g.removeAttribute('disabled');
    g.setAttribute('aria-hidden','true');g.tabIndex=-1;
    Object.assign(g.style,{left:(d.box.left-r.left)+'px',top:(d.box.top-r.top)+'px',width:d.box.width+'px',height:d.box.height+'px',pointerEvents:'none'});stage.append(g);d.ghost=g;btn.classList.add('mmpt-drag-source');
   }
   if(d.moved){d.ghost.style.transform='translate('+dx+'px,'+dy+'px)';const near=inDropZone(e.clientX,e.clientY);if(near&&!d.near)mmLmCue('near',id);d.near=near;stage.classList.toggle('mmpt-near-mouth',near);}
  });
  btn.addEventListener('pointerup',e=>{
   const d=mmLmState.drag;if(!d||d.el!==btn||d.pointer!==e.pointerId)return;
   const moved=d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>slop;
   suppressUntil=performance.now()+800;
   try{btn.releasePointerCapture(e.pointerId)}catch{}
   if(!moved||inDropZone(e.clientX,e.clientY)){confirmChoice(id,btn);return;}
   // Never accept the synthetic click following a rejected outside drop.
   mmLmClearGesture();syncCardFocusVisual(stage,null);
  });
  btn.addEventListener('pointercancel',e=>{
   const d=mmLmState.drag;if(!d||d.pointer!==e.pointerId)return;
   suppressUntil=performance.now()+800;
   try{btn.releasePointerCapture(e.pointerId)}catch{}
   mmLmClearGesture();syncCardFocusVisual(stage,null);
  });
  btn.addEventListener('focus',()=>{mmLmState.focusCard=id;if(!mmLmState.drag)syncCardFocusVisual(stage,btn);});
  btn.addEventListener('blur',()=>{if(mmLmState.focusCard===id&&!mmLmState.drag){mmLmState.focusCard=null;syncCardFocusVisual(stage,null);}});
 });
}

function mmLmProdRender(){
  mmLmApplyToJocs();
  if(typeof window.mmLmOnNeedRender==='function')window.mmLmOnNeedRender();
}

async function verifyResources(data) {
  const must = [
    mmLmRepoUrl(data?.escenari?.fons),
    mmLmRepoUrl(data?.postures?.famolenc),
    mmLmAsset('monstret-ui-card-frame.svg'),
    mmLmAsset('monstret-ui-btn-pista.webp')
  ];
  const bad = [];
  await Promise.all(must.map(async (url) => {
    try {
      const r = await fetch(url, { method: 'HEAD' });
      if (!r.ok) bad.push(url);
    } catch {
      bad.push(url);
    }
  }));
  if (bad.length) console.error('[mm-ui-prototype] recursos fallits:', bad);
  return bad;
}



function mmLmEnsureData(cb){
  if(mmLmState.data&&mmLmState.layout)return cb();
  if(mmLmEnsureData.loading){mmLmEnsureData.queue=mmLmEnsureData.queue||[];mmLmEnsureData.queue.push(cb);return;}
  mmLmEnsureData.loading=true;
  Promise.all([
    fetch(MM_LM_DATA_URL).then(r=>r.json()),
    fetch(MM_LM_DEMANDES_URL).then(r=>r.json()),
    fetch(MM_LM_REACTIONS_URL).then(r=>r.json()),
    fetch(MM_LM_LAYOUT_URL).then(r=>r.json())
  ]).then(([data,protoDemandes,protoRx,layout])=>{
    data.reaccionsPerParaula=mergePrototypeReactions(data,protoRx);
    mmLmState.protoDemandes=protoDemandes.demandes;
    mmLmState.protoOpcions=protoDemandes.opcionsPerNivell;
    mmLmState.protoGa=protoDemandes.granAventura;
    mmLmState.data=data;
    mmLmState.layout=layout;
    if(typeof jocs!=='undefined'&&jocs.monstreMenja)jocs.monstreMenja.data=data;
    mmLmEnsureData.loading=false;
    const q=mmLmEnsureData.queue||[];mmLmEnsureData.queue=[];cb();q.forEach(f=>f());
  }).catch(()=>{notify('NO PUC CARREGAR EL MONSTRET');mmLmEnsureData.loading=false;cb();});
}

function mmLmSyncFromJocs(){
  const mm=jocs.monstreMenja;
  mmLmState.level=mm.playingLevel||0;
  mmLmState.roundStars=mm.stars||0;
  mmLmState.gaMode=mmGaActive();
  mmLmState.gaEncerts=mm.encerts||0;
  mmLmState.screen=mm.phase==='playing'?'play':'play';
}

function mmLmApplyToJocs(){
  const mm=jocs.monstreMenja;
  mm.stars=mmLmState.roundStars;
  mm.encerts=mmLmState.gaEncerts;
  mm.playingLevel=mmLmState.level;
}

function mmLmBuildStageHtml(){
  if(!mmLmState.data||!mmLmState.layout)return '<p class="conte-wait">CARREGANT…</p>';
  mmLmSyncFromJocs();
  return mmLmBuildPlayHtml();
}
window.mmLmHasData = mmLmHasData;
