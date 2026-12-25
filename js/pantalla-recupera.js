/* PANTALLA-RECUPERA01 — un únic control de recuperació, sense interceptar gests del sistema. */
(() => {
  'use strict';
  const FLAG = 'data-enu-pantalla-gestionada';
  const top = window.top;
  let owner;
  try { owner = top.document; } catch (_) { return; }
  const doc = document;
  const html = doc.documentElement;
  // Conservam les posicions dels controls antics, però no els feim interactius.
  // Només s'aplica després d'haver entrat a pantalla completa.
  const legacy = doc.createElement('style');
  const selectors = [
    'button[aria-label*="pantalla completa" i]',
    'button[title*="pantalla completa" i]',
    'button[data-action="fullscreen"]',
    'button[data-act="fullscreen"]'
  ];
  if (/\/castell\/(?:index\.html)?$/.test(location.pathname))
    selectors.push('button[data-full]', 'button[data-cp-full]');
  if (/\/pont-del-enigmes\/pont01c\.html$/.test(location.pathname))
    selectors.push('button#full');
  legacy.textContent = selectors.map(s => 'html[' + FLAG + '] ' + s + ':not(.corner-full[data-action="fullscreen"])').join(',') +
    '{visibility:hidden!important;pointer-events:none!important}' +
    'body.welcome-open .corner-controls .corner-full .ico-enter{display:block!important}' +
    'body.welcome-open .corner-controls .corner-full .ico-exit{display:none!important}';
  doc.head.append(legacy);
  const applyFlag = () => html.toggleAttribute(FLAG, owner.documentElement.hasAttribute(FLAG));
  if (top !== window) {
    // Els iframes no dibuixen cap botó: el propietari de la finestra el gestiona.
    applyFlag();
    const observer = new MutationObserver(applyFlag);
    const observe = () => { applyFlag(); observer.observe(owner.documentElement, {attributes:true,attributeFilter:[FLAG]}); };
    observe();
    window.addEventListener('pagehide', () => observer.disconnect());
    window.addEventListener('pageshow', observe);
    return;
  }
  if (window.nostrePantallaCompleta) return;
  const root = html;
  const media = matchMedia('(display-mode: fullscreen)');
  const android = /Android/i.test(navigator.userAgent) || navigator.userAgentData?.platform === 'Android';
  const vv = window.visualViewport;
  let armed = false;
  let raf = 0, pending = false;
  let previousFocus = null;
  let host = null, button = null, modalObserver = null;
  const currentModal = () => {
    try { return doc.querySelector('dialog:modal'); } catch (_) { return null; }
  };
  function visibleMargin() {
    // Mateixa comprovació de dimensions que el viatge de l'estrella.
    if (!android || !vv || innerWidth <= innerHeight ||
        Math.abs(innerWidth-screen.width)>3 || Math.abs(vv.scale-1)>.01)
      return null;
    return screen.height - Math.min(innerHeight,vv.height);
  }
  function seedNativeFullscreen() {
    const gap = visibleMargin();
    return media.matches && gap !== null && Math.abs(gap) <= 4;
  }
  function inputActive() {
    let a = doc.activeElement;
    try {
      while (a?.tagName === 'IFRAME') a = a.contentDocument?.activeElement;
    } catch (_) {}
    // No mostram el control mentre el teclat o un camp de text és actiu.
    return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  }
  function build() {
    host = doc.createElement('div');
    host.setAttribute('data-enu-fullscreen-recover','');
    host.style.cssText = 'position:fixed;top:calc(68px + env(safe-area-inset-top,0px));right:calc(10px + env(safe-area-inset-right,0px));z-index:2147483647;display:none;pointer-events:none;margin:0;padding:0;width:46px;height:46px';
    const shadow = host.attachShadow({mode:'open'});
    const style = doc.createElement('style');
    style.textContent = ':host{box-sizing:border-box}button{width:46px;height:46px;padding:8px;display:grid;place-items:center;box-sizing:border-box;border:1.5px solid #e8c680;border-radius:12px;background:#251943ed;color:#fff4d7;box-shadow:0 2px 8px #0006;pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:2px solid #fff4d7;outline-offset:2px}svg{width:26px;height:26px;pointer-events:none}';
    button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label','RECUPERA LA PANTALLA COMPLETA');
    button.title = 'PANTALLA COMPLETA';
    button.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12V5h7m8 0h7v7m0 8v7h-7m-8 0H5v-7" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    shadow.append(style,button);
    button.addEventListener('click', recover);
    doc.body.append(host);
  }
  function place() {
    if (!host) return;
    const target = currentModal() || doc.body;
    if (target && host.parentNode !== target) target.append(host);
  }
  function show() {
    if (!host) build();
    if (host.style.display === 'none') previousFocus = doc.activeElement;
    place();
    host.style.display = 'block';
    if (!modalObserver) {
      // Només observam canvis d'obertura mentre el control és visible.
      modalObserver = new MutationObserver(place);
      modalObserver.observe(doc.body,{subtree:true,attributes:true,attributeFilter:['open']});
    }
  }
  function hide() {
    if (host) {
      host.style.display = 'none';
      if (host.parentNode !== doc.body) doc.body.append(host);
    }
    modalObserver?.disconnect(); modalObserver = null;
  }
  function sync() {
    raf = 0;
    const nativeFull = seedNativeFullscreen();
    if (doc.fullscreenElement || nativeFull) armed = true;
    root.toggleAttribute(FLAG,armed);
    const zooming = vv && Math.abs(vv.scale-1)>.01;
    const capable = doc.fullscreenEnabled && typeof root.requestFullscreen === 'function';
    const showControl = armed && capable && !doc.fullscreenElement && !nativeFull &&
      !doc.body.classList.contains('welcome-open') && !doc.hidden && !zooming && !inputActive();
    if (showControl) show(); else hide();
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(sync);
  }
  function recover() {
    if (pending || doc.fullscreenElement || seedNativeFullscreen()) { schedule(); return; }
    pending = true;
    let op;
    try {
      // La petició es fa dins el gest real de l'usuari, mai de manera automàtica.
      op = root.requestFullscreen();
    } catch (_) { pending=false; schedule(); return; }
    Promise.resolve(op).then(() => {
      if (previousFocus?.isConnected && previousFocus !== host && previousFocus !== doc.body)
        try { previousFocus.focus({preventScroll:true}); } catch (_) {}
    }).catch(() => { /* Si el navegador ho rebutja, el botó queda disponible. */ })
      .finally(() => { pending=false; schedule(); });
  }
  window.nostrePantallaCompleta = Object.freeze({managed:() => armed,isFull:() => !!doc.fullscreenElement || seedNativeFullscreen()});
  // La portada conserva el seu botó circular; al mapa tornam al control global.
  const welcomeObserver = new MutationObserver(schedule);
  welcomeObserver.observe(doc.body,{attributes:true,attributeFilter:['class']});
  doc.addEventListener('fullscreenchange',sync);
  doc.addEventListener('visibilitychange',schedule);
  doc.addEventListener('focusin',schedule);
  doc.addEventListener('focusout',schedule);
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('orientationchange',schedule);
  vv?.addEventListener('resize',schedule);
  media.addEventListener?.('change',schedule);
  sync();
})();
