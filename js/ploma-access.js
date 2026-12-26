'use strict';
/* CORREU01: handwriting selector over the preserved PLOMA-ACC01 hotspot. */
(() => {
  let session = null;
  const origin = location.origin;
  const loadTimeout = 15000;
  const entryId = 'nostre-ploma-entry';
  const activities = {
    ploma: {title:'LA PLOMA MÀGICA', url:'ploma-magica/index.html?v=ploma01-nav01r2-llengua01', root:'ploma', ready:'plomaReady', focus:'enter', exit:'nostre-ploma-close'},
    correu: {title:'EL CORREU DEL BOSC', url:'correu-bosc/index.html?v=correu01', root:'correu', ready:'correuReady', focus:'back', exit:'nostre-correu-close'}
  };
  function disposeFrame(s) {
    clearTimeout(s.timer); s.timer = null;
    if (!s.frame) return;
    s.frame.removeEventListener('load', s.onLoad);
    s.frame.removeEventListener('error', s.onError);
    s.frame.remove(); s.frame = null;
  }
  function close() {
    const s = session;
    if (!s) return;
    session = null;
    disposeFrame(s);
    s.overlay.remove();
    app.inert = s.priorInert;
    const entry = app.querySelector('#' + entryId);
    if (state.place === 'library' && entry?.isConnected) entry.focus({preventScroll:true});
  }
  function showHub(s) {
    if (session !== s) return;
    disposeFrame(s);
    s.panel.hidden = true;
    s.hub.hidden = false;
    s.overlay.classList.remove('ploma-in-game');
    s.activity = null;
    (s.lastCard || s.hub.querySelector('.ploma-card'))?.focus({preventScroll:true});
  }
  function load(s) {
    if (session !== s || !s.activity) return;
    const activity = s.activity;
    disposeFrame(s);
    s.hub.hidden = true;
    s.overlay.classList.add('ploma-in-game');
    s.panel.hidden = false;
    s.retry.hidden = true;
    s.status.textContent = 'LA MÀGIA JA ARRIBA...';
    const frame = document.createElement('iframe');
    frame.title = activity.title;
    frame.src = activity.url;
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden;';
    frame.inert = true;
    s.frame = frame;
    const alive = () => session === s && s.frame === frame;
    const fail = () => {
      if (!alive()) return;
      disposeFrame(s);
      s.status.textContent = "NO S'HA POGUT OBRIR L'ACTIVITAT.";
      s.retry.hidden = false;
      s.retry.focus({preventScroll:true});
    };
    s.onLoad = () => {
      if (!alive()) return;
      try {
        const root = frame.contentDocument?.getElementById(activity.root);
        if (root?.dataset[activity.ready] !== '1') return fail();
      } catch { return fail(); }
      clearTimeout(s.timer); s.timer = null;
      s.panel.hidden = true;
      frame.style.visibility = 'visible'; frame.inert = false;
      frame.contentDocument.getElementById(activity.focus)?.focus({preventScroll:true});
    };
    s.onError = fail;
    frame.addEventListener('load',s.onLoad);
    frame.addEventListener('error',s.onError);
    s.timer = setTimeout(fail,loadTimeout);
    s.overlay.prepend(frame);
  }
  function open() {
    if (session || state.place !== 'library' || origin === 'null') return;
    const overlay = document.createElement('section');
    overlay.id = 'nostre-ploma-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Escrivim');
    const hub = document.createElement('div');
    hub.className = 'ploma-hub';
    hub.innerHTML = `<section class="ploma-hub-panel">
      <button class="ploma-x" type="button" aria-label="Tancar">×</button>
      <header><p>✦ EL NOSTRE UNIVERS ✦</p><h2>ESCRIVIM!</h2></header>
      <div class="ploma-cards">
        <button class="ploma-card" data-activity="ploma" type="button"><img src="correu-bosc/ploma-preview.webp" alt="" draggable="false"><strong>LA PLOMA MÀGICA</strong><small>SEGUEIX ELS TRAÇOS</small></button>
        <button class="ploma-card" data-activity="correu" type="button"><img src="correu-bosc/carter.webp" alt="" draggable="false"><strong>EL CORREU DEL BOSC</strong><small>ESCRIU I ENVIA CARTES</small></button>
      </div>
      <div class="ploma-guide"><img src="imagenes/personatges/personatge-guineu.webp" alt="EN ROSSET" draggable="false"><p>QUÈ VOLS ESCRIURE AVUI?</p></div>
    </section>`;
    hub.querySelector('.ploma-x').addEventListener('click',close);
    const panel = document.createElement('div');
    panel.className = 'ploma-loading';
    panel.hidden = true;
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'pill'; back.textContent = '← TORNAR';
    back.style.cssText = 'position:absolute;top:12px;left:12px;';
    back.addEventListener('click',()=>showHub(s));
    const status = document.createElement('p'); status.setAttribute('role','status');
    const retry = document.createElement('button'); retry.type='button'; retry.className='pill'; retry.textContent='TORNA-HO A PROVAR';
    panel.append(back,status,retry); overlay.append(hub,panel);
    const s = {overlay,hub,panel,status,retry,frame:null,timer:null,onLoad:null,onError:null,priorInert:app.inert,activity:null,lastCard:null};
    session = s;
    retry.addEventListener('click',() => load(s));
    app.inert = true;
    document.body.append(overlay);
    hub.querySelectorAll('.ploma-card').forEach(card=>card.addEventListener('click',()=>{
      if(session!==s||s.activity)return;
      s.activity=activities[card.dataset.activity];s.lastCard=card;
      load(s);back.focus({preventScroll:true});
    }));
    overlay.addEventListener('keydown',e=>{
      if(!s.hub.hidden && e.key==='Escape'){e.preventDefault();close();}
      else if(!s.hub.hidden&&e.key==='Tab'){
        const items=[...s.hub.querySelectorAll('button')],i=items.indexOf(document.activeElement);
        if((e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus();}
      }
    });
    showHub(s);
  }
  function mountEntry() {
    if (state.place !== 'library') { if (session) close(); return; }
    const layer = app.querySelector('.world > .art > svg.hit-layer');
    if (!layer || layer.querySelector('#'+entryId)) return;
    // Coordinates in biblioteca.webp (1672 x 941), not viewport pixels.
    const ns = 'http://www.w3.org/2000/svg';
    const make = (tag, attrs) => {
      const node = document.createElementNS(ns, tag);
      for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
      return node;
    };
    const hit = make('circle', {
      id:entryId, class:'hit', role:'button', tabindex:'0',
      'aria-label':'ESCRIVIM!', fill:'transparent',
      'pointer-events':'all',
      cx:'1592',cy:'631',r:'20'
    });
    const title = make('title',{}); title.textContent='ESCRIVIM!'; hit.append(title);
    hit.addEventListener('click',open);
    hit.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)open();}
    });
    const dot = make('g',{class:'firefly','aria-hidden':'true','pointer-events':'none'});
    dot.append(make('circle',{cx:'1592',cy:'631',r:'20'}),make('circle',{cx:'1592',cy:'631',r:'9'}));
    layer.append(hit,dot);
  }
  // Match existing render wrapper architecture. No changes to state/history.
  const previousRender = render;
  render = function () { const value = previousRender.apply(this,arguments); mountEntry(); return value; };
  mountEntry();
  window.addEventListener('message',e => {
    if (!session?.frame || e.origin !== origin || e.source !== session.frame.contentWindow) return;
    if (e.data?.type === session.activity?.exit) showHub(session);
  });
  // Call synchronously from the child's native click; a postMessage would lose the gesture.
  window.nostrePlomaFullscreen = source => {
    if (!session?.frame || session.activity !== activities.ploma || source !== session.frame.contentWindow) return;
    try {
      const op = document.fullscreenElement ? null : document.documentElement.requestFullscreen();
      op?.catch(()=>{});
    } catch {}
  };
  window.addEventListener('pagehide',close);
})();
