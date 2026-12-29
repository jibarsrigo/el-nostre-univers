'use strict';
(() => {
const NS='http://www.w3.org/2000/svg', $=id=>document.getElementById(id), KEY='nostre-ploma-prova-v1';
const svg=(tag,attrs={},parent)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const board=$('board'), rules=$('rules'), guides=$('guides'), ink=$('ink'), markers=$('markers');
const all=Object.values(PLOMA_TASKS).flat(), ids=new Set(all.map(t=>t.id));
let discovered=new Set();try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))discovered=new Set(raw.filter(x=>ids.has(x)))}catch{}
let level='upper', indices={upper:0,lower:0,word:0,phrase:0}, mode='guide', word=0, paths=[], progress=[], strokes=[], undoStack=[], active=null, done=false, awarded=false, demoFrame=0, visit=0, home=true;
const task=()=>PLOMA_TASKS[level][indices[level]], words=()=>task().text.split(' '), current=()=>words()[word];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...discovered]))}catch{}};
const book=plomaBook({canOpen:()=>!active, stopDemo:cancelDemo, board, rules});
function cancelDemo(){if(demoFrame)cancelAnimationFrame(demoFrame);demoFrame=0;markers.querySelector('#demo-dot')?.remove()}
function stopPointer(){if(active){const id=active.id;active=null;try{if(board.hasPointerCapture(id))board.releasePointerCapture(id)}catch{}}}
function setPressed(){document.querySelectorAll('[data-level]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.level===level)));document.querySelectorAll('[data-mode]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.mode===mode)))}
function measure(d){const temp=svg('path',{d,fill:'none',opacity:0},board);const len=temp.getTotalLength(), samples=[];for(let i=0,n=Math.max(2,Math.ceil(len/3));i<=n;i++){const p=temp.getPointAtLength(len*i/n);samples.push({x:p.x,y:p.y})}temp.remove();return samples}
function layout(){
 rules.replaceChildren();guides.replaceChildren();ink.replaceChildren();markers.replaceChildren();
 const text=current(), cap=level==='upper';const glyphs=cap?[{w:100,paths:PLOMA_UPPER[text]}]:[...text].map(c=>({w:PLOMA_LOWER[c][0],paths:PLOMA_LOWER[c].slice(1)}));
 const total=glyphs.reduce((sum,g)=>sum+g.w,0), maxH=cap?145:156;
 const scale=Math.min( (cap?230:218)/maxH, 660/(total+6), cap?2:1.75 );
 const offsetX=(760-total*scale)/2, offsetY=cap?(310-140*scale)/2:(310-152*scale)/2+1;
 const yBase=offsetY+(cap?125:100)*scale, yTop=offsetY+(cap?12:62)*scale, yAsc=offsetY+(cap?12:12)*scale,yDesc=offsetY+145*scale;
 for(const [y,color,dash] of [[yBase,'#aa8d64',''],[yTop,'#ccb78e','7 8'],[yAsc,'#dbc9a6','4 9'],[yDesc,'#dbc9a6','4 9']])if(y>5&&y<305)svg('line',{x1:25,y1:y,x2:735,y2:y,stroke:color,'stroke-width':1.4,'stroke-dasharray':dash},rules);
 let x=0, list=[];for(const g of glyphs){g.paths.forEach((d,i)=>list.push({d,x,aux:i>0}));x+=g.w}
 // Connected main strokes first, then dots/crossbars: no forced lift between letters.
 if(!cap)list=[...list.filter(p=>!p.aux),...list.filter(p=>p.aux)];
 paths=list.map(({d,x,aux})=>{
  const sample=measure(d).map(p=>({x:offsetX+(x+p.x)*scale,y:offsetY+p.y*scale}));
  const pts=sample.filter((p,i)=>i===0||i===sample.length-1||dist(p,sample[i-1])>0.01);
  return {d,x,aux,pts,transform:`translate(${offsetX+x*scale} ${offsetY}) scale(${scale})`,length:sample.reduce((s,p,i)=>i?s+dist(p,sample[i-1]):0,0)};
 });
 for(const p of paths){const g=svg('g',{transform:p.transform},guides);if(mode!=='copy'){
 svg('path',{d:p.d,fill:'none',stroke:'#cbbb95','stroke-width':mode==='guide'?17/scale:4/scale,'stroke-linecap':'round','stroke-linejoin':'round',opacity:mode==='guide'?'.56':'.8',...(mode==='dots'?{'stroke-dasharray':`${2/scale} ${12/scale}`}:{})},g);
 if(mode==='guide')svg('path',{d:p.d,fill:'none',stroke:'#a68c65','stroke-width':1.5/scale,'stroke-dasharray':`${3/scale} ${6/scale}`,'stroke-linecap':'round',opacity:'.7'},g);
 }else{const s=0.36, group=svg('g',{transform:`translate(${380+(offsetX+x*0-380)*s} ${4+offsetY*s}) scale(${scale*s})`},guides); // actual model position below uses per glyph offset
 group.setAttribute('transform',`translate(${380+(offsetX+p.x*scale-380)*s} ${2+offsetY*s}) scale(${scale*s})`);svg('path',{d:p.d,fill:'none',stroke:'#8c6e57','stroke-width':4/scale, 'stroke-linecap':'round','stroke-linejoin':'round'},group);
 }}
 if(mode==='copy'){ // keep the copied model at the top and the blank baseline below
  rules.querySelectorAll('line').forEach(l=>{if(Number(l.getAttribute('y1'))<96)l.remove()});
 }
}
function firstIncomplete(){return progress.findIndex((v,i)=>v<paths[i].pts.length-1)}
function drawMarker(){markers.querySelectorAll('.marker').forEach(n=>n.remove());if(done||mode==='copy')return;const i=firstIncomplete();if(i<0)return;const p=paths[i].pts[progress[i]],next=paths[i].pts[Math.min(progress[i]+5,paths[i].pts.length-1)];
 const g=svg('g',{class:'marker','pointer-events':'none'},markers);svg('circle',{cx:p.x,cy:p.y,r:14,fill:'#fff1be',stroke:'#c58a31','stroke-width':2,opacity:.8,class:'pulse'},g);svg('circle',{cx:p.x,cy:p.y,r:6,fill:'#dc9f37',stroke:'#fff8d8','stroke-width':2},g);if(dist(p,next)>5){const a=Math.atan2(next.y-p.y,next.x-p.x),q={x:p.x+24*Math.cos(a),y:p.y+24*Math.sin(a)};svg('path',{d:`M${q.x-7*Math.cos(a-.6)} ${q.y-7*Math.sin(a-.6)} L${q.x} ${q.y} L${q.x-7*Math.cos(a+.6)} ${q.y-7*Math.sin(a+.6)}`,stroke:'#b37b35','stroke-width':2.6,fill:'none','stroke-linecap':'round'},g)}
}
function renderInk(){ink.replaceChildren();for(const line of strokes){if(!line.length)continue;if(line.length===1){svg('circle',{cx:line[0].x,cy:line[0].y,r:4.7,fill:'#79529d'},ink);continue}svg('polyline',{points:line.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),fill:'none',stroke:'#76529a','stroke-width':9,'stroke-linecap':'round','stroke-linejoin':'round'},ink)}}
function updateControls(){setPressed();$('finish').hidden=mode!=='copy'||done;$('finish').disabled=!strokes.some(s=>s.length>2&&s.reduce((v,p,i)=>i?v+dist(p,s[i-1]):0,0)>18);$('continue').hidden=!done;$('continue').textContent=word<words().length-1?'SEGÜENT PARAULA ›':'UNA ALTRA ›';$('undo').disabled=!undoStack.length||done;$('clear').disabled=done;$('demo').disabled=done;drawMarker()}
function resetStage(){book.nextIfComplete();visit++;stopPointer();cancelDemo();done=false;awarded=false;strokes=[];undoStack=[];layout();progress=paths.map(()=>0);$('label').textContent=task().text;$('wordstep').textContent=level==='phrase'?`PARAULA ${word+1} DE ${words().length} · ${current()}`:level==='lower'?'LLETRA LLIGADA':level==='word'?'LLETRA LLIGADA':'';$('instruction').textContent=mode==='copy'?'MIRA LA MOSTRA I ESCRIU!':'SEGUEIX LA LLUM AMB EL LLAPIS!';$('hint').textContent=mode==='copy'?'QUAN ACABIS, TOCA JA ESTÀ.':'COMENÇA PEL PUNT DAURAT.';updateControls()}
function changeTask(delta){indices[level]=(indices[level]+delta+PLOMA_TASKS[level].length)%PLOMA_TASKS[level].length;word=0;resetStage();}
function complete(){if(done)return;done=true;stopPointer();cancelDemo();book.earn(strokes,mode);if(word<words().length-1){$('instruction').textContent='MOLT BÉ! UNA ALTRA PARAULA?';$('hint').textContent='';updateControls();return}if(!awarded){awarded=true;discovered.add(task().id);save()}$('instruction').textContent=mode==='copy'?'HAS ESCRIT AMB LA PLOMA!':'HAS DESPERTAT LA MÀGIA!';$('hint').textContent=book.complete()?'UN ALTRE CONTE?':'TOCA UNA ALTRA QUAN VULGUIS.';updateControls()}
function snapshot(){undoStack.push({progress:[...progress],strokes:strokes.map(s=>s.map(p=>({...p})))});if(undoStack.length>24)undoStack.shift()}
function position(e){const matrix=board.getScreenCTM();if(!matrix)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());return{x:p.x,y:p.y}}
function inside(p){return p&&p.x>=0&&p.x<=760&&p.y>=0&&p.y<=310}
function tol(){return mode==='dots'?15:23}
function down(e){if(home||done||active||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;const p=position(e);if(!inside(p))return;cancelDemo();const i=firstIncomplete();if(mode!=='copy'&&(i<0||dist(p,paths[i].pts[progress[i]])>tol()+7)){$('hint').textContent='CERCA EL PUNT DAURAT.';return}e.preventDefault();snapshot();active={id:e.pointerId,last:p,trace:null,needsStart:false};active.trace=[p];strokes.push(active.trace);try{board.setPointerCapture(e.pointerId)}catch{}$('hint').textContent='';renderInk();updateControls()}
function step(p){if(!active||!inside(p))return;if(mode==='copy'){if(dist(p,active.last)>.3)active.trace.push(p);return}
 let i=firstIncomplete();if(i<0)return;const path=paths[i],n=progress[i],target=path.pts[n];
 if(active.needsStart){if(dist(p,target)>tol())return;active.trace=[p];strokes.push(active.trace);active.needsStart=false}
 // Nearest checkpoint in a short forward window; no teleporting over corners or disconnected paths.
 let best=n,bestD=dist(p,target);for(let j=n+1;j<=Math.min(n+5,path.pts.length-1);j++){const d=dist(p,path.pts[j]);if(d<bestD){bestD=d;best=j}}
 // Tiny diacritics require a short pen motion, not an isolated tap.
 if(bestD<=tol()&&best>n){progress[i]=best;if(active.trace.length===0||dist(p,active.trace.at(-1))>0.4)active.trace.push(p);if(best===path.pts.length-1){const ni=firstIncomplete();if(ni<0){renderInk();complete();return}const gap=dist(path.pts.at(-1),paths[ni].pts[0]);active.needsStart=gap>8;if(active.needsStart)active.trace=null;}}
 else if(bestD<=tol()&&active.trace&&dist(p,active.trace.at(-1))>.6)active.trace.push(p);
}
function move(e){if(!active||active.id!==e.pointerId||done)return;e.preventDefault();const events=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];const seq=events.length?events:[e];for(const q of seq){if(!active)break;const p=position(q);if(!inside(p)){active.last=null;continue}if(!active.last){active.last=p;if(mode==='copy'){active.trace=[p];strokes.push(active.trace)}else active.needsStart=true;continue}const from=active.last,d=dist(from,p);if(d>90){ // don't manufacture a pen stroke across a lost sampling gap
 active.last=p;if(mode==='copy'){active.trace=[p];strokes.push(active.trace)}else active.needsStart=true;continue}
 const count=Math.max(1,Math.ceil(d/3));for(let j=1;j<=count&&active;j++)step({x:from.x+(p.x-from.x)*j/count,y:from.y+(p.y-from.y)*j/count});if(active)active.last=p;}
 renderInk();updateControls()}
function end(e){if(!active||active.id!==e.pointerId)return;if(e.type==='pointerup')move(e);stopPointer();renderInk();updateControls()}
function demonstration(){stopPointer();cancelDemo();if(done)return;let start=null;const stamp=visit,flat=paths.flatMap(p=>p.pts),dot=svg('circle',{id:'demo-dot',r:9,fill:'#d79c32',stroke:'#fff8d7','stroke-width':3,'pointer-events':'none'},markers);const duration=clamp(flat.length*18,900,5200);function tick(t){if(stamp!==visit||home){cancelDemo();return}start??=t;const f=clamp((t-start)/duration,0,1),p=flat[Math.min(flat.length-1,Math.floor(f*(flat.length-1)))];dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);if(f<1)demoFrame=requestAnimationFrame(tick);else cancelDemo()}demoFrame=requestAnimationFrame(tick)}
board.addEventListener('pointerdown',down);board.addEventListener('pointermove',move);for(const ev of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(ev,end);
function enter(){home=false;$('home').hidden=true;$('game').hidden=false;book.open();resetStage()}
function leave(){visit++;stopPointer();cancelDemo();home=true;$('game').hidden=true;$('home').hidden=false;book.cover()}
$('enter').onclick=enter;
$('back').onclick=()=>{if(!home){leave();return}if(window.parent!==window&&location.origin!=='null'){window.parent.postMessage({type:'nostre-ploma-close'},location.origin)}};
$('full').onclick=async()=>{try{if(window.parent!==window&&location.origin!=='null'){window.parent.nostrePlomaFullscreen?.(window);return}if(!document.fullscreenElement)await document.documentElement.requestFullscreen()}catch{}};
$('prev').onclick=()=>changeTask(-1);$('next').onclick=()=>changeTask(1);
$('continue').onclick=()=>{if(!done)return;if(word<words().length-1){word++;resetStage()}else changeTask(1)};
$('finish').onclick=()=>{if(mode==='copy'&&!$('finish').disabled&&!done)complete()};
$('demo').onclick=demonstration;$('undo').onclick=()=>{if(done||!undoStack.length)return;stopPointer();const last=undoStack.pop();progress=last.progress;strokes=last.strokes;renderInk();updateControls()};$('clear').onclick=()=>{if(!done)resetStage()};
for(const b of document.querySelectorAll('[data-level]'))b.onclick=()=>{if(b.dataset.level===level)return;level=b.dataset.level;word=0;resetStage();};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{if(b.dataset.mode===mode||done)return;mode=b.dataset.mode;resetStage()};
window.addEventListener('pagehide',()=>{visit++;cancelDemo();stopPointer()});window.addEventListener('blur',stopPointer);document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPointer();cancelDemo()}});leave();$('ploma').dataset.plomaReady='1';
})();
