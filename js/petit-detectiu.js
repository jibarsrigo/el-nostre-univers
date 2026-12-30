'use strict';
/* EL PETIT DETECTIU — motor JSON + escena integrada
 * Assets: data/petit-detectiu-assets.json (claus rosset-*, fons, placeholders ChatGPT) */
const DETECTIU_URL = 'data/petit-detectiu-casos.json';
const DETECTIU_ASSETS_URL = 'data/petit-detectiu-assets.json';
const PD_WRONG_MSGS = ['TORNA-HO A PROVAR!', 'PENSA UNA MIQUETA MÉS!'];
const PD_FEEDBACK_KO_MS = 1600;

if (!jocs.detectiu) {
  jocs.detectiu = {
    data: null,
    assets: null,
    load: null,
    caseIndex: 0,
    solved: new Set(),
    revealed: new Set(),
    feedback: null,
    feedbackLock: false,
    feedbackTimer: null,
    showWin: false,
    wrongMsg: '',
    _lastPick: '',
    phase: 'prep',
    adventureId: null
  };
}
function pdAventuraDef(id) {
  const sid = strip(id);
  const list = pdCfg().aventures || [];
  const hit = list.find(a => strip(a.id) === sid);
  if (hit) return hit;
  if (sid === '1') return { id: '1', titol: 'PRIMERS MISTERIS', finalTitol: 'HAS RESOLT TOTS ELS CASOS!', finalSub: 'ETS UNA GRAN DETECTIU!' };
  if (sid === '2') return { id: '2', titol: 'NOUS MISTERIS', finalTitol: 'HAS RESOLT TOTS ELS NOUS CASOS!', finalSub: 'ETS UNA DETECTIU EXPERTA!' };
  return null;
}
function pdAventuraCas(caso) {
  const a = caso?.aventura;
  if (a == null || a === '') return '1';
  return strip(String(a));
}
function pdThumbSrc() {
  return pdAssetPath(
    'detectiu-menu-thumb',
    'imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp'
  );
}
function pdPrepGuideHtml() {
  const rosset = pdAssetPath(
    'rosset-detectiu-investigant',
    'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp'
  );
  const msg = strip(
    pdCfg().prepBubble ||
      'DESCOBREIX LES PISTES I RESOL EL MISTERI!'
  );
  const det = pdCfg().detectiu || {};
  const name = strip(det.nom || 'EN ROSSET');
  return `<div class="ombres-prep-guide ombres-prep-guide--entry pd-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid"><img src="${strip(rosset)}" alt="" decoding="async" draggable="false"><figcaption>${name}</figcaption></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`;
}
function pdPrepStageHtml() {
  const thumb = pdThumbSrc();
  return `<div class="ombres-prep-core"><div class="pd-prep-thumb-wrap" aria-hidden="true"><img class="pd-prep-thumb" src="${strip(thumb)}" alt="" decoding="async" draggable="false"></div></div>`;
}
function pdIsAccessPhase() {
  const ph = strip(jocs.detectiu.phase || '');
  return ph === 'prep' || ph === 'pickAdventure';
}
function pdPrepEntryHtml() {
  const titleId = 'pd-prep-title';
  const primary =
    typeof ombresLevelBtn === 'function'
      ? ombresLevelBtn('COMENÇAR', 'pd-comencar', 'primary')
      : `<button type="button" class="f2-btn ombres-level-btn ombres-level-btn--primary" data-action="pd-comencar">COMENÇAR</button>`;
  return `<div class="dif-ready dif-ready--detectiu-entry dif-ready--ombres-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="dif-ready-title visually-hidden">EL PETIT DETECTIU</p>${pdPrepStageHtml()}${pdPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}
function pdPickAdventureHtml() {
  const defs = pdCfg().aventures || [
    { id: '1', titol: 'PRIMERS MISTERIS', subtitol: '15 CASOS' },
    { id: '2', titol: 'NOUS MISTERIS', subtitol: '9 CASOS' }
  ];
  const btns = defs
    .map((av, i) => {
      const id = strip(av.id);
      const sub = strip(av.subtitul || av.subtitol || '');
      const label = sub ? `${strip(av.titol || '')} · ${sub}` : strip(av.titol || '');
      const kind = i === 0 ? 'primary' : 'secondary';
      return typeof ombresLevelBtn === 'function'
        ? ombresLevelBtn(label, `pd-pick-aventura-${id}`, kind)
        : `<button type="button" class="f2-btn ombres-level-btn ombres-level-btn--${kind}" data-action="pd-pick-aventura-${id}">${label}</button>`;
    })
    .join('');
  const titleId = 'pd-pick-title';
  return `<div class="dif-ready dif-ready--detectiu-entry dif-ready--detectiu-pick dif-ready--ombres-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">EL PETIT DETECTIU</p><p id="${titleId}" class="dif-ready-title">TRIA UNA AVENTURA</p><div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary"><div class="ombres-level-pick pd-pick-aventures">${btns}</div></div></div></div></div>`;
}
function pdPickAventura(id) {
  const sid = strip(id);
  if (!pdAventuraDef(sid)) return;
  jocs.detectiu.adventureId = sid;
  jocs.detectiu.phase = 'play';
  jocs.detectiu.caseIndex = 0;
  jocs.detectiu.solved = new Set();
  jocs.detectiu.revealed = new Set();
  pdClearState();
  render();
}
function pdComencar() {
  if (jocs.detectiu.phase !== 'prep') return;
  jocs.detectiu.adventureId = null;
  jocs.detectiu.phase = 'pickAdventure';
  render();
}

function pdCfg() {
  return jocs.detectiu.data || {};
}
function pdAssetsGlobal() {
  return jocs.detectiu.assets?.global || {};
}
function pdAssetPath(key, inline, caso) {
  const k = strip(key);
  if (!k) return strip(inline || '');
  const fromCase = caso?.assets?.[k];
  if (fromCase) return strip(fromCase);
  const g = pdAssetsGlobal()[k];
  if (g) return strip(g);
  return strip(inline || '');
}
function pdFonsUrl() {
  const cfg = pdCfg();
  return pdAssetPath(cfg.fonsAssetKey || 'fons-escena-casos', cfg.fons || 'imagenes/jocs-detectiu/jocs-detectiu-mesa-fons.webp');
}
function pdLayout() {
  return jocs.detectiu.assets?.layout || {};
}
function pdLayoutBox(name, fallbacks) {
  const box = pdLayout()[name] || fallbacks || {};
  const parts = [];
  if (box.left != null) parts.push(`left:${box.left}`);
  if (box.top != null) parts.push(`top:${box.top}`);
  if (box.right != null) parts.push(`right:${box.right}`);
  if (box.bottom != null) parts.push(`bottom:${box.bottom}`);
  if (box.width != null) parts.push(`width:${box.width}`);
  if (box.height != null) parts.push(`height:${box.height}`);
  return parts.join(';');
}
function pdCasosActivos() {
  return (pdCfg().casos || []).filter(Boolean);
}
function pdCasosActius() {
  const all = pdCasosActivos();
  const adv = jocs.detectiu.adventureId;
  if (!adv) return all.filter(c => pdAventuraCas(c) === '1');
  return all.filter(c => pdAventuraCas(c) === strip(adv));
}
function pdCasoActual() {
  const list = pdCasosActius();
  const i = Math.max(0, Math.min(list.length - 1, jocs.detectiu.caseIndex || 0));
  return list[i] || null;
}
function pdClueKey(caseId, clueId) {
  return `${caseId}:${clueId}`;
}
function pdIsRevealed(caseId, clueId) {
  return jocs.detectiu.revealed.has(pdClueKey(caseId, clueId));
}
function pdTotalClues(caso) {
  return Math.min(3, (caso?.evidencies || []).length);
}
function pdRevealedCount(caso) {
  return (caso?.evidencies || []).filter(ev => pdIsRevealed(caso.id, ev.id)).length;
}
function pdAllCluesRevealed(caso) {
  return pdRevealedCount(caso) >= pdTotalClues(caso);
}
function pdRossetPoseKeys() {
  const fromJson = jocs.detectiu.assets?.rossetPreloadKeys;
  if (Array.isArray(fromJson) && fromJson.length) return fromJson;
  return [
    'rosset-detectiu-portrait',
    'rosset-detectiu-investigant',
    'rosset-detectiu-pensatiu',
    'rosset-detectiu-idea',
    'rosset-detectiu-celebrant'
  ];
}
function pdPreloadRossetPoses() {
  pdRossetPoseKeys().forEach(k => {
    const url = pdAssetPath(k, '');
    if (!url || jocs.detectiu._preloaded?.has(url)) return;
    if (!jocs.detectiu._preloaded) jocs.detectiu._preloaded = new Set();
    jocs.detectiu._preloaded.add(url);
    const im = new Image();
    im.decoding = 'async';
    im.src = url;
  });
}
function pdRossetPoseKey(caso) {
  if (jocs.detectiu.showWin) return 'rosset-detectiu-celebrant';
  if (jocs.detectiu.feedback === 'wrong') return 'rosset-detectiu-pensatiu';
  if (pdAllCluesRevealed(caso)) return 'rosset-detectiu-idea';
  if (pdRevealedCount(caso) > 0) return 'rosset-detectiu-investigant';
  return 'rosset-detectiu-portrait';
}
function pdClueLupaUrl() {
  return pdAssetPath(
    'pista-lupa-icon',
    'imagenes/jocs-ombres/jocs-ombres-lupa-prop.webp'
  );
}
function pdClearFeedbackTimer() {
  if (jocs.detectiu.feedbackTimer) {
    clearTimeout(jocs.detectiu.feedbackTimer);
    jocs.detectiu.feedbackTimer = null;
  }
}
function pdClearState() {
  pdClearFeedbackTimer();
  jocs.detectiu.feedback = null;
  jocs.detectiu.feedbackLock = false;
  jocs.detectiu.showWin = false;
  jocs.detectiu.wrongMsg = '';
}
function resetDetectiu() {
  pdClearState();
  jocs.detectiu.caseIndex = 0;
  jocs.detectiu.solved = new Set();
  jocs.detectiu.revealed = new Set();
  jocs.detectiu._lastPick = '';
  jocs.detectiu.adventureId = null;
  jocs.detectiu.phase = 'prep';
}
// Cada petició pertany a una sola visita a la lupa. La descàrrega es pot compartir.
let pdPendingEntry = null;
function pdEnterFromLupa() {
  if (state.place !== 'jocsLupa') return;
  resetDetectiu();
  const ticket = pdPendingEntry = {};
  const live = () => pdPendingEntry === ticket && state.place === 'jocsLupa';
  ensureDetectiu(() => {
    if (!live()) return;
    pdPendingEntry = null;
    go('jocsDetectiu');
  }, live);
}
function ensureDetectiu(cb, live = () => state.place === 'jocsDetectiu') {
  if (jocs.detectiu.data) {
    pdPreloadRossetPoses();
    cb();
    return;
  }
  if (!jocs.detectiu.load) {
    jocs.detectiu.load = Promise.all([
      fetch(DETECTIU_URL).then(r => r.json()),
      fetch(DETECTIU_ASSETS_URL)
        .then(r => r.json())
        .catch(() => ({ global: {} }))
    ]).then(([casos, assets]) => {
      jocs.detectiu.data = casos;
      jocs.detectiu.assets = assets;
      pdPreloadRossetPoses();
    }).finally(() => { jocs.detectiu.load = null; });
  }
  jocs.detectiu.load.then(() => {
    if (live()) cb();
  }, () => {
    if (live()) notify('NO PUC CARREGAR EL DETECTIU');
  });
}

function pdSimbolHtml(id) {
  const k = strip(id);
  if (!k) return '';
  return `<span class="pd-simbol pd-simbol--${k}" aria-hidden="true"></span>`;
}
function pdCropStyle(crop) {
  const c = strip(crop);
  if (!c) return 'object-fit:cover;object-position:center;width:100%;height:100%;';
  const parts = c.split('/').map(s => s.trim());
  const pos = parts[0] || 'center';
  return `object-fit:cover;object-position:${pos};width:100%;height:100%;`;
}
function pdRecorteHtml(src, ev) {
  const st = pdCropStyle(ev.crop);
  const z = Math.max(1, Number(ev.zoom) || 1);
  const zStyle = z > 1 ? `transform:scale(${z});transform-origin:${strip(ev.crop || 'center').split('/')[0].trim() || 'center'}` : '';
  return `<span class="pd-crop-frame" aria-hidden="true"><img class="pd-crop" src="${strip(src)}" alt="" decoding="async" draggable="false" style="${st}${zStyle ? `;${zStyle}` : ''}"></span>`;
}
function pdEvAsset(ev, caso) {
  return pdAssetPath(ev.assetKey, ev.asset, caso);
}
function pdClueTextOnly(ev) {
  return ev.textOnly === true;
}
function pdCompDecorHtml(ev) {
  const d = strip(ev.decor || '');
  if (d === 'rodar') return '<span class="pd-comp-decor pd-comp-decor--rodar" aria-hidden="true"></span>';
  if (d === 'pont') return '<span class="pd-comp-decor pd-comp-decor--pont" aria-hidden="true"></span>';
  if (d === 'sobre') return '<span class="pd-comp-decor pd-comp-decor--sobre" aria-hidden="true"></span>';
  if (d === 'ales') return '<span class="pd-comp-decor pd-comp-decor--ales" aria-hidden="true"></span>';
  if (d === 'no-banyes') return '<span class="pd-comp-decor pd-comp-decor--no-banyes" aria-hidden="true"></span>';
  if (d === 'dos-llocs') return '<span class="pd-comp-decor pd-comp-decor--dos-llocs" aria-hidden="true"></span>';
  if (d === 'forat-tauler') return '<span class="pd-comp-decor pd-comp-decor--forat-tauler" aria-hidden="true"></span>';
  if (d === 'ratlles-colors') return '<span class="pd-comp-decor pd-comp-decor--ratlles-colors" aria-hidden="true"></span>';
  if (d === 'boto-rosa') return '<span class="pd-comp-decor pd-comp-decor--boto-rosa" aria-hidden="true"></span>';
  if (d === 'punta-fina') return '<span class="pd-comp-decor pd-comp-decor--punta-fina" aria-hidden="true"></span>';
  if (d === 'lleugera') return '<span class="pd-comp-decor pd-comp-decor--lleugera" aria-hidden="true"></span>';
  if (d === 'porta-tancada') return '<span class="pd-comp-decor pd-comp-decor--porta-tancada" aria-hidden="true"></span>';
  if (d === 'blau') return '<span class="pd-comp-decor pd-comp-decor--blau" aria-hidden="true"></span>';
  if (d === 'aigua') return '<span class="pd-comp-decor pd-comp-decor--aigua" aria-hidden="true"></span>';
  if (d === 'coa') return '<span class="pd-comp-decor pd-comp-decor--coa" aria-hidden="true"></span>';
  return '';
}
function pdClueMediaHtml(ev, caso) {
  if (pdClueTextOnly(ev)) {
    const deco = pdCompDecorHtml(ev);
    return deco ? `<div class="pd-clue-text-only-stack" aria-hidden="true">${deco}</div>` : '';
  }
  const t = ev.tipus || 'objecte';
  const src = pdEvAsset(ev, caso);
  const extra = ev.styleExtra ? ` style="${strip(ev.styleExtra)}"` : '';
  if (t === 'recorte') {
    return pdRecorteHtml(src, ev);
  }
  if (t === 'duo') {
    const a2 = pdAssetPath(ev.assetKey2, ev.asset2 || ev.asset, caso);
    const ev2 = { crop: ev.crop2 || ev.crop, zoom: ev.zoom2 != null ? ev.zoom2 : ev.zoom };
    return `<div class="pd-clue-duo" aria-hidden="true">${pdRecorteHtml(src, ev)}${pdRecorteHtml(a2, ev2)}</div>`;
  }
  if (t === 'silueta') {
    const sc = Number(ev.siluetaScale) || 0.72;
    return `<span class="pd-silueta-frame" aria-hidden="true"><img class="pd-silueta-img" src="${strip(src)}" alt="" decoding="async" draggable="false" style="transform:scale(${sc})"></span>`;
  }
  if (t === 'forat-silueta') {
    return `<span class="pd-forat-silueta" aria-hidden="true"><span class="pd-forat-hole"></span><img class="pd-forat-ghost" src="${strip(src)}" alt="" decoding="async" draggable="false"></span>`;
  }
  if (t === 'composicio') {
    const v = strip(ev.compVariant || '');
    const cls = v ? ` pd-clue-composicio--${v}` : '';
    const parts = [];
    if (v === 'llista-3' && ev.listText) {
      parts.push(`<p class="pd-llista-noms" aria-hidden="true">${strip(ev.listText)}</p>`);
    }
    (ev.pieces || []).forEach(p => {
      if (p.tipus === 'simbol') {
        const sym = pdSimbolHtml(p.id);
        parts.push(
          v === 'targeta-rompuda'
            ? `<span class="pd-card-fragment" aria-hidden="true">${sym}</span>`
            : sym
        );
      } else if (p.tipus === 'decor') parts.push(`<span class="pd-comp-decor pd-comp-decor--${strip(p.id)}" aria-hidden="true"></span>`);
      else {
        const ps = pdAssetPath(p.assetKey, p.asset, caso);
        if (!ps) return;
        if (p.crop || p.zoom) {
          parts.push(`<span class="pd-comp-crop">${pdRecorteHtml(ps, p)}</span>`);
        } else {
          parts.push(`<img class="pd-comp-piece" src="${strip(ps)}" alt="" decoding="async" draggable="false">`);
        }
      }
    });
    const sym = (ev.simbols || []).map(pdSimbolHtml).join('');
    return `<div class="pd-clue-composicio${cls}" aria-hidden="true">${parts.join('')}${sym}</div>`;
  }
  if (t === 'text-simbol') {
    const sym = (ev.simbols || []).map(pdSimbolHtml).join('');
    const vert = ev.verticalLayout ? ' pd-simbols--pista-vertical' : '';
    const mig = ev.decor === 'migues' ? '<span class="pd-migues" aria-hidden="true">···✦</span>' : '';
    const img = src ? `<img src="${strip(src)}" alt="" decoding="async" draggable="false" class="pd-clue-mini-obj">` : '';
    const deco = pdCompDecorHtml(ev);
    return `<div class="pd-simbols${vert}">${img}${sym}${mig}${deco}</div>`;
  }
  if (src) {
    const illusCls = t === 'objecte' || ev.gran === true ? ' pd-clue-evidence-img' : '';
    return `<img class="pd-clue-img${illusCls}" src="${strip(src)}" alt="" decoding="async" draggable="false"${extra}>`;
  }
  return '';
}
function pdClueBtnHtml(caso, ev) {
  const rev = pdIsRevealed(caso.id, ev.id);
  const sealed = rev ? '' : ' pd-clue--sealed';
  const revCls = rev ? ' pd-clue--revealed' : '';
  const textOnly = pdClueTextOnly(ev);
  const textOnlyCls = textOnly ? ' pd-clue--text-only' : '';
  const inner = rev ? pdClueMediaHtml(ev, caso) : '';
  const lbl = rev ? strip(ev.text || '') : '';
  const labelInCard = lbl
    ? `<span class="pd-clue-label pd-clue-label--in-card">${lbl}</span>`
    : `<span class="pd-clue-label pd-clue-label--pending" aria-hidden="true"></span>`;
  const lupaVar = rev ? '' : ` style="--pd-lupa:url('${strip(new URL(pdClueLupaUrl(), document.baseURI).href)}')"`;
  return `<button type="button" class="pd-clue${sealed}${revCls}${textOnlyCls}" data-pd-clue="${strip(ev.id)}" aria-expanded="${rev ? 'true' : 'false'}"${lupaVar}><span class="pd-clue-media"><span class="pd-clue-inner">${inner}</span>${labelInCard}</span></button>`;
}
function pdAnswerLockedHtml() {
  return `<div class="pd-answer pd-answer--locked" aria-hidden="true"><span class="pd-answer-locked-mark" aria-hidden="true"></span></div>`;
}
function pdAnswerBtnHtml(c, fb, pickId, solved, caso) {
  const ok = fb === 'ok' && pickId === c.id;
  const ko = fb === 'wrong' && pickId === c.id;
  const cls = ['pd-answer', ok ? 'pd-answer--ok' : '', ko ? 'pd-answer--ko' : ''].filter(Boolean).join(' ');
  const atr = c.atributs || [];
  const daltTok = atr.find(a => String(a).startsWith('dalt-'));
  const baixTok = atr.find(a => String(a).startsWith('baix-'));
  let attrRow = '';
  if (daltTok || baixTok || c.marcaDalt || c.marcaBaix) {
    const topId = c.marcaDalt || (daltTok ? daltTok.replace(/^dalt-/, '') : '');
    const botId = c.marcaBaix || (baixTok ? baixTok.replace(/^baix-/, '') : '');
    const top = topId ? pdSimbolHtml(topId) : '<span class="pd-simbol pd-simbol--buit" aria-hidden="true"></span>';
    const bot = botId ? pdSimbolHtml(botId) : '<span class="pd-simbol pd-simbol--buit" aria-hidden="true"></span>';
    attrRow = `<span class="pd-answer-placa">${top}<span class="pd-placa-mid" aria-hidden="true"></span>${bot}</span>`;
  } else {
    const attrs = atr.map(pdSimbolHtml).join('');
    attrRow = attrs ? `<span class="pd-answer-atributs">${attrs}</span>` : '';
  }
  const src = pdAssetPath(c.assetKey, c.asset);
  const footSrc = c.petjadaAsset ? strip(c.petjadaAsset) : c.petjadaKey ? pdAssetPath(c.petjadaKey, '', caso) : '';
  const placaCls = attrRow.includes('pd-answer-placa') ? ' pd-answer--placa' : '';
  const foot = c.mostraPetjada && footSrc ? `<img class="pd-answer-footprint" src="${footSrc}" alt="" decoding="async" draggable="false">` : '';
  const portraitRow =
    c.mostraPetjada && foot
      ? `<span class="pd-answer-visual">${`<img class="pd-answer-portrait" src="${strip(src)}" alt="" decoding="async" draggable="false">`}${foot}</span>`
      : `<img class="pd-answer-portrait" src="${strip(src)}" alt="" decoding="async" draggable="false">`;
  const dis = solved || jocs.detectiu.feedbackLock || jocs.detectiu.showWin;
  return `<button type="button" class="${cls}${c.mostraPetjada ? ' pd-answer--footprint' : ''}${placaCls}" data-pd-answer="${strip(c.id)}" ${dis ? 'disabled' : ''}>${portraitRow}<span class="pd-answer-label">${strip(c.label)}</span>${attrRow}</button>`;
}
function pdLeftColumnHtml(caso) {
  const det = pdCfg().detectiu || {};
  const poseKey = pdRossetPoseKey(caso);
  const portrait = pdAssetPath(
    poseKey,
    poseKey === 'rosset-detectiu-portrait'
      ? pdAssetPath(det.portraitAssetKey || 'rosset-detectiu-portrait', 'imagenes/jocs-detectiu/rosset-detectiu.webp')
      : ''
  );
  const idle =
    (poseKey === 'rosset-detectiu-portrait' || poseKey === 'rosset-detectiu-investigant') &&
    !jocs.detectiu.showWin
      ? ' pd-rosset-portrait--idle'
      : '';
  const nom = strip(det.nom || 'EN ROSSET');
  const frase = strip(caso?.rossetFrase || det.frasePerDefecte || 'SOM-HI, DETECTIU!');
  const titol = strip(caso.titol || '');
  const ctx = caso.context ? `<p class="pd-context">${strip(caso.context)}</p>` : '';
  const style = pdLayoutBox('leftColumn', { left: '1.5%', bottom: '0%', width: '39%', height: '94%' });
  return `<span class="pd-left-column pd-layer pd-left-column--rosset" style="${style}">
    <motion class="pd-question-block" aria-labelledby="pd-pregunta">
      ${titol ? `<h3 class="pd-titol-cas">${titol}</h3>` : ''}
      <p class="pd-pregunta" id="pd-pregunta">${strip(caso.pregunta)}</p>
      ${ctx}
    </motion>
    <figure class="pd-rosset" aria-label="${nom}"><img class="pd-rosset-portrait${idle}" src="${strip(portrait)}" alt="" decoding="async" draggable="false"><p class="pd-rosset-bubble" role="note">${frase}</p></figure>
  </span>`.replaceAll('motion', 'div');
}
function pdRevelAsset(caso) {
  const rev = caso.revelacio || {};
  return pdAssetPath(rev.assetKey, rev.asset, caso);
}
function pdWinOverlayHtml(caso) {
  if (!jocs.detectiu.showWin) return '';
  const rev = caso.revelacio || {};
  const txt = strip(rev.text || 'CAS RESOLT!');
  const img = pdRevelAsset(caso);
  const badge = pdAssetPath('rosset-detectiu-badge-resolt', 'imagenes/jocs-monstre/monstret-fx-estrella-01.webp');
  return `<div class="pd-win" role="dialog" aria-modal="true" aria-live="polite">
    <div class="pd-win-dim" aria-hidden="true"></div>
    <div class="pd-win-card">
      <p class="pd-win-badge" aria-hidden="true"><img src="${strip(badge)}" alt=""><span>CAS RESOLT!</span></p>
      <img class="pd-win-hero" src="${strip(img)}" alt="" decoding="async" draggable="false">
      <p class="pd-win-text">${txt}</p>
      <div class="pd-win-sparkles" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
    </div>
  </div>`;
}
function pdWrongBannerHtml() {
  const msg = jocs.detectiu.wrongMsg;
  if (!msg || jocs.detectiu.showWin) return '';
  return `<p class="pd-wrong-banner" role="status">${strip(msg)}</p>`;
}
function pdFinalStageHtml() {
  const bg = pdFonsUrl();
  const av = pdAventuraDef(jocs.detectiu.adventureId || '1') || {};
  const finT = strip(av.finalTitol || 'HAS RESOLT TOTS ELS CASOS!');
  const finS = strip(av.finalSub || 'ETS UNA GRAN DETECTIU!');
  const rosset = pdAssetPath(
    'rosset-detectiu-celebrant',
    'imagenes/jocs-detectiu/rosset-detectiu-celebrant.webp'
  );
  const badge = pdAssetPath(
    'rosset-detectiu-badge-resolt',
    'imagenes/jocs-monstre/monstret-fx-estrella-01.webp'
  );
  const colStyle = pdLayoutBox('leftColumn', { left: '1.5%', bottom: '0%', width: '39%', height: '94%' });
  return `<div class="pd-stage pd-stage--final" data-pd-root>
    <img class="pd-stage-bg" src="${strip(bg)}" alt="" decoding="async" draggable="false">
    <div class="pd-final-celebration" role="status" aria-live="polite">
      <div class="pd-final-card">
        <p class="pd-final-badge" aria-hidden="true"><img src="${strip(badge)}" alt=""><span>MOLT BÉ!</span></p>
        <p class="pd-final-title">${finT}</p>
        <p class="pd-final-sub">${finS}</p>
        <div class="pd-win-sparkles pd-final-sparkles" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
      </div>
    </div>
    <span class="pd-left-column pd-layer pd-left-column--rosset" style="${colStyle}">
      <figure class="pd-rosset pd-rosset--final" aria-label="En Rosset"><img class="pd-rosset-portrait" src="${strip(rosset)}" alt="" decoding="async" draggable="false"></figure>
    </span>
  </div>`;
}
function pdStageHtml(caso) {
  const bg = pdFonsUrl();
  const clues = (caso.evidencies || []).slice(0, 3).map(ev => pdClueBtnHtml(caso, ev)).join('');
  const pickId = jocs.detectiu._lastPick || '';
  const fb = jocs.detectiu.feedback;
  const solved = jocs.detectiu.solved.has(caso.id);
  const nAns = (caso.candidats || []).length;
  const answers = pdAllCluesRevealed(caso)
    ? (caso.candidats || []).map(c => pdAnswerBtnHtml(c, fb, pickId, solved, caso)).join('')
    : Array.from({ length: nAns }, () => pdAnswerLockedHtml()).join('');
  const shake = fb === 'wrong' ? ' pd-stage--shake' : '';
  const winCelebration = jocs.detectiu.showWin ? ' pd-stage--win' : '';
  const cStyle = pdLayoutBox('clues', { left: '52%', top: '11%', width: '40%', height: '29%' });
  const aStyle = pdLayoutBox('answers', { left: '51.5%', bottom: '10%', width: '43%', height: '30%' });
  const caseAttr = strip(caso.id || '');
  return `<div class="pd-stage${shake}${winCelebration}" data-pd-root data-pd-case="${caseAttr}">
    <img class="pd-stage-bg" src="${bg}" alt="" decoding="async" draggable="false">
    ${pdLeftColumnHtml(caso)}
    <section class="pd-clue-zone pd-layer pd-clue-zone--board" style="${cStyle}" aria-label="PISTES"><div class="pd-clue-list">${clues}</div></section>
    <section class="pd-answer-zone pd-layer pd-answer-zone--desk" style="${aStyle}" aria-label="RESPOSTES"><div class="pd-answer-list">${answers}</div></section>
    ${pdWrongBannerHtml()}
    ${pdWinOverlayHtml(caso)}
  </div>`;
}
function pdBackBtn() {
  return typeof ombresLevelBtn === 'function'
    ? ombresLevelBtn('↩ TORNA A LA LUPA', 'pd-back-lupa', 'secondary')
    : f2btn('↩ TORNA A LA LUPA', 'pd-back-lupa');
}
function pdContinuaNousMisteris() {
  pdPickAventura('2');
}
function pdFooterActions() {
  const back = pdBackBtn();
  const list = pdCasosActius();
  if (jocs.detectiu.caseIndex >= list.length) {
    const avId = strip(jocs.detectiu.adventureId || '1');
    if (avId === '1' && pdAventuraDef('2')) {
      const lbl = strip(
        pdCfg().continuaNousMisteris ||
          pdCfg().bridgeAv2Btn ||
          'CONTINUAR AMB ELS NOUS MISTERIS'
      );
      const cont =
        typeof ombresLevelBtn === 'function'
          ? ombresLevelBtn(lbl, 'pd-continua-aventura-2', 'primary')
          : f2btn(lbl, 'pd-continua-aventura-2');
      return `${cont}${back}`;
    }
    return back;
  }
  const caso = pdCasoActual();
  if (jocs.detectiu.showWin && caso) {
    const hasNext = jocs.detectiu.caseIndex < pdCasosActius().length - 1;
    const lbl = hasNext ? 'SEGÜENT CAS →' : 'CONTINUAR';
    return `${back}${f2btn(lbl, 'pd-seguent-cas')}`;
  }
  return back;
}
function pdDetectiuPrepActions() {
  return typeof ombresLevelBtn === 'function'
    ? ombresLevelBtn('↩ TORNA A LA LUPA', 'pd-back-lupa', 'secondary')
    : f2btn('↩ TORNA A LA LUPA', 'pd-back-lupa');
}
function jocsDetectiuF2SceneOriginal(stageHtml, hint, prog, prep) {
  const access = prep === true || prep === 'access' || pdIsAccessPhase();
  const prepCls = access ? ' f2-scene--detectiu-prep' : '';
  const veil = 'linear-gradient(90deg,#1d1536c4,#1d1536b8)';
  const sala = access ? IMG('torre') : IMG('biblioteca');
  const sceneBg = ` style="background-image:${veil},url('${sala}');background-size:cover;background-position:center"`;
  const progHtml = prog ? `<span class="pd-head-prog">${strip(prog)}</span>` : '';
  const head = access
    ? ''
    : `<div class="pd-head"><span class="pd-head-title">EL PETIT DETECTIU</span>${progHtml}</div>`;
  const cap = access || !hint ? '' : `<p>${strip(hint)}</p>`;
  const actions = access ? pdDetectiuPrepActions() : pdFooterActions();
  const storyCls = access ? ' f2-story--detectiu-prep' : '';
  return `<div class="f2-scene f2-scene--detectiu jocs-detectiu${prepCls}"${sceneBg}>${topbar(state.place)}<div class="f2-window f2-window--detectiu">${head}<div class="f2-illustrated f2-illustrated--detectiu">${stageHtml}</div><div class="f2-story${storyCls}" aria-live="polite">${cap}</div><div class="f2-actions f2-actions--detectiu">${actions}</div></div></div>`;
}

function jocsDetectiuF2Scene(stageHtml, hint, prog, prep) {
  if (jocs.detectiu.phase === 'pickAdventure') return jocsDetectiuF2SceneOriginal(stageHtml,hint,prog,prep);
  const access = prep === true || prep === 'access' || pdIsAccessPhase();
  if (access) {
    return universVidrePrepScene(
      'EL PETIT DETECTIU',
      stageHtml,
      'torre',
      'f2-scene--detectiu jocs-detectiu f2-scene--detectiu-prep'
    );
  }
  const veil = 'linear-gradient(90deg,#1d1536c4,#1d1536b8)';
  const sceneBg = ` style="background-image:${veil},url('${IMG('biblioteca')}');background-size:cover;background-position:center"`;
  const progHtml = prog ? `<span class="pd-head-prog">${strip(prog)}</span>` : '';
  const head = `<div class="pd-head"><span class="pd-head-title">EL PETIT DETECTIU</span>${progHtml}</div>`;
  const cap = hint ? `<p>${strip(hint)}</p>` : '';
  return `<div class="f2-scene f2-scene--detectiu jocs-detectiu"${sceneBg}>${topbar(state.place)}<div class="f2-window f2-window--detectiu">${head}<div class="f2-illustrated f2-illustrated--detectiu">${stageHtml}</div><div class="f2-story" aria-live="polite">${cap}</div><div class="f2-actions f2-actions--detectiu">${pdFooterActions()}</div></div></div>`;
}
function jocsDetectiuScene() {
  if (!jocs.detectiu.data) {
    ensureDetectiu(() => {
      if (state.place === 'jocsDetectiu') render();
    });
    return jocsDetectiuF2Scene('<p class="conte-wait">CARREGANT...</p>', '', '', true);
  }
  if (jocs.detectiu.phase === 'prep') {
    return jocsDetectiuF2Scene(pdPrepEntryHtml(), '', '', true);
  }
  if (jocs.detectiu.phase === 'pickAdventure') {
    return jocsDetectiuF2Scene(pdPickAdventureHtml(), '', '', true);
  }
  const list = pdCasosActius();
  if (!list.length) {
    return jocsDetectiuF2Scene('<p class="conte-wait">SENSE CASOS.</p>', '', '', false);
  }
  if (jocs.detectiu.caseIndex >= list.length) {
    return jocsDetectiuF2Scene(pdFinalStageHtml(), '', '', false);
  }
  const caso = pdCasoActual();
  const hint = pdCfg().subtile || 'TOCA LES PISTES I DESCOBREIX EL SECRET!';
  const prog = `CAS ${jocs.detectiu.caseIndex + 1} DE ${list.length}`;
  return jocsDetectiuF2Scene(pdStageHtml(caso), hint, prog, false);
}

function pdRevealClue(clueId) {
  const caso = pdCasoActual();
  if (!caso || jocs.detectiu.feedbackLock || jocs.detectiu.showWin) return;
  jocs.detectiu.revealed.add(pdClueKey(caso.id, clueId));
  render();
}
function pdCandMatchRules(caso, candId) {
  const cand = (caso.candidats || []).find(x => x.id === candId);
  if (!cand) return false;
  const rules = caso.reglesDeduccio;
  if (!Array.isArray(rules) || !rules.length) return candId === caso.correcteId;
  const attrs = new Set(cand.atributs || []);
  for (const r of rules) {
    const need = r.requereixAtributs || [];
    for (const a of need) {
      if (!attrs.has(a)) return false;
    }
    const excl = r.exclouAtributs || [];
    for (const a of excl) {
      if (attrs.has(a)) return false;
    }
    const conj = r.interseccioConjunt;
    if (Array.isArray(conj) && conj.length && !conj.includes(candId)) return false;
  }
  return candId === caso.correcteId;
}
function pdPickAnswer(id) {
  const caso = pdCasoActual();
  if (!caso || jocs.detectiu.feedbackLock || jocs.detectiu.showWin) return;
  if (jocs.detectiu.solved.has(caso.id)) return;
  if (!pdAllCluesRevealed(caso)) {
    notify('DESCOBREIX LES 3 PISTES ABANS!');
    return;
  }
  jocs.detectiu._lastPick = id;
  pdClearFeedbackTimer();
  const ok = pdCandMatchRules(caso, id);
  if (ok) {
    jocs.detectiu.feedback = 'ok';
    jocs.detectiu.solved.add(caso.id);
    jocs.detectiu.feedbackLock = true;
    jocs.detectiu.showWin = true;
    jocs.detectiu.wrongMsg = '';
    render();
    return;
  }
  jocs.detectiu.feedback = 'wrong';
  jocs.detectiu.wrongMsg = PD_WRONG_MSGS[Math.floor(Math.random() * PD_WRONG_MSGS.length)];
  jocs.detectiu.feedbackLock = true;
  render();
  const timer = jocs.detectiu.feedbackTimer = setTimeout(() => {
    if (timer !== jocs.detectiu.feedbackTimer || state.place !== 'jocsDetectiu') return;
    jocs.detectiu.feedbackTimer = null;
    jocs.detectiu.feedback = null;
    jocs.detectiu.feedbackLock = false;
    jocs.detectiu.wrongMsg = '';
    jocs.detectiu._lastPick = '';
    render();
  }, PD_FEEDBACK_KO_MS);
}
function pdSeguentCas() {
  pdClearFeedbackTimer();
  const list = pdCasosActius();
  jocs.detectiu.showWin = false;
  jocs.detectiu.feedback = null;
  jocs.detectiu.feedbackLock = false;
  jocs.detectiu._lastPick = '';
  if (jocs.detectiu.caseIndex < list.length - 1) {
    jocs.detectiu.caseIndex += 1;
    render();
    return;
  }
  jocs.detectiu.caseIndex = list.length;
  render();
}
function pdLeaveScene() {
  pdClearState();
  jocs.detectiu.phase = 'prep';
  jocs.detectiu.adventureId = null;
  leaveTo('jocsLupa');
}

/* Thumb menú lupa — portada Jose 640×440 */
function jocsLupaDetectiuThumbHtml() {
  const g = pdAssetsGlobal();
  const src = strip(
    g['detectiu-menu-thumb'] || 'imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp'
  );
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--detectiu" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--detectiu" src="${src}" alt="" decoding="async" draggable="false" style="object-fit:cover;object-position:center 42%"></span>`;
}

Object.assign(SCENES, { jocsDetectiu: jocsDetectiuScene });

// D01. Estat visual local. La partida i els seus temporitzadors continuen al motor.
let pdD01View = null;
function pdD01Present(root) {
  if (!root || pdD01View?.game !== jocs.detectiu.revealed) {
    pdD01View?.stop();
    pdD01View = null;
  }
  if (!root || pdD01View?.root === root) return;
  if (!pdD01View) pdD01View = pdD01Start();
  pdD01View.show(root);
}

function pdD01Start() {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new Map();
  const poses = new Map();
  const feet = { portrait:901, investigant:792, idea:913, pensatiu:884, celebrant:897 };
  // Les cinc imatges són quadrades. El suport depèn del costat visible amb object-fit: contain.
  const align = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      if (target !== current || !target.isConnected) continue;
      const side = Math.min(contentRect.width, contentRect.height);
      const dy = side * (901 - feet[target.dataset.pose]) / 1000;
      target.style.objectPosition = 'center calc(100% + ' + dy + 'px)';
    }
  });
  const origin = performance.now();
  const view = { game:jocs.detectiu.revealed, root:null, show, stop };
  let slot, wanted, current, idle;
  const inFlight = new Set();

  function still() {
    idle?.cancel();
    idle = null;
    for (const a of inFlight) a.cancel();
    inFlight.clear();
  }
  function stop() {
    view.root = null;
    quiet.removeEventListener('change', still);
    still();
    align.disconnect();
    poses.clear();
  }
  function show(root) {
    view.root = root;
    const now = performance.now();
    still();
    for (const card of root.querySelectorAll('.pd-clue--revealed')) {
      const id = card.dataset.pdClue;
      if (!seen.has(id)) {
        seen.set(id, now);
        continue; // La primera vegada es conserva el gest CSS de 420 ms.
      }
      card.style.animation = 'none';
      const age = now - seen.get(id);
      if (age < 420 && !quiet.matches) {
        // Un altre toc ha reconstruït la carta. Només queda el tram pendent.
        const a = card.animate([
          { transform:'scale(.93)', easing:'ease' },
          { transform:'scale(1.04)', offset:.55, easing:'ease' },
          { transform:'scale(1)' }
        ], {duration:420, delay:-age});
        inFlight.add(a);
        a.onfinish = () => inFlight.delete(a);
      }
    }
    slot = root.querySelector('img.pd-rosset-portrait');
    wanted = pdRossetPoseKey(pdCasoActual()).replace('rosset-detectiu-', '');
    if (!slot || !Object.hasOwn(feet, wanted)) return;
    present();
  }
  function present() {
    if (!view.root?.isConnected || !slot?.isConnected) return;
    const next = poses.get(wanted) || current || poses.get('portrait') || poses.get('investigant');
    if (!next || next === slot) return;
    idle?.cancel();
    align.disconnect();
    slot.replaceWith(next);
    align.observe(next);
    current = slot = next;
    if (!quiet.matches && ['portrait','investigant'].includes(next.dataset.pose)) {
      idle = next.animate([{transform:'rotate(0deg)'}, {transform:'rotate(-.85deg)'}, {transform:'rotate(0deg)'}],
        { duration:4200, iterations:Infinity, easing:'ease-in-out', delay:-((performance.now()-origin)%4200) });
    }
  }
  function prepare(key) {
    const src = pdAssetPath('rosset-detectiu-' + key, '');
    if (!src) return;
    const image = new Image();
    image.src = src;
    image.decode().then(() => {
      if (!view.root?.isConnected) return;
      image.className = 'pd-rosset-portrait';
      image.alt = '';
      image.draggable = false;
      image.dataset.pose = key;
      image.style.transformOrigin = '50% 90.1%';
      poses.set(key, image);
      present();
    }).catch(() => { /* Fins que hi hagi una altra postura, mantenir la visible. */ });
  }
  quiet.addEventListener('change', still);
  for (const key of Object.keys(feet)) prepare(key);
  return view;
}

function pdBind() {
  if (state.place !== 'jocsLupa') pdPendingEntry = null;
  if (state.place !== 'jocsDetectiu' && jocs.detectiu.feedbackTimer) pdClearState();
  pdD01Present(app.querySelector('[data-pd-case="D01"]'));
  app.querySelectorAll('[data-pd-clue]').forEach(el => {
    if (el.dataset.pdBound) return;
    el.dataset.pdBound = '1';
    el.addEventListener('click', () => pdRevealClue(el.dataset.pdClue));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pdRevealClue(el.dataset.pdClue);
      }
    });
  });
  app.querySelectorAll('[data-pd-answer]').forEach(el => {
    if (el.dataset.pdBound) return;
    el.dataset.pdBound = '1';
    el.addEventListener('click', () => pdPickAnswer(el.dataset.pdAnswer));
  });
}