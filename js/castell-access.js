'use strict';
/* Castell de la màgia. Load after all existing deferred scripts. */
(() => {
  let frame = null;
  let previousFocus = null;
  let previousInert = false;
  let focusRaf = null;
  let liveGen = 0;
  let telescopeEntrySeq = 0;
  const LOAD_TIMEOUT_MS = 20000;
  const READY_POLL_MS = 15000;
  const PORTA_MS = 1650;
  const PORTA_REDUCED_MS = 420;
  const VEIL_REVEAL_MS = 1050;
  const VEIL_REVEAL_REDUCED_MS = 180;
  const WAIT_HINT_MS = 500;
  const MOTE_HTML = Array.from({ length: 24 }, (_, i) => {
    const x = 5 + ((i * 37) % 91);
    const y = 8 + ((i * 53) % 85);
    const sz = 5 + (i % 4) * 3;
    const color = i % 5 === 0 ? '#d8c0f9' : i % 4 === 0 ? '#e7b65f' : '#fff9e2';
    const duration = 2.7 + (i % 5) * 0.32;
    const delay = -i * 0.29;
    const dx = (i % 7 - 3) * 7;
    return `<span class="tel-castell-mote" style="--x:${x}%;--y:${y}%;--size:${sz}px;--color:${color};--duration:${duration}s;--delay:${delay}s;--dx:${dx}px"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0Q12 8 20 10Q12 12 10 20Q8 12 0 10Q8 8 10 0Z"/></svg></span>`;
  }).join('');

  function postToChild(win, data) {
    try {
      win?.postMessage(data, location.origin);
    } catch {
      /* ignore */
    }
  }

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
    cancel.addEventListener('click', close, { once: true });
    document.body.append(cancel);
    sess.portalCancel = cancel;
    const wait = document.createElement('p');
    wait.className = 'tel-caption tel-porta-wait';
    wait.setAttribute('role', 'status');
    wait.textContent = 'SA MÀGIA JA ARRIBA...';
    wait.hidden = true;
    document.body.append(wait);
    sess.portalWait = wait;
  }

  function mountVeil(sess, reduced) {
    if (sess.veilEl) return sess.veilEl;
    const veil = document.createElement('div');
    veil.className = 'tel-castell-veil';
    veil.setAttribute('aria-hidden', 'true');
    veil.innerHTML = `<div class="tel-castell-veil-gold"></div><div class="tel-castell-veil-dust">${MOTE_HTML}</div>`;
    document.body.append(veil);
    sess.veilEl = veil;
    veil.classList.add('is-active');
    const crossMs = reduced ? PORTA_REDUCED_MS : PORTA_MS;
    if (reduced) {
      veil.style.opacity = '1';
    } else {
      sess.veilCrossAnim = veil.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: 0.28 },
          { opacity: 1, offset: 0.82 },
          { opacity: 1, offset: 1 },
        ],
        { duration: crossMs, easing: 'ease-in-out', fill: 'forwards' }
      );
      sess.veilSparkTimer = setTimeout(() => {
        sess.veilSparkTimer = null;
        if (sess.veilEl === veil) veil.classList.add('is-sparkling');
      }, Math.round(crossMs * 0.55));
    }
    return veil;
  }

  function clearVeil(sess) {
    if (sess?.veilSparkTimer) {
      clearTimeout(sess.veilSparkTimer);
      sess.veilSparkTimer = null;
    }
    sess?.veilCrossAnim?.cancel();
    sess?.veilFadeAnim?.cancel();
    if (sess) {
      sess.veilCrossAnim = null;
      sess.veilFadeAnim = null;
    }
    sess?.veilEl?.remove();
    if (sess) sess.veilEl = null;
  }

  function endPortal(sess) {
    sess?.portalCancel?.remove();
    sess?.portalWait?.remove();
    if (sess) {
      sess.portalCancel = null;
      sess.portalWait = null;
    }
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
    if (sess.waitHintTimer) clearTimeout(sess.waitHintTimer);
    sess.waitHintTimer = null;
    clearVeil(sess);
    endPortal(sess);
    if (sess.loadTimer) {
      clearTimeout(sess.loadTimer);
      sess.loadTimer = null;
    }
    if (sess.readyRaf) {
      cancelAnimationFrame(sess.readyRaf);
      sess.readyRaf = null;
    }
    if (sess.revealRaf) {
      cancelAnimationFrame(sess.revealRaf);
      sess.revealRaf = null;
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

  function hubNodes(doc) {
    const hub = doc?.querySelector('#app .world.castell');
    const img = hub?.querySelector('.art img');
    if (!hub?.querySelector('.hit-layer') || !img) return null;
    return { hub, img };
  }

  function open(focusTarget) {
    if (frame) return;
    const fromJourney = !!focusTarget;
    const gen = ++liveGen;
    previousFocus = focusTarget || null;
    previousInert = app.inert;
    const el = document.createElement('iframe');
    el.title = 'EL CASTELL DE LA MÀGIA';
    el.src = 'castell/index.html?v=castell07b-porta02';
    el.setAttribute('allowfullscreen', '');
    el.setAttribute('allow', 'fullscreen');
    el.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483640;background:#171129;';
    frame = el;
    const entryId = fromJourney ? ++telescopeEntrySeq : 0;
    const sess = {
      gen,
      cancelled: false,
      loadTimer: null,
      readyRaf: null,
      revealRaf: null,
      readySince: 0,
      onLoad: null,
      onError: null,
      portalTimer: null,
      waitHintTimer: null,
      portalCancel: null,
      portalWait: null,
      journey: null,
      portalElapsed: false,
      childLoaded: false,
      hubReady: false,
      presented: false,
      revealing: false,
      fromJourney,
      entryId,
      veilEl: null,
      veilCrossAnim: null,
      veilFadeAnim: null,
      veilSparkTimer: null,
    };
    el._castellLoad = sess;

    const stillActive = () => !sess.cancelled && sess.gen === liveGen && frame === el;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (fromJourney) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.inert = true;
      beginPortal(sess, focusTarget);
      mountVeil(sess, reduced);
    }

    const scheduleWaitHint = () => {
      if (sess.waitHintTimer || !sess.portalWait) return;
      sess.waitHintTimer = setTimeout(() => {
        sess.waitHintTimer = null;
        if (!stillActive() || sess.presented || !sess.portalWait) return;
        sess.portalWait.hidden = false;
      }, WAIT_HINT_MS);
    };

    const finishReveal = () => {
      if (!stillActive()) return;
      sess.presented = true;
      el.style.opacity = '1';
      el.style.pointerEvents = '';
      el.inert = false;
      sess.portalCancel?.remove();
      sess.portalCancel = null;
      sess.portalWait?.remove();
      sess.portalWait = null;
      clearVeil(sess);
      endPortal(sess);
      if (sess.fromJourney) {
        postToChild(el.contentWindow, { type: 'nostre-porta02', phase: 'salon-visible', entry: sess.entryId });
      }
      el.focus();
      if (sess.hubReady && sess.loadTimer) {
        clearTimeout(sess.loadTimer);
        sess.loadTimer = null;
      }
    };

    const runVeilFade = () => {
      if (!stillActive() || sess.revealing) return;
      if (!sess.portalElapsed || !sess.childLoaded || !sess.hubReady) return;
      sess.revealing = true;
      el.style.opacity = '1';
      if (sess.veilEl) {
        const veil = sess.veilEl;
        veil.style.opacity = '1';
        const fadeMs = reduced ? VEIL_REVEAL_REDUCED_MS : VEIL_REVEAL_MS;
        const done = () => finishReveal();
        if (reduced) {
          veil.style.transition = 'opacity 180ms linear';
          requestAnimationFrame(() => {
            if (!stillActive()) return;
            veil.style.opacity = '0';
            setTimeout(done, VEIL_REVEAL_REDUCED_MS);
          });
        } else {
          sess.veilFadeAnim = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: fadeMs,
            easing: 'ease-in-out',
            fill: 'forwards',
          });
          sess.veilFadeAnim.finished.then(done).catch(() => {
            if (stillActive()) finishReveal();
          });
        }
      } else {
        finishReveal();
      }
    };

    const maybeReveal = () => {
      if (!stillActive() || sess.presented || sess.revealing) return;
      if (!sess.portalElapsed || !sess.childLoaded || !sess.hubReady) {
        if (sess.portalElapsed && sess.childLoaded) scheduleWaitHint();
        return;
      }
      sess.revealRaf = null;
      sess.portalWait && (sess.portalWait.hidden = true);
      const tick = () => {
        sess.revealRaf = requestAnimationFrame(() => {
          if (!stillActive()) return;
          sess.revealRaf = requestAnimationFrame(() => {
            sess.revealRaf = null;
            runVeilFade();
          });
        });
      };
      tick();
    };

    const abort = () => {
      if (!stillActive()) return;
      close();
    };

    const pollHubReady = async () => {
      if (!stillActive()) return;
      const deadline = performance.now() + READY_POLL_MS;
      while (stillActive() && performance.now() < deadline) {
        let doc;
        try {
          doc = el.contentDocument;
        } catch {
          abort();
          return;
        }
        if (doc?.querySelector('[data-load-retry]')) {
          abort();
          return;
        }
        const nodes = hubNodes(doc);
        if (nodes) {
          const { img } = nodes;
          if (img.complete && !img.naturalWidth) {
            abort();
            return;
          }
          try {
            await img.decode();
          } catch {
            /* keep polling while the asset retries */
          }
          if (!stillActive()) return;
          if (img.isConnected && img.naturalWidth && hubNodes(el.contentDocument)) {
            sess.hubReady = true;
            maybeReveal();
            return;
          }
        }
        await new Promise(r => setTimeout(r, 50));
      }
      if (stillActive()) abort();
    };

    sess.onLoad = () => {
      if (!stillActive()) return;
      sess.childLoaded = true;
      sess.hubReady = false;
      sess.readySince = 0;
      postToChild(el.contentWindow, { type: 'nostre-porta02', phase: 'entry', entry: sess.entryId });
      pollHubReady();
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
          maybeReveal();
        } catch {
          abort();
        }
      }, reduced ? PORTA_REDUCED_MS : PORTA_MS);
    } else {
      sess.portalElapsed = true;
    }
    if (sess.portalCancel) sess.portalCancel.focus({ preventScroll: true });
    else el.focus();
  }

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
      close();
    } else if (e.data === 'nostre-castell-sortir-al-mapa') {
      close();
      cancelFocusRaf();
      action('home');
      app.querySelector('[data-hotspot="tower"]')?.focus({ preventScroll: true });
    }
  });
})();