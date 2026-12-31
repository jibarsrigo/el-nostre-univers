/**
 * EL TRADUCTOR MÀGIC — motor pilot v2.2 (mòdul reutilitzable)
 * Sense dependències · file:// + HTTP
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "nostre-traductor-magic-v1";
  const SCHEMA = 2;
  const ROUNDS_PER_GAME = 4;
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
      reading: false,
      expressionTimer: null,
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
      if (name !== "p3") {
        stopReading();
        clearIdleTimer();
      }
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
      // Una partida antiga desada a l'índex 4 ja s'ha acabat.
      if (persist.partida && persist.partida.nivellActiu === nivell &&
          persist.partida.indexActual >= ROUNDS_PER_GAME) replay = true;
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
      // El confeti és del final, mai de la lectura següent.
      confettiLayer.replaceChildren();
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
      stopReading();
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
        handleSuccess(btn);
      } else {
        handleError(btn);
      }
    }

    // El llibre es fa un embolic. Tot el gest es pot interrompre.
    let cancelOops, lastMiss;
    const portrait = new Image();
    portrait.src = resolveAsset(BOOK_SRC.neutral);
    function clearMiss() {
      if (lastMiss) lastMiss.classList.remove("tm-shake");
      lastMiss = null;
    }
    function stopOops() {
      clearMiss();
      if (cancelOops) { cancelOops(); cancelOops = null; }
    }

    function oops(btn) {
      clearTimeout(state.expressionTimer);
      const quiet = global.matchMedia("(prefers-reduced-motion: reduce)");
      // Si torna a provar mentre el llibre reacciona, respon només la fitxa.
      if (cancelOops && !quiet.matches) {
        if (lastMiss !== btn) clearMiss();
        lastMiss = btn;
        btn.classList.add("tm-shake");
        for (const anim of btn.getAnimations()) {
          if (anim.animationName === "tm-tile-shake") anim.currentTime = 0;
        }
        return;
      }
      stopOops();
      const layer = document.createElement("canvas");
      const c = !quiet.matches && layer.getContext("2d");
      if (!c || !portrait.complete || portrait.naturalWidth !== 900) {
        setBookState("fallida");
        state.expressionTimer = setTimeout(() => {
          if (root.isConnected && !state.inputLocked && screen === "p3") setBookState("neutral");
        }, quiet.matches ? 200 : 600);
        return;
      }
      if (bookWrap.classList.contains("is-curios") || bookWrap.classList.contains("is-fallida")) setBookState("neutral");
      const k = Math.min(.86, Math.max(.5, bookWrap.clientWidth * Math.max(1.65,devicePixelRatio)/900));
      layer.width = Math.round(960*k);
      layer.height = Math.round(800*k);
      layer.setAttribute("aria-hidden","true");
      layer.style.cssText="position:absolute;pointer-events:none;left:-3.333333%;top:16.363636%;width:106.666667%;height:72.727273%";
      const skin = document.createElement("canvas");
      skin.width=900; skin.height=600;
      const q=skin.getContext("2d");
      q.translate(0,-330);
      q.drawImage(portrait,0,0);
      // Extreure la cara del paper sense perdre les vores del llom.
      // Continuar les dues vores del llom sota la muntura quan gira.
      q.drawImage(portrait,351,626,61,44,351,462,61,153);
      q.drawImage(portrait,478,626,62,44,478,462,62,153);
      q.drawImage(portrait,412,460,66,18,412,477,66,198);
      const {sin,cos,PI,min,max}=Math;
      function ease(x){x=max(0,min(1,x));return x*x*(3-2*x)}
      function keys(t,a) {
        let i=0;
        while(i+2<a.length && t>a[i+2])i+=2;
        return i+2>=a.length?a[i+1]:a[i+1]+(a[i+3]-a[i+1])*ease((t-a[i])/(a[i+2]-a[i]));
      }
      function oval(x,y,w,h,fill){
        c.beginPath(); c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=fill;c.fill();
      }
      function ink(path,fill,edge,width) {
        const shape=new Path2D(path);
        if(fill){c.fillStyle=fill;c.fill(shape)}
        if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(shape)}
      }
      const gaze = (Number(btn.dataset.idx)-1)*15;
      // Mira la resposta, ensuma, esternuda i intenta tornar a posar-se el monòcul.
      const beat=[0,0,.16,.13,.31,.055,.50,.37,.615,1.065,.82,.36,1.01,.55,1.32,.21,1.56,.14,1.83,.28,1.97,.07,2.11,.48,2.31,.08,2.42,.15,2.68,0];
      const glass=[0,0,.49,0,.56,-.11,.81,2.89,1.07,1.84,1.30,2.48,1.53,2.18,1.78,2.33,1.95,2.58,2.16,-.12,2.26,.115,2.36,-.04,2.47,0];
      const coil=new Path2D();
      for(let i=0;i<=72;i++){
        const a=i*.159,r=2+i*.47;
        coil.lineTo(r*cos(a),r*sin(a));
      }
      const brow=new Path2D("M-26 -4 Q-24 -14 -9 -12 Q19 -11 29 20 Q30 26 23 19 Q2 0 -17 1 Q-25 1 -26 -4");
      // L'ull es queda al llom. Només gira la muntura, subjecta pel passador.
      const ring=new Path2D();
      ring.arc(0,0,65,0,2*PI);
      ring.moveTo(49,0);ring.arc(0,0,49,0,2*PI);
      const rim=new Path2D();rim.arc(0,0,58,0,2*PI);
      const glint=new Path2D("M-42 1 Q-42 -34 -11 -42 Q-32 -25 -42 1 M32 28 Q42 12 42 2 Q46 20 32 28");
      const band=new Path2D("M-43 5L-2 -44Q6 -46 17 -42L-38 21Z M-34 27L24 -39L28 -36L-31 31Z");
      const lens=c.createLinearGradient(-32,-30,23,48);
      lens.addColorStop(0,"#6299d293");lens.addColorStop(.58,"#a6dbee34");lens.addColorStop(1,"#426ea595");
      const glow=c.createRadialGradient(0,3,47,0,4,77);
      glow.addColorStop(0,"#60233177");glow.addColorStop(1,"#60233100");
      function paint(t) {
        const pose=a=>keys(t,a);
        const lean=pose([0,0,.17,14,.34,-9,.51,-49,.636,57,.85,-58,1.08,24,1.33,-14,1.52,-3,1.75,-76,1.92,-57,2.12,39,2.31,-10,2.53,12,2.73,0]);
        const bend=pose([0,1,.18,.94,.32,.99,.49,1.115,.62,.765,.83,1.055,1.01,.97,1.24,1,1.53,1,1.76,.968,1.96,.855,2.114,1.065,2.29,.94,2.46,1.021,2.68,1]);
        const dizzy=pose([0,0,.65,0,.77,1,1.178,1,1.285,0]);
        const blink=pose([0,0,.14,.52,.25,.26,.46,.93,.51,.83,.59,1,.67,1,.786,0,1.15,0,1.262,1,1.37,0,1.85,0,2.03,1,2.17,1,2.34,0,2.53,.14,2.72,0]);
        const surprise=pose([0,0,.17,.28,.47,1,.66,.43,.824,.91,1.26,.53,1.46,1,1.69,.86,1.98,.27,2.19,.64,2.7,0]);
        const look=pose([0,0,1.24,0,1.37,1,1.8,1,2.04,0]);
        const wind=pose([0,0,.19,.32,.28,.20,.485,1,.577,0]);
        const flick=pose([0,0,1.77,0,1.965,1,2.17,0]);
        const tilt=pose(glass);
        c.setTransform(layer.width/960,0,0,layer.height/800,layer.width/32,-layer.height*.225);
        c.clearRect(-30,180,960,800);
        c.lineJoin=c.lineCap="round";
        const lift=keys(t,beat);
        if(lift>.01) {
          c.save();c.translate(444,901);c.scale(396-151*lift,25);
          const shade=c.createRadialGradient(0,0,0,0,0,1);
          shade.addColorStop(0,"#421132be");shade.addColorStop(1,"#42113200");
          c.globalAlpha=min(1,lift);c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
        }
        c.save();c.translate(450,906);c.transform(1,0,-lean/530,bend,0,0);c.translate(-450,-906);
        // La tapa esquerra acompanya la mirada i fa la darrera empenta.
        for(const s of [-1,1]){
          const angle=keys(t-(s===1 ? .038 : 0),beat)+(s<0 ? .25*look+.32*pose([0,0,1.96,0,2.09,1,2.26,0]) : 0);
          const hinge=s<0?402:489;
          const x=s<0?0:hinge,w=s<0?hinge:900-hinge;
          c.save();c.translate(hinge,0);c.transform(cos(angle),-s*.43*sin(angle),0,1,0,0);c.translate(-hinge,0);
          c.drawImage(skin,x,0,w,600,x,330,w,600);
          c.restore();
        }
        c.drawImage(skin,400,0,91,600,400,330,91,600);
        // Agafa aire amb la boca petita, es queda bocabadat i fa un somriure tímid.
        const open=pose([0,1,.17,.13,.32,.36,.50,1.18,.62,.86,.79,1.11,1.2,.83,1.32,.21,1.43,.74,1.75,.57,1.98,.12,2.12,.08,2.32,.4,2.53,.97,2.74,1]);
        const round=pose([0,0,.18,.85,.32,.44,.49,.97,.63,.17,.82,.24,1.2,.15,1.36,.95,1.76,.84,1.97,.21,2.24,.06,2.61,0]);
        const mouthW=30-14*round+5*dizzy,mouthH=5+open*20;
        c.save();c.translate(445-7*look,645+3*wind-8*flick);c.rotate(.15*wind-.23*look);
        c.scale(mouthW/30,mouthH/25);
        const mouth=new Path2D();
        mouth.moveTo(-30,-20+20*round);
        mouth.bezierCurveTo(-15,-12-23*round,15,-12-23*round,30,-22+22*round);
        mouth.bezierCurveTo(27,8,15,24,0,24);
        mouth.bezierCurveTo(-15,24,-27,7,-30,-20+20*round);
        c.fillStyle="#43101a";c.fill(mouth);c.lineWidth=4;c.strokeStyle="#722125";c.stroke(mouth);
        c.clip(mouth);oval(0,22,20,16,"#ef674a");oval(-6,11,7,2,"#ffad79");c.restore();
        const tongue=pose([0,0,.58,0,.76,1.02,1.07,.78,1.24,0]);
        if(tongue>.02){
          c.save();c.translate(446,649);c.scale(tongue,tongue);
          c.rotate(.48*sin((t-.70)*14)-.38);
          const coral=c.createLinearGradient(0,0,0,53);coral.addColorStop(0,"#bc3128");coral.addColorStop(1,"#ff9872");
          ink("M-17 4Q-9 -10 16 0C17 13 33 26 23 42C16 55 -3 53 -7 39Q-10 16 -17 4",coral,"#77202a",3);
          ink("M0 4Q7 12 6 25",null,"#aa372d",2.6);c.restore();
        }
        const zoom=pose([0,1,.17,1.19,.31,1.13,.49,1.32,.63,1.18,.815,1.38,1.13,1.27,1.28,1.19,1.42,1.42,1.76,1.33,2.01,1.14,2.17,1.27,2.38,1.18,2.73,1]);
        c.save();c.translate(450-6*look,546-21*surprise+6*blink);c.scale(zoom,zoom);
        oval(0,4,76,77,glow);
        const white=c.createRadialGradient(-8,-5,2,0,0,51);
        white.addColorStop(0,"#fffefa");white.addColorStop(.73,"#fff6e8");white.addColorStop(1,"#edc9ac");
        c.save();
        const lid=1-.98*blink*blink;
        c.scale(1,lid);
        if(blink>.73)c.globalAlpha=1-ease((blink-.73)/.24);
        oval(0,0,50,50,white);
        c.strokeStyle="#5e191c";c.lineWidth=5+4*blink;c.stroke();c.clip();
        if(blink<.92) {
          if(dizzy>.04){
            c.rotate(PI*1.6*ease((t-.68)/.56));
            c.strokeStyle="#52231b";c.lineWidth=7;c.stroke(coil);
          } else {
            const xx=pose([0,19,.105,26,.28,19,.48,2,.59,0,1.25,0,1.38,7,1.49,-22,1.63,-26,1.755,-14,1.86,-24,2.01,0,2.18,0,2.31,4,2.445,26,2.73,19]);
            const yy=pose([0,-6,.105,gaze,.21,gaze,.45,-20,.64,0,1.25,0,1.44,4,1.56,16,1.755,-3,1.87,14,2.18,0,2.32,-6,2.48,8,2.73,-6]);
            c.save();c.translate(xx,yy);
            c.beginPath();c.ellipse(0,0,24.7,26,0,0,2*PI);c.clip();
            c.drawImage(portrait,443,514,52,54,-26,-26,52,54);c.restore();
          }
        }
        c.restore();
        if(blink>.73){
          c.save();c.globalAlpha=ease((blink-.73)/.18);
          ink("M-41 6Q-3 -19 42 7 M-37 5L-48 -6 M37 5L47 -5",null,"#531e18",9);c.restore();
        }
        // El petit rebló daurat i la vora són del retrat. El vidre deixa veure la pàgina.
        c.save();c.translate(-69,-11);c.rotate(tilt);c.translate(69,11);
        c.save();c.translate(1,5);c.lineWidth=17;c.strokeStyle="#52112b46";c.stroke(rim);c.restore();
        c.save();c.clip(ring,"evenodd");c.drawImage(portrait,382,478,136,136,-68,-68,136,136);c.restore();
        const loose=ease(tilt/.8);
        if(loose>.01){
          c.globalAlpha=loose;
          c.rotate(-tilt*.81);
          oval(0,0,49,49,lens);
          c.fillStyle="#ffffffa8";c.fill(band);
          c.fillStyle="#fffffff0";c.fill(glint);
        }
        c.restore();
        c.save();c.beginPath();c.arc(-69,-11,15.6,0,2*PI);c.clip();
        c.drawImage(portrait,364,518,34,34,-86,-28,34,34);c.restore();
        c.restore();
        for(const s of [-1,1]){
          c.save();c.translate(446+s*(81+25*surprise),481-57*surprise+s*(13*dizzy-20*look)+10*blink+12*flick);
          c.scale(s,1);c.rotate(-.66*dizzy+.4*blink+.39*s*look-.24*wind);
          c.fillStyle="#552017";c.fill(brow);c.strokeStyle="#3f1112";c.lineWidth=1.7;c.stroke(brow);
          c.restore();
        }
        c.restore();
      }
      const started=performance.now();
      let frame;
      function oopsFrame(now){
        const t=max(0,(now-started)/1000);
        if (t>=2.76 || state.inputLocked || screen!=="p3" || !root.isConnected || quiet.matches) {
          stopOops();return;
        }
        paint(t);
        frame=requestAnimationFrame(oopsFrame);
      }
      cancelOops=()=>{
        cancelAnimationFrame(frame);layer.remove();
        bookImg.style.removeProperty("opacity");
      };
      paint(0);bookWrap.appendChild(layer);
      bookImg.style.opacity="0";lastMiss=btn;btn.classList.add("tm-shake");
      frame=requestAnimationFrame(oopsFrame);
    }

    function handleError(btn) {
      state.roundErrors++;
      oops(btn);
      clearTrace();
      state.origenSelected = false;
      origenBtn.classList.remove("is-selected");
      setTraceReady(false);

      resetIdleTimer();
    }

    function handleSuccess(btn) {
      state.inputLocked = true;
      clearIdleTimer();
      clearTimeout(state.expressionTimer);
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

      // El progrés s'anota una vegada. La pàgina llegida queda a la vista.
      state.indexActual++;
      state.persist.partida.indexActual = state.indexActual;
      const last = state.indexActual >= ROUNDS_PER_GAME;
      if (last) {
        state.persist.nivells[nvKey].completat = true;
        state.persist.partida = null;
      }
      savePersist(state.persist);
      state.reading = true;
      screenP3.classList.add("tm-reading");
      btn.classList.add("tm-matched");
      const keyboard = btn.matches(":focus-visible");
      for (const tile of tilesStack.children) tile.disabled = true;
      nextLabel.textContent = "SEGÜENT";
      next.hidden = false;
      celebrate();
      if (keyboard) {
        next.focus({ preventScroll: true });
      }
    }

    // Una fulla entremaliada. El llom, les tapes i les fulles comparteixen frontissa.
    let stopFlight;
    function endFlight() {
      if (stopFlight) stopFlight();
      stopFlight = null;
      bookWrap.classList.remove("tm-flying");
    }
    function celebrate() {
      endFlight();
      if (!state.reading || screen !== "p3" || reducedMotion()) return;
      const quiet = global.matchMedia("(prefers-reduced-motion: reduce)");
      const layer = document.createElement("canvas");
      layer.className = "tm-flight";
      layer.setAttribute("aria-hidden", "true");
      const k = Math.min(.86, Math.max(.5, bookWrap.clientWidth * Math.max(1.65,devicePixelRatio) / 900));
      layer.width = Math.round(1125*k);
      layer.height = Math.round(1150*k);
      const c = layer.getContext("2d");
      if (!c) return;
      const {PI, sin,cos,pow,min,max,abs,exp}=Math;
      const mix=(a,b,x)=>a+(b-a)*x;
      const clamp=x=>max(0,min(1,x));
      function ramp(t,from,to) {
        const a=clamp((t-from)/(to-from));
        return a*a*(3-2*a);
      }
      const hold=(t,a,b,d,e)=>ramp(t,a,b)*(1-ramp(t,d,e));
      const rise=(t,a,b,d)=>hold(t,a,b,b,d);
      // Interpolació cúbica amb tangents limitades, per frenar a cada extrem.
      function curve(t,keys) {
        const n=keys.length;
        if(t<=keys[0])return keys[1];
        if(t>=keys[n-2])return keys[n-1];
        let i=0;
        while(t>keys[i+2])i+=2;
        const y=keys[i+1],z=keys[i+3],span=keys[i+2]-keys[i],u=(t-keys[i])/span;
        const slope=j=>(keys[j+3]-keys[j+1])/(keys[j+2]-keys[j]);
        function velocity(j) {
          if(j===0 || j===n-2)return 0;
          const a=slope(j-2),b=slope(j);
          return a*b<=0?0:2*a*b/(a+b);
        }
        return mix(y,z,u*u*(3-2*u))+span*u*(1-u)*((1-u)*velocity(i)-u*velocity(i+2));
      }
      function box(w,h) {
        const a=document.createElement("canvas");
        a.width=w;a.height=h;return a;
      }
      function grad(x,y,u,v,inks) {
        const g=c.createLinearGradient(x,y,u,v);
        inks.forEach((ink,j)=>g.addColorStop(j/(inks.length-1),ink));
        return g;
      }
      function line(p,fill,edge,w=2) {
        if(typeof p==="string")p=new Path2D(p);
        if(fill){c.fillStyle=fill;c.fill(p)}
        if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
      }
      function oval(x,y,a,b,color) {
        c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),0,0,PI*2);
        c.fillStyle=color;c.fill();
      }
      function soft(x,y,w,h,color) {
        c.save();c.translate(x,y);c.scale(w,h);
        const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,"#88330700");
        c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
      }
      const base=new Image();
      base.src=resolveAsset(BOOK_SRC.neutral);
      const skin=box(900,1100), paper=box(380,420);
      let grain,ready=false;
      function prepare(){
        // Les tapes i el llom provenen del retrat. El paper conserva el gra original.
        const q=skin.getContext("2d");
        q.drawImage(base,0,0,900,1100);
        const p=paper.getContext("2d");
        p.drawImage(skin,110,435,218,341,0,0,380,420);
        grain=c.createPattern(paper,"repeat");
        // Els detalls mòbils de la cara es dibuixen a part.
        q.drawImage(base,281,468,51,46,354,464,48,46);
        q.drawImage(base,543,462,46,44,489,462,46,44);
        q.drawImage(base,414,406,64,30,414,616,64,56);
        const g=q.createLinearGradient(410,0,483,0);
        ["#8a3553","#ca5471","#f48a92","#ba4667","#852649"].forEach((v,i)=>g.addColorStop(i/4,v));
        q.fillStyle=g;q.fillRect(412,614,66,60);
        ready=true;
      }
      // Becades i impulsos. Després del bot el pes torna al peu del llom.
      const hops=[0,0,.25,5,.47,0,1.55,0,1.89,12,2.25,0,2.64,7,
        2.95,0,3.31,149,3.61,204,4.00,139,4.37,244,4.77,159,
        5.1,223,5.52,153,5.79,184,6.08,104,6.27,0,6.48,40,6.69,0,
        7.61,0,7.83,12,7.99,0,8.31,89,8.54,0,8.72,27,8.87,0,
        9.05,24,9.24,0,9.42,28,9.61,0,10.18,0,10.48,16,10.73,0];
      const rolls=[0,0,.2,-3,.47,1,.89,-6,1.49,5,1.83,7,2.23,-6,2.55,-3,
        2.88,1,3.37,-8,3.82,-5,4.35,7,4.93,3,5.39,-8,5.86,-10,6.18,6,
        6.32,5,6.55,-4,6.83,0,7.12,0,7.57,-8,7.8,1,8.07,7,
        8.3,-10,8.57,4,8.84,-2,9.14,2,9.53,-3,9.86,2,10.19,4,10.71,-1,11.04,0];
      const spine=[0,1,.19,.93,.44,1.045,.76,1,1.48,.97,1.87,1.05,2.2,.96,2.53,1.015,
        2.88,.8,3.12,1.14,3.42,1,4,.96,4.31,1.06,4.76,.96,5.08,1.05,5.41,1,
        5.86,.98,6.17,1.09,6.32,.77,6.5,1.04,6.69,.96,6.92,1,7.43,1.05,7.76,.94,
        8.09,.86,8.28,1.085,8.54,.9,8.74,1.01,8.88,.96,9.04,1.035,9.24,.94,
        9.41,1.05,9.64,.95,9.82,1,10.12,.82,10.27,.83,10.53,1.04,10.84,.99,11,1];
      // Angles dels cartrons i retard de les tres làmines de cada costat.
      const beat=[0,0,.23,.08,.54,.025,1.6,.11,1.89,.28,2.25,.05,2.58,.18,2.91,.96,
        3.2,.16,3.46,-.31,3.95,1.13,4.34,-.36,4.76,1.13,5.06,-.30,
        5.54,1.02,5.89,.20,6.15,.85,6.28,-.045,6.5,.18,6.72,0,
        7.57,.11,7.77,.04,8.06,.38,8.34,-.08,8.59,.1,8.83,.02,
        9.03,.23,9.24,.05,9.42,.26,9.59,.035,9.82,.12,10.12,.61,10.55,.015,10.8,.06,11,0];
      function hinge(t,s) {
        const air=hold(t,2.8,3.4,5.98,6.27);
        return curve(t-(s===1?.073:.0)*air,beat)
          +.10*s*air*sin(t*4.7)+.016*(1+sin(t*1.72+s*.57))*ramp(t,10.6,11.4);
      }
      function cover(side,a){
        c.save();
        const joint=450+side*52;
        c.translate(joint,650);
        c.transform(cos(a),-side*.49*sin(a),0,1,0,0);
        c.translate(-joint,-650);
        const x=side<0?0:497,w=side<0?399:403;
        c.drawImage(skin,x,328,w,595,x,328,w,595);
        c.restore();
      }
      // Una secció de fulla inextensible. Integram l'angle de cada tira i
      // projectam el relleu i la profunditat sobre el pla de l'atril.
      function sheet(t,s,j,fan,fold) {
        const a=hinge(t-.032*(j+1),s);
        const wing=hold(t,2.52,3.02,6.01,6.42);
        const fanOpen=(.045+wing*.44+fan)*(.25+.375*j);
        const crimp=fold*(s===1&&j===2?1:0);
        const angle=min(1.285,a*.99+fanOpen);
        const top=[],low=[],N=22;
        let X=450+49*s,H=0,Z=0;
        const width=346-8*j;
        // El full lliure pot tombar per damunt del vidre, doblegat per la cantonada.
        const roll=crimp*2.11,amount=ramp(crimp,.23,.93);
        const hood=ramp(crimp,.32,.73);
        const peek=hold(t,6.89,7.26,7.53,7.83);
        const wag=rise(t,6.46,6.71,6.97)-rise(t,7.62,7.83,8.1);
        const tipTime=ramp(t,8.18,8.82);
        for(let i=0;i<=N;i++){
          const u=i/N;
          const arc=angle+(.20+.25*wing)*sin(PI*(u*1.39+.17))
            +.14*wing*sin(t*8-u*3-j*.3)+roll*(.18+.82*ramp(u,0,.43));
          const theta=crimp>.01 ? min(1.55,arc) : min(1.43,arc);
          if(i){
            X+=s*width/N*cos(theta);
            Z+=width/N*sin(theta);
            H-=width/N*(.56*sin(theta)+.13*wing*sin(u*5-t*7));
          }
          const ridge=sin(PI*u),turn=amount*ridge,tip=pow(u,3)*amount;
          const x=X+5*s*ridge;
          const y=H-9*j+Z*.03+10*u;
          const high=446+y-33*ridge+3*u-55*turn+74*tip;
          const bottom=855+y-30*ridge-20*u-69*turn-89*tip;
          // En topar amb la muntura, la punta es recolza damunt el vidre.
          const across=499+171*u-408*u*u+peek*48*u;
          const flap=pow(u,3)*(38*wag-26*peek);
          const edge=655-62*(1-pow(1-u,7))-16*u+flap-peek*(69+56*ridge);
          top.push([mix(x-s*(38*u-40*turn),across,hood),
            mix(high,426-138*ridge-30*u+flap-peek*55*ridge,hood)]);
          low.push([mix(x+8*s*u-45*s*tip,499-273*pow(u,1.64)+peek*48*u,hood),
            mix(bottom,edge,hood)]);

        }
        const p=new Path2D();
        p.moveTo(...top[0]);for(let i=1;i<=N;i++)p.lineTo(...top[i]);
        p.quadraticCurveTo((low[N][0]+top[N][0])*.5-11*s,(low[N][1]+top[N][1])*.5,...low[N]);
        for(let i=N-1;i>=0;i--)p.lineTo(...low[i]);p.closePath();
        const back=crimp>.54;
        const lx=top[0][0]+hood*54,rx=low[N][0];
        c.save();
        c.translate(1,5+j*2+hood*8);line(p,hood>.1?"#67132a70":"#76203b44");c.restore();
        const paperLight=j===2?gradeForPage(lx,rx,j,back):grad(lx,0,rx,0,
          ["#bb5d1f","#f5a94d","#ffe7ae","#f8b353","#da7f36"]);
        line(p,paperLight,"#ad5420",4.8);
        if(j!==2)return;
        c.save();c.clip(p);
        if(j===2) {
          c.save();
          c.translate(467,189);c.scale(s*1.11,1.66);
          c.globalAlpha=.97;c.fillStyle=grain;c.fillRect(-460,-365,920,791);
          c.restore();
        }
        const shading=grad(lx,0,rx,0,["#974026a3","#cc5c1a40","#ffeb9300","#fffce349","#e78c1e13","#bc5e1538"]);
        c.fillStyle=shading;c.fillRect(0,12,900,900);
        // Llum rasant sobre la cresta i gruix a la vora.
        if(j===2){
          const glow=tipTime*(.7+.15*sin(t*3+s));
          const sx=top[N][0],sy=top[N][1];
          const light=low[N][0],ly=low[N][1];
          soft(sx,sy,113,151,"#ff9f259a");
          soft(light,ly,150,100,"#ffbf2885");
          if(hood>.01){
            c.save();c.globalAlpha=hood;
            soft(401,low[15][1]-34,156,66,"#fff8cacf");
            const flapEdge=low[N];
            const px=flapEdge[0],py=flapEdge[1];
            c.save();c.translate(px,py);
            line("M-2 3 L74 2 Q26 -14 12 -87 Z",grad(0,0,53,-37,["#bd6b25","#ffd27c","#fffbd4","#fed589"]),"#db8727",2);
            c.restore();
            soft(521,422,95,192,"#a3512550");
            c.restore();
          }
          if(glow>.001){
            c.save();c.globalAlpha=glow;
            soft(light,ly,189,167,"#ffcc38dc");
            glint(light-47*s,ly-38,.85+sin(2.7*t+s)*.23);
            c.restore();
          }
        }
        const rim = new Path2D();
        rim.moveTo(top[0][0],top[0][1]+4);
        for(let i=1;i<=N;i++)rim.lineTo(top[i][0],top[i][1]+4);
        rim.moveTo(low[0][0],low[0][1]-6);
        for(let i=1;i<=N;i++)rim.lineTo(low[i][0],low[i][1]-6);
        line(rim,null,"#fff5c1",5);
        c.restore();
      }
      function gradeForPage(a,b,j,back){
        return grad(a,494,b,494+j,back?["#e98d32","#fff0b3","#fffce0","#ffd388","#fee3a1"]:
          j===2?["#f0a646","#ffe2a4","#ffe7b6","#fff0c4","#fff0be","#ffdb94"]:
          ["#c97c32","#fdb75b","#ffd88f","#ffdf9c","#ffb053"]);
      }
      // Una cara amb l’ull, les celles i la boca independents del cos.
      function mouth(strength,round,laugh) {
        c.save();c.translate(446,640+8*laugh);
        const w=mix(48+10*laugh,22,round),height=6+48*strength+8*round;
        const top=-height*.30, y=height*.71;
        const p=new Path2D();
        p.moveTo(-w,top-11*(1-round));
        p.bezierCurveTo(-w*.66,top+7-30*round,w*.71,top+8-32*round,w,top-13*(1-round));
        p.bezierCurveTo(w*.73,y+8,w*.35,y+3,0,y+3);
        p.bezierCurveTo(-w*.35,y+3,-w*.65,y+7,-w,top-11*(1-round));
        line(p,grad(0,top,0,y,["#230812","#5e1317","#91210f"]),"#681328",6);
        c.clip(p);
        oval(0,y+3,w*.7,height*.43,grad(0,y-height*.41,0,y+5,["#ff9d83","#fe493f"]));
        if(laugh>.05){c.globalAlpha=laugh;oval(-3,top-7,w*.84,14,"#fff1cd")}
        c.restore();
      }
      function glint(x,y,k){
        if(k<.01)return;
        c.save();c.translate(x,y);c.scale(k,k);soft(0,0,67,67,"#ffdd54c0");
        line("M0 -34 Q4 -4 25 0 Q4 4 0 34 Q-4 4 -25 0 Q-4 -4 0 -34Z","#fffde1","#ffc438",1.6);
        c.restore();
      }
      function face(t){
        const wink=rise(t,.10,.27,.57)+rise(t,1.11,1.23,1.36)+hold(t,2.39,2.77,3.37,3.57)
          +hold(t,3.77,4.08,4.83,5.19)+rise(t,6.09,6.26,6.55)
          +hold(t,7.86,8.04,8.21,8.37)+hold(t,8.68,8.91,9.78,10.11)
          +ramp(t,10.2,10.42)*(1-hold((t-10.42)%10,3.07,3.38,4.86,5.17));
        const concern=hold(t,1.06,1.43,2.5,2.86)+hold(t,5.13,5.45,6.15,6.3)
          +hold(t,6.59,7.10,8.29,8.81);
        const squint=hold(t,2.51,2.76,2.95,3.16)+hold(t,7.85,8.02,8.18,8.39);
        const laugh=hold(t,3.11,3.35,5.02,5.45)+hold(t,8.83,9.01,9.70,9.98);
        const bright=rise(t,.01,.32,.66)+rise(t,4.18,4.32,4.52)+rise(t,10.29,10.7,11.2);
        const gx=curve(t,[0,16,.38,0,.65,25,1.51,24,1.83,13,2.26,-23,2.57,0,
          3.24,0,3.69,-17,4.87,20,5.22,18,5.75,-12,6.21,-6,6.8,3,
          7.23,-13,7.65,16,8.05,21,8.39,24,8.85,-4,9,1,10.32,21,10.6,0])+15*sin((t-12)*1.2)*ramp(t,11,13);
        const gy=curve(t,[0,-6,.38,0,.71,-11,1.37,-23,1.88,-17,2.47,8,3.4,0,3.73,-19,4.61,0,
          5.22,18,5.83,24,6.53,-10,7.20,9,7.55,-5,8.23,-13,8.5,-23,9,0,10.1,16,10.6,0]);
        const gap=.78+.19*abs(sin(t*11))*laugh-.44*squint;
        const smile=gap+.12*wink+.085*sin(t*2.3)-.24*concern;
        const offset=sin(t*15)*laugh;
        for(const s of [-1,1])soft(450+101*s,600,66,38,"#ff745766");
        mouth(smile,concern,laugh);
        c.save();c.translate(450+gx*.134,544+gy*.14+offset*4+5*squint);
        const scale=1.20+.088*concern-.035*squint+.038*bright;
        c.scale(scale,scale);
        // L'or del marc és el de la il·lustració original, amb el seu passador.
        soft(0,21,90,71,"#621322a0");
        c.save();
        c.beginPath();c.arc(0,1,65,0,2*PI);c.moveTo(-55,-11);c.arc(-69,-10,15,0,2*PI);
        c.clip();c.drawImage(base,362,477,157,137,-88,-67,157,137);c.restore();
        const white=c.createRadialGradient(-4,-3,3,0,1,51);
        white.addColorStop(0,"#fffffa");white.addColorStop(.72,"#fff8e8");white.addColorStop(1,"#ebbd93");
        oval(0,1,49.5,49,white);
        c.save();c.beginPath();c.ellipse(0,1,49,48,0,0,2*PI);c.clip();
        if(wink<.65){
          c.save();
          const u=1-ramp(wink,.17,.67);
          c.beginPath();c.ellipse(1,3,52,max(.2,51*u),0,0,2*PI);c.clip();
          c.translate(gx*1.14*(.34+.66*u),gy*1.17*u);c.scale(1,1-.69*wink);
          const r=25-4*concern+1.2*sin(t*3);
          oval(0,0,r,r+1,grad(0,-r,0,r,["#1b0a14","#49221c","#8b4930"]));
          oval(0,-2,r*.69,r*.78,"#271119");
          oval(7,-12,7,7.4,"#fffffc"); oval(-10,10,3,2.7,"#ffeab9");
          c.restore();
        }
        if(wink>.29){
          const h=ramp(wink,.29,.74);
          c.globalAlpha=ramp(wink,.28,.53);c.lineCap='round';
          const p=new Path2D();p.moveTo(-30,12-7*squint);
          p.bezierCurveTo(-14,11-34*h+38*squint,14,11-34*h+38*squint,31,11-6*squint);
          line(p,null,"#41160e",9+3*h);
        }
        c.restore();glint(-37,-49,bright*.92);
        c.restore();
        for(const side of [-1,1]) {
          const raised=(side*gx)*.64+concern*8+(1-wink)*5;
          c.save();c.translate(449+side*91,455-raised-6*offset+15*squint);
          c.scale(side,1);c.rotate(.1-.57*concern+.35*squint);
          line("M-29 9 Q-24 -10 -7 -11 Q25 -12 36 28 Q37 37 31 30 Q1 1 -21 13 Q-27 15 -29 9",grad(0,-9,0,27,["#421419","#79311d","#451411"]),"#552118",1.5);
          c.restore();
        }
        // La claror queda ancorada al rombe de la pell i a les cantoneres.
        const gleam=ramp(t,8.63,9.05)*(.79+.2*sin(2.98*t));
        glint(445,749,.71*bright+gleam);
        if(gleam>.01){
          for(const s of [-1,1]){
            const θ=hinge(t,s);
            const x=450+(52+325*cos(θ))*s;
            const y=408-160*sin(θ);
            const flash=.5+.5*cos(t*2.68+1.69*s);
            soft(x,y,81,84,"#ffd96688");
            glint(x,y,gleam*(.66+.72*flash));
          }
        }
      }
      function paint(t) {
        c.setTransform(layer.width/1125,0,0,layer.height/1150,layer.width*200/1125,layer.height*50/1150);
        c.clearRect(-200,-50,1125,1150);c.lineJoin="round";c.lineCap="round";
        const rest=ramp(t,10.7,11.11);
        const bend=curve(t,spine)+.012*rest*sin(2.15*t);
        const hop=curve(t,hops);
        const a=curve(t,rolls)*PI/180+.012*rest*sin(1.45*t);
        const dx=curve(t,[0,0,1.24,-21,1.83,1,2.3,-25,2.89,-8,3.48,-92,4.31,-31,4.98,-57,5.7,-105,6.27,-35,6.8,-22,7.63,-47,8.14,-18,8.32,-83,8.75,-31,9.38,-12,10.26,0]);
        const airy=hold(t,3.04,3.37,5.94,6.28);
        const sx=1-.19*(bend-1)+.03*airy;
        const fl=hinge(t,-1),fr=hinge(t,1);
        // Quan un cantó baixa primer, és aquest cantó que suporta el llibre.
        const support=max(0, -211*sin(fl)-395*sin(a)-16, -211*sin(fr)+395*sin(a)-16);
        const baseY=904-hop-support*(1-clamp(hop/54));
        c.save();c.globalAlpha=1-clamp(hop/395);
        soft(441+dx*.73,904,395-155*clamp(hop/240),38,"#441035e8");
        soft(455+dx*.86,907,224,18,"#4513349f");
        c.restore();
        c.save();c.translate(450+dx,baseY);c.rotate(a);c.scale(sx,bend);c.translate(-450,-904);
        cover(-1,fl);cover(1,fr);
        const paperKick=.32*rise(t,6.18,6.43,6.78)+.16*rise(t,8.27,8.55,8.88);
        const curious=curve(t,[0,0,.52,.04,.84,.5,1.08,.25,1.37,.94,1.62,.62,1.82,1.22,2.27,0]);
        const snag=curve(t,[0,0,6.18,0,6.51,1.06,6.79,.97,7.04,1,
          7.18,.98,7.46,.77,7.62,.8,7.76,1.02,8.11,1.04,8.40,0,8.52,.06,8.78,0]);
        const wake=rest*.032*(1+sin(t*2.7));
        const folds=[];
        for(const s of [-1,1]){
          const fan=paperKick+wake+rest*.32*rise((t-10.6+1.34*s+16)%8,2.3,2.81,3.65)+(s>0?curious:0)+.11*rise(t,9.14,9.42,9.63);
          for(let j=0;j<3;j++){
            const over=s===1&&j===2&&snag>.025;
            if(over)folds.push([s,j,fan,snag]);
            else sheet(t,s,j,fan,0);
          }
        }
        c.drawImage(skin,397,322,106,600,397,322,106,600);
        face(t);
        for(const f of folds)sheet(t,...f);
        c.restore();
      }
      const started=performance.now();
      let frame=0,last=-100;
      function tick(now) {
        if (!state.reading || !root.isConnected || screen !== "p3" || quiet.matches) {
          endFlight();
          return;
        }
        const ms=max(0,now-started);
        if(base.complete && base.naturalWidth===900 && ms-last>=(ms<11050?14:45)){
          if(!ready)prepare();
          paint(ms/1000);last=ms;
          if(!layer.parentNode){bookWrap.appendChild(layer);bookWrap.classList.add("tm-flying")}
        } else if(!ready && ms>1700){endFlight();return}
        frame=requestAnimationFrame(tick);
      }
      stopFlight=()=>{cancelAnimationFrame(frame);layer.remove()};
      frame=requestAnimationFrame(tick);
    }

    function stopReading() {
      stopOops();
      clearTimeout(state.expressionTimer);
      state.reading = false;
      endFlight();
      screenP3.classList.remove("tm-reading");
      next.hidden = true;
    }

    function nextRound() {
      if (!state.reading || screen !== "p3") return;
      if (state.indexActual >= ROUNDS_PER_GAME) {
        stopReading();
        showP5();
      } else {
        beginRound();
      }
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
      stopOops();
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
        if (!state.inputLocked) savePartidaSnapshot();
        else if (state.indexActual >= ROUNDS_PER_GAME) hideP5Ui();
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

    // Els controls són fora del dibuix animat. No es desplacen amb el llibre.
    const next = document.createElement("button");
    next.type = "button";
    next.className = "tm-next";
    next.innerHTML = '<span></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const nextLabel = next.querySelector("span");
    next.addEventListener("click", nextRound);
    screenP3.appendChild(next);
    // Preparar l'expressió alegre abans del primer encert.
    const happy = new Image();
    happy.src = resolveAsset(BOOK_SRC.content);
    global.addEventListener("beforeunload", () => {
      if (root.isConnected && state.nivell != null && screen === "p3" && !state.inputLocked) {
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