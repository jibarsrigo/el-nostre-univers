'use strict';
// El mapa conserva la seva geometria, els efectes de l'aigua i la navegació.
(() => {
  const root = document.getElementById('app');
  const lock = document.getElementById('restauracio');
  const music = document.getElementById('music');
  let visit = null, session = null;

  function available() {
    try { return !root.inert && lock.hidden && Restauracio.disponible(); }
    catch { return false; }
  }
  function open(dot) {
    const world = dot.closest('.world.is-map');
    if (visit || !world || !dot.isConnected || world.inert || !available() || document.hidden ||
        document.querySelector('dialog[open]')) return;
    const life = new AbortController(), {signal} = life;
    const sound = musicOn() && !music.muted && music.volume > 0;
    const frame = document.createElement('iframe');
    const loading = document.createElement('button');
    const entry = new URL('sirenes/index.html?v=si01',document.baseURI);
    frame.title = 'El Regne de les Sirenes';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:4000;background:#0a2b3c;visibility:hidden';
    loading.type = 'button';
    loading.textContent = '←  TORNAR';
    loading.setAttribute('aria-label','Tornar al mapa');
    loading.style.cssText = 'position:fixed;left:2%;top:3%;z-index:4001;min-height:46px;border:2px solid #fff2bb;border-radius:32px;background:#ffedb8;color:#3b2446;font:700 16px system-ui;padding:0 16px;touch-action:manipulation';
    let ready = false, restore = sound, timer;
    function close(normal = false) {
      if (signal.aborted) return;
      life.abort();
      clearTimeout(timer);
      const back = normal && available() && world.isConnected && state.place === 'map';
      try {
        const saved = frame.contentDocument?.defaultView?.sirenesDispose?.();
        if (back && ready && typeof saved === 'string') session = saved;
      } finally {
        delete frame.sirenesPort;
        frame.remove();
        loading.remove();
        visit = null;
        world.inert = false; // mai canviam inert de #app, que pertany a Restauracio
        if (back) {
          dot.focus({preventScroll:true});
          if (restore && !document.hidden && !music.muted && music.volume > 0)
            music.play().catch(()=>{});
        } else session = null;
      }
    }
    function failed() {
      if (signal.aborted) return;
      close(true);
      if (available() && state.place === 'map') notify('NO S’HA POGUT OBRIR LA CALA. TORNA-HO A PROVAR.');
    }
    function screen() {
      const full = window.nostrePantallaCompleta;
      frame.contentDocument?.documentElement?.classList.toggle('recupera', !!full?.managed() && !full.isFull());
    }
    frame.sirenesPort = Object.freeze({
      session, sound, failed,
      ready() {
        if (signal.aborted || ready) return;
        if (!available() || !frame.isConnected || state.place !== 'map') return close();
        clearTimeout(timer);
        ready = true;
        screen();
        frame.style.visibility = 'visible';
        loading.remove();
        frame.focus({preventScroll:true});
      },
      soundChanged(on) { restore = on; },
      leave() { close(true); }
    });
    visit = {frame,close};
    world.inert = true;
    music.pause();
    loading.onclick = () => close(true);
    window.addEventListener('pagehide', () => close(), {signal});
    document.addEventListener('fullscreenchange',screen,{signal});
    window.addEventListener('resize',screen,{signal});
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.repeat) {
        e.preventDefault();
        if (ready) frame.contentWindow.sirenesBack();
        else close(true);
      }
    },{signal});
    frame.addEventListener('load', () => {
      if (signal.aborted) return;
      try {
        if (frame.contentWindow.location.href !== entry.href || !frame.contentWindow.sirenesDispose) failed();
      } catch { failed(); }
    },{signal});
    timer = setTimeout(failed,25000);
    frame.src = entry.href;
    root.append(loading,frame);
    loading.focus({preventScroll:true});
  }

  // Un únic observador de la pàgina. Les escoltes del punt pertanyen al seu SVG.
  function sync() {
    if (visit) {
      if (!visit.frame.isConnected || root.inert || !lock.hidden || state.place !== 'map') visit.close();
      return;
    }
    if (!lock.hidden) session = null;
    const svg = root.querySelector('.is-map .art > svg.hit-layer');
    if (!svg || svg.querySelector('[data-hotspot="sirenes"]')) return;
    const x = 808, y = 546;
    // El mateix cercle tàctil que ajusta enu-ambient-mapa, també en girar la tauleta.
    const r = svg.querySelector('circle.hit')?.getAttribute('r') || 32;
    svg.insertAdjacentHTML('beforeend',`
      <g aria-hidden="true" pointer-events="none" transform="translate(${x} ${y})">
        <ellipse cy="6" rx="56" ry="16" fill="none" stroke="#ffedba" stroke-width="2.5" opacity=".8"/>
        <path d="M-45 1 Q-25 32 28 15 Q-18 47 -45 1" fill="#fff9d9"/>
      </g>
      <circle role="button" tabindex="0" class="hit" data-hotspot="sirenes" aria-label="EL REGNE DE LES SIRENES" cx="${x}" cy="${y}" r="${r}"><title>EL REGNE DE LES SIRENES</title></circle>
      <g class="firefly" aria-hidden="true"><circle cx="${x}" cy="${y}" r="20"/><circle cx="${x}" cy="${y}" r="9"/></g>`);
    const dot = svg.querySelector('[data-hotspot="sirenes"]');
    dot.addEventListener('click', () => open(dot));
    dot.addEventListener('keydown', e => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(dot); }
    });
  }
  const observer = new MutationObserver(sync);
  observer.observe(root,{childList:true,attributes:true,attributeFilter:['inert']});
  observer.observe(lock,{attributes:true,attributeFilter:['hidden']});
  sync();
})();
