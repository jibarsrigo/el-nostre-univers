'use strict';
/* NADAL access proposal. No automatic registration or changes to shell routes. */
(() => {
  const origin = location.origin;
  let active = null;
  const TIMEOUT = 25000;
  const recovery = document.getElementById('restauracio');
  const recoveryBlocked = () => (recovery && !recovery.hidden) ||
    (typeof Restauracio !== 'undefined' && !Restauracio.disponible());

  function focusRecovery() {
    if (!recovery || recovery.hidden) return;
    // Deixam el focus a l’avís. Intro només confirma si s’ha triat el botó.
    recovery.tabIndex = -1;
    recovery.focus({preventScroll:true});
  }
  // Android pot canviar l’altura visible en mostrar la barra del navegador.
  // Ajustam només aquest overlay, sense recrear l’iframe ni demanar fullscreen.
  function watchViewport(s) {
    const ctl = new AbortController();
    const vv = window.visualViewport;
    let pending = 0;
    const sync = () => {
      pending = 0;
      if (active !== s) return;
      const normal = vv && Math.abs(vv.scale - 1) < .01 && vv.height >= 1;
      const height = normal ? Math.floor(vv.height) + 'px' : '';
      const top = normal ? Math.max(0, Math.floor(vv.offsetTop)) + 'px' : '';
      if (s.overlay.style.height !== height) s.overlay.style.height = height;
      if (s.overlay.style.top !== top) s.overlay.style.top = top || '0px';
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(sync); };
    const opts = {signal:ctl.signal};
    window.addEventListener('resize',schedule,opts);
    document.addEventListener('fullscreenchange',schedule,opts);
    document.addEventListener('visibilitychange',schedule,opts);
    vv?.addEventListener('resize',schedule,opts);
    vv?.addEventListener('scroll',schedule,opts);
    sync();
    return () => { ctl.abort(); if (pending) cancelAnimationFrame(pending); };
  }
  function close(reason = '', exitToWorkshop = false) {
    const s = active;
    if (!s) return false;
    active = null;
    clearTimeout(s.timer);
    s.stopViewport?.();
    s.stopRecovery?.();
    s.overlay.remove();
    // La recuperació conserva el bloqueig i el control de la reobertura.
    if (recoveryBlocked()) {
      s.app.inert = true;
      if (!s.pageHiding) focusRecovery();
      return true;
    }
    s.app.inert = s.priorInert;
    const restoreFocus = () => {
      if (!active && !recoveryBlocked() && s.trigger?.isConnected) s.trigger.focus({preventScroll:true});
    };
    restoreFocus();
    // Removing a focused child frame can reset parent focus after the message handler.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body || document.activeElement === s.app) restoreFocus();
    });
    if (s.resume && s.music?.isConnected && s.music.paused && !s.music.ended) {
      try { Promise.resolve(s.music.play()).catch(()=>{}); } catch {}
    }
    if (reason) s.app.dispatchEvent(new CustomEvent('nostre-nadal-unavailable',{detail:reason}));
    if(!s.pageHiding) s.onClosed?.({soundEnabled:s.soundEnabled,exitToWorkshop});
    return true;
  }
  function open(trigger = document.activeElement, options = {}) {
    const app = document.getElementById('app');
    if (active || !app || app.inert || recoveryBlocked() || !/^https?:$/.test(location.protocol)) return false;
    const overlay = document.createElement('section');
    // Both cards pass through the same workshop adapter. Never accept a URL from the DOM.
    const mitjanit = trigger?.dataset?.np === 'mitjanit';
    const title = mitjanit ? 'EL COP DE MITJANIT' : 'TONIET, TENIM VISITA!';
    overlay.setAttribute('aria-label',title);
    overlay.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#171129;display:grid;place-items:center';
    const loading = document.createElement('div');
    loading.style.cssText='position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:20px;color:#fff4dc;font:700 20px system-ui;text-align:center;padding:24px';
    const text = document.createElement('p'); text.setAttribute('role','status'); text.textContent='PREPARAM LA CASA...';
    const back = document.createElement('button'); back.type='button'; back.textContent='← TORNAR';
    back.style.cssText='min-height:48px;padding:12px 24px;border:2px solid #d5ab61;border-radius:20px;background:#573b77;color:#fff4dc;font:700 18px system-ui;cursor:pointer';
    loading.append(text,back);
    const frame = document.createElement('iframe');
    frame.title=title;
    frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden';
    const music = document.getElementById('music');
    const s = {app,overlay,frame,loading,trigger,music,mitjanit,priorInert:app.inert,resume:!!music&&!music.paused&&!music.ended,timer:null,ready:false,soundEnabled:!!options.soundEnabled,onClosed:typeof options.onClosed==='function'?options.onClosed:null,pageHiding:false};
    active = s;
    app.inert=true;
    if (s.resume) music.pause();
    back.addEventListener('click',()=>{if(active===s)close()});
    s.fail = reason=>{
      if(active!==s || s.failed) return;
      s.failed=true; clearTimeout(s.timer); frame.remove();
      text.textContent='NO HEM POGUT CARREGAR LA CASA. TORNA-HO A PROVAR.';
      back.focus({preventScroll:true});
      s.app.dispatchEvent(new CustomEvent('nostre-nadal-unavailable',{detail:reason}));
    };
    frame.addEventListener('error',()=>s.fail('load'));
    frame.src=mitjanit ? 'nadal/mitjanit/index.html?nostre=1&v=mitjanit01-r6-esternut' : 'nadal/index.html?nostre=1&v=toniet-fix04';
    overlay.append(frame,loading);
    (document.fullscreenElement || document.body).append(overlay);
    s.stopViewport=watchViewport(s);
    if (recovery) {
      // L’avís pot obrir-se mentre el teclat encara és dins l’iframe.
      const observer = new MutationObserver(() => {
        if (active === s && !recovery.hidden) close();
      });
      observer.observe(recovery, {attributes:true, attributeFilter:['hidden']});
      s.stopRecovery = () => observer.disconnect();
    }
    s.timer=setTimeout(()=>s.fail('timeout'),TIMEOUT);
    back.focus({preventScroll:true});
    return true;
  }
  window.addEventListener('message', e=>{
    const s=active;
    if(!s || s.failed || e.source!==s.frame.contentWindow || e.origin!==origin || !e.data || typeof e.data!=='object')return;
    if(e.data.type==='nostre-nadal-ready'&&!s.ready){s.ready=true;clearTimeout(s.timer);s.loading.remove();s.frame.style.visibility='visible';s.frame.focus();s.frame.contentWindow.postMessage({type:'nostre-nadal-sound-init',enabled:s.soundEnabled},origin)}
    else if(e.data.type==='nostre-nadal-sound'&&s.ready&&typeof e.data.enabled==='boolean')s.soundEnabled=e.data.enabled;
    else if(e.data.type==='nostre-nadal-error'&&!s.ready)s.fail('resource');
    // FIX03: leaving the first adventure goes straight back to INVENTEM.
    else if(e.data.type==='nostre-nadal-exit'&&s.ready)close('',!s.mitjanit);
  });
  window.addEventListener('pagehide',()=>{if(active){active.resume=false;active.pageHiding=true;close()}});
  window.nostreOpenNadal=open;
})();
