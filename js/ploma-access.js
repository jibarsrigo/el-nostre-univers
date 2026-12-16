'use strict';
/* PLOMA-01: isolated library access. Loaded after existing deferred modules. */
(() => {
  let session = null;
  const origin = location.origin;
  const loadTimeout = 15000;
  const entryId = 'nostre-ploma-entry';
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
  function load(s) {
    if (session !== s) return;
    disposeFrame(s);
    s.panel.hidden = false;
    s.retry.hidden = true;
    s.status.textContent = 'SA MÀGIA JA ARRIBA...';
    const frame = document.createElement('iframe');
    frame.title = 'SA PLOMA MÀGICA';
    frame.src = 'ploma-magica/index.html?v=ploma01-nav01r2';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden;';
    frame.inert = true;
    s.frame = frame;
    const alive = () => session === s && s.frame === frame;
    const fail = () => {
      if (!alive()) return;
      disposeFrame(s);
      s.status.textContent = "NO S'HA POGUT OBRIR ES LLIBRE.";
      s.retry.hidden = false;
      s.retry.focus({preventScroll:true});
    };
    s.onLoad = () => {
      if (!alive()) return;
      try {
        const root = frame.contentDocument?.getElementById('ploma');
        if (root?.dataset.plomaReady !== '1') return fail();
      } catch { return fail(); }
      clearTimeout(s.timer); s.timer = null;
      s.panel.hidden = true;
      frame.style.visibility = 'visible'; frame.inert = false;
      frame.contentDocument.getElementById('enter')?.focus({preventScroll:true});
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
    overlay.setAttribute('aria-label','Sa ploma màgica');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483640;background:#372545;overflow:hidden;';
    const panel = document.createElement('div');
    panel.style.cssText = 'position:absolute;inset:0;text-align:center;padding:20vh 20px 20px;color:#ffe9af;';
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'pill'; back.textContent = '← TORNAR';
    back.style.cssText = 'position:absolute;top:12px;left:12px;';
    back.addEventListener('click',close);
    const status = document.createElement('p'); status.setAttribute('role','status');
    status.style.cssText = 'font-weight:900;font-size:clamp(20px,4vw,36px);';
    const retry = document.createElement('button'); retry.type='button'; retry.className='pill'; retry.textContent='TORNA-HO A PROVAR';
    panel.append(back,status,retry); overlay.append(panel);
    const s = {overlay,panel,status,retry,frame:null,timer:null,onLoad:null,onError:null,priorInert:app.inert};
    session = s;
    retry.addEventListener('click',() => load(s));
    app.inert = true;
    document.body.append(overlay);
    load(s); back.focus({preventScroll:true});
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
    const hit = make('path', {
      id:entryId, class:'hit', role:'button', tabindex:'0',
      'aria-label':'SA PLOMA MÀGICA', fill:'transparent',
      'pointer-events':'all',
      d:'M1544 675 L1544 651 L1557 629 L1581 604 L1611 585 L1659 572 L1659 592 L1647 617 L1626 641 L1602 660 L1573 677 L1562 699 L1580 699 L1589 708 L1589 744 L1581 754 L1532 758 L1520 747 L1517 715 L1523 703 L1546 696 L1553 681 Z'
    });
    const title = make('title',{}); title.textContent='SA PLOMA MÀGICA'; hit.append(title);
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
    if (e.data?.type === 'nostre-ploma-close') close();
  });
  // Call synchronously from the child's native click; a postMessage would lose the gesture.
  window.nostrePlomaFullscreen = source => {
    if (!session?.frame || source !== session.frame.contentWindow) return;
    try {
      const op = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      op?.catch(()=>{});
    } catch {}
  };
  window.addEventListener('pagehide',close);
})();
