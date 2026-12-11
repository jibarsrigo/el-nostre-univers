'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const overlay = $('mussol-overlay');
  const dialog = $('mussol-dialog');
  const required = ['mussol-message', 'mussol-headline', 'mussol-saved', 'mussol-close', 'mussol-favorite', 'mussol-more', 'mussol-next'];
  if (!overlay || !dialog || required.some((id) => !$(id))) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.id = 'mussol-vd-tail';
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('fill', '#fff3dc');
  path.setAttribute('stroke', '#c79d55');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  overlay.prepend(svg);
  const geom = { L: { beak: [156, 103], left: 235, top: 24, width: 865, faceY: 380 }, I: { beak: [705, 156], left: 780, top: 25, width: 835, faceY: 425 } };
  const set = (el, key, val) => { if (el.style.getPropertyValue(key) !== val) el.style.setProperty(key, val); };
  let frame = 0;
  let wasOpen = false;
  let timer = 0;
  function stageEl() { return document.querySelector('.world .art'); }
  function toolsEl() { return document.querySelector('.world .topbar') || $('mussol-tools-stub'); }
  function layout() {
    const stage = stageEl();
    const tools = toolsEl();
    frame = 0;
    if (tools) set(document.documentElement, '--vd-toolbar', `${tools.getBoundingClientRect().height}px`);
    if (overlay.hidden) { svg.hidden = true; return; }
    if (!stage) return;
    const w = dialog.dataset.world || overlay.dataset.world || 'L';
    const g = geom[w] || geom.L;
    const b = stage.getBoundingClientRect();
    const s = b.width / 1672;
    if (!s) return;
    const vw = innerWidth;
    const vh = innerHeight;
    const landscape = vw >= vh && b.width >= 680;
    const bx = b.left + g.beak[0] * s;
    const by = b.top + g.beak[1] * s;
    const right = b.right - 12;
    let x; let y; let width; let height; let font;
    if (landscape) {
      x = b.left + g.left * s;
      y = b.top + g.top * s;
      width = Math.min(g.width * s * 0.82, right - x);
      height = Math.max(150, Math.min(vh - y - 10, b.top + g.faceY * s - y));
      font = Math.max(18, Math.min(29, 34 * s));
    } else {
      width = Math.min(vw - 24, 620);
      x = (vw - width) / 2;
      y = Math.min(Math.max(b.bottom + 8, toolsEl()?.getBoundingClientRect().bottom + 8 || 8), Math.max(toolsEl()?.getBoundingClientRect().bottom + 8 || 8, vh - 250));
      height = Math.max(145, vh - y - 10);
      font = Math.max(18, Math.min(24, vw * 0.033));
    }
    for (const [k, v] of Object.entries({ left: x, top: y, width, height, font })) set(dialog, `--vd-${k}`, `${Math.round(v)}px`);
    if (landscape) {
      const limit = Math.min(g.width * s, right - x);
      while (dialog.scrollHeight > dialog.clientHeight + 1 && width < limit - 0.5) {
        width = Math.min(limit, width + Math.max(8, 12 * s));
        set(dialog, '--vd-width', `${Math.round(width)}px`);
      }
    }
    set(overlay, '--vd-beak-x', `${bx}px`);
    set(overlay, '--vd-beak-y', `${by}px`);
    set(overlay, '--vd-glow-x', `${Math.max(28, 114 * s)}px`);
    set(overlay, '--vd-glow-y', `${Math.max(30, 130 * s)}px`);
    const l = dialog.offsetLeft;
    const t = dialog.offsetTop;
    const r = l + dialog.offsetWidth;
    const bot = t + dialog.offsetHeight;
    svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    const inset = 20;
    const half = Math.max(8, Math.min(14, 18 * s));
    let d = '';
    if (bx < l - 4) { const ey = clamp(by, t + inset, bot - inset); const tip = bx + Math.min(8, 9 * s); d = `M ${l + 4} ${ey - half} Q ${l - 8} ${ey - half} ${tip} ${by} Q ${l - 8} ${ey + half} ${l + 4} ${ey + half} Z`; }
    else if (by < t - 4) { const ex = clamp(bx, l + inset, r - inset); const tip = by + Math.min(8, 9 * s); d = `M ${ex - half} ${t + 4} Q ${ex - half} ${t - 9} ${bx} ${tip} Q ${ex + half} ${t - 9} ${ex + half} ${t + 4} Z`; }
    else if (bx > r + 4) { const ey = clamp(by, t + inset, bot - inset); d = `M ${r - 4} ${ey - half} L ${bx - Math.min(8, 9 * s)} ${by} L ${r - 4} ${ey + half} Z`; }
    svg.hidden = !d;
    path.setAttribute('d', d);
    const saved = $('mussol-saved');
    saved?.toggleAttribute('data-vd-error', /NO DESAT|NO S\.HA DESAT|NO S\.HA POGUT|ERROR/i.test(saved.textContent));
  }
  const emphasis = new Map(Object.entries({
    'ARA ES LLEGEIX IGUAL CAP ENDAVANT QUE CAP ENRERE!': 'ARA',
    'PATAPAM! HI HA PARAULES QUE IMITEN RENOUS!': 'PATAPAM!',
    "EN ÀRAB, LES LLETRES S'ESCRIUEN DE DRETA A ESQUERRA!": 'DE DRETA A ESQUERRA',
    'HI HA LLIBRES QUE ES LLEGEIXEN AMB ELS DITS!': 'AMB ELS DITS',
    'UN SIURELL ÉS UNA FIGURETA DE FANG QUE TAMBÉ POT SIULAR!': 'SIURELL',
    'ELS POPS TENEN TRES CORS!': 'TRES CORS',
    'SES PAPALLONES PODEN TASTAR AMB SES POTES!': 'SES POTES',
    'SES GALLINES SÓN DINOSAURES VIUS!': 'DINOSAURES VIUS',
    'HI HA LLAVORS QUE VIATGEN AMB UN PETIT PARACAIGUDES!': 'PARACAIGUDES',
    'ES VELCRO ES VA INVENTAR IMITANT UNA PLANTA!': 'VELCRO',
    "UN FONG PETITÍSSIM FA QUE SA MASSA DES PA S'INFLI!": 'FONG PETITÍSSIM',
  }));
  const message = $('mussol-message');
  function highlight() {
    if (!message) return;
    const text = message.textContent;
    const phrase = dialog.dataset.side === 'main' ? emphasis.get(text) : null;
    if (!phrase) { if (message.querySelector('.ve-key')) message.textContent = text; return; }
    if (message.querySelector('.ve-key')?.textContent === phrase) return;
    const at = text.indexOf(phrase);
    if (at < 0) return;
    const key = document.createElement('span');
    key.className = 've-key';
    key.textContent = phrase;
    message.replaceChildren(document.createTextNode(text.slice(0, at)), key, document.createTextNode(text.slice(at + phrase.length)));
  }
  new MutationObserver(() => { highlight(); schedule(); }).observe(message, { childList: true, subtree: true, characterData: true });
  new MutationObserver(() => { highlight(); schedule(); }).observe(dialog, { attributes: true, attributeFilter: ['data-side', 'data-card-id', 'data-world'] });
  function schedule() { if (!frame) frame = requestAnimationFrame(layout); }
  function state() {
    const now = !overlay.hidden;
    if (now !== wasOpen) {
      wasOpen = now;
      clearTimeout(timer);
      if (now) { overlay.setAttribute('data-vd-enter', ''); timer = setTimeout(() => overlay.removeAttribute('data-vd-enter'), 320); }
      else { overlay.removeAttribute('data-vd-enter'); svg.hidden = true; }
    }
    schedule();
  }
  new MutationObserver(state).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(schedule).observe(dialog, { attributes: true, attributeFilter: ['data-world', 'data-side', 'data-card-id'] });
  const saved = $('mussol-saved');
  if (saved) new MutationObserver(schedule).observe(saved, { childList: true, subtree: true, characterData: true });
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(schedule);
    const st = stageEl();
    const tl = toolsEl();
    if (st) ro.observe(st);
    if (tl) ro.observe(tl);
    ro.observe(dialog);
  }
  window.addEventListener('resize', schedule);
  window.mussolVdLayout = schedule;
  state();
})();