'use strict';
/* MAPA-11: local soundscape. No host dependency, no gameplay state changes. */
window.NostreMapaSo = (()=>{
 const clips={bosc:.12,aigua:.14,ocell:.27,pollets:.24,granota:.25,libellula:.16,papallona:.20,regar:.24,porta:.22,cova:.16,tenda:.18,'aigua-continu':.12,punxet:.16};
 const pref='nostre-grans-expedicions-so-v1';
 let muted=false;try{muted=localStorage.getItem(pref)==='off'}catch{}
 let resumePromise=Promise.resolve(),ctx=null,ready=false,blocked=false,view='',epoch=0,serial=0,timer=0,first=true,lastAction=0,lastName='',lastAmbient='',waterPending=-1;
 const raw=new Map(),buffers=new Map(),active={ambient:null,effect:null,water:null};
 const $=s=>document.querySelector(s);
 function visible(s){const e=$(s);return !!e&&!e.hidden}
 function current(){if(blocked||document.hidden||visible('#entry')||visible('#journalScene')||$('#bagDialog')?.open||$('#journalConfirm')?.open)return '';
  if(visible('#play'))return 'map:'+($('#map')?.dataset.mode||'travel');
  for(const s of ['pondScene','gardenScene','nestScene','secretScene','campInterior','riberaScene'])if(visible('#'+s))return s;return ''}
 function updateButton(){const b=$('#mapSound');if(!b)return;b.hidden=!view;b.setAttribute('aria-pressed',String(muted));b.setAttribute('aria-label',muted?'ACTIVA EL SO':'SILENCIA EL SO');b.title=muted?'ACTIVA EL SO':'SILENCIA EL SO';b.classList.toggle('sound-muted',muted);}
 function stopSlot(slot){const a=active[slot];active[slot]=null;if(!a)return;try{const t=ctx.currentTime;a.gain.gain.cancelScheduledValues(t);a.gain.gain.setTargetAtTime(0,t,.012);a.src.stop(t+.055)}catch{}}
 function cancel(){epoch++;serial++;clearTimeout(timer);timer=0;stopSlot('ambient');stopSlot('effect');stopSlot('water');waterPending=-1;}
 function ambience(){if(view.startsWith('map:')){const wet=view==='map:water'||$('#map')?.dataset.source==='true';return wet?['bosc','aigua']:['bosc'];}return []}
 function choose(){const a=ambience();if(a.length===0)return null;if(a.length===1)return a[0];return a.find(x=>x!==lastAmbient)||a[0]}
 function schedule(delay){clearTimeout(timer);timer=0;if(!ready||muted||!view||!ambience().length)return;const token=epoch;timer=setTimeout(()=>{timer=0;if(token!==epoch||muted||document.hidden||current()!==view)return;if(!active.effect){const n=choose();if(n){lastAmbient=n;play(n,'ambient')}}schedule()},delay??(19000+Math.random()*15000));}
 // The two wet interiors alone have a continuous water bed. It is independent of action cues.
 function waterVolume(){return view==='pondScene'?.12:view==='gardenScene'?.035:view==='riberaScene'?.04:0;}
 async function startWater(){if(!ready||!ctx||muted||!waterVolume()||active.water||waterPending===epoch)return;
  const e=epoch;waterPending=e;try{const b=await buffer('aigua-continu');await resumePromise.catch(()=>{});
   if(!b||e!==epoch||muted||!waterVolume()||current()!==view||ctx.state!=='running'||active.water)return;
   const src=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime;src.buffer=b;src.loop=true;
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(waterVolume(),t+.25);src.connect(gain);gain.connect(ctx.destination);
   const a={src,gain};active.water=a;src.onended=()=>{if(active.water===a)active.water=null;try{src.disconnect();gain.disconnect()}catch{}};
   try{src.start()}catch{active.water=null;try{src.disconnect();gain.disconnect()}catch{}}
  }finally{if(waterPending===e)waterPending=-1;}}
 function sync(){const next=current();if(next===view){updateButton();return}cancel();view=next;lastName='';lastAction=0;updateButton();schedule();startWater();}
 function preload(){for(const n of Object.keys(clips)){if(raw.has(n))continue;raw.set(n,fetch('audio/mapa-expedicions/'+n+'.mp3?v='+(n==='punxet'?'mapa115':n==='aigua-continu'?'mapa112':'mapa111')).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).catch(()=>null));}}
 function buffer(n){if(!buffers.has(n)){const promise=Promise.resolve(raw.get(n)).then(b=>b&&ctx?ctx.decodeAudioData(b.slice(0)):null).catch(()=>null);buffers.set(n,promise)}return buffers.get(n)}
 async function play(n,slot='effect'){if(!Object.hasOwn(clips,n)||!ctx||muted||!view)return;const e=epoch,id=slot==='effect'?++serial:serial;const b=await buffer(n);await resumePromise.catch(()=>{});if(!b||e!==epoch||muted||current()!==view||ctx.state!=='running'||id!==serial||(slot==='ambient'&&active.effect))return;
  stopSlot(slot);if(slot==='effect')stopSlot('ambient');const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;src.loop=false;const t=ctx.currentTime,vol=slot==='ambient'?(n==='aigua'&&view.startsWith('map:')?.035:Math.min(clips[n],.105)):clips[n];gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.025);gain.gain.setValueAtTime(vol,t+Math.max(.026,b.duration-.09));gain.gain.linearRampToValueAtTime(0,t+b.duration);src.connect(gain);gain.connect(ctx.destination);const a={src,gain};active[slot]=a;src.onended=()=>{if(active[slot]===a)active[slot]=null;try{src.disconnect();gain.disconnect()}catch{}};try{src.start()}catch{active[slot]=null}
 }
 function cue(n){sync();if(muted||!view||!ctx)return;const now=performance.now();if(now-lastAction<350&&lastName===n)return;lastAction=now;lastName=n;play(n);schedule()}
 function unlock(e){if(!e.isTrusted||blocked||muted||!current())return;try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();preload();}const p=ctx.state==='running'?Promise.resolve():ctx.resume();resumePromise=p;if(!ready){ready=true;p.then(()=>{if(!ready||muted||!current())return;for(const n of Object.keys(clips))buffer(n);sync();if(first){first=false;if(!lastName&&ambience().length)schedule(500);else schedule()}else schedule();startWater()}).catch(()=>{ready=false;cancel()})}else p.then(startWater).catch(()=>{});}catch{}}
 function init(){sync();preload();const b=$('#mapSound');b.addEventListener('click',e=>{muted=!muted;try{localStorage.setItem(pref,muted?'off':'on')}catch{}if(muted)cancel();else{unlock(e);schedule(700);startWater()}updateButton()});
  for(const ev of ['pointerup','click','keydown'])document.addEventListener(ev,unlock,true);
  const obs=new MutationObserver(sync);for(const s of ['#entry','#play','#pondScene','#gardenScene','#nestScene','#secretScene','#campInterior','#riberaScene','#journalScene','#bagDialog','#journalConfirm']){const el=$(s);if(el)obs.observe(el,{attributes:true,attributeFilter:['hidden','open']})}obs.observe($('#map'),{attributes:true,attributeFilter:['data-mode']});document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',leave);window.addEventListener('pageshow',()=>{blocked=false;sync()});}
 function leave(){blocked=true;sync();cancel()}
 function enter(){blocked=false;sync()}
 return {init,cue,leave,enter};
})();
