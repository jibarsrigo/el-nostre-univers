'use strict';
/* Pont dels enigmes — adaptador host (després de app.js, sense modificar-lo). */
(() => {
  const KEY = 'nostre-pont-dels-enigmes-v1';
  let frame = null;
  let previousInert = false;
  let previousFocus = null;
  const LOAD_TIMEOUT_MS = 25000;

  let hostMusicWasPlaying = null;
  function hostMusicEl() {
    return typeof document.getElementById === 'function' ? document.getElementById('music') : null;
  }
  function pauseHostMusic() {
    const music = hostMusicEl();
    if (!music || typeof music.paused !== 'boolean') {
      hostMusicWasPlaying = null;
      return;
    }
    hostMusicWasPlaying = !music.paused && !music.ended;
    if (hostMusicWasPlaying) music.pause();
  }
  function restoreHostMusic() {
    if (hostMusicWasPlaying !== true) {
      hostMusicWasPlaying = null;
      return;
    }
    const music = hostMusicEl();
    hostMusicWasPlaying = null;
    if (!music || typeof music.play !== 'function') return;
    const pending = music.play();
    if (pending && typeof pending.catch === 'function') pending.catch(() => {});
  }

  // PONT-MUSICA-01: one soundtrack for the whole tower session.
  const towerRoot = new URL('pont-del-enigmes/', location.href);
  const gameRoutes = new Set(['jardi','arrels','mecanic','canvia','simbols','lluernes','viatge'].map(n => n + '/play.html'));
  const musicVolume = 0.25;
  let soundtrack = null, musicActive = false, fadeTimer = null;
  let attempt = null;

  function childRoute(doc) {
    try {
      if (!frame || doc !== frame.contentDocument) return '';
      const u = new URL(doc.URL);
      if (u.origin !== towerRoot.origin || !u.pathname.startsWith(towerRoot.pathname)) return '';
      return u.pathname.slice(towerRoot.pathname.length);
    } catch { return ''; }
  }
  function isHub(doc) {
    return childRoute(doc) === 'aventures.html' && doc.getElementById('jocs')?.hidden === false;
  }
  function isMusicRoute(doc) {
    return isHub(doc) || gameRoutes.has(childRoute(doc));
  }
  function disposeMusic() {
    musicActive = false;
    if (fadeTimer !== null) clearInterval(fadeTimer);
    fadeTimer = null;
    const audio = soundtrack;
    soundtrack = null;
    attempt = null;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio.remove();
    }
  }
  function resumeMusic() {
    if (!musicActive || !soundtrack || document.hidden || !soundtrack.paused || attempt) return;
    const audio = soundtrack;
    const pending = { audio };
    attempt = pending;
    try {
      Promise.resolve(audio.play()).then(() => {
        if (soundtrack !== audio || !musicActive || document.hidden) audio.pause();
      }, () => {}).finally(() => { if (attempt === pending) attempt = null; });
    } catch { if (attempt === pending) attempt = null; }
  }
  function startMusic(doc) {
    if (!isHub(doc)) return;
    if (musicActive && soundtrack) { resumeMusic(); return; }
    disposeMusic();
    const audio = document.createElement('audio');
    audio.id = 'pont-session-music';
    audio.preload = 'none';
    audio.loop = true;
    audio.volume = musicVolume;
    audio.setAttribute('playsinline', '');
    audio.src = new URL('sons/tinet-meli-aventures.mp3', towerRoot).href;
    audio.addEventListener('error', () => { if (soundtrack === audio) disposeMusic(); }, { once: true });
    soundtrack = audio;
    musicActive = true;
    document.body.append(audio);
    resumeMusic();
  }
  function fadeMusic() {
    if (!musicActive || !soundtrack) return;
    musicActive = false;
    const audio = soundtrack;
    if (audio.paused || document.hidden) { disposeMusic(); return; }
    const initial = audio.volume;
    let step = 0;
    fadeTimer = setInterval(() => {
      if (soundtrack !== audio) return;
      step += 1;
      audio.volume = Math.max(0, initial * (1 - step / 6));
      if (step === 6) disposeMusic();
    }, 40);
  }
  // Direct, same-origin call from ENTRAR retains the user's activation.
  // The actual current frame document and route are checked on every call.
  window.nostrePontMusicEnter = doc => startMusic(doc);
  window.nostrePontMusicExit = doc => { if (isHub(doc)) fadeMusic(); };
  const wiredMusicDocs = new WeakSet();
  function musicOnFrameLoad(el) {
    if (frame !== el) return;
    let doc;
    try { doc = el.contentDocument; } catch { disposeMusic(); return; }
    if (!doc || !isMusicRoute(doc)) {
      // A voluntary TORNAR has already started the short fade.
      if (childRoute(doc) === 'pont01c.html' && fadeTimer !== null) return;
      disposeMusic();
      return;
    }
    if (isHub(doc)) startMusic(doc);
    else if (musicActive) resumeMusic();
    if (!wiredMusicDocs.has(doc)) {
      wiredMusicDocs.add(doc);
      // Retry an autoplay refusal on the next genuine in-frame gesture.
      doc.addEventListener('click', () => {
        if (!isMusicRoute(doc)) return;
        if (isHub(doc) && !musicActive) startMusic(doc);
        else resumeMusic();
      }, true);
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (fadeTimer !== null) disposeMusic();
      else soundtrack?.pause();
    } else if (musicActive) {
      if (isMusicRoute(frame?.contentDocument)) resumeMusic();
      else disposeMusic();
    }
  });
  window.addEventListener('pagehide', disposeMusic);

  function readIntro() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeIntro(patch) {
    const cur = readIntro();
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...cur, ...patch }));
    } catch {}
  }

  function releaseMapUi() {
    app.inert = previousInert;
    const target = previousFocus;
    previousFocus = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }

  function close() {
    if (!frame) return;
    const el = frame;
    disposeMusic();
    frame = null;
  const sess = el._pontLoad;
    if (sess?.timer) clearTimeout(sess.timer);
    el.remove();
    releaseMapUi();
    restoreHostMusic();
  }

  function open(focusTarget) {
    if (frame) return;
    pauseHostMusic();
    previousFocus = focusTarget || null;
    previousInert = app.inert;
    const el = document.createElement('iframe');
    el.title = 'EL PONT DELS ENIGMES';
    el.src = 'pont-del-enigmes/pont01c.html?host=1&v=fix02-musica01-nav01r2-lot04r2';
    el.setAttribute('allowfullscreen', '');
    el.setAttribute('allow', 'fullscreen; autoplay');
    el.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483639;background:#241832;';
    const sess = { timer: null, cancelled: false };
    el._pontLoad = sess;
    sess.timer = setTimeout(() => {
      if (!frame) return;
      close();
    }, LOAD_TIMEOUT_MS);
    el.addEventListener('load', () => {
      if (sess.timer) {
        clearTimeout(sess.timer);
        sess.timer = null;
      }
      musicOnFrameLoad(el);
    });
    el.addEventListener('error', () => close());
    frame = el;
    app.inert = true;
    document.body.append(el);
    el.focus();
  }

  function hookGo() {
    if (typeof go !== 'function' || typeof state === 'undefined') return false;
    const legacy = go;
    globalThis.go = function pontGo(id) {
      if (id === 'bridge') {
        state.previous = state.place;
        state.history.push(state.place);
        const btn = app.querySelector('[data-hotspot="bridge"]');
        open(btn || undefined);
        return;
      }
      return legacy(id);
    };
    return true;
  }

  if (!hookGo()) {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        hookGo();
      },
      { once: true },
    );
  }

  window.addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    const msg = e.data;
    if (msg === 'nostre-pont-tornar-mapa') {
      close();
    } else if (msg === 'nostre-pont-sortir-al-mapa') {
      close();
      action('home');
      app.querySelector('[data-hotspot="bridge"]')?.focus({ preventScroll: true });
    } else if (msg === 'nostre-pont-library') {
      close();
      action('library-go');
    } else if (msg === 'nostre-pont-secret') {
      close();
      action('secret-door');
    } else if (msg === 'nostre-pont-intro-done') {
      writeIntro({ introSeen: true });
    }
  });

  document.addEventListener('fullscreenchange', () => {
    frame?.contentWindow?.nostrePontFullscreen?.sync?.();
  });

  window.nostrePontTestIntroKey = KEY;
})();