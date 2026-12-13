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
  const PORTA_MS = 1650;
  const PORTA_REDUCED_MS = 420;

  function beginPortal(sess, target) {
    const journey = target.closest('.tel9-journey');
    const flight = journey?.querySelector('.tel-porta-flight');
    if (!journey || !flight) return;
    const r = flight.getBoundingClientRect();
    const d = target.getBoundingClientRect();
    const x = d.left + d.width / 2 - r.left;
    const y = d.top + d.height / 2 - r.top;
    flight.style.setProperty('--porta-origin-x', `${x}px`);
    flight.style.setProperty('--porta-origin-y', `${y}px`);
    flight.style.setProperty('--porta-dx', `${r.width / 2 - x}px`);
    flight.style.setProperty('--porta-dy', `${r.height / 2 - y}px`);
    sess.journey = journey;
    journey.classList.add('tel-porta-entering');
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'pill tel-porta-cancel';
    cancel.textContent = '← TORNAR';
    cancel.addEventListener('click', close, {once:true});
    document.body.append(cancel);
    sess.portalCancel = cancel;
    const wait = document.createElement('p');
    wait.className = 'tel-caption tel-porta-wait';
    wait.setAttribute('role','status');
    wait.textContent = 'SA MÀGIA JA ARRIBA...';
    wait.hidden = true;
    document.body.append(wait);
    sess.portalWait = wait;
  }

  function endPortal(sess) {
    sess?.portalCancel?.remove();
    sess?.portalWait?.remove();
    if (sess) { sess.portalCancel = null; sess.portalWait = null; }
    sess?.journey?.classList.remove('tel-porta-entering');
  }

  function cancelFocusRaf() {
    if (focusRaf) {
      cancelAnimationFrame(focusRaf);
      focusRaf = null;
    }
  }

  function disposeLoadSession(sess, el) {
    if (!sess) return;
    sess.cancelled = true;
    if (sess.portalTimer) clearTimeout(sess.portalTimer);
    sess.portalTimer = null;
    endPortal(sess);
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
    el.src = 'castell/index.html?v=encanteris14';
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
      portalTimer: null,
      portalCancel: null,
      portalWait: null,
      journey: null,
      portalElapsed: false,
      childLoaded: false,
      hubReady: false,
      presented: false,
    };
    el._castellLoad = sess;

    const stillActive = () => !sess.cancelled && sess.gen === liveGen && frame === el;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Load the real castle in parallel with the door animation. Do not cover the
    // exterior with a blank iframe. The original loading/retry UI is preserved.
    if (fromJourney) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.inert = true;
      beginPortal(sess, focusTarget);
    }

    const maybePresent = () => {
      if (!stillActive() || !sess.portalElapsed || !sess.childLoaded) return;
      if (!sess.presented) {
        if (!el.contentDocument?.querySelector('#app .world')) return;
        sess.presented = true;
        el.style.opacity = '1';
        el.style.pointerEvents = '';
        el.inert = false;
        sess.portalCancel?.remove();
        sess.portalCancel = null;
        sess.portalWait?.remove();
        sess.portalWait = null;
        if (fromJourney && !reduced) el.animate([{opacity:0},{opacity:1}], {duration:320,easing:'ease-out'});
        el.focus();
      }
      if (sess.hubReady && sess.loadTimer) {
        clearTimeout(sess.loadTimer);
        sess.loadTimer = null;
      }
    };

    const abort = () => {
      if (!stillActive()) return;
      close();
    };

    const waitReady = () => {
      sess.readyRaf = null;
      if (!stillActive()) return;
      try {
        if (el.contentDocument?.querySelector('.hit-layer')) sess.hubReady = true;
        maybePresent();
        if (sess.hubReady && sess.presented) return;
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
      sess.childLoaded = true;
      sess.hubReady = false;
      sess.readySince = 0;
      if (sess.readyRaf) cancelAnimationFrame(sess.readyRaf);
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
    if (fromJourney) {
      sess.portalTimer = setTimeout(() => {
        sess.portalTimer = null;
        if (!stillActive()) return;
        sess.portalElapsed = true;
        try {
          maybePresent();
          if (!sess.presented && sess.portalWait) sess.portalWait.hidden = false;
        } catch { abort(); }
      }, reduced ? PORTA_REDUCED_MS : PORTA_MS);
    } else sess.portalElapsed = true;
    if (sess.portalCancel) sess.portalCancel.focus({preventScroll:true});
    else el.focus();
  }

  // Retain arrival while the iframe is open or when loading fails. Explicit hub exit goes to the map.
  window.nostreOpenCastellFromTelescope = () => {
    if (state.place !== 'telescope' || typeof tel === 'undefined' || tel.phase !== 'journey' || tel.journeyStep !== 2) return;
    const button = app.querySelector('[data-action="tel-journey-enter"]');
    if (button && getComputedStyle(button).visibility === 'visible') open(button);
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