'use strict';
/* NADAL-07C: proposed secret access in INVENTEM! Load after existing deferred scripts. */
(() => {
  const ID = 'nadal-secret';
  const RECT = [1460,117,1600,266]; // original taller.webp 1672×941, right glass dome
  const LABEL = 'EL VIDRE ENCANTAT';
  const IMAGE = 'nadal/art/nadal-bolla-neu.webp';
  const selector = `[data-hotspot="${ID}"]`;
  if (typeof hotspots === 'undefined' || typeof hotspot !== 'function' ||
      typeof render !== 'function' || typeof state === 'undefined' ||
      typeof FIREFLY === 'undefined' || typeof app === 'undefined' ||
      typeof window.nostreMountNadalPortal !== 'function' ||
      typeof window.nostreOpenNadal !== 'function' || !Array.isArray(hotspots.workshop)) return;
  const zones = hotspots.workshop;
  const overlaps = (a,b) => Array.isArray(b) && a[0]<b[2] && a[2]>b[0] && a[1]<b[3] && a[3]>b[1];
  // Never steal an existing object, even if another chat adds a new access.
  if (zones.some(([id,,,bounds]) => id===ID || overlaps(RECT,bounds))) return;
  let active = null;
  const priorHotspot = hotspot;
  const priorRender = render;
  zones.push([ID,LABEL,'rect',RECT.slice()]);
  FIREFLY.workshop = {...FIREFLY.workshop,[ID]:[1532,190]};

  function protect(s) {
    for (const child of app.children) {
      if (child === s.root || s.underlying.has(child)) continue;
      s.underlying.set(child,child.inert);
      child.inert = true;
    }
  }
  function release(s) {
    for (const [child,wasInert] of s.underlying) child.inert=wasInert;
    s.underlying.clear();
  }
  function close(s,restoreFocus=true) {
    if (active!==s) return;
    active=null;
    s.portal?.destroy();
    s.root.remove();
    release(s);
    if(s.resumeHost)setHostSound(true);
    if (restoreFocus && state.place==='workshop') {
      const focus = () => {
        if (!active && state.place==='workshop' && !app.inert) app.querySelector(selector)?.focus({preventScroll:true});
      };
      focus();
      requestAnimationFrame(focus);
    }
  }
  function hostMusic(){return document.getElementById('music')}
  function hostSoundOn(){const m=hostMusic();return !!(m&&!m.paused&&!m.ended)}
  function setHostSound(on){const m=hostMusic();if(!m||typeof m.play!=='function')return;if(on){if(m.ended)m.currentTime=0;Promise.resolve(m.play()).catch(()=>{});}else m.pause()}
  function open() {
    if (active || app.inert || state.place!=='workshop' || !app.querySelector(selector)) return false;
    const root=document.createElement('div');
    root.className='nadal-workshop-overlay';
    const resumeHost=hostSoundOn();
    if(resumeHost)hostMusic()?.pause();
    const s={root,underlying:new Map(),portal:null,resumeHost};
    active=s;
    // The child exits on pointerup. A subsequent synthesized click can land on
    // the portal's TORNAR after the iframe has been removed. Accept a pointer
    // click only if it began on the same portal control; keyboard clicks remain valid.
    let pressed=null;
    root.addEventListener('pointerdown', e => {
      pressed=e.button===0?e.target.closest('button[data-np]'):null;
    },true);
    root.addEventListener('pointercancel',()=>{pressed=null},true);
    root.addEventListener('click', e => {
      const target=e.target.closest('button[data-np]');
      const accepted=e.detail===0 || (target && target===pressed);
      pressed=null;
      if(target&&!accepted){
        e.preventDefault();e.stopImmediatePropagation();
        // A synthesized click can also focus the wrong control before dispatch.
        const restore=()=>{
          if(active!==s || app.inert)return;
          const enter=root.querySelector('[data-np="enter"]');
          const globe=root.querySelector('[data-np="globe"]');
          const next=enter&&!enter.hidden&&!enter.disabled?enter:globe&&!globe.disabled?globe:root.querySelector('[data-np="back"]');
          next?.focus({preventScroll:true});
        };
        restore();requestAnimationFrame(restore);
      }
    },true);
    app.append(root);
    protect(s);
    try {
      s.portal=window.nostreMountNadalPortal(root,{image:IMAGE,soundEnabled:true,onEnter:(trigger,soundEnabled)=>window.nostreOpenNadal(trigger,{soundEnabled,onClosed:({soundEnabled,exitToWorkshop})=>{if(active!==s)return;if(exitToWorkshop)close(s);else s.portal?.resumePortal(soundEnabled)}}),onBack:()=>close(s)});
      root.querySelector('[data-np="back"]')?.focus({preventScroll:true});
      return true;
    } catch (e) {
      close(s);
      return false;
    }
  }
  hotspot = function(id,...args) {
    if (id===ID && state.place==='workshop') return open();
    return priorHotspot.call(this,id,...args);
  };
  // The host can rerender for an asynchronous update while the portal is open.
  // Keep the existing portal DOM (including pending zoom, snow, and focus) on a same-room render.
  render = function(...args) {
    const s=active;
    const focus=s && s.root.contains(document.activeElement)?document.activeElement:null;
    if(s) release(s);
    try { return priorRender.apply(this,args); }
    finally {
      if(s && active===s) {
        if(state.place==='workshop') {
          if(s.root.parentNode!==app) app.append(s.root);
          protect(s);
          if(focus?.isConnected && !app.inert) focus.focus({preventScroll:true});
        } else close(s,false);
      }
    }
  };
  window.addEventListener('pagehide',()=>{if(active){active.resumeHost=false;close(active,false)}});
  if(state.place==='workshop') render();
})();
