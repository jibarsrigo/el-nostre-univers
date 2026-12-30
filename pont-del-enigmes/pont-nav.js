'use strict';
/* PONT-INTEGRACIO-FIX01 — narrativa, toolbar kit, torre→aventures */
(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;

  const host = new URLSearchParams(location.search).has('host');
  const INTRO_KEY = 'nostre-pont-dels-enigmes-v1';
  const STORY_LINES = [
    'SOM EN TINET I NA MELI! VIVIM EN AQUEST PONT I ENS ENCANTA VIURE AVENTURES JUNTS!',
    'EL NOSTRE PONT AMAGA LABERINTS, MOLINS, PASSADISSOS I MÀQUINES EXTRAORDINÀRIES!',
    'QUALQUE COSA ESTRANYA HA PASSAT... HI HA CAMINS QUE HAN CANVIAT I MÀQUINES QUE NO FUNCIONEN. ENS AJUDES?',
  ];

  function readStore() {
    try {
      return JSON.parse(localStorage.getItem(INTRO_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeStore(patch) {
    const cur = readStore();
    try {
      localStorage.setItem(INTRO_KEY, JSON.stringify({ ...cur, ...patch }));
    } catch {}
  }

  function post(msg) {
    if (host && window.parent !== window) {
      try {
        window.parent.postMessage(msg, location.origin);
      } catch {}
    }
  }

  function injectHostCss() {
    if (!host || document.getElementById('pont-host-css')) return;
    const l = document.createElement('link');
    l.id = 'pont-host-css';
    l.rel = 'stylesheet';
    l.href = 'css/pont-host.css?v=fix02';
    document.head.append(l);
    document.body.classList.add('pont-host-mode');
  }

  function mkIconBtn(label, onClick, round) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = round ? 'pont-kit-round' : 'pont-kit-btn';
    b.setAttribute('aria-label', label);
    if (!round) b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  function wireToolbar() {
    if (!host || $('pont-host-toolbar')) return;
    const bar = document.createElement('div');
    bar.id = 'pont-host-toolbar';
    const left = document.createElement('div');
    left.className = 'cluster';
    const right = document.createElement('div');
    right.className = 'cluster';

    const back = mkIconBtn('Tornar al mapa', () => post('nostre-pont-tornar-mapa'));
    back.textContent = 'TORNAR';
    left.append(back);

    const guide = $('guide');
    const sound = $('sound');
    const full = $('full');
    if (guide) {
      const pista = mkIconBtn('Pista', () => guide.click());
      pista.textContent = 'PISTA';
      right.append(pista);
    }
    if (sound) {
      const so = mkIconBtn('So', () => sound.click());
      so.textContent = 'SO';
      const sync = () => {
        so.textContent = sound.getAttribute('aria-pressed') === 'true' ? 'SO SÍ' : 'SO NO';
      };
      sound.addEventListener('click', () => setTimeout(sync, 0));
      sync();
      right.append(so);
    }
    if (full && !full.hidden) {
      const fs = mkIconBtn('Pantalla completa', () => full.click(), true);
      fs.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff3c9" d="M4 9V4h5v2H6v3H4zm16 0V6h-3V4h5v5h-2zm-5 11h5v-5h-2v3h-3v2zM4 15h2v3h3v2H4v-5z"/></svg>';
      right.append(fs);
    }

    bar.append(left, right);
    document.body.append(bar);
  }

  function narrativeUi() {
    if ($('pont-narrative-slot')) return null;
    const slot = document.createElement('div');
    slot.id = 'pont-narrative-slot';
    const card = document.createElement('div');
    card.id = 'pont-story-cartela';
    card.className = 'cartela';
    card.hidden = true;
    const text = document.createElement('span');
    text.id = 'pont-story-text';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cartela-advance';
    btn.setAttribute('aria-label', 'Continua');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24"><path fill="#fff3c9" d="M9 6l9 6-9 6V6z"/></svg>';
    card.append(text, btn);
    slot.append(card);
    const layer = document.createElement('div');
    layer.id = 'pont-welcome-layer';
    layer.setAttribute('aria-label', 'En Tinet i na Meli');
    const pair = document.createElement('img');
    pair.src = 'comu/tinet-meli-salutacio.webp';
    pair.alt = 'En Tinet i na Meli';
    layer.append(pair);
    document.body.append(layer, slot);
    document.body.classList.add('pont-welcome');
    stage.setAttribute('inert','');
    stage.closest('.frame').inert = true;
    return { card, btn };
  }

  function runStory() {
    if (!host) return;
    const store = readStore();
    if (store.storyVersion === 2) return;
    const ui = narrativeUi();
    if (!ui) return;
    const textEl = $('pont-story-text');
    let step = 0;
    const advance = () => {
      if (step >= STORY_LINES.length) {
        ui.card.hidden = true;
        $('pont-welcome-layer')?.remove();
        document.body.classList.remove('pont-welcome');
        stage.removeAttribute('inert');
        stage.closest('.frame').inert = false;
        writeStore({ storySeen: true, storyVersion: 2 });
        post('nostre-pont-intro-done');
        return;
      }
      ui.card.hidden = false;
      if (textEl) textEl.textContent = STORY_LINES[step];
      step += 1;
    };
    ui.btn.addEventListener('click', advance);
    ui.card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      advance();
    });
    advance();
  }

  function polygonPoints(zone) {
    return zone.polygon.map((xy) => xy.join(',')).join(' ');
  }

  function wireLaberint() {
    fetch('pont01a-hotspots.json', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        const z = data.zones.find((x) => x.id === 'laberint');
        if (!z || $('hit-laberint')) return;
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        poly.id = 'hit-laberint';
        poly.classList.add('hit');
        poly.setAttribute('tabindex', '0');
        poly.setAttribute('role', 'button');
        poly.setAttribute('aria-label', z.label || 'LA TORRE DELS LABERINTS');
        poly.setAttribute('points', polygonPoints(z));
        const goTower = () => {
          location.href = 'aventures.html?v=fix02-musica01-nav01r2-lot04r2-llengua01-trencat01-videos01-caniquesv2-taller01';
        };
        poly.addEventListener('click', goTower);
        poly.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            goTower();
          }
        });
        stage.append(poly);
      })
      .catch(() => {});
  }

  injectHostCss();
  if (host) {
    wireToolbar();
    runStory();
  }
  wireLaberint();
})();
/* PONT04 · Un sol destí per a les dues rampes. Mateix espai que la il·lustració. */
(() => {
  const stage=document.getElementById('stage');
  if (!stage || document.getElementById('hit-caniques')) return;
  const svg=(tag,attrs,parent)=>{
    const el=document.createElementNS(stage.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    parent.append(el);return el;
  };
  const entry=svg('g',{id:'hit-caniques',role:'button',tabindex:'0','aria-label':'LES CANIQUES MÀGIQUES',style:'cursor:pointer;touch-action:none'},stage);
  const clip=svg('clipPath',{id:'limit-rampes'},stage);
  svg('path',{d:'M0 0H1672V375H1487V509H1672V941H0Z'},clip);
  entry.setAttribute('clip-path','url(#limit-rampes)');
  // El traç està partit per no cobrir la finestra ni els voltants.
  for(const d of [
    'M1335 286 Q1519 304 1379 336 Q1281 357 1452 382 L1504 339 Q1508 276 1580 257 L1617 230',
    'M1422 508 Q1323 546 1469 574 L1557 606 Q1580 615 1577 650'
  ]) svg('path',{d,fill:'none',stroke:'transparent','stroke-width':67,'stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'stroke'},entry);
  const marker=svg('g',{'pointer-events':'none','aria-hidden':'true'},entry);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const halo=svg('circle',{cx:1469,cy:597,r:21,fill:'#ffe4a8','fill-opacity':'.55'},marker);
  const motion=()=>halo.setAttribute('class',reduced.matches?'':'pont-ambient-dot');
  motion();reduced.addEventListener('change',motion);
  svg('circle',{cx:1469,cy:597,r:9,fill:'#fffaf0',stroke:'#241430','stroke-width':4.5},marker);
  let current;
  function open(){
    if(current || stage.closest('[inert]') || document.body.classList.contains('pont-welcome'))return;
    const dialog=current=document.createElement('dialog');
    dialog.style.cssText='position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;border:0;background:transparent';
    const sound=document.getElementById('sound');
    const on=sound?.getAttribute('aria-pressed')==='true';
    const frame=document.createElement('iframe');
    frame.title='LES CANIQUES MÀGIQUES';
    frame.style.cssText='display:block;width:100%;height:100%;border:0;background:transparent';
    frame.allow='autoplay';
    const toolbar=document.getElementById('pont-host-toolbar');
    const old=toolbar?.style.visibility;
    const caption=document.getElementById('status');
    const captionVisibility=caption?.style.visibility;
    function receive(e){
      if(e.origin!==location.origin || e.source!==frame.contentWindow || e.data?.joc!=='caniques')return;
      if(e.data.action==='sortir')dialog.close();
      if(e.data.action==='obert')clearTimeout(timer);
    }
    const timer=setTimeout(()=>dialog.close(),25000);
    window.addEventListener('message',receive);
    dialog.addEventListener('close',()=>{
      clearTimeout(timer);
      removeEventListener('message',receive);
      frame.remove();dialog.remove();
      stage.querySelector('#viatge-caniques')?.remove();
      stage.style.removeProperty('transform');
      stage.style.removeProperty('transform-origin');
      marker.removeAttribute('visibility');
      if(toolbar)toolbar.style.visibility=old;
      if(caption)caption.style.visibility=captionVisibility;
      if(on&&sound.getAttribute('aria-pressed')!=='true')sound.click();
      current=null;entry.focus({preventScroll:true});
    },{once:true});
    marker.setAttribute('visibility','hidden');
    if(on)sound.click();
    if(toolbar)toolbar.style.visibility='hidden';
    if(caption)caption.style.visibility='hidden';
    frame.src='caniques/index.html?v=caniquesv2-taller01&so='+(on?'1':'0');
    dialog.append(frame);document.body.append(dialog);dialog.showModal();
  }
  entry.addEventListener('click',open);
  entry.addEventListener('keydown',e=>{
    if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();open()}
  });
})();
