'use strict';
/* Castell de la màgia. Load after all existing deferred scripts. */
(() => {
  let frame = null;
  let previousFocus = null;
  let previousInert = false;
  let focusRaf = null;
  let liveGen = 0;
  const LOAD_TIMEOUT_MS = 20000;
  const READY_POLL_MS = 15000;

  function cancelFocusRaf() {
    if (focusRaf) {
      cancelAnimationFrame(focusRaf);
      focusRaf = null;
    }
  }

  function disposeLoadSession(sess, el) {
    if (!sess) return;
    sess.cancelled = true;
    if (sess.loadTimer) {
      clearTimeout(sess.loadTimer);
      sess.loadTimer = null;
    }
    if (sess.readyRaf) {
      cancelAnimationFrame(sess.readyRaf);
      sess.readyRaf = null;
    }
    if (el && sess.onLoad) el.removeEventListener('load', sess.onLoad);
    if (el && sess.onError) el.removeEventListener('error', sess.onError);
  }

  function releaseMapUi() {
    app.inert = previousInert;
    const target = previousFocus;
    previousFocus = null;
    cancelFocusRaf();
    if (target?.isConnected) {
      focusRaf = requestAnimationFrame(() => {
        focusRaf = null;
        if (!frame && target.isConnected) target.focus({ preventScroll: true });
      });
    }
  }

  function close() {
    if (!frame) return;
    const closing = frame;
    const sess = closing._castellLoad;
    liveGen += 1;
    disposeLoadSession(sess, closing);
    closing._castellLoad = null;
    frame = null;
    closing.remove();
    releaseMapUi();
  }

  function open(focusTarget) {
    if (frame) return;
    const fromJourney = !!focusTarget;
    const gen = ++liveGen;
    previousFocus = focusTarget || null;
    previousInert = app.inert;
    const el = document.createElement('iframe');
    el.title = 'EL CASTELL DE LA MÀGIA';
    el.src = 'castell/index.html?v=castell07a';
    el.setAttribute('allowfullscreen', '');
    el.setAttribute('allow', 'fullscreen');
    el.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483640;background:#171129;';
    frame = el;
    const sess = {
      gen,
      cancelled: false,
      loadTimer: null,
      readyRaf: null,
      readySince: 0,
      onLoad: null,
      onError: null,
    };
    el._castellLoad = sess;

    const stillActive = () => !sess.cancelled && sess.gen === liveGen && frame === el;

    const abort = () => {
      if (!stillActive()) return;
      close();
    };

    const waitReady = () => {
      sess.readyRaf = null;
      if (!stillActive()) return;
      try {
        if (el.contentDocument?.querySelector('.hit-layer')) {
          if (sess.loadTimer) {
            clearTimeout(sess.loadTimer);
            sess.loadTimer = null;
          }
          // Visual handover only after the actual hub is ready; loading/return stays usable.
          if (fromJourney && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{opacity:.55},{opacity:1}], {duration:420,easing:'ease-out'});
          return;
        }
      } catch (e) {
        abort();
        return;
      }
      const now = performance.now();
      if (!sess.readySince) sess.readySince = now;
      if (now - sess.readySince > READY_POLL_MS) {
        abort();
        return;
      }
      sess.readyRaf = requestAnimationFrame(waitReady);
    };

    sess.onLoad = () => {
      if (!stillActive()) return;
      sess.readySince = 0;
      sess.readyRaf = requestAnimationFrame(waitReady);
    };
    sess.onError = () => {
      if (!stillActive()) return;
      abort();
    };

    el.addEventListener('load', sess.onLoad);
    el.addEventListener('error', sess.onError);
    sess.loadTimer = setTimeout(abort, LOAD_TIMEOUT_MS);

    app.inert = true;
    document.body.append(el);
    el.focus();
  }

  // Retain arrival while the iframe is open or when loading fails. Explicit hub exit goes to the map.
  window.nostreOpenCastellFromTelescope = () => {
    if (state.place !== 'telescope' || typeof tel === 'undefined' || tel.phase !== 'journey' || tel.journeyStep !== 2) return;
    const button = app.querySelector('[data-action="tel-journey-enter"]');
    if (button) open(button);
  };
  document.addEventListener('fullscreenchange', () => {
    frame?.contentWindow?.nostreCastellFullscreen?.sync();
  });
  window.addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    if (e.data === 'nostre-castell-tornar-mapa') {
      close(); // Loading cancellation / recovery: keep the arrival scene.
    } else if (e.data === 'nostre-castell-sortir-al-mapa') {
      close();
      cancelFocusRaf();
      // Use the existing INICI action: it cancels telescope timers and clears history.
      action('home');
      app.querySelector('[data-hotspot="tower"]')?.focus({preventScroll:true});
    }
  });
})();