'use strict';
// EL COP DE MITJANIT · Un sol fil musical i una sola veu o efecte cada vegada.
window.so = (() => {
  const song = new Audio(), sample = new Audio();
  song.loop = true;
  song.volume = 0;
  const tracks = new Set(['story', 'burglars', 'planning', 'traps', 'recovery',
                          'escape', 'failure', 'success', 'portal']);
  // Compensació del nivell de les preses originals, sense modificar cap gravació.
  const levels = {
    'bubble': .40, 'bunyol-crit': .47, 'bunyol-riure': .72, 'cake': .65,
    'clock': .32, 'collect': .34, 'cookies': .46, 'create': .43, 'duck': .42,
    'duckflight': .46, 'foot': .46, 'ghost': .5, 'hat': .39, 'hatspider': .5,
    'llamp-crit': .52, 'noise': .4, 'noise-a': .43, 'noise-b': .45,
    'pillows': .71, 'police': .22, 'rope': .8, 'snow': .63, 'snowman': .5,
    'spider': .83, 'train': .65, 'train-bunyol': .64, 'train-llamp': .59,
    'user-bunyol-crit': .5, 'user-fantasma': .34, 'user-galetes': 1,
    'user-llamp-crit': .35, 'user-pet': .54, 'user-toniet-riure': .85, 'user-tren': .84
  };
  let muted = window.parent !== window && new URLSearchParams(location.search).has('nostre');
  let ended = false, paused = false, hidden = document.hidden;
  let cue = null, active = null, fade = 0;
  let queue = [], playing = null, token = 0, gain = 1;

  function enabled() { return !ended && !muted && !paused && !hidden; }
  function volume() {
    if (playing === 'user-galetes') return .025;
    if (playing) return .078;
    return active === 'failure' ? .16 : active === 'portal' ? .42 : .23;
  }

  // El canvi de peça és cancel·lable. Dos tocs seguits no poden deixar
  // en marxa la música d'una escena que ja ha passat.
  function fadeTo(target, done) {
    clearInterval(fade);
    const start = song.volume;
    let step = 0;
    fade = setInterval(() => {
      song.volume = Math.max(0, Math.min(1, start + (target - start) * ++step / 8));
      if (step === 8) {
        clearInterval(fade);
        fade = 0;
        if (done) done();
      }
    }, 22);
  }
  function sync() {
    clearInterval(fade);
    fade = 0;
    if (!enabled() || !cue) {
      song.pause();
      song.volume = 0;
      return;
    }
    if (active !== cue || song.error) {
      if (!song.paused && !song.error && song.volume > 0) {
        fadeTo(0, () => { song.pause(); sync(); });
        return;
      }
      song.pause();
      song.src = '../audio/music-' + cue + (cue === 'portal' ? '.ogg' : '.mp3');
      active = cue;
      song.volume = 0;
    }
    // Si Chrome ho bloca, unlock() ho torna a intentar amb el següent toc.
    if (song.paused) song.play().catch(() => {});
    fadeTo(volume());
  }
  function music(key) {
    if (ended || cue === key || (key !== null && !tracks.has(key))) return;
    cue = key;
    sync();
  }
  function adjust() {
    if (enabled() && cue && active === cue && !song.paused) fadeTo(volume());
  }

  // Una reacció només comença quan acaba l'efecte o s'avança manualment.
  // El número de torn invalida els rebutjos asíncrons de sons descartats.
  function next() {
    const turn = ++token;
    sample.pause();
    playing = enabled() && queue.shift() || null;
    adjust();
    if (!playing) return;
    const version = ['spider', 'duck', 'duckflight'].includes(playing)
      ? '?v=toniet-musica01fix02' : '';
    sample.src = '../audio/fx-' + playing + '.mp3' + version;
    sample.volume = levels[playing] * gain;
    sample.play().catch(() => { if (turn === token) next(); });
  }
  sample.addEventListener('ended', () => { if (playing && sample.ended) next(); });
  sample.addEventListener('error', () => { if (playing && sample.error) next(); });
  function hush() {
    queue = [];
    if (playing) next();
  }
  function fx(key, scale = 1) {
    if (!enabled()) return;
    const keys = Array.isArray(key) ? key : [key];
    if (!keys.length || !keys.every(k => Object.hasOwn(levels, k))) return;
    gain = Number.isFinite(scale) ? Math.min(1, Math.max(0, scale)) : 1;
    queue = keys.slice();
    next();
  }
  function stateChanged() {
    if (!enabled()) hush();
    sync();
  }
  function visibility() { hidden = document.hidden; stateChanged(); }
  function hide() { hidden = true; stateChanged(); }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', visibility);
  function stop() {
    if (ended) return;
    ended = true;
    stateChanged();
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('pageshow', visibility);
    for (const audio of [song, sample]) {
      audio.removeAttribute('src');
      audio.load();
    }
  }
  return {
    music, fx, next, hush, stop,
    get muted() { return muted; },
    unlock() { if (enabled() && cue && (song.paused || song.error)) sync(); },
    mute(value) { muted = !!value; stateChanged(); },
    pause(value) { paused = !!value; stateChanged(); }
  };
})();
