'use strict';
/* ENCANTERIS11 — renderer visual independent. No controls, progress or recognizer. */
(() => {
 const path='imagenes/';
 const assets=Object.freeze(['practica-accio-bossa.webp','practica-accio-cristall-lila.webp','practica-accio-cristall-blau.webp','practica-accio-cristall-or.webp','practica-gel-floc.webp','castell-elf.webp','castell-fx-punt.webp','castell-fx-celebracio.webp'].map(x=>path+x));
 const img=(src,cls,style='')=>`<img class="${cls}" src="${src}" alt="" draggable="false"${style?` style="${style}"`:''}>`;
 const gem=(key,cls,style)=>img(path+`practica-accio-cristall-${key}.webp`,cls,style);
 function render(id,spell,reward,sceneArt){
  if(!spell||spell.id!==id||!reward[id])throw new Error('ENCANTERIS11: inconsistent spell '+id);
  const final=()=>img(reward[id],'pl11-final');
  const sparkle=()=>img(path+'castell-fx-celebracio.webp','pl11-burst');
  let content;
  if(id==='llum'||id==='vola'){
   content=`<div class="pl11-aura"></div>${img(reward[id],'pl11-object')}<div class="pl11-shadow"></div>${sparkle()}`;
  } else if(id==='accio'){
   const gems=[['lila',70,21,29,60,-12,0],['blau',86,43,29,60,8,.18],['or',76,72,29,60,18,.36]];
   content=`${img(path+'practica-accio-bossa.webp','pl11-bag')}<svg class="pl11-trails" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M1120 189 Q790 0 464 540 M1376 387 Q940 140 464 540 M1216 648 Q820 360 464 540"/></svg>${gems.map(([key,sx,sy,ex,ey,rot,delay])=>gem(key,'pl11-gem',`--sx:${sx}%;--sy:${sy}%;--ex:${ex}%;--ey:${ey}%;--mx:${(sx+ex)/2}%;--my:${Math.min(sy,ey)-9}%;--rot:${rot}deg;--delay:${delay}s`)).join('')}${img(path+'practica-accio-bossa.webp','pl11-bag pl11-bag-front')}<div class="pl11-mouth-glow"></div>`;
  }else if(id==='gel'){
   content=`<div class="pl11-ice-base">${[['lila',29,62,20,-28],['lila',50,47,24,0],['lila',71,62,20,28]].map(([key,x,y,w,rot])=>gem(key,'pl11-ice-crystal',`--x:${x}%;--y:${y}%;--w:${w}%;--rot:${rot}deg`)).join('')}</div><div class="pl11-freeze-ring"></div><div class="pl11-freeze-sweep"></div>${final()}${img(path+'practica-gel-floc.webp','pl11-flake','--x:12%;--y:15%;--delay:0s')}${img(path+'practica-gel-floc.webp','pl11-flake','--x:82%;--y:31%;--delay:.25s')}${img(path+'practica-gel-floc.webp','pl11-flake','--x:73%;--y:8%;--delay:.5s')}`;
  }else if(id==='protego'){
   // Preserve the pictorial shield mechanic from 09A; no change of character halfway through.
   content=`<div class="pl11-shield-back"></div>${img(path+'castell-elf.webp','pl11-elf')}<div class="pl11-shield-front"></div>${[ ['25%','15%'],['68%','19%'],['73%','64%'] ].map(([x,y])=>img(path+'castell-fx-punt.webp','pl11-shield-star',`--x:${x};--y:${y}`)).join('')}`;
  }else{
   const vector=sceneArt(spell).replace(/<rect x="14" y="14"[^>]*\/>/,'').replace(/<path d="M42 240Q200 280 358 240"[^>]*\/>/,'');
   content=`<div class="pl11-vector">${vector}</div>${final()}${sparkle()}`;
  }
  return `<div class="pl11-stage" data-pl11-spell="${id}" aria-hidden="true"><div class="pl11-frame">${content}</div></div>`;
 }
 window.CMPracticaFX=Object.freeze({render,assets});
})();
