'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ROOT = $('correu'), canvas = $('ink'), ctx = canvas.getContext('2d');
  const friends=makeForestFriends($('picture'));
  const W=1000,H=480, KEY='nostre-correu-bosc-v1', MAX_POINTS=2200, MAX_STROKES=80;
  const colors=['#294e69','#795090','#386c58'], tasks=Object.values(CORREU_TASKS).flat();
  const validIds=new Set(tasks.map(t=>t.id)), kinds=Object.keys(CORREU_TASKS);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const clone=strokes=>strokes.map(s=>({c:s.c,p:s.p.map(p=>p.slice())}));
  const pointCount=strokes=>strokes.reduce((n,s)=>n+s.p.length,0);
  function cleanStrokes(raw){
    if(!Array.isArray(raw))return [];
    let left=MAX_POINTS;
    const out=[];
    for(const s of raw.slice(0,MAX_STROKES)){
      if(!s||!Array.isArray(s.p)||!Number.isInteger(s.c)||!colors[s.c]||!left)continue;
      const p=[];
      for(const a of s.p.slice(0,left)){
        if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite))continue;
        p.push([clamp(Math.round(a[0]),0,W),clamp(Math.round(a[1]),0,H),clamp(Math.round(a[2]),0,100)]);
      }
      if(p.length){out.push({c:s.c,p});left-=p.length;}
    }
    return out;
  }
  let book={drafts:{},sent:{},penOnly:false}, storageOk=true;
  try{
    const old=JSON.parse(localStorage.getItem(KEY)||'null');
    if(old&&typeof old==='object'){
      book.penOnly=old.penOnly===true;
      for(const id of validIds){
        const d=cleanStrokes(old.drafts?.[id]), s=cleanStrokes(old.sent?.[id]);
        if(d.length)book.drafts[id]=d;
        if(s.length)book.sent[id]=s;
      }
    }
  }catch{ /* corrupt or unavailable storage must not stop play */ }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(book));storageOk=true;}
    catch{storageOk=false;}
  }
  let kind='words', index={words:0,messages:0,free:0}, strokes=[], active=null, color=0;
  let cursive=false, showModel=true, delivered=false, busy=false, frameId=0, sendTimer=0, envelope=null, lastPen=-Infinity;
  let previousFocus=null, undoClear=null;
  const current=()=>CORREU_TASKS[kind][index[kind]];
  function inkLength(lines){let n=0;for(const s of lines){for(let i=1;i<s.p.length;i++)n+=Math.hypot(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]);}return n;}
  function enough(){return inkLength(strokes)>=24;}
  function stash(){
    if(delivered)return;
    const id=current().id;
    if(strokes.length)book.drafts[id]=clone(strokes);else delete book.drafts[id];
    save();
  }
  function renderCanvas(target, lines, rows=2){
    const c=target.getContext('2d');if(!c)return;
    const width=target.width,height=target.height;if(!width||!height)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height);
    c.setTransform(width/W,0,0,height/H,0,0);
    c.lineCap='round';c.lineJoin='round';
    const sep=H/rows;
    for(let i=0;i<rows;i++){
      c.lineWidth=1.5;c.strokeStyle='#cbb697';c.setLineDash([]);
      c.beginPath();c.moveTo(20,(i+1)*sep-20);c.lineTo(W-20,(i+1)*sep-20);c.stroke();
      c.strokeStyle='#e2d4b8';c.setLineDash([6,8]);
      c.beginPath();c.moveTo(20,i*sep+46);c.lineTo(W-20,i*sep+46);c.stroke();
    }
    c.setLineDash([]);
    for(const s of lines){
      if(!s.p.length)continue;
      c.strokeStyle=c.fillStyle=colors[s.c]||colors[0];
      const widthAt=p=>4.8+Math.max(0,p[2])/100*5.2;
      if(s.p.length===1){const p=s.p[0];c.beginPath();c.arc(p[0],p[1],widthAt(p)/2,0,Math.PI*2);c.fill();continue;}
      for(let i=1;i<s.p.length;i++){
        const a=s.p[i-1],b=s.p[i];c.lineWidth=(widthAt(a)+widthAt(b))/2;
        c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
      }
    }
  }
  function redraw(){frameId=0;renderCanvas(canvas,strokes,kind==='free'?3:2);}
  function queueDraw(){if(!frameId)frameId=requestAnimationFrame(redraw);}
  function resize(){
    const r=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2.5);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    queueDraw();
  }
  if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(canvas);else addEventListener('resize',resize);
  function message(text=''){ $('feedback').textContent=text || (storageOk?'':'LES CARTES NO ES PODEN DESAR EN AQUEST DISPOSITIU.'); }
  function updateControls(){
    $('send').disabled=busy||delivered||!enough()||!!active;
    $('send').hidden=delivered;
    $('again').hidden=!delivered;
    $('again').disabled=busy;
    $('undo').disabled=busy||delivered||(!strokes.length&&!undoClear);
    $('clear').disabled=busy||delivered||!strokes.length;
    $('pen-only').setAttribute('aria-pressed',String(book.penOnly));
    $('write-hint').hidden=strokes.length>0;
    $('sent-seal').hidden=!delivered;
    $('receipt').hidden=!delivered||busy;
    $('count').textContent=String(Object.keys(book.sent).length);
    document.querySelectorAll('[data-color]').forEach(b=>{b.disabled=busy||delivered;b.setAttribute('aria-pressed',String(Number(b.dataset.color)===color));});
    for(const id of ['prev','next','script-mode','model-toggle','album','pen-only'])$(id).disabled=busy;
    document.querySelectorAll('[data-kind]').forEach(b=>{b.disabled=busy;b.setAttribute('aria-pressed',String(b.dataset.kind===kind));});
  }
  const ns='http://www.w3.org/2000/svg';
  function drawCursive(text){
    const svg=$('cursive-model');svg.replaceChildren();
    const chars=[...text.toLowerCase()], glyphs=chars.map(c=>c===' '?[32]:PLOMA_LOWER[c]);
    if(glyphs.some(g=>!g)){return false;}
    const total=glyphs.reduce((sum,g)=>sum+g[0],0);
    const scale=Math.min(1,720/total,.88), x0=(760-total*scale)/2, y0=(145-148*scale)/2;
    let x=0;
    for(const g of glyphs){
      for(const d of g.slice(1)){
        const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('transform',`translate(${x0+x*scale} ${y0}) scale(${scale})`);
        p.setAttribute('fill','none');p.setAttribute('stroke','#523e52');p.setAttribute('stroke-width',String(3.9/scale));p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);
      }
      x+=g[0];
    }
    return true;
  }
  function setModel(){
    const t=current(), free=kind==='free';
    $('sample').classList.toggle('free',free);
    $('model').classList.toggle('is-hidden',!showModel);
    $('model-toggle').textContent=showModel?'AMAGA':'MOSTRA';
    $('model-toggle').setAttribute('aria-pressed',String(showModel));
    $('script-mode').setAttribute('aria-pressed',String(cursive));
    $('sample-label').textContent=cursive?'LLETRA LLIGADA':'MODEL';
    $('cap-model').textContent=t.text;
    const connected=cursive&&!!t.text&&drawCursive(t.text);
    $('cursive-model').toggleAttribute('hidden',!connected);
    $('cap-model').hidden=connected;
  }
  function buildDots(){
    const dots=$('dots');dots.replaceChildren();
    CORREU_TASKS[kind].forEach((t,i)=>{
      const dot=document.createElement('span');dot.classList.toggle('current',i===index[kind]);dot.classList.toggle('sent',!!book.sent[t.id]);dot.setAttribute('aria-hidden','true');dots.append(dot);
    });
    dots.setAttribute('aria-label',`Carta ${index[kind]+1} de ${CORREU_TASKS[kind].length}`);
  }
  function cancelSend(){
    clearTimeout(sendTimer);sendTimer=0;
    if(envelope){envelope.remove();envelope=null;}
    $('mail-glow').classList.remove('glow');busy=false;
  }
  function endPointer(){
    if(!active)return;
    const id=active.id;active=null;friends.pause(false);
    try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}catch{}
    stash();updateControls();queueDraw();
  }
  function loadTask(){
    cancelSend();
    delivered=false;undoClear=null;
    const t=current();strokes=clone(book.drafts[t.id]||[]);
    friends.select(t.to,kind);
    $('recipient').textContent=t.to;
    $('address').textContent=t.to;
    $('prompt').textContent=t.prompt;
    $('reply').textContent=t.reply;
    setModel();buildDots();updateControls();message();resize();
  }
  function changeTask(delta){
    if(busy)return;endPointer();stash();
    const n=CORREU_TASKS[kind].length;index[kind]=(index[kind]+delta+n)%n;loadTask();
  }
  function position(e){
    const r=canvas.getBoundingClientRect();
    const p=e.pointerType==='pen'&&e.pressure>0?e.pressure:.5;
    return [Math.round(clamp((e.clientX-r.left)/Math.max(1,r.width)*W,0,W)),Math.round(clamp((e.clientY-r.top)/Math.max(1,r.height)*H,0,H)),Math.round(clamp(p,0,1)*100)];
  }
  function pointerDown(e){
    if(busy||delivered||(e.pointerType==='mouse'&&e.button!==0))return;
    if(book.penOnly&&e.pointerType!=='pen'){message('EMPRA EL LLAPIS DIGITAL.');return;}
    if(e.pointerType==='touch'&&performance.now()-lastPen<400)return;
    if(active){
      // A real pen takes priority over an accidental palm contact. Other contacts cannot write.
      if(e.pointerType!=='pen'||active.type==='pen')return;
      strokes.pop();const id=active.id;active=null;
      try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}catch{}
    }
    if(strokes.length>=MAX_STROKES||pointCount(strokes)>=MAX_POINTS){message('POTS ENVIAR LA CARTA O ESBORRAR UN TRAÇ.');return;}
    e.preventDefault();undoClear=null;friends.pause(true);
    const s={c:color,p:[position(e)]};strokes.push(s);
    active={id:e.pointerId,type:e.pointerType,s,count:pointCount(strokes)};
    if(e.pointerType==='pen')lastPen=performance.now();
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    message();updateControls();queueDraw();
  }
  function pointerMove(e){
    if(!active||active.id!==e.pointerId)return;
    e.preventDefault();
    if(e.pointerType==='pen')lastPen=performance.now();
    const events=e.getCoalescedEvents?.()||[];
    for(const ev of events.length?events:[e]){
      if(active.count>=MAX_POINTS)break;
      const p=position(ev),last=active.s.p.at(-1);
      if(Math.hypot(p[0]-last[0],p[1]-last[1])<1.6)continue;
      active.s.p.push(p);active.count++;
    }
    queueDraw();
  }
  canvas.addEventListener('pointerdown',pointerDown);
  canvas.addEventListener('pointermove',pointerMove);
  canvas.addEventListener('pointerup',e=>{if(active?.id===e.pointerId){pointerMove(e);endPointer();}});
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(active?.id===e.pointerId)endPointer();});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function mailboxTarget(){
    const r=$('picture').getBoundingClientRect(), iw=1254,ih=1254;
    const s=Math.max(r.width/iw,r.height/ih), ow=iw*s,oh=ih*s;
    // The slot centre is measured in the illustrated source, with the same cover transformation.
    const x=r.left+(r.width-ow)*.58+(876/1254)*ow;
    const y=r.top+(r.height-oh)*.64+(447/1254)*oh;
    return {x:clamp(x,r.left+16,r.right-16),y:clamp(y,r.top+16,r.bottom-16),r};
  }
  function send(){
    if(busy||delivered||active||!enough())return;
    const t=current();busy=true;delivered=true;undoClear=null;
    book.sent[t.id]=clone(strokes);delete book.drafts[t.id];save();
    buildDots();updateControls();message();
    friends.look();
    const end=mailboxTarget(), start=$('writing-area').getBoundingClientRect();
    const el=document.createElement('div');el.className='flying-envelope';el.setAttribute('aria-hidden','true');
    el.style.left=`${start.left+start.width*.5-45}px`;el.style.top=`${start.top+start.height*.5-29}px`;document.body.append(el);envelope=el;
    const dx=end.x-(start.left+start.width*.5),dy=end.y-(start.top+start.height*.5);
    const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?1:780;
    el.animate([{transform:'scale(1) rotate(-5deg)'},{transform:`translate(${dx*.5}px,${dy*.5-45}px) rotate(8deg) scale(.8)`,offset:.55},{transform:`translate(${dx}px,${dy}px) rotate(0) scale(.18)`,opacity:0}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
    sendTimer=setTimeout(()=>{
      cancelSend();
      friends.receive();
      const p=mailboxTarget(), glow=$('mail-glow');glow.style.left=`${p.x-p.r.left}px`;glow.style.top=`${p.y-p.r.top}px`;glow.classList.add('glow');
      updateControls();$('again').focus({preventScroll:true});
    },ms);
  }
  function showAlbum(){
    if(busy)return;endPointer();
    friends.pause(true);
    previousFocus=document.activeElement;
    const list=$('album-grid');list.replaceChildren();
    const sent=tasks.filter(t=>book.sent[t.id]);
    $('album-empty').hidden=!!sent.length;
    for(const t of sent){
      const card=document.createElement('article');card.className='album-card';
      const label=document.createElement('strong');label.textContent=t.to;
      const sub=document.createElement('small');sub.textContent='✦ '+(t.text||'CARTA LLIURE');
      const c=document.createElement('canvas');c.width=500;c.height=240;c.setAttribute('aria-label','Carta manuscrita enviada');
      card.append(label,c,sub);list.append(card);renderCanvas(c,book.sent[t.id],t.id.startsWith('f-')?3:2);
    }
    $('album-panel').hidden=false;
    for(const el of [ROOT.querySelector('.top'),ROOT.querySelector('.tabs'),ROOT.querySelector('.workspace')])el.inert=true;
    $('album-close').focus({preventScroll:true});
  }
  function closeAlbum(){
    friends.pause(false);
    $('album-panel').hidden=true;
    for(const el of [ROOT.querySelector('.top'),ROOT.querySelector('.tabs'),ROOT.querySelector('.workspace')])el.inert=false;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;
  }
  // Some stylus/touch combinations suppress a compatibility click after ink.
  // Native click remains primary; a same-button, stationary pointer tap has one fallback.
  let buttonTap=null, buttonTimer=0;
  function resetButtonTap(){clearTimeout(buttonTimer);buttonTimer=0;buttonTap=null;}
  ROOT.addEventListener('pointerdown',e=>{
    resetButtonTap();
    const b=e.target.closest('button');
    if(!b||b.disabled||(e.pointerType!=='pen'&&e.pointerType!=='touch'))return;
    buttonTap={b,id:e.pointerId,x:e.clientX,y:e.clientY,fired:false};
  },true);
  ROOT.addEventListener('pointercancel',resetButtonTap,true);
  ROOT.addEventListener('pointerup',e=>{
    const t=buttonTap;
    if(!t||t.id!==e.pointerId||t.b.disabled||Math.hypot(e.clientX-t.x,e.clientY-t.y)>16||
        document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==t.b){resetButtonTap();return;}
    buttonTimer=setTimeout(()=>{
      if(buttonTap!==t||!t.b.isConnected||t.b.disabled||t.b.closest('[hidden],[inert]'))return;
      t.fired=true;t.b.click();
    },75);
  },true);
  ROOT.addEventListener('click',e=>{
    const t=buttonTap;
    if(!t||e.target.closest('button')!==t.b||!e.isTrusted)return;
    clearTimeout(buttonTimer);buttonTimer=0;
    if(t.fired&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}
    buttonTap=null;
  },true);
  $('prev').onclick=()=>changeTask(-1);$('next').onclick=()=>changeTask(1);
  document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{
    if(busy||kind===b.dataset.kind)return;endPointer();stash();kind=b.dataset.kind;loadTask();
  });
  document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{color=Number(b.dataset.color);updateControls();});
  $('pen-only').onclick=()=>{endPointer();book.penOnly=!book.penOnly;save();updateControls();message(book.penOnly?'NOMÉS EL LLAPIS POT ESCRIURE.':'POTS ESCRIURE AMB EL LLAPIS O EL DIT.');};
  $('undo').onclick=()=>{
    if(busy||delivered)return;endPointer();
    if(undoClear){strokes=undoClear;undoClear=null;}else strokes.pop();
    stash();queueDraw();updateControls();message();
  };
  $('clear').onclick=()=>{
    if(busy||delivered||!strokes.length)return;endPointer();
    undoClear=clone(strokes);strokes=[];stash();queueDraw();updateControls();message('POTS DESFER SI T’HAS EQUIVOCAT.');
  };
  $('script-mode').onclick=()=>{cursive=!cursive;setModel();};
  $('model-toggle').onclick=()=>{showModel=!showModel;setModel();};
  $('picture').onclick=()=>{if(!active&&!busy)friends.tap();};
  $('send').onclick=send;$('again').onclick=()=>changeTask(1);
  $('album').onclick=showAlbum;$('album-close').onclick=closeAlbum;
  function close(){
    endPointer();stash();cancelSend();friends.stop();
    if(window.parent!==window&&location.origin!=='null'){window.parent.postMessage({type:'nostre-correu-close'},location.origin);}
  }
  $('back').onclick=close;
  if(window.parent===window)$('back').hidden=true;
  addEventListener('keydown',e=>{if(!$('album-panel').hidden){if(e.key==='Escape'){e.preventDefault();closeAlbum();}else if(e.key==='Tab'){e.preventDefault();$('album-close').focus();}}});
  addEventListener('pagehide',()=>{resetButtonTap();endPointer();stash();cancelSend();friends.stop();if(frameId)cancelAnimationFrame(frameId);});
  loadTask();
  // The host checks this flag at iframe load and already offers a retry on failure.
  addEventListener('load',()=>{
    const complete=[...$('picture').querySelectorAll('img')].every(im=>im.naturalWidth===1254 && im.naturalHeight===1254);
    if(complete) ROOT.dataset.correuReady='1';
    else message('NO S’HAN POGUT CARREGAR ELS DIBUIXOS.');
  },{once:true});
})();
