/**
 * EL TRADUCTOR MÀGIC — motor pilot v2.2 (mòdul reutilitzable)
 * Sense dependències · file:// + HTTP
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "nostre-traductor-magic-v1";
  const SCHEMA = 2;
  const ROUNDS_PER_GAME = 4;
  const CELEBRATION_MS = 2000;
  const IDLE_CURIOUS_MS = 8000;
  const DOUBLE_TAP_MS = 900;
  const HIT_R = 40;

  const BOOK_SRC = {
    neutral: "assets/jocs-traductor/llibre-encantat-neutral.webp",
    content: "assets/jocs-traductor/llibre-encantat-content.webp",
    fallida: "assets/jocs-traductor/llibre-encantat-fallida.webp",
    curios: "assets/jocs-traductor/llibre-encantat-curios.webp",
  };

  const reducedMotion = () =>
    global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function rng() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function defaultPersist() {
    const nivells = {};
    for (let n = 1; n <= 4; n++) {
      nivells[String(n)] = { rondesOk: 0, completat: false, estrelles: 0 };
    }
    return { versioSchema: SCHEMA, nivells, partida: null };
  }

  function loadPersist() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultPersist();
      const data = JSON.parse(raw);
      if (data.versioSchema !== SCHEMA) return defaultPersist();
      return data;
    } catch (_e) {
      return defaultPersist();
    }
  }

  function savePersist(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_e) {
      /* pilot offline */
    }
  }

  function getLevelBank(bank, nivell) {
    const found = bank.nivells.find((x) => x.nivell === nivell);
    return found ? found.rondes.slice() : [];
  }

  function roundDifficulty(r) {
    const o = r.opcions.map((x) => x.toLowerCase());
    const c = r.correcta.toLowerCase();
    let score = 0;
    for (const opt of o) {
      if (opt === c) continue;
      let diff = 0;
      for (let i = 0; i < Math.min(opt.length, c.length); i++) {
        if (opt[i] !== c[i]) diff++;
      }
      score += diff + Math.abs(opt.length - c.length);
    }
    if (r.nivell === 4) score += c.split(/\s+/).length;
    if (r.origen && r.origen.length <= 2) score += 1;
    return score;
  }

  function shuffleInPlace(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function permuteOptions(seed) {
    const rng = mulberry32(seed);
    const p = [0, 1, 2];
    shuffleInPlace(p, rng);
    return p;
  }

  function selectPartidaRounds(pool, nivell, persist, resumeIds) {
    if (resumeIds && resumeIds.length === ROUNDS_PER_GAME) {
      return resumeIds.slice();
    }
    const seed = hashStr(
      String(nivell) + "|" + Date.now() + "|" + Math.random()
    );
    const rng = mulberry32(seed);
    const sorted = pool
      .slice()
      .sort((a, b) => roundDifficulty(b) - roundDifficulty(a));
    const hard = sorted.slice(0, Math.ceil(pool.length / 3));
    const easy = sorted.slice().reverse().slice(0, Math.ceil(pool.length / 3));

    const picked = [];
    const usedCat = new Set();
    const usedIds = new Set();

    function tryPick(candidates) {
      const shuffled = candidates.slice();
      shuffleInPlace(shuffled, rng);
      for (const r of shuffled) {
        if (usedIds.has(r.id) || picked.length >= ROUNDS_PER_GAME) continue;
        if (usedCat.has(r.catalegId) && picked.length < ROUNDS_PER_GAME - 1) {
          continue;
        }
        picked.push(r);
        usedIds.add(r.id);
        usedCat.add(r.catalegId);
      }
    }

    tryPick(hard.slice(0, 2));
    tryPick(easy.slice(0, 2));
    if (picked.length < ROUNDS_PER_GAME) {
      const rest = pool.filter((r) => !usedIds.has(r.id));
      shuffleInPlace(rest, rng);
      for (const r of rest) {
        if (picked.length >= ROUNDS_PER_GAME) break;
        if (!usedCat.has(r.catalegId) || picked.length >= ROUNDS_PER_GAME - 1) {
          picked.push(r);
          usedIds.add(r.id);
          usedCat.add(r.catalegId);
        }
      }
    }
    while (picked.length < ROUNDS_PER_GAME) {
      const rest = pool.filter((r) => !usedIds.has(r.id));
      if (!rest.length) break;
      const r = rest[Math.floor(rng() * rest.length)];
      picked.push(r);
      usedIds.add(r.id);
    }

    const ids = picked.map((r) => r.id);
    shuffleInPlace(ids, rng);
    return ids;
  }

  function findRound(bank, id) {
    for (const nv of bank.nivells) {
      const r = nv.rondes.find((x) => x.id === id);
      if (r) return r;
    }
    return null;
  }

  function catalegImagePath(id, resolveAsset) {
    const p = "assets/cataleg/" + id + ".webp";
    return resolveAsset ? resolveAsset(p) : p;
  }

  function isNivell4(nivell) {
    return Number(nivell) === 4;
  }

  function splitPhraseLines(text, nivell) {
    const words = String(text || "")
      .trim()
      .split(/\s+/);
    if (!isNivell4(nivell) || words.length < 2) return null;
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatTileLabel(text, nivell) {
    const lines = splitPhraseLines(text, nivell);
    if (!lines) return escapeHtml(text);
    return (
      '<span class="tm-tile__inner">' +
      escapeHtml(lines[0]) +
      "<br />" +
      escapeHtml(lines[1]) +
      "</span>"
    );
  }

  function setOrigenButton(btn, text, nivell) {
    const lines = splitPhraseLines(text, nivell);
    btn.classList.toggle("tm-origen--n4", !!lines);
    btn.classList.toggle(
      "tm-origen--paraula",
      !lines && nivell === 3 && String(text).length > 5
    );
    if (lines) {
      btn.innerHTML =
        '<span class="tm-origen-l1">' +
        escapeHtml(lines[0]) +
        '</span><span class="tm-origen-l2">' +
        escapeHtml(lines[1]) +
        "</span>";
    } else {
      btn.textContent = text;
    }
  }

  function init(root, bank, options) {
    if (!root || !bank) return;
    const resolveAsset =
      (options && options.resolveAsset) ||
      function (p) {
        return p;
      };

    const persist = loadPersist();
    let screen = "p1";

    const state = {
      persist,
      bank,
      nivell: persist.partida ? persist.partida.nivellActiu : null,
      ordreRondes: persist.partida ? persist.partida.ordreRondes.slice() : [],
      rondaIds: persist.partida ? persist.partida.rondaIds.slice() : [],
      indexActual: persist.partida ? persist.partida.indexActual : 0,
      seedsOpcions: persist.partida
        ? Object.assign({}, persist.partida.seedsOpcions)
        : {},
      roundErrors: 0,
      inputLocked: false,
      origenSelected: false,
      lastOrigTap: 0,
      idleTimer: null,
      curiosActive: false,
      tracePoints: [],
      drawing: false,
    };

    root.innerHTML = "";
    root.className = "tm-app";

    const stageWrap = document.createElement("div");
    stageWrap.className = "tm-stage-wrap";
    root.appendChild(stageWrap);

    let clearTrace = function () {};

    function bibliotecaSceneBgStyle() {
      const bib =
        typeof global.IMG === "function"
          ? global.IMG("biblioteca")
          : "imagenes/biblioteca.webp";
      return {
        background: "",
        backgroundImage: `linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${bib}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      };
    }

    function applyTraductorSceneBg(sceneEl) {
      if (!sceneEl) return;
      if (sceneEl.classList.contains("univers-vidre-prep") && typeof universVidreSceneBg === "function") {
        const uv = universVidreSceneBg("biblioteca");
        sceneEl.setAttribute("style", uv);
        return;
      }
      const bg = bibliotecaSceneBgStyle();
      sceneEl.style.background = bg.background;
      sceneEl.style.backgroundImage = bg.backgroundImage;
      sceneEl.style.backgroundSize = bg.backgroundSize;
      sceneEl.style.backgroundPosition = bg.backgroundPosition;
    }

    function setScreen(name) {
      screen = name;
      const acces = name === "p1" || name === "p2";
      const fullStage = acces || name === "p3";
      screenP1.classList.toggle("is-active", name === "p1");
      screenP2.classList.toggle("is-active", name === "p2");
      screenP3.classList.toggle("is-active", name === "p3");
      if (p5Bar) p5Bar.classList.remove("is-visible");
      const scene = root.closest(".f2-scene--traductor");
      if (scene) {
        scene.classList.toggle("univers-vidre-prep", name === "p1");
        scene.classList.toggle("f2-scene--traductor-acces", acces);
        scene.classList.toggle("f2-scene--traductor-stage-full", fullStage);
        applyTraductorSceneBg(scene);
      }
      stageWrap.classList.toggle("tm-stage-wrap--acces", acces);
      stageWrap.classList.toggle("tm-stage-wrap--full", fullStage);
    }

    function levelName(n) {
      const nv = bank.nivells.find((x) => x.nivell === n);
      return nv ? nv.nom : "";
    }

    function startLevel(nivell, replay) {
      state.nivell = nivell;
      const pool = getLevelBank(bank, nivell);
      let resume = null;
      if (
        !replay &&
        persist.partida &&
        persist.partida.nivellActiu === nivell &&
        persist.partida.rondaIds &&
        persist.partida.rondaIds.length === ROUNDS_PER_GAME
      ) {
        resume = persist.partida.rondaIds;
      }
      state.rondaIds = selectPartidaRounds(pool, nivell, persist, resume);
      if (
        !replay &&
        persist.partida &&
        persist.partida.nivellActiu === nivell &&
        persist.partida.ordreRondes
      ) {
        state.ordreRondes = persist.partida.ordreRondes.slice();
      } else {
        const rng = mulberry32(hashStr(state.rondaIds.join(",")));
        state.ordreRondes = state.rondaIds.slice();
        shuffleInPlace(state.ordreRondes, rng);
      }
      state.indexActual = replay
        ? 0
        : persist.partida &&
            persist.partida.nivellActiu === nivell &&
            !replay
          ? persist.partida.indexActual || 0
          : 0;
      state.seedsOpcions = replay
        ? {}
        : persist.partida &&
            persist.partida.nivellActiu === nivell &&
            persist.partida.seedsOpcions
          ? Object.assign({}, persist.partida.seedsOpcions)
          : {};
      state.persist.partida = {
        nivellActiu: nivell,
        rondaIds: state.rondaIds.slice(),
        ordreRondes: state.ordreRondes.slice(),
        indexActual: state.indexActual,
        seedsOpcions: Object.assign({}, state.seedsOpcions),
      };
      savePersist(state.persist);
      beginRound();
      setScreen("p3");
    }

    let p5Bar;
    let traceCol;
    let tilesCol;
    let muralCol;

    function hideP5Ui() {
      if (p5Bar) p5Bar.classList.remove("is-visible");
      tilesCol.classList.remove("tm-play-hidden");
      origenBtn.classList.remove("tm-play-hidden");
      traceCol.classList.remove("tm-play-hidden");
      if (muralCol) muralCol.classList.remove("tm-play-hidden");
    }

    function setTraceReady(on) {
      if (!traceCol) return;
      traceCol.classList.toggle("is-trace-ready", !!on);
    }

    function selectOrigen() {
      state.origenSelected = true;
      origenBtn.classList.add("is-selected");
      state.lastOrigTap = Date.now();
      resetIdleTimer();
    }

    function pointerInMural(evt) {
      if (!muralCol) return false;
      const r = muralCol.getBoundingClientRect();
      return (
        evt.clientX >= r.left &&
        evt.clientX <= r.right &&
        evt.clientY >= r.top &&
        evt.clientY <= r.bottom
      );
    }

    function beginRound() {
      hideP5Ui();
      resetRoundUi();
      if (state.indexActual >= ROUNDS_PER_GAME) {
        showP5();
        return;
      }
      const roundId = state.ordreRondes[state.indexActual];
      const round = findRound(bank, roundId);
      if (!round) return;

      state.roundErrors = 0;
      state.inputLocked = false;

      hudLevel.textContent = levelName(state.nivell);
      updateHudStars();

      setOrigenButton(origenBtn, round.origen, state.nivell);
      origenBtn.classList.remove("is-selected");
      state.origenSelected = false;
      setTraceReady(false);
      screenP3.classList.toggle("tm-p3--n4", isNivell4(state.nivell));
      globEl.textContent = round.llibre && round.llibre.glob ? round.llibre.glob : "";
      globEl.classList.remove("is-visible");
      const globSeed = hashStr(roundId + "|glob") % 100;
      if (globEl.textContent && globSeed < 35) {
        globEl.classList.add("is-visible");
      }

      if (!state.seedsOpcions[roundId]) {
        state.seedsOpcions[roundId] =
          hashStr(roundId + "|" + (state.nivell || 0)) % 100000;
      }
      state.persist.partida.seedsOpcions = Object.assign({}, state.seedsOpcions);
      state.persist.partida.indexActual = state.indexActual;
      savePersist(state.persist);

      const perm = permuteOptions(state.seedsOpcions[roundId]);
      state.tileOrderKey = perm
        .map((idx) => round.opcions[idx])
        .join("|");
      tilesStack.querySelectorAll(".tm-tile").forEach((n) => n.remove());
      perm.forEach((idx, vis) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tm-tile";
        btn.dataset.value = round.opcions[idx];
        btn.dataset.idx = String(vis);
        btn.innerHTML = formatTileLabel(round.opcions[idx], state.nivell);
        btn.addEventListener("click", () => onTileTap(btn, round));
        tilesStack.appendChild(btn);
      });

      setBookState("neutral");
      resetIdleTimer();
    }

    function currentRound() {
      const id = state.ordreRondes[state.indexActual];
      return findRound(bank, id);
    }

    function onTileTap(btn, round) {
      if (state.inputLocked) return;
      state.lastVia = "A";
      const val = (btn.dataset.value || "").toLowerCase();
      const ok = val === round.correcta.toLowerCase();
      if (ok) {
        handleSuccess(round);
      } else {
        handleError(btn);
      }
    }

    function handleError(btn) {
      state.roundErrors++;
      setBookState("fallida");
      btn.classList.add("tm-shake");
      setTimeout(() => btn.classList.remove("tm-shake"), 500);
      clearTrace();
      state.origenSelected = false;
      origenBtn.classList.remove("is-selected");
      setTraceReady(false);

      const dur = reducedMotion() ? 200 : 600;
      setTimeout(() => setBookState("neutral"), dur);
      resetIdleTimer();
    }

    function handleSuccess(round) {
      state.inputLocked = true;
      clearIdleTimer();
      setBookState("content");

      const nvKey = String(state.nivell);
      const stars = Math.min(
        4,
        (state.persist.nivells[nvKey].estrelles || 0) + 1
      );
      state.persist.nivells[nvKey].estrelles = stars;
      state.persist.nivells[nvKey].rondesOk = Math.max(
        state.persist.nivells[nvKey].rondesOk || 0,
        stars
      );
      updateHudStars(state.indexActual);

      const delay =
        round.sorpresa && round.sorpresa.durada
          ? round.sorpresa.durada
          : CELEBRATION_MS;
      const wait = reducedMotion() ? 400 : delay;

      setTimeout(() => {
        state.indexActual++;
        state.persist.partida.indexActual = state.indexActual;
        if (state.indexActual >= ROUNDS_PER_GAME) {
          state.persist.nivells[nvKey].completat = true;
          state.persist.partida = null;
          savePersist(state.persist);
          showP5();
        } else {
          savePersist(state.persist);
          beginRound();
        }
      }, wait);
    }

    function showP5() {
      state.inputLocked = true;
      clearIdleTimer();
      setBookState("content");
      tilesCol.classList.add("tm-play-hidden");
      origenBtn.classList.add("tm-play-hidden");
      traceCol.classList.add("tm-play-hidden");
      if (muralCol) muralCol.classList.add("tm-play-hidden");
      setTraceReady(false);
      clearTrace();
      p5Title.textContent = levelName(state.nivell);
      const est = state.persist.nivells[String(state.nivell)].estrelles;
      let s = "";
      for (let i = 0; i < 4; i++) {
        s += i < est ? "★" : "☆";
      }
      p5Stars.textContent = s;
      hudLevel.textContent = levelName(state.nivell);
      updateHudStars();
      confettiLayer.innerHTML = "";
      if (!reducedMotion()) {
        for (let i = 0; i < 24; i++) {
          const p = document.createElement("span");
          p.style.left = Math.random() * 100 + "%";
          p.style.animationDelay = Math.random() * 2 + "s";
          p.style.background = ["#d4a017", "#e85", "#6a4", "#48c"][i % 4];
          confettiLayer.appendChild(p);
        }
      }
      p5Bar.classList.add("is-visible");
    }

    function setBookState(name) {
      bookImg.src = resolveAsset(BOOK_SRC[name] || BOOK_SRC.neutral);
      bookWrap.classList.remove("is-content", "is-fallida", "is-curios");
      if (name === "content") bookWrap.classList.add("is-content");
      if (name === "fallida") bookWrap.classList.add("is-fallida");
      if (name === "curios") bookWrap.classList.add("is-curios");
      state.curiosActive = name === "curios";
    }

    function resetIdleTimer() {
      clearIdleTimer();
      state.idleTimer = setTimeout(() => {
        if (!state.inputLocked && screen === "p3") {
          setBookState("curios");
        }
      }, IDLE_CURIOUS_MS);
    }

    function clearIdleTimer() {
      if (state.idleTimer) {
        clearTimeout(state.idleTimer);
        state.idleTimer = null;
      }
      if (state.curiosActive) setBookState("neutral");
    }

    function resetRoundUi() {
      state.inputLocked = false;
      clearTrace();
    }

    function sessionStarsLit() {
      if (state.indexActual >= ROUNDS_PER_GAME) return ROUNDS_PER_GAME;
      if (state.inputLocked) {
        return Math.min(ROUNDS_PER_GAME, state.indexActual + 1);
      }
      return Math.min(ROUNDS_PER_GAME, state.indexActual);
    }

    function updateHudStars(popIndex) {
      const lit = sessionStarsLit();
      hudStars.setAttribute("aria-label", lit + " de 4 estrelles");
      hudStars.textContent = "";
      hudStars.className = "tm-hud-stars tm-stars";
      for (let i = 0; i < ROUNDS_PER_GAME; i++) {
        const star = document.createElement("span");
        const on = i < lit;
        star.className = on ? "tm-star-on" : "tm-star-off";
        star.textContent = on ? "★" : "☆";
        star.setAttribute("aria-hidden", "true");
        if (popIndex === i) star.classList.add("tm-star--pop");
        hudStars.appendChild(star);
      }
    }

    /* --- DOM builders --- */
    function buildP1() {
      const el = document.createElement("div");
      el.className = "tm-screen tm-p1 tm-p1--access";
      const thumbSrc = resolveAsset(
        "assets/jocs-traductor/traductor-hub-vinyeta.webp"
      );
      const foxSrc = resolveAsset(
        "imagenes/personatges/personatge-guineu.webp"
      );
      const tmChrome =
        (typeof universVidreCloseBtn === "function" ? universVidreCloseBtn("traductor-library") : "") +
        (typeof universVidreHeading === "function" ? universVidreHeading("EL TRADUCTOR MÀGIC") : "");
      el.innerHTML =
        '<div class="dif-ready dif-ready--traductor-entry" role="region" aria-labelledby="tm-prep-title">' +
        '<div class="dif-ready-card univers-vidre-prep-card">' +
        tmChrome +
        '<p id="tm-prep-title" class="dif-ready-title visually-hidden">EL TRADUCTOR MÀGIC</p>' +
        '<div class="tm-prep-thumb-wrap" aria-hidden="true"><img class="dif-prep-scene tm-prep-thumb" src="' +
        thumbSrc +
        '" alt="" decoding="async" draggable="false"></div>' +
        '<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row">' +
        '<figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true">' +
        '<img src="' +
        foxSrc +
        '" alt="" decoding="async" draggable="false"></figure>' +
        '<p class="ombres-prep-bubble" role="note">UNEIX LES LLETRES AL PERGAMÍ!</p></div></div>' +
        '<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry">' +
        '<div class="ombres-level-btns-primary">' +
        '<button type="button" class="f2-btn ombres-level-btn ombres-level-btn--primary tm-btn-comencar">COMENÇAR</button>' +
        "</div></div></div></div>";
      el.querySelector(".tm-btn-comencar").addEventListener("click", () => {
        setScreen("p2");
      });
      const uvClose = el.querySelector(".univers-vidre-close");
      if (uvClose) {
        uvClose.addEventListener("click", (e) => {
          e.preventDefault();
          if (typeof action === "function") action("traductor-library");
        });
      }
      return el;
    }

    function buildP2() {
      const el = document.createElement("div");
      el.className = "tm-screen tm-p2 tm-p2--access";
      const bgSrc = resolveAsset(
        "assets/jocs-traductor/traductor-escenari-base.webp"
      );
      el.innerHTML =
        '<img class="tm-p2-bg" src="' +
        bgSrc +
        '" alt="" decoding="async" draggable="false">' +
        '<div class="tm-acces-veil" aria-hidden="true"></div>' +
        '<button type="button" class="tm-acces-back" aria-label="Enrere">←</button>' +
        '<p class="tm-acces-title">TRIA EL TEU NIVELL</p>' +
        '<div class="tm-level-grid"></div>';
      el.querySelector(".tm-acces-back").addEventListener("click", () => {
        setScreen("p1");
      });
      const grid = el.querySelector(".tm-level-grid");
      bank.nivells.forEach((nv) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tm-level-card";
        btn.dataset.nivell = String(nv.nivell);
        btn.innerHTML =
          '<span class="tm-level-card__num">' +
          nv.nivell +
          ".</span>" +
          '<span class="tm-level-card__name">' +
          nv.nom +
          "</span>";
        btn.addEventListener("click", () => startLevel(nv.nivell, false));
        grid.appendChild(btn);
      });
      return el;
    }

    const screenP3 = document.createElement("div");
    screenP3.className = "tm-screen tm-p3";

    function buildP3() {
      const bg = document.createElement("img");
      bg.className = "tm-scene-bg";
      bg.src = resolveAsset("assets/jocs-traductor/traductor-escenari-base.webp");
      bg.alt = "";
      screenP3.appendChild(bg);

      const hud = document.createElement("div");
      hud.className = "tm-hud";
      hud.innerHTML =
        '<button type="button" class="tm-back-p2" aria-label="Nivells">←</button>' +
        '<div class="tm-hud-center">' +
        '<span class="tm-hud-level"></span>' +
        "</div>" +
        '<span class="tm-hud-stars"></span>';
      screenP3.appendChild(hud);

      const layout = document.createElement("div");
      layout.className = "tm-layout";
      screenP3.appendChild(layout);

      const left = document.createElement("div");
      left.className = "tm-left";
      layout.appendChild(left);

      const bookAnchor = document.createElement("div");
      bookAnchor.className = "tm-book-anchor";
      const bookWrap = document.createElement("div");
      bookWrap.className = "tm-book-wrap";
      const bookImg = document.createElement("img");
      bookImg.className = "tm-book-img";
      bookImg.src = resolveAsset(BOOK_SRC.neutral);
      bookImg.alt = "";
      const bookGlow = document.createElement("div");
      bookGlow.className = "tm-book-glow";
      bookWrap.appendChild(bookImg);
      bookWrap.appendChild(bookGlow);
      bookAnchor.appendChild(bookWrap);
      left.appendChild(bookAnchor);

      const globEl = document.createElement("div");
      globEl.className = "tm-glob";
      left.appendChild(globEl);

      muralCol = document.createElement("div");
      muralCol.className = "tm-mural-col";
      layout.appendChild(muralCol);

      const wallGap = document.createElement("div");
      wallGap.className = "tm-wall-gap";
      muralCol.appendChild(wallGap);

      const origenBtn = document.createElement("button");
      origenBtn.type = "button";
      origenBtn.className = "tm-origen";
      wallGap.appendChild(origenBtn);

      tilesCol = document.createElement("div");
      tilesCol.className = "tm-right";
      layout.appendChild(tilesCol);

      traceCol = document.createElement("div");
      traceCol.className = "tm-trace-col";
      layout.appendChild(traceCol);

      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.classList.add("tm-trace-svg");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.classList.add("tm-trace-path");
      svg.appendChild(path);
      traceCol.appendChild(svg);

      const tilesStack = document.createElement("div");
      tilesStack.className = "tm-tiles-stack";
      tilesCol.appendChild(tilesStack);

      const confettiLayer = document.createElement("div");
      confettiLayer.className = "tm-confetti-layer";
      screenP3.appendChild(confettiLayer);

      p5Bar = document.createElement("div");
      p5Bar.className = "tm-p5-bar";
      p5Bar.innerHTML =
        '<p class="tm-p5-label"></p>' +
        '<div class="tm-p5-stars tm-stars" aria-hidden="true"></div>' +
        '<div class="tm-p5-actions">' +
        '<button type="button" data-act="levels">TRIA UN ALTRE NIVELL</button>' +
        '<button type="button" data-act="replay">TORNA A JUGAR</button>' +
        "</div>";
      screenP3.appendChild(p5Bar);
      p5Bar.querySelector('[data-act="levels"]').addEventListener("click", () => {
        hideP5Ui();
        setScreen("p2");
      });
      p5Bar.querySelector('[data-act="replay"]').addEventListener("click", () => {
        hideP5Ui();
        if (state.nivell != null) startLevel(state.nivell, true);
      });

      hud.querySelector(".tm-back-p2").addEventListener("click", () => {
        savePartidaSnapshot();
        setScreen("p2");
        clearIdleTimer();
      });

      origenBtn.addEventListener("click", () => {
        if (state.inputLocked) return;
        resetIdleTimer();
      });

      function savePartidaSnapshot() {
        if (state.nivell == null) return;
        state.persist.partida = {
          nivellActiu: state.nivell,
          rondaIds: state.rondaIds.slice(),
          ordreRondes: state.ordreRondes.slice(),
          indexActual: state.indexActual,
          seedsOpcions: Object.assign({}, state.seedsOpcions),
        };
        savePersist(state.persist);
      }

      function svgPoint(evt) {
        const pt = svg.createSVGPoint();
        pt.x = evt.clientX;
        pt.y = evt.clientY;
        const ctm = svg.getScreenCTM();
        if (!ctm) return { x: 0, y: 0 };
        return pt.matrixTransform(ctm.inverse());
      }

      function onPointerDown(evt) {
        if (state.inputLocked) return;
        if (!state.origenSelected) {
          if (!pointerInMural(evt)) return;
          selectOrigen();
        }
        state.drawing = true;
        state.tracePoints = [svgPoint(evt)];
        path.setAttribute("d", pointPath(state.tracePoints));
        svg.setPointerCapture(evt.pointerId);
        resetIdleTimer();
      }

      function onPointerMove(evt) {
        if (!state.drawing) return;
        state.tracePoints.push(svgPoint(evt));
        path.setAttribute("d", pointPath(state.tracePoints));
      }

      function onPointerUp(evt) {
        if (!state.drawing) return;
        state.drawing = false;
        try {
          svg.releasePointerCapture(evt.pointerId);
        } catch (_e) {}
        const tile = hitTile(evt.clientX, evt.clientY);
        const round = currentRound();
        if (tile && round) {
          onTileTap(tile, round, "B");
        }
        setTimeout(clearTrace, reducedMotion() ? 50 : 300);
      }

      function pointPath(pts) {
        if (!pts.length) return "";
        let d = "M " + pts[0].x + " " + pts[0].y;
        for (let i = 1; i < pts.length; i++) {
          d += " L " + pts[i].x + " " + pts[i].y;
        }
        return d;
      }

      clearTrace = function () {
        state.tracePoints = [];
        state.drawing = false;
        path.setAttribute("d", "");
      };

      function hitTile(clientX, clientY) {
        const buttons = tilesStack.querySelectorAll(".tm-tile");
        for (const btn of buttons) {
          const r = btn.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const dx = clientX - cx;
          const dy = clientY - cy;
          if (dx * dx + dy * dy <= HIT_R * HIT_R) return btn;
        }
        return null;
      }

      /* expose refs for outer closures */
      return screenP3;
    }

    buildP3();
    const screenP1 = buildP1();
    const screenP2 = buildP2();
    stageWrap.appendChild(screenP1);
    stageWrap.appendChild(screenP2);
    stageWrap.appendChild(screenP3);

    /* Need refs from buildP3 - rebuilt with assignment pattern */
    const hudLevel = screenP3.querySelector(".tm-hud-level");
    const hudStars = screenP3.querySelector(".tm-hud-stars");
    const origenBtn = screenP3.querySelector(".tm-origen");
    const globEl = screenP3.querySelector(".tm-glob");
    const bookWrap = screenP3.querySelector(".tm-book-wrap");
    const bookImg = screenP3.querySelector(".tm-book-img");
    const tilesStack = screenP3.querySelector(".tm-tiles-stack");
    const confettiLayer = screenP3.querySelector(".tm-confetti-layer");
    p5Bar = screenP3.querySelector(".tm-p5-bar");
    const p5Title = p5Bar.querySelector(".tm-p5-label");
    const p5Stars = p5Bar.querySelector(".tm-p5-stars");

    global.addEventListener("beforeunload", () => {
      if (state.nivell != null && screen === "p3") {
        state.persist.partida = {
          nivellActiu: state.nivell,
          rondaIds: state.rondaIds.slice(),
          ordreRondes: state.ordreRondes.slice(),
          indexActual: state.indexActual,
          seedsOpcions: Object.assign({}, state.seedsOpcions),
        };
        savePersist(state.persist);
      }
    });

    if (persist.partida && persist.partida.nivellActiu) {
      state.nivell = persist.partida.nivellActiu;
      state.rondaIds = persist.partida.rondaIds.slice();
      state.ordreRondes = persist.partida.ordreRondes.slice();
      state.indexActual = persist.partida.indexActual;
      state.seedsOpcions = Object.assign({}, persist.partida.seedsOpcions);
    }
    setScreen("p1");

    const api = {
      storageKey: STORAGE_KEY,
      getState: () => ({
        nivell: state.nivell,
        tileOrderKey: state.tileOrderKey,
        lastVia: state.lastVia,
        seedsOpcions: Object.assign({}, state.seedsOpcions),
        persist: JSON.parse(JSON.stringify(state.persist)),
      }),
      clickCorrectTile: () => {
        const round = currentRound();
        if (!round) return false;
        const tiles = tilesStack.querySelectorAll(".tm-tile");
        for (const btn of tiles) {
          if ((btn.dataset.value || "").toLowerCase() === round.correcta.toLowerCase()) {
            onTileTap(btn, round);
            return true;
          }
        }
        return false;
      },
    };
    if (options && options.exposeTestApi) {
      global.__TM_TEST__ = api;
    }
    return api;
  }

  global.TraductorMagic = {
    STORAGE_KEY,
    SCHEMA,
    init,
    loadPersist,
    savePersist,
    selectPartidaRounds,
    permuteOptions,
  };
})(typeof window !== "undefined" ? window : globalThis);