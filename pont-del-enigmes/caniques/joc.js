'use strict';
// Cada partida té un únic document. En sortir-ne també es destrueix la simulació.
const Pont = (() => {
  const silenci = new URLSearchParams(location.search).get('so') === '0';
  let ctx, sortint = false;
  const clips = new Map(), nodes = new Set();
  function obre() {
    if (silenci || document.hidden || !window.AudioContext) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
    } catch {}
  }
  function atura() {
    for (const a of clips.values()) { a.pause(); a.currentTime=0; }
    for (const o of nodes) { o.disconnect(); o.stop(); }
    nodes.clear();
  }
  const efectes = {
    splash:'../../sons/aigua-xof.mp3',
    jump:'../../../audio/mapa-expedicions/granota.mp3',
    release:'../../sons/aigua-xof.mp3', laugh:'../../sons/ratolet.mp3',
    quac:'../../sons/anecs-quac.mp3', spin:'../../sons/engranatge.mp3'
  };
  const notes = {
    start:[330,125,.09], cam:[240,99,.1], press:[260,135,.13],
    air:[210,535,.22], sneeze:[822,112,.25], rabbit:[392,784,.25],
    load:[170,103,.14], stop:[220,140,.13], net:[255,94,.22],
    hidden:[480,330,.18], visible:[523,660,.19], land:[260,340,.16],
    hit:[470,180,.1], arrival:[587,880,.4], leaf:[155,105,.14],
    snap:[690,950,.13], tilt:[170,90,.16], bell:[659,658,.5]
  };
  function so(name) {
    if (silenci || document.hidden || sortint) return;
    if (efectes[name]) {
      if (!clips.has(name)) clips.set(name,new Audio(efectes[name]));
      const a=clips.get(name);
      a.currentTime=0; a.volume=.32; a.play().catch(()=>{});
    }
    const n=notes[name];
    if (!n || ctx?.state!=='running') return;
    const [f,end,d]=n, t=ctx.currentTime, o=ctx.createOscillator(), gain=ctx.createGain();
    o.type=name==='sneeze'?'triangle':'sine';
    o.frequency.value=f; o.frequency.exponentialRampToValueAtTime(end,t+d);
    gain.gain.value=0; gain.gain.linearRampToValueAtTime(.105,t+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,t+d);
    nodes.add(o); o.connect(gain).connect(ctx.destination);
    o.onended=()=>{nodes.delete(o);gain.disconnect()};
    o.start(); o.stop(t+d+.01);
  }
  function avisa(action) {
    if (parent!==window) parent.postMessage({joc:'caniques',action},location.origin);
    else if(action==='menu'||action==='seguent') location.replace('../index.html?menu=1');
  }
  function sortir(seguent=false) {
    if(sortint)return;
    sortint=true; atura(); avisa(seguent?'seguent':'menu');
  }
  function error(e) { console.error(e); avisa('error'); }
  const app=document.getElementById('app');
  const inici=new MutationObserver(()=>{
    if(app.classList.contains('loaded')) { inici.disconnect(); avisa('a_punt'); }
  });
  inici.observe(app,{attributes:true,attributeFilter:['class']});
  if(!location.pathname.endsWith('/05/index.html'))document.addEventListener('pointerdown',obre,true);
  document.getElementById('retry').addEventListener('click',atura,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)atura()});
  addEventListener('pagehide',()=>{atura();ctx?.close().catch(()=>{});ctx=null});
  return {sortir,error,so,silenci,atura,obre};
})();
