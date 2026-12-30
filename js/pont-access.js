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
    if (document.hidden || !music || typeof music.play !== 'function') return;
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
    el._pontDispose?.();
    el._pontRiver?.pause();
    el.remove();
    releaseMapUi();
    restoreHostMusic();
  }

  // Una visita al pont. El vídeo pertany al mapa, no a les navegacions de la torre.
  function open(focusTarget) {
    if (frame) return;
    previousFocus = focusTarget || null;
    previousInert = app.inert;
    app.inert = true;
    pauseHostMusic();

    const el = document.createElement('iframe');
    frame = el;
    el.title = 'EL PONT DELS ENIGMES';
    el.src = 'pont-del-enigmes/pont01c.html?host=1&v=fix02-musica01-nav01r2-lot04r2-so01-trencat01-videos01-caniquesv2-taller01';
    // El mateix riu acompanya el darrer fos i continua dins el pont.
    const river = new Audio('audio/mapa-expedicions/aigua-continu.mp3');
    river.loop = true;
    river.volume = 0.18;
    el._pontRiver = river;
    el.setAttribute('allow', 'fullscreen; autoplay');
    el.style.cssText =
      'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483639;background:#241832;';
    el.inert = true;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const life = new AbortController();
    const opts = { signal: life.signal };
    const screen = document.createElement('section');
    screen.id = 'pont-entrada';
    screen.setAttribute('aria-label', 'EL DESPERTAR DEL PONT');
    screen.innerHTML = `
      <style>
        #pont-entrada{position:fixed;inset:0;z-index:2147483640;background:#241832;overflow:hidden;
          display:flex;flex-direction:column;align-items:center;box-sizing:border-box;padding:0 4px 4px;
          touch-action:manipulation;user-select:none;transition:opacity .42s ease-in-out}
        #pont-entrada video,#pont-entrada img{position:absolute;inset:0;margin:auto;width:100%;height:100%;
          object-fit:contain;pointer-events:none}
        #pont-entrada img{transform-origin:56.2% 65.2%;animation:pont-apropa .95s ease-out both;transition:opacity .4s}
        @keyframes pont-apropa{to{transform:scale(1.6)}}
        /* Mateix espai que l'SVG del pont, amb la franja de peu reservada. */
        #pont-entrada video{position:relative;flex:1;min-height:0;max-width:1672px;
          opacity:0;background:#241832;transition:opacity .4s}
        #pont-entrada::after{content:' ';visibility:hidden;box-sizing:border-box;min-height:22px;
          font:clamp(10px,1.4vw,16px) system-ui,sans-serif;padding:2px 6px}
        #pont-entrada button,#pont-entrada output{position:absolute;top:2%;left:2%;padding:0 20px;
          font:900 clamp(14px,1.5vw,20px) Georgia,serif;color:#fff4d7;min-height:46px;min-width:94px;
          border:0;background:transparent;border-image:url("pont-del-enigmes/assets/ui-boto-lila.webp") 0 138 fill / 0 34px;
          filter:drop-shadow(0 3px 3px #24183266);text-shadow:0 2px 1px #47204a;cursor:pointer}
        #pont-entrada .bota{left:auto;right:2%}
        #pont-entrada .bota,#pont-entrada output{top:auto;bottom:4%;border:2px solid #d59b41;border-radius:26px;
          background:#fff1cf;color:#502f1d;text-shadow:none}
        #pont-entrada output{left:50%;transform:translateX(-50%);line-height:42px;pointer-events:none}
        #pont-entrada button:focus-visible{outline:3px solid #ffe4a8;outline-offset:3px}
        @media(prefers-reduced-motion:reduce){#pont-entrada,#pont-entrada img{animation:none;transition:none}}
      </style>
      <img src="imagenes/mapa.webp" alt="">
      <video playsinline disablepictureinpicture preload="none"></video>
      <button type="button" class="tornar" hidden>TORNAR</button>
      <button type="button" class="bota">BOTA »</button>
      <output hidden>UN MOMENT…</output>`;
    const film = screen.querySelector('video');
    screen.tabIndex = -1;
    const skip = screen.querySelector('.bota');
    const back = screen.querySelector('.tornar');
    const note = screen.querySelector('output');
    const hint = document.createElement('link');
    let waiting, limit, reveal, loading = false, firstLoad = true;
    const pressed = new Set();
    const active = () => frame === el && !life.signal.aborted;
    function clearWait() {
      clearTimeout(waiting);
      clearTimeout(limit);
      note.hidden = back.hidden = true;
    }
    function showWait() {
      // TORNAR només si la càrrega s'allarga, mai damunt la pel·lícula.
      waiting = setTimeout(() => { note.hidden = back.hidden = false; }, 1200);
    }
    function dispose() {
      life.abort();
      clearWait();
      clearTimeout(reveal);
      film.pause();
      film.removeAttribute('src');
      film.load();
      hint.remove();
      screen.remove();
    }
    el._pontDispose = dispose;
    function cancel() {
      if (active()) close();
    }
    function handover() {
      if (!active()) return;
      if (pressed.size) {
        reveal = setTimeout(handover, 90);
        return;
      }
      dispose();
      el._pontDispose = null;
      el.inert = false;
      el.focus({ preventScroll: true });
    }
    function ready() {
      if (!active()) return;
      clearWait();
      screen.style.opacity = '0';
      reveal = setTimeout(handover, reduce.matches ? 0 : 440);
    }
    el.addEventListener('load', () => {
      if (frame !== el) return;
      if (firstLoad) {
        firstLoad = false;
        const doc = el.contentDocument;
        if (!doc?.getElementById('stage') || !doc.getElementById('pont-host-toolbar')) {
          cancel();
          return;
        }
        // Si falta el controlador del pont, no hi deixem un riu sense control.
        if (!el._pontRiverReady) {
          river.pause();
          const button = doc.getElementById('sound');
          if (el._pontSilent && button?.getAttribute('aria-pressed') === 'true') button.click();
          el._pontSilent = false;
        }
        requestAnimationFrame(ready);
      }
      musicOnFrameLoad(el);
    });
    el.addEventListener('error', () => { if (frame === el) close(); });

    // En obrir el marc, pont-sounds es fa càrrec del riu i del botó de so.
    function blendRiver() {
      if (!active() || loading) return;
      if (film.muted || document.hidden || film.currentTime < 23.3) {
        river.pause();
      } else if (river.paused && !film.paused) {
        river.play().catch(() => {});
      }
    }
    function enter() {
      if (!active() || loading) return;
      loading = true;
      el._pontSilent = film.muted;
      film.pause();
      clearWait();
      skip.hidden = true;
      screen.focus({ preventScroll: true });
      showWait();
      limit = setTimeout(cancel, LOAD_TIMEOUT_MS);
      document.body.insertBefore(el, screen);
    }
    function watchProgress() {
      const t = film.currentTime;
      clearTimeout(limit);
      limit = setTimeout(() => {
        if (!active() || loading || document.hidden) return;
        if (film.currentTime > t) watchProgress();
        else enter();
      }, 8000);
    }
    function stalled() {
      if (loading || !active() || document.hidden) return;
      clearWait();
      showWait();
      watchProgress();
    }
    function mute(on) {
      film.muted = on;
      blendRiver();
    }
    async function play() {
      if (!active() || loading || document.hidden) return;
      stalled();
      try {
        await film.play();
      } catch (error) {
        if (!active() || loading || document.hidden) return;
        if (error.name === 'NotAllowedError' && !film.muted) {
          mute(true);
          play();
        } else enter();
      }
    }
    // Un dit que encara toca la pel·lícula no ha d'activar el pont en aixecar-se.
    screen.addEventListener('pointerdown', e => {
      pressed.add(e.pointerId);
      e.target.setPointerCapture(e.pointerId);
    }, opts);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      screen.addEventListener(type, e => pressed.delete(e.pointerId), opts);
    }
    window.addEventListener('blur', () => pressed.clear(), opts);
    back.addEventListener('click', cancel, opts);
    skip.addEventListener('click', enter, opts);
    // Si el navegador ha exigit silenci, un toc al dibuix recupera el so.
    screen.addEventListener('click', e => {
      if (e.target === screen && film.muted && !loading) mute(false);
    }, opts);
    screen.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); }, opts);
    window.addEventListener('pagehide', cancel, opts);
    document.addEventListener('visibilitychange', () => {
      pressed.clear();
      if (document.hidden) river.pause();
      if (loading) return;
      if (document.hidden) {
        clearWait();
        film.pause();
      } else play();
    }, opts);
    film.addEventListener('timeupdate', blendRiver, opts);
    film.addEventListener('ended', enter, opts);
    film.addEventListener('error', enter, opts);
    film.addEventListener('waiting', stalled, opts);
    film.addEventListener('playing', () => {
      if (loading || document.hidden) { film.pause(); return; }
      clearWait();
      watchProgress();
      film.style.opacity = '1';
      screen.querySelector('img').style.opacity = '0';
      if (!hint.isConnected && !navigator.connection?.saveData) {
        hint.rel = 'prefetch';
        hint.as = 'document';
        hint.href = el.src;
        document.head.append(hint);
      }
    }, opts);
    document.body.append(screen);
    if (reduce.matches) { enter(); return; }
    reduce.addEventListener('change', e => { if (e.matches) enter(); }, opts);
    // Aturar la cançó del mapa no silencia la pel·lícula.
    mute(false);
    skip.focus({ preventScroll: true });
    film.src = new URL('https://jibarsrigo.github.io/el-nostre-univers-biblioteca/pont-del-enigmes/despertar-01.mp4?v=dawn01', towerRoot).href;
    play();
  }

  function hookGo() {
    if (typeof go !== 'function' || typeof state === 'undefined') return false;
    const legacy = go;
    globalThis.go = function pontGo(id) {
      if (id === 'bridge') {
        if (frame) return;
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