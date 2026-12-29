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
    wait.textContent = 'LA MÀGIA JA ARRIBA...';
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

  const BOOK_PORTAL_MS = 6200, BOOK_PORTAL_REDUCED_MS = 120;
  const BOOK_PORTAL_VIDEO = 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/imagenes/llibre-viatge.webm';
  let bookPortalImage = null;
  function prewarmBookPortal() {
    if (bookPortalImage) return;
    bookPortalImage = new Image();
    bookPortalImage.src = 'imagenes/llibre-castell.webp';
    bookPortalImage.decode().catch(() => {});
  }

  function mountBookPortal(sess, reduced) {
    const veil = document.createElement('div');
    veil.className = 'nostre-book-portal';
    veil.setAttribute('aria-hidden', 'true');
    prewarmBookPortal();
    if (!reduced) {
      const film = document.createElement('video');
      film.className = 'nostre-book-portal-film';
      film.muted = film.defaultMuted = true;
      film.playsInline = true;
      film.preload = 'auto';
      film.poster = 'imagenes/llibre-inici.webp';
      film.src = BOOK_PORTAL_VIDEO;
      sess.bookFilm = film;
      veil.append(film);
    }
    document.body.append(veil);
    sess.veilEl = veil;
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'pill tel-porta-cancel';
    cancel.textContent = '← TORNAR';
    cancel.addEventListener('click', close, {once:true});
    document.body.append(cancel);
    sess.portalCancel = cancel;
    const wait = document.createElement('p');
    wait.className = 'tel-caption tel-porta-wait';
    wait.textContent = 'El castell ja és a prop…';
    wait.setAttribute('role','status');
    wait.hidden = true;
    document.body.append(wait);
    sess.portalWait = wait;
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
    sess?.bookFilm?.pause();
    if (sess) sess.bookFilm = null;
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
    if (sess.readyTimer) clearTimeout(sess.readyTimer);
    sess.readyTimer = null;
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
    if (sess?.fromJourney && typeof telJourneyAudio !== 'undefined') telJourneyAudio.leave();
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

  function open(focusTarget, bookWorld = null) {
    if (frame) return false;
    const fromJourney = !bookWorld && !!focusTarget;
    const gen = ++liveGen;
    previousFocus = focusTarget || null;
    previousInert = app.inert;
    const el = document.createElement('iframe');
    el.title = 'EL CASTELL DE LA MÀGIA';
    el.src = 'castell/index.html?v=encanteris14porta02fix01-nav01r2-llibre07-castellpistes01-niu44-escala01-llengua01' + (bookWorld ? '&entrada=llibre' : '');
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
      readyTimer: null,
      awaitingWelcome: false,
      ackWelcome: null,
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
      bookWorld,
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
      if (typeof telJourneyAudio !== 'undefined') telJourneyAudio.portal(reduced ? PORTA_REDUCED_MS : PORTA_MS);
      beginPortal(sess, focusTarget);
      mountVeil(sess, reduced);
    } else if (bookWorld) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      el.inert = true;
      mountBookPortal(sess, reduced);
    }

    const scheduleWaitHint = () => {
      if (sess.waitHintTimer || !sess.portalWait) return;
      sess.waitHintTimer = setTimeout(() => {
        sess.waitHintTimer = null;
        if (!stillActive() || sess.presented || sess.revealing || !sess.portalWait) return;
        sess.portalWait.hidden = false;
      }, WAIT_HINT_MS);
    };

    const finishPresent = () => {
      if (!stillActive() || sess.presented) return;
      sess.presented = true;
      if (sess.fromJourney && !state.unlocked['castle-visited-v1']) remember('castle-visited-v1');
      if (sess.fromJourney) prewarmBookPortal();
      sess.awaitingWelcome = false;
      el.style.opacity = '1';
      el.style.pointerEvents = '';
      el.inert = false;
      clearVeil(sess);
      endPortal(sess);
      if (sess.waitHintTimer) clearTimeout(sess.waitHintTimer);
      sess.waitHintTimer = null;
      if (sess.loadTimer) clearTimeout(sess.loadTimer);
      sess.loadTimer = null;
      el.focus();
      el.contentDocument?.querySelector('.castell-welcome-bubble')?.focus({preventScroll:true});
      if (sess.bookWorld) window.nostreOpenSharedFavoriteBook?.(sess.bookWorld);
    };

    sess.ackWelcome = (entry) => {
      if (stillActive() && sess.awaitingWelcome && entry === sess.entryId) finishPresent();
    };

    const finishReveal = () => {
      if (!stillActive() || sess.presented || sess.awaitingWelcome) return;
      if (sess.fromJourney && typeof telJourneyAudio !== 'undefined') telJourneyAudio.finish();
      clearVeil(sess);
      sess.portalWait?.remove();
      sess.portalWait = null;
      if (!sess.fromJourney) { finishPresent(); return; }
      // Keep TORNAR available and the iframe inert until the real welcome exists.
      sess.awaitingWelcome = true;
      postToChild(el.contentWindow, {type:'nostre-porta02', phase:'salon-visible', entry:sess.entryId});
    };

    const runVeilFade = () => {
      if (!stillActive() || !sess.revealing || sess.presented) return;
      const veil = sess.veilEl;
      if (!veil) { finishReveal(); return; }
      if (sess.fromJourney && typeof telJourneyAudio !== 'undefined') telJourneyAudio.reveal(reduced ? VEIL_REVEAL_REDUCED_MS : VEIL_REVEAL_MS);
      sess.veilFadeAnim = veil.animate([{opacity:1},{opacity:0}], {
        duration: reduced ? VEIL_REVEAL_REDUCED_MS : (sess.bookWorld ? 420 : VEIL_REVEAL_MS),
        easing: reduced ? 'linear' : 'ease-in-out', fill:'forwards'
      });
      sess.veilFadeAnim.finished.then(finishReveal).catch(() => {
        if (stillActive() && !sess.presented) abort();
      });
    };

    const maybeReveal = () => {
      if (!stillActive() || sess.presented || sess.revealing) return;
      if (!sess.portalElapsed || !sess.childLoaded || !sess.hubReady) {
        if (sess.portalElapsed) scheduleWaitHint();
        return;
      }
      sess.revealing = true;
      if (sess.bookWorld) { finishPresent(); return; }
      if (sess.waitHintTimer) clearTimeout(sess.waitHintTimer);
      sess.waitHintTimer = null;
      if (sess.portalWait) sess.portalWait.hidden = true;
      // Transfer the final golden opacity to the static style before cancelling WAAPI.
      if (sess.veilEl) sess.veilEl.style.opacity = '1';
      sess.veilCrossAnim?.cancel();
      sess.veilCrossAnim = null;
      // The decoded salon is painted opaque UNDER the veil before either frame.
      el.style.opacity = '1';
      sess.revealRaf = requestAnimationFrame(() => {
        sess.revealRaf = null;
        if (!stillActive()) return;
        sess.revealRaf = requestAnimationFrame(() => {
          sess.revealRaf = null;
          if (stillActive()) runVeilFade();
        });
      });
    };

    const abort = () => {
      if (stillActive()) close();
    };

    const pollHubReady = async () => {
      sess.readyTimer = null;
      if (!stillActive() || sess.hubReady) return;
      if (performance.now() - sess.readySince > READY_POLL_MS) { abort(); return; }
      try {
        const doc = el.contentDocument;
        if (!doc || doc.querySelector('[data-load-retry]')) { abort(); return; }
        const nodes = hubNodes(doc);
        if (nodes) {
          const {hub,img} = nodes;
          if (img.complete && !img.naturalWidth) { abort(); return; }
          try { await img.decode(); }
          catch {
            if (stillActive()) sess.readyTimer = setTimeout(pollHubReady,50);
            return;
          }
          if (!stillActive()) return;
          if (el.contentDocument === doc && img.isConnected && img.naturalWidth && hubNodes(doc)?.img === img) {
            if (fromJourney) hub.classList.add('castell-porta-staging');
            sess.hubReady = true;
            maybeReveal();
            return;
          }
        }
        if (stillActive()) sess.readyTimer = setTimeout(pollHubReady,50);
      } catch { abort(); }
    };

    sess.onLoad = () => {
      if (!stillActive() || sess.presented) return;
      if (sess.childLoaded) { abort(); return; }
      sess.childLoaded = true;
      sess.readySince = performance.now();
      if (fromJourney) postToChild(el.contentWindow, {type:'nostre-porta02',phase:'entry',entry:sess.entryId});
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
    if (fromJourney || bookWorld) {
      const endJourneyVisual = () => {
        if (sess.portalTimer) clearTimeout(sess.portalTimer);
        sess.portalTimer = null;
        if (!stillActive() || sess.portalElapsed) return;
        sess.portalElapsed = true;
        try { maybeReveal(); } catch { abort(); }
      };
      sess.portalTimer = setTimeout(endJourneyVisual, bookWorld ? (reduced ? BOOK_PORTAL_REDUCED_MS : BOOK_PORTAL_MS) : (reduced ? PORTA_REDUCED_MS : PORTA_MS));
      if (sess.bookFilm) {
        sess.bookFilm.addEventListener('ended',endJourneyVisual,{once:true});
        sess.bookFilm.addEventListener('error',endJourneyVisual,{once:true});
        sess.bookFilm.play().catch(endJourneyVisual);
      }
    } else {
      sess.portalElapsed = true;
    }
    if (sess.portalCancel) sess.portalCancel.focus({ preventScroll: true });
    else el.focus();
    return true;
  }

  if (state.unlocked?.['castle-visited-v1'] === true) prewarmBookPortal();

  window.nostreFastCastellBook = (world) => {
    const place = world === 'L' ? 'library' : world === 'I' ? 'tower' : null;
    if (!place || frame || state.place !== place || state.unlocked?.['castle-visited-v1'] !== true) return false;
    return open(app.querySelector('.world [data-hotspot="owl"]'), world);
  };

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
    if (e.data?.type === 'nostre-porta02' && e.data.phase === 'welcome-ready') {
      frame._castellLoad?.ackWelcome?.(e.data.entry);
      return;
    }
    if (e.data === 'nostre-castell-llibre-favorits') {
      if (frame._castellLoad?.presented) window.nostreOpenSharedFavoriteBook?.();
      return;
    }
    if (e.data === 'nostre-castell-tornar-mapa') {
      close(); // Loading cancellation / recovery: keep the arrival scene.
    } else if (e.data === 'nostre-castell-sortir-al-mapa') {
      const returnToOwlRoom = !!frame._castellLoad?.bookWorld;
      close();
      if (returnToOwlRoom) return;
      cancelFocusRaf();
      action('home');
      app.querySelector('[data-hotspot="tower"]')?.focus({ preventScroll: true });
    }
  });
})();