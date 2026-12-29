'use strict';

function plomaBook({canOpen, stopDemo, board, rules}) {
  const $ = id => document.getElementById(id);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const names = Object.keys(PLOMA_STORIES);
  const key = 'nostre-ploma-contes-v1';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Draw without replacement. Make the first page of the next cycle
  // different from the one just completed, even after a reload.
  function newOrder(last) {
    const order = last ? names.slice() : names.filter(id => id !== 'ou');
    for (let i = order.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (!last) order.unshift('ou');
    else if (order[0] === last) [order[0], order[1]] = [order[1], order[0]];
    return order;
  }
  function restore() {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      const valid = group => Array.isArray(group) && group.length <= names.length &&
        new Set(group).size === group.length && group.every(id => names.includes(id));
      if (s && valid(s.order) && valid(s.album) &&
          Number.isInteger(s.pos) && s.pos >= 0 && s.pos < s.order.length &&
          [0,1,2].includes(s.step)) {
        if (s.order.length === names.length) return s;
        // Update the original seven-story rotation without losing an unfinished
        // page, repeating earlier chapters or changing the child's album.
        const firstEdition = ['ou','pastis','drac','tren','pocio','llavor','sirena'];
        if (s.order.length === firstEdition.length && firstEdition.every(k=>s.order.includes(k))
            && s.album.every(k=>firstEdition.includes(k))) {
          const additions = names.filter(k=>!s.order.includes(k));
          s.order.splice(s.pos + (s.step ? 1 : 0), 0, ...additions);
          return s;
        }
      }
    } catch { /* Storage is optional. */ }
    return {order:newOrder(), pos:0, step:0, album:[]};
  }
  const state = restore();
  function save() {
    // Only the rotation and completed story identifiers go to disk.
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }
  const current = () => state.order[state.pos];
  const images = new Map(), inkBook = new Map();
  let id = current(), page = state.step, marks = [], onCover = true;
  let flight = null, animationId = 0, loadTicket = 0, readerTicket = 0;
  let records = [], reading = 0, previousFocus;

  function picture(name,n) {
    const path = 'contes/' + name + '-' + n + '.webp';
    if (!images.has(path)) {
      const img = new Image();
      img.src = path;
      const decoded = img.decode().then(() => img).catch(error => {
        images.delete(path);
        throw error;
      });
      images.set(path, decoded);
    }
    return images.get(path);
  }
  let plates = [];
  function preload(name) {
    return Promise.all(PLOMA_STORIES[name].pages.map((_,n) => picture(name,n)));
  }
  function setBusy(busy, failed = false) {
    $('home').inert = $('game').inert = busy;
    $('enter').disabled = busy;
    $('waiting').hidden = !busy;
    $('retry').hidden = !failed;
    $('load-text').textContent = failed ? 'NO S’HA POGUT OBRIR EL CONTE.' : 'OBRIM EL LLIBRE…';
  }
  async function loadStory() {
    const ticket = ++loadTicket;
    setBusy(true);
    try {
      const next = await preload(id);
      if (ticket !== loadTicket) return;
      plates = next;
      setBusy(false);
      if (onCover) {
        setCover();
        if (document.activeElement === document.body) $('enter').focus({preventScroll:true});
      } else present();
    } catch {
      if (ticket === loadTicket) setBusy(true,true);
    }
  }
  function setCover() {
    const story = PLOMA_STORIES[id];
    $('story-title').textContent = story.cover || story.title;
    $('home-art').dataset.story = id;
    $('home-art').querySelector('img').src = plates[page].src;
    $('home-art').querySelector('img').alt = story.pages[page][0];
    $('opening').textContent = ['ESCRIU TRES LLETRES O PARAULES.\nCADA VEGADA, UNA SORPRESA!', 'DUES MÉS I HO DESCOBRIREM!', 'NOMÉS EN FALTA UNA!'][page];
    $('enter').textContent = page ? 'CONTINUAM ›' : 'OBRE EL LLIBRE ›';
    $('shelf').hidden = !state.album.length;
  }
  function nextIfComplete() {
    if (page < 3) return;
    dismissFlight();
    id = current();
    marks = [];
    page = 0;
    plates = [];
    loadStory();
  }
  function cover() {
    onCover = true;
    clearCue($('story-plate'));
    dismissFlight();
    if (page >= 3) nextIfComplete();
    else if (plates.length) setCover();
    else loadStory();
  }
  function open() {
    onCover = false;
    present();
  }
  $('retry').onclick = loadStory;
  function dismissFlight(){
    flight?.remove();flight=null;
    document.querySelectorAll('.twinkle').forEach(el=>el.remove());
    ++animationId;
  }
  function sparkles(parent,x,y){
    if(motion.matches)return;
    for(let i=0;i<12;i++){
      const star=document.createElement('span');
      const angle=Math.PI*2*i/12;
      star.className='twinkle';star.textContent='✦';
      star.style.left=x*100+'%';star.style.top=y*100+'%';
      parent.append(star);
      const dx=Math.cos(angle)*(40+(i%3)*16),dy=Math.sin(angle)*62-20;
      const run=star.animate([{transform:'scale(.12)',opacity:0},{opacity:1,offset:.21},{transform:'translate('+dx+'px,'+dy+'px) rotate(110deg) scale(.25)',opacity:0}],{duration:610+90*(i%3),delay:i*19,easing:'ease-out'});
      run.onfinish=()=>star.remove();
    }
  }
  function captureMark(lines,mode){
    let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
    for(const line of lines)for(const p of line){
      xmin=Math.min(xmin,p.x);ymin=Math.min(ymin,p.y);
      xmax=Math.max(xmax,p.x);ymax=Math.max(ymax,p.y);
    }
    const ww=xmax-xmin,hh=ymax-ymin;
    const w=Math.max(ww,24),h=Math.max(hh,24);
    const y=ymin-(h-hh)*.5;
    const baseline=mode==='copy'?h*.91:clamp(+rules.querySelector('line').getAttribute('y1')-y,0,h);
    return {baseline,x:xmin-(w-ww)*.5,y,w,h,lines:lines.map(row=>row.map(p=>[p.x,p.y]))};
  }
  function fit(m,x,y,w,h){
    const k=Math.min(w/m.w,h/m.h);
    return {x:x-m.w*k*.5,y:y-m.h*k*.5,k};
  }
  function drawMark(ctx,m,box,gold=false){
    ctx.save();ctx.translate(box.x,box.y);ctx.rotate(box.angle||0);ctx.scale(box.k,box.k);
    ctx.strokeStyle=gold?'#fff5b6':'#572b69';ctx.lineCap=ctx.lineJoin='round';
    ctx.lineWidth=Math.max(9,4/box.k);ctx.lineJoin='round';
    ctx.shadowColor=gold?'#eba439':'#fffcdd';ctx.shadowBlur=gold?10:4;
    for(const path of m.lines){
      if(!path.length)continue;
      ctx.beginPath();ctx.moveTo(path[0][0]-m.x,path[0][1]-m.y);
      for(const p of path)ctx.lineTo(p[0]-m.x,p[1]-m.y);
      if(path.length===1)ctx.lineTo(path[0][0]-m.x+.1,path[0][1]-m.y);
      ctx.stroke();
    }
    ctx.restore();
  }
  function placeMarks(group, area) {
    if (!group.length) return [];
    const [cx,cy,width,height,degrees=0] = area;
    const angle = degrees*Math.PI/180;
    const ratios = group.map(m => Math.max(.38,m.w/m.h));
    const gap = Math.min(16,width*.05);
    const unit = Math.min(height,(width-gap*(group.length-1))/ratios.reduce((a,b)=>a+b));
    const widths = ratios.map(a=>a*unit);
    let left = -(widths.reduce((a,b)=>a+b)+gap*(group.length-1))/2;
    const stack = group.length>1 && unit < height/group.length*.9;
    return group.map((m,i)=>{
      const row = height/group.length;
      const box = stack ? fit(m,0,(i-(group.length-1)/2)*row,width,row*.87) :
        fit(m,left+widths[i]*.5,0,widths[i],unit);
      left += widths[i]+gap;
      return {k:box.k,angle,x:cx+box.x*Math.cos(angle)-box.y*Math.sin(angle),
              y:cy+box.x*Math.sin(angle)+box.y*Math.cos(angle)};
    });
  }
  function layer(host,name,n,lines,img,hideLast=false) {
    const plate = host.querySelector('.plate');
    const art = plate.querySelector('img');
    plate.classList.toggle('reverse-art',name==='patins' && n===4);
    if (art.src !== img.src) host.querySelector('.backdrop').src = art.src = img.src;
    const ctx = plate.querySelector('canvas').getContext('2d');
    ctx.clearRect(0,0,1000,1000);
    const [, ,first,second] = PLOMA_STORIES[name].pages[n];
    const boxes = second ? lines.map((m,i)=>i===0?first:second) : [];
    // The train has two cars, each with its own perspective.
    const positions = boxes.length>1 ?
      [...placeMarks(lines.slice(0,1),first), ...placeMarks(lines.slice(1),second)] :
      placeMarks(lines,second || first);
    lines.forEach((m,i)=>{ if(!hideLast || i<lines.length-1) drawMark(ctx,m,positions[i]); });
    return positions.at(-1);
  }
  function disperse(m,box) {
    const carrier=document.createElement('canvas'), rect=$('board').getScreenCTM(), frame=$('story-plate').getBoundingClientRect();
    const from=new DOMPoint(m.x,m.y).matrixTransform(rect);
    const end={x:frame.left+frame.width*box.x/1000,y:frame.top+frame.height*box.y/1000};
    const scale=box.k*frame.width/1000;
    carrier.id='paper-flight';carrier.width=Math.ceil(m.w)+36;carrier.height=Math.ceil(m.h)+36;
    drawMark(carrier.getContext('2d'),m,{x:18,y:18,k:1},true);
    carrier.style.left='0px';carrier.style.top='0px';
    document.body.append(carrier);flight=carrier;
    const position=(x,y,k)=>'translate('+(x-18*k)+'px,'+(y-18*k)+'px) scale('+k+')';
    let anim=carrier.animate([{transform:position(from.x,from.y,rect.a),opacity:.92},
      {transform:position((from.x+end.x)*.5,(from.y+end.y)*.5-64,(rect.a+scale)*.48)+' rotate(-9deg)',opacity:1,offset:.5},
      {transform:position(end.x,end.y,scale)+' rotate('+box.angle+'rad)',opacity:1}],{duration:655,easing:'cubic-bezier(.39,.01,.16,1)',fill:'forwards'});
    const id=animationId;
    anim.onfinish=()=>{
      carrier.remove();
      if(id!==animationId)return;
      flight=null;paint();
      sparkles($('story-plate'),box.x/1000,box.y/1000);
    };
  }
  function paint() {
    layer($('garden-art'),id,page,marks,plates[page]);
  }
  function present(travel = false) {
    dismissFlight();
    const go = travel && !motion.matches;
    const host = $('garden-art');
    const story = PLOMA_STORIES[id];
    const [caption,prompt] = story.pages[page];
    const box = layer(host,id,page,marks,plates[page],go);
    host.dataset.page = page;
    host.dataset.story = id;
    $('page-title').textContent = story.title;
    const clue = story.targets?.[page-3];
    $('reward-tip').hidden = !!clue;
    clearCue($('story-plate'));
    $('reward').textContent = clue ? caption : [caption,prompt].filter(Boolean).join(' ');
    if (clue) {
      const phrase = document.createElement('span');
      phrase.className = 'read-clue';
      phrase.textContent = prompt;
      $('reward').append(phrase);
    }
    $('reward-tip').textContent = page<3 ? '⤢' : '✦';
    $('scene-action').setAttribute('aria-label',prompt || 'AMPLIA LA IMATGE');
    $('blots').querySelectorAll('i').forEach((drop,i)=>drop.classList.toggle('full',i<page));
    $('blots').setAttribute('aria-label',Math.min(page,3)+' DE 3');
    if(go) disperse(marks.at(-1),box);
  }
  function earn(lines,mode) {
    if(page>=3) return;
    marks.push(captureMark(lines,mode));
    page++;
    if (page===3) {
      // Advance the saved cursor now. Keep the ending playable until
      // the child asks for another task, a new level or the cover.
      inkBook.set(id,marks);
      state.album = [...state.album.filter(s=>s!==id),id];
      state.step = 0;
      if (++state.pos === names.length) {
        state.order = newOrder(id);
        state.pos = 0;
      }
    } else state.step = page;
    save();
    present(true);
  }
  const nextGag = n => n===5 ? 3 : n+1;
  // All stories use the coordinate system of the painted square, in both
  // the writing spread and the album. No guide appears until the first miss.
  function clearCue(plate) {
    plate.querySelectorAll('.reading-ring,.reading-effect').forEach(el => el.remove());
  }
  function cueNode(plate,kind,x,y) {
    const node = document.createElement('span');
    node.className = kind;
    node.setAttribute('aria-hidden','true');
    node.style.left = x/10+'%';
    node.style.top = y/10+'%';
    plate.append(node);
    return node;
  }
  function hitTarget(event,plate,target) {
    if (!target) return null;
    const zones = Array.isArray(target[0]) ? target : [target];
    const [x,y,rx,ry,angle=0,effect] = zones[0];
    // Keyboard and assistive button activation have no pointing coordinates.
    if (!event.detail && !event.pointerType && !event.clientX && !event.clientY)
      return {x,y,effect};
    const bounds = plate.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const px = (event.clientX - bounds.left) * 1000 / bounds.width;
    const py = (event.clientY - bounds.top) * 1000 / bounds.height;
    const unit = 1000 / bounds.width;
    // A 44 px minimum keeps small details playable without swallowing neighbours.
    const reach = r => Math.max(22*unit, r + Math.min(10*unit, r*.5));
    // The blurred margins are decorative, even when close to a valid object.
    if (px >= 0 && px <= 1000 && py >= 0 && py <= 1000) {
      for (const [cx,cy,w,h,deg=0] of zones) {
        const a = deg * Math.PI / 180;
        const u = (px-cx)*Math.cos(a) + (py-cy)*Math.sin(a);
        const v = (py-cy)*Math.cos(a) - (px-cx)*Math.sin(a);
        if ((u/reach(w))**2 + (v/reach(h))**2 <= 1)
          return {x:cx,y:cy,effect};
      }
    }
    clearCue(plate);
    const ring = cueNode(plate,'reading-ring',x,y);
    ring.style.width = rx/5+'%';
    ring.style.height = ry/5+'%';
    ring.style.transform = 'translate(-50%,-50%) rotate('+angle+'deg)';
    if (motion.matches) setTimeout(()=>ring.remove(),1700);
    else ring.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.7},
      {opacity:0}],{duration:1650,easing:'ease-in-out'}).onfinish=()=>ring.remove();
    return null;
  }
  function celebrate(plate,{x,y,effect}) {
    if (motion.matches) return;
    const colors = ['#ffc960','#f98979','#82dbca','#eaa0ce','#fcf0ad'];
    const size = plate.clientWidth;
    for (let i=0;i<10;i++) {
      const t = i*Math.PI*.2;
      const dx = Math.cos(t)*size*(.115+i%3*.045);
      const dy = Math.sin(t)*size*(.1+i%3*.03);
      const node = cueNode(plate,'reading-effect '+effect,x,y);
      const rise = effect==='bubbles' || effect==='notes';
      node.textContent = effect==='notes' ? (i%2?'♪':'♫') : effect==='stars' ? '✦' : '';
      node.style.setProperty('--tone',colors[i%colors.length]);
      const pose = (u,v,k,angle) => 'translate(-50%,-50%) translate('+u+'px,'+v+
        'px) rotate('+angle+'deg) scale('+k+')';
      const fx = node.animate([
        {transform:pose(0,0,.2,0),opacity:0},
        {transform:pose(.6*dx,.48*dy-.03*size,1,18*Math.cos(t)),opacity:1,offset:.32},
        {transform:pose(dx,dy+(rise?-.2:.09)*size,.65,(rise?28:125)*Math.cos(t)),opacity:0}
      ],{duration:600+i%4*85,delay:i*21,easing:'ease-out'});
      fx.onfinish=()=>node.remove();
    }
  }
  function play(event) {
    if (!canOpen()) return;
    if (page<3) return readBook(true);
    const plate = $('story-plate');
    const target = hitTarget(event,plate,PLOMA_STORIES[id].targets?.[page-3]);
    if (!target) return;
    page = nextGag(page);
    present();
    celebrate(plate,target);
  }
  function manuscript(lines) {
    const paper=$('manuscript');
    paper.hidden=!lines.length;
    if(!lines.length) return;
    const c=paper.getContext('2d');
    c.clearRect(0,0,paper.width,paper.height);
    const gap=26, sum=lines.reduce((v,m)=>v+m.w,0);
    const up=Math.max(...lines.map(m=>m.baseline)),dn=Math.max(...lines.map(m=>m.h-m.baseline));
    const k=Math.min((paper.width-30-gap*(lines.length-1))/sum,134/(up+dn));
    const base=89+(up-dn)*.5*k;
    let x=(paper.width-sum*k-gap*(lines.length-1))*.5;
    for(const mark of lines){
      drawMark(c,mark,{x,y:base-mark.baseline*k,k});
      x+=mark.w*k+gap;
    }
  }
  async function drawReader(tapped) {
    clearCue($('album-plate'));
    const token = ++readerTicket;
    const {name,n,lines} = records[reading];
    const story = PLOMA_STORIES[name];
    const host = $('folio-art');
    $('folio-title').textContent = story.title;
    $('folio-caption').textContent = '';
    $('page-count').textContent = (reading+1)+' / '+records.length;
    $('folio-turn').hidden = records.length<2;
    $('turn-left').disabled = reading===0;
    $('turn-right').disabled = reading===records.length-1;
    $('reader-play').textContent = onCover ? 'TORNA A LA PORTADA' : 'TORNA A ESCRIURE ›';
    $('reader-action').hidden = $('reader-retry').hidden = $('manuscript').hidden = true;
    host.classList.add('loading');
    try {
      const img = await picture(name,n);
      if (token !== readerTicket) return;
      layer(host,name,n,lines,img);
      host.classList.remove('loading');
      $('reader-action').hidden = n<3;
      $('reader-action').setAttribute('aria-label',story.pages[n][1] || 'AMPLIA LA IMATGE');
      if (tapped) celebrate($('album-plate'),tapped);
      $('folio-caption').textContent = story.pages[n].slice(0,2).filter(Boolean).join('\n');
      manuscript(lines);
    } catch {
      if (token !== readerTicket) return;
      $('folio-caption').textContent = 'NO S’HA POGUT OBRIR EL DIBUIX.';
      $('reader-retry').hidden = false;
    }
  }
  function readBook(single=false) {
    if (!canOpen() || !plates.length) return;
    stopDemo();
    if (flight) present();
    previousFocus=document.activeElement;
    records = single || !state.album.length ? [{name:id,n:page,lines:marks}] :
      state.album.map(name=>({name,n:name===id && page>=3?page:3,lines:inkBook.get(name)||[]}));
    reading = records.length-1;
    $('reader').hidden=false;
    $('ploma').inert=true;
    drawReader();
    $('reader-close').focus({preventScroll:true});
  }
  function closeReader() {
    clearCue($('album-plate'));
    ++readerTicket;
    $('reader').hidden=true;
    $('ploma').inert=false;
    previousFocus?.focus({preventScroll:true});
  }
  $('reader-close').onclick=$('reader-play').onclick=closeReader;
  $('reader-retry').onclick=()=>drawReader();
  $('reader-action').onclick=event=>{
    const r=records[reading];
    if (r.n<3) return;
    const target=hitTarget(event,$('album-plate'),PLOMA_STORIES[r.name].targets?.[r.n-3]);
    if (!target) return;
    r.n=nextGag(r.n);
    drawReader(target);
  };
  $('turn-left').onclick=()=>{if(reading>0){reading--;drawReader()}};
  $('turn-right').onclick=()=>{if(reading<records.length-1){reading++;drawReader()}};
  $('album').onclick=$('shelf').onclick=()=>readBook();
  $('scene-action').onclick=play;
  document.addEventListener('keydown',e=>{
    if($('reader').hidden)return;
    if(e.key==='Escape')closeReader();
    if(e.key==='ArrowRight')$('turn-right').click();
    if(e.key==='ArrowLeft')$('turn-left').click();
  });
  return {open, cover, nextIfComplete, earn, complete:()=>page>=3};
}
