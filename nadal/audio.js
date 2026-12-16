'use strict';
// Original score + TONIET effect samples; duck on FX; SO gates all playback.
window.NadalAudio=(()=>{
 const music=new Audio(),fx=new Audio(),actorFx=new Audio();
 music.loop=true;music.preload='auto';fx.preload='auto';actorFx.preload='auto';
 const cues=new Set(['story','burglars','planning','traps','recovery','escape','success','failure']);
 const effects=new Set(['spider','hatspider','pillows','train','bubble','cake','noise','ghost','foot','cookies','hat','snowman','duck','duckflight','collect','create','rope','snow','police','clock']);
 const screamFx=new Set(['spider','hatspider','ghost','cookies','cake','pillows','train','bubble','noise','foot','hat','snowman','duck','duckflight']);
 const userFx={noise:'fx-user-pet',train:'fx-user-tren',ghost:'fx-user-fantasma',cookies:'fx-user-galetes'};
 const TRAIN_MS=6820;
 let enabled=false,cue=null,active=null,lastFx=null,duck=false,volumeTimer=0,hidden=document.hidden,noiseAlt=0,pendingActor=null,trainTimer=0,tonietLaughDone=false,transitionTimer=0,transitionTo=null,actorBusy=false;
 const normal=.25,quiet=.10;music.volume=0;fx.volume=.48;actorFx.volume=.65;
 function fade(target,done){clearInterval(volumeTimer);const from=music.volume,steps=9;let n=0;volumeTimer=setInterval(()=>{music.volume=Math.max(0,Math.min(1,from+(target-from)*(++n/steps)));if(n>=steps){clearInterval(volumeTimer);volumeTimer=0;done?.()}},30)}
 function level(){if(!transitionTo&&enabled&&!hidden)fade(duck?quiet:normal)}
 function cancelTransition(){clearTimeout(transitionTimer);transitionTimer=0;transitionTo=null;clearInterval(volumeTimer);volumeTimer=0}
 function switchMusic(key){music.pause();music.src=musicSrc(key);active=key;music.volume=0;play(music);level()}
 function play(el){try{const p=el.play();p?.catch(()=>{});}catch{}}
 function clearTrainTimer(){clearTimeout(trainTimer);trainTimer=0}
 function stopFx(){clearTrainTimer();fx.pause();actorFx.pause();try{fx.currentTime=0;actorFx.currentTime=0}catch{}actorBusy=false;duck=false;lastFx=null;pendingActor=null;level()}
 function srcFor(key,actor){
  if(userFx[key])return `audio/${userFx[key]}.mp3`;
  if(key==='noise'){noiseAlt^=1;return `audio/fx-noise-${noiseAlt?'b':'a'}.mp3`}
  return `audio/fx-${key}.mp3${['spider','duck','duckflight'].includes(key)?'?v=toniet-musica01fix02':''}`;
 }
 function playActor(src){actorFx.pause();actorFx.src=src;actorBusy=true;duck=true;level();play(actorFx)}
 function maybeActorCue(actor,key,phase){
  if(!enabled||hidden||!actor)return;
  if(phase==='after'){if(actor!=='bunyol')return;playActor('audio/fx-bunyol-riure.mp3');return}
  if(actor==='llamp'){playActor('audio/fx-user-llamp-crit.mp3')}
  else if(actor==='bunyol'){playActor('audio/fx-user-bunyol-crit.mp3')}
 }
 function musicSrc(key){const track=key==='planning'?'story':key==='failure'?'success':key;return `audio/music-${track}.mp3`}
 function sync(){
  if(!enabled||hidden||!cue){cancelTransition();music.pause();stopFx();return}
  if(cue===active){if(transitionTo){cancelTransition();level()}if(music.paused){play(music);level()}return}
  if(transitionTo===cue)return;cancelTransition();
  if(!active||music.paused){switchMusic(cue);return}
  transitionTo=cue;fade(0);transitionTimer=setTimeout(()=>{const target=transitionTo;cancelTransition();if(enabled&&!hidden&&target&&cue===target)switchMusic(target)},300);
 }
 function setCue(key){cue=cues.has(key)?key:null;sync()}
 function setEnabled(v){enabled=!!v;if(!enabled){cancelTransition();music.pause();stopFx()}else sync()}
 function effect(key,opts={}){if(!enabled||hidden)return;const actor=opts.actor||null;if(opts.actorOnly){if(actor&&!lastFx&&!actorBusy)maybeActorCue(actor,key||'','after');return}if(!effects.has(key))return;stopFx();fx.src=srcFor(key,actor);lastFx=key;pendingActor=actor&&screamFx.has(key)?actor:null;duck=true;level();play(fx);if(key==='train')trainTimer=setTimeout(()=>{if(lastFx!=='train')return;finishImpact()},TRAIN_MS)}
 function completeFx(){
  if(!lastFx)return;const key=lastFx,actor=pendingActor;clearTrainTimer();lastFx=null;pendingActor=null;
  // The effect is silent before the actor starts. Consume pendingActor exactly once.
  fx.pause();duck=actorBusy;if(actor&&enabled&&!hidden)maybeActorCue(actor,key,'effect');level();
 }
 function onFxEnded(){if(fx.ended)completeFx()}
 function finishImpact(){if(lastFx&&screamFx.has(lastFx))completeFx()}
 function tonietLaugh(){if(tonietLaughDone)return;tonietLaughDone=true;if(!enabled||hidden)return;playActor('audio/fx-user-toniet-riure.mp3')}
 function resetLaugh(){tonietLaughDone=false}
 fx.addEventListener('ended',onFxEnded);
 fx.addEventListener('error',()=>{if(fx.error)completeFx()});
 function actorEnded(){actorBusy=false;duck=!!lastFx;level()}
 actorFx.addEventListener('ended',actorEnded);actorFx.addEventListener('error',actorEnded);
 document.addEventListener('visibilitychange',()=>{hidden=document.hidden;if(hidden){cancelTransition();music.pause();stopFx()}else sync()});
 window.addEventListener('pagehide',()=>{hidden=true;cancelTransition();music.pause();stopFx()});
 window.addEventListener('pageshow',()=>{hidden=document.hidden;sync()});
 return {setCue,setEnabled,retry:sync,effect,stopFx,finishImpact,tonietLaugh,resetLaugh,status:()=>({enabled,cue,active,lastFx,duck,musicPaused:music.paused,fxPaused:fx.paused,musicTime:music.currentTime,musicSrc:music.currentSrc})};
})();