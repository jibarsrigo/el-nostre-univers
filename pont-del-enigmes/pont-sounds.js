'use strict';
/* Efectes i ambient del PONT01C, amb el mateix control de so. */
(() => {
  const MAP = {
    ducks: 'sons/anecs-quac.mp3',
    water: 'sons/aigua-xof.mp3',
    mouse: 'sons/ratolet.mp3',
    frog: '../audio/mapa-expedicions/granota.mp3',
    crank: 'sons/engranatge.mp3',
  };
  const VOL = 0.48;
  const cache = new Map();
  const host = window.frameElement;
  const river = host?._pontRiver || new Audio('../audio/mapa-expedicions/aigua-continu.mp3');
  if (!host?._pontRiver) {
    river.preload = 'none';
    river.loop = true;
    river.volume = 0.018;
  }
  let pageActive = true;
  let lastCrankPlay = 0;

  function soundOn() {
    const b = document.getElementById('sound');
    return !b || b.getAttribute('aria-pressed') !== 'false';
  }

  function syncRiver() {
    if (!pageActive || document.hidden || !soundOn()) {
      river.pause();
    } else if (river.paused) {
      // Si el navegador bloqueja l'inici automàtic, el primer toc ho torna a provar.
      river.play().catch(() => {});
    }
  }

  function playFile(key) {
    if (!soundOn()) return;
    const src = MAP[key];
    if (!src) return;
    let a = cache.get(key);
    if (!a) {
      a = new Audio(src);
      a.preload = 'auto';
      cache.set(key, a);
    }
    try {
      a.volume = key === 'frog' ? .31 : VOL;
      a.currentTime = 0;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {
      /* ignore */
    }
  }

  function hookAmbient() {
    const button = document.getElementById('sound');
    if (host?._pontSilent) {
      host._pontSilent = false;
      if (soundOn()) button?.click();
    }
    button?.addEventListener('click', syncRiver);
    document.addEventListener('click', syncRiver, true);
    syncRiver();
    if (host?._pontRiver) host._pontRiverReady = true;

    const layerMap = [
      ['ducks-layer', 'ducks'],
      ['mouse-layer', 'mouse'],
    ];
    for (const [id, key] of layerMap) {
      const el = document.getElementById(id);
      if (!el) continue;
      let was = el.getAttribute('visibility') === 'visible';
      const obs = new MutationObserver(() => {
        const vis = el.getAttribute('visibility') === 'visible';
        if (vis && !was) playFile(key);
        was = vis;
      });
      obs.observe(el, { attributes: true, attributeFilter: ['visibility'] });
    }

    const frogHit = document.getElementById('hit-granota');
    if (frogHit) {
      frogHit.addEventListener('click', e => { if (e.isTrusted) playFile('frog'); });
      frogHit.addEventListener('keydown', e => {
        if (e.isTrusted && !e.repeat && (e.key === 'Enter' || e.key === ' ')) playFile('frog');
      });
    }

    const waterHit = document.getElementById('hit-aigua');
    if (waterHit) {
      waterHit.addEventListener(
        'click',
        (e) => {
          if (e.isTrusted) playFile('water');
        },
        true,
      );
    }

    const crankLayer = document.getElementById('crank-layer');
    if (crankLayer) {
      let was = crankLayer.getAttribute('visibility') === 'visible';
      const crankObs = new MutationObserver(() => {
        const vis = crankLayer.getAttribute('visibility') === 'visible';
        if (vis && !was) {
          const now = Date.now();
          if (now - lastCrankPlay > 400) {
            lastCrankPlay = now;
            playFile('crank');
          }
        }
        was = vis;
      });
      crankObs.observe(crankLayer, { attributes: true, attributeFilter: ['visibility'] });
    }
  }

  function stopAll() {
    for (const a of cache.values()) {
      try {
        a.pause();
        a.currentTime = 0;
      } catch (_) {}
    }
  }

  window.addEventListener('pagehide', () => {
    pageActive = false;
    syncRiver();
    stopAll();
  });
  window.addEventListener('pageshow', () => {
    pageActive = true;
    syncRiver();
  });
  document.addEventListener('visibilitychange', () => {
    syncRiver();
    if (document.hidden) stopAll();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hookAmbient);
  } else hookAmbient();
})();
