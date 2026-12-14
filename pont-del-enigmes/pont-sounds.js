'use strict';
/* PONT-INTEGRACIO-FIX01 — quatre MP3 + respecte SO del escenari PONT01C */
(() => {
  const MAP = {
    ducks: 'sons/anecs-quac.mp3',
    water: 'sons/aigua-xof.mp3',
    mouse: 'sons/ratolet.mp3',
    crank: 'sons/engranatge.mp3',
  };
  const VOL = 0.48;
  const cache = new Map();
  let lastCrankPlay = 0;
  let crankObs = null;

  function soundOn() {
    const b = document.getElementById('sound');
    return !b || b.getAttribute('aria-pressed') !== 'false';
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
      a.volume = VOL;
      a.currentTime = 0;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {
      /* ignore */
    }
  }

  function hookAmbient() {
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
      crankObs = new MutationObserver(() => {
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
    crankObs?.disconnect();
    crankObs = null;
  }

  window.addEventListener('pagehide', stopAll);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hookAmbient);
  } else hookAmbient();
})();