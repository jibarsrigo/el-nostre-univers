// Efectes breus de Papà. Cada gest substitueix el so anterior.
(() => {
  'use strict';
  let context, current, generation = 0;

  // Retard, durada, recorregut en Hz, volum i timbre.
  const cues = {
    open: [[0, .34, [784]], [.085, .45, [1175], .065], [.09, .18, [2350], .014]],
    nose: [[0, .14, [294, 390, 350], .095, 'triangle'], [0, .14, [436, 578, 520], .04],
           [.17, .24, [350, 423, 405, 238], .095, 'triangle'], [.17, .24, [520, 625, 600, 352], .04]],
    bubbles: [440, 620, 510, 770, 930].map((f, i) => [i * .079, .127, [f, f * 1.8, f * 1.95], .065]),
    ears: [[0, .26, [530, 720, 1130, 1440, 1380], .06], [.23, .22, [1380, 1050, 540, 420], .055]],
    hair: [[0, .55, [240, 680, 280, 580, 325, 510, 355, 440, 390, 420, 400], .1, 'triangle']],
    magic: [523, 659, 784, 988, 1175, 1568].map((f, i) => [i * .062, .37, [f], .049]),
    tickle: [415, 587, 494, 740, 659].map((f, i) => [i * .093, .109, [f, f * 1.24, f * .8], .09, 'triangle']),
    sleep: [[0, .53, [128, 150, 143, 166, 157, 168, 134, 102], .11, 'triangle'],
            [0, .49, [131, 157, 147, 174, 161, 177, 139, 107], .041], [.54, .23, [530, 690, 825], .037]],
    hide: [[0, .34, [950, 880, 550, 265, 150], .073]],
    surprise: [[0, .105, [392, 523]], [.105, .29, [784, 830, 784], .073, 'triangle'], [.12, .24, [1175], .034]]
  };

  function stop(fade = false) {
    generation++;
    if (!current) return;
    const { bus, voices } = current;
    current = null;
    const now = context.currentTime;
    if (fade) bus.gain.linearRampToValueAtTime(0, now + .005);
    else bus.disconnect();
    for (const voice of voices) voice.stop(now + (fade ? .005 : 0));
  }

  async function play(name) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !Array.isArray(cues[name]) || document.hidden) return;
    stop(true);
    const id = generation;
    try {
      if (!context || context.state === 'closed') context = new Audio();
      if (context.state !== 'running') await context.resume();
      if (id !== generation || document.hidden || context.state !== 'running') return;
      const bus = context.createGain(), voices = new Set();
      current = { bus, voices };
      bus.connect(context.destination);
      const start = context.currentTime + .005;
      for (const [delay, duration, pitch, volume = .075, type = 'sine'] of cues[name]) {
        const voice = context.createOscillator(), env = context.createGain();
        const t = start + delay, end = t + duration;
        voice.type = type;
        voice.frequency.setValueAtTime(pitch[0], t);
        for (let i = 1; i < pitch.length; i++) {
          voice.frequency.exponentialRampToValueAtTime(pitch[i], t + duration * i / (pitch.length - 1));
        }
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(volume, t + .009);
        env.gain.linearRampToValueAtTime(volume * .65, t + duration * (pitch.length === 1 ? .13 : .55));
        env.gain.exponentialRampToValueAtTime(.0001, end);
        voice.connect(env).connect(bus);
        voice.onended = () => {
          voices.delete(voice);
          if (!voices.size) {
            bus.disconnect();
            if (current?.bus === bus) current = null;
          }
        };
        voice.start(t);
        voice.stop(end);
        voices.add(voice);
      }
    } catch {
      if (id === generation) stop();
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.papaSound = { play, stop: () => stop() };
})();
