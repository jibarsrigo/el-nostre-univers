'use strict';

(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const map = document.querySelector('#map');
  const camp = document.querySelector('#campView');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, hypot, min, max} = Math;
  const tau = 2 * PI;
  const sections = [
    ['nestScene', 'nestView', 'nestBase'],
    ['campInterior', 'campView', 'campBase'],
    ['secretScene', 'secretView', 'secretDark']
  ].map(([section, view, anchor]) => {
    const svg = document.getElementById(view);
    const layer = document.createElementNS(ns, 'foreignObject');
    for (const [key, value] of Object.entries({width:1600,height:900,'aria-hidden':'true'})){
      layer.setAttribute(key, value);
    }
    layer.style.pointerEvents = 'none';
    layer.style.userSelect = 'none';
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 540;
    Object.assign(canvas.style, {width:'100%',height:'100%',display:'block',pointerEvents:'none'});
    layer.append(canvas);
    document.getElementById(anchor).after(layer);
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    return {scene:document.getElementById(section),svg,ctx};
  });

  // Preserve the existing pointer and keyboard handlers. Fit their circles to the painted outer edge.
  const rings = '[data-zone="arbre"] > .hot,[data-zone="campament"] > .hot,' +
    '[data-zone="bosc"] > .hot,[data-zone="cova"] > .hot,[data-camp-object] > .hot';
  function fitRings(){
    for (const hit of map.querySelectorAll(rings)){
      const style = getComputedStyle(hit.nextElementSibling);
      if (map.dataset.mode !== 'travel'){
        hit.style.removeProperty('r');
        hit.style.removeProperty('pointer-events');
        continue;
      }
      const radius = parseFloat(style.r) + parseFloat(style.strokeWidth) / 2;
      if (Number.isFinite(radius) && radius > 0) hit.style.r = radius + 'px';
      // Keep inherited visibility and existing disabled states from the game.
    }
    for (const hit of camp.querySelectorAll('circle[data-interior-object]')){
      const style = getComputedStyle(hit.nextElementSibling);
      hit.style.r = (parseFloat(style.r) + parseFloat(style.strokeWidth) / 2) + 'px';
    }
  }
  const ringObserver = new MutationObserver(fitRings);
  ringObserver.observe(map.querySelector('#spots'), {childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  ringObserver.observe(map, {attributes:true,attributeFilter:['data-mode']});
  ringObserver.observe(camp.querySelector('#campHits'), {childList:true});
  fitRings();

  const waterfalls = {
    tent: new Path2D('M296 49 L309 51 L303 58 L293 78 L275 83 L283 70Z'),
    cave: new Path2D('M41 76 Q64 77 82 96 Q96 116 100 155 L69 161 Q65 137 61 116 Q54 91 41 76Z')
  };
  const flow = {
    tent:[296,51,13,28,8,286,79],
    cave:[61,85,-19,74,24,84,160]
  };
  const fire = new Path2D('M300 147 Q307 136 313 139 Q320 127 323 138 L326 153 Q311 158 300 153Z');
  const particles = [];
  let active, frame = 0, last = 0, time = 0;

  function dot(ctx,x,y,r,color){
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  // Each ribbon follows a painted strand. The ledge on the left has its own short drop.
  const nestRibbons = [
    'M419 141 C410 147 405 151 404 163 S402 177 400 185',
    'M424 141 C415 148 412 156 410 166 S408 176 406 183',
    'M433 140 C423 150 420 159 417 171 S413 192 406 199',
    'M442 138 C432 149 427 162 425 173 S420 192 414 199',
    'M447 137 C438 149 435 161 433 174 S429 186 428 192',
    'M450 137 C444 149 441 158 440 171 S438 180 436 189',
    'M397 187 C392 189 390 194 387 199',
    'M405 188 C400 192 399 197 397 201'
  ].map(d=>{
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',d);
    return {path,length:path.getTotalLength()};
  });
  function nestFalls(ctx){
    for(let i=0;i<nestRibbons.length;i++){
      const {path,length}=nestRibbons[i];
      const drops=i<6?4:2;
      for(let j=0;j<drops;j++){
        const phase=(time*(.55+(i%3)*.07)+i*.382+j/drops)%1;
        const distance=phase*phase*length;
        ctx.strokeStyle='rgba(225,252,255,'+.52*sin(PI*phase)+')';
        ctx.lineWidth=i%3===0?1.15:.72;
        ctx.beginPath();
        for(let segment=0;segment<5;segment++){
          const {x,y}=path.getPointAtLength(min(length,distance+segment*1.35));
          if(segment===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    }
    for(let i=0;i<16;i++){
      const phase=(time*1.4+i*.382)%1;
      const x=387+i*17%33;
      dot(ctx,x,201-4*sin(PI*phase),.5+.55*(1-phase),'rgba(235,255,255,'+.66*(1-phase)+')');
    }
  }
  function falls(ctx,key){
    const [x,y,drift,height,width,poolX,poolY] = flow[key];
    ctx.save();
    ctx.clip(waterfalls[key]);
    for (let i=0;i<32;i++){
      const p = (time*(.8+.12*(i%3))+i*.38197)%1;
      const xx = x+width*((i*13%31)/31-.5)-drift*p*p;
      const yy = y+height*p;
      ctx.strokeStyle = 'rgba(217,253,255,'+(.75*sin(PI*p))+')';
      ctx.lineWidth = .55+(i%3)*.35;
      ctx.beginPath();
      ctx.moveTo(xx,yy);
      ctx.quadraticCurveTo(xx-drift*.06,yy+3,xx-drift*.14,yy+8);
      ctx.stroke();
    }
    ctx.restore();
    for (let i=0;i<18;i++){
      const p = (time*1.6+i*.38197)%1;
      dot(ctx,poolX+(i*7%23-11)*(1+p*.6),poolY-5*sin(PI*p),
          .48+.7*(1-p),'rgba(235,255,255,'+(.83*(1-p))+')');
    }
  }
  function glints(ctx,x,y,count,spread,color){
    for (let i=0;i<count;i++){
      const opacity = max(0,cos(time*1.7-i*1.33))**6;
      dot(ctx,x+(i*19%29-14)*spread+4*sin(time+i),y+(i*7%23-11)*spread+5*cos(time*.7+i),
          .7+opacity*1.2,'rgba('+color+','+opacity*.86+')');
    }
  }
  function arcs(ctx,x,y){
    for (let i=0;i<3;i++){
      const p = (time*.62+i/3)%1;
      ctx.lineWidth=.85;
      ctx.strokeStyle='rgba(195,251,255,'+(.65*(1-p))+')';
      ctx.beginPath();ctx.ellipse(x,y,1+22*p,1+7*p,0,0,tau);ctx.stroke();
    }
  }
  function hearth(ctx){
    ctx.save();
    ctx.clip(fire);
    for(let i=0;i<11;i++){
      const p=(time*(1.6+i%3*.25)+i*.38197)%1;
      const x=313+(i*7%17-8)*(1-p);
      dot(ctx,x,153-16*p,1+(1-p)*2.8,'rgba(255,215,100,'+.65*sin(PI*p)+')');
    }
    ctx.restore();
    glints(ctx,313,135,6,.68,'255,198,84');
  }
  function petalsAt(x,y){
    if (particles.length >= 16) return;
    for (let i=0;i<6;i++) particles.push({x,y,start:time+i*.075,phase:i*1.21});
  }
  function petals(ctx){
    for (let i=particles.length-1;i>=0;i--){
      const {x,y,start,phase}=particles[i],p=(time-start)/2.5;
      if (p<0) continue;
      if (p>=1){particles.splice(i,1);continue;}
      ctx.save();
      ctx.translate(x+sin(phase+p*8)*14*p+(phase-3)*7*p,y+p*48);
      ctx.rotate(phase+5*p);
      ctx.globalAlpha=min(1,p*9,(1-p)*5);
      const gradient=ctx.createLinearGradient(0,-6,0,6);
      gradient.addColorStop(0,'#fff5ed');
      gradient.addColorStop(1,'#e56b91');
      ctx.fillStyle=gradient;
      ctx.beginPath();ctx.moveTo(0,5);ctx.bezierCurveTo(-8,-2,-4,-9,0,-5);
      ctx.bezierCurveTo(4,-9,8,-2,0,5);ctx.fill();
      ctx.restore();
    }
  }
  function paint({ctx,svg}){
    ctx.clearRect(0,0,480,270);
    if(svg.id==='nestView'){
      nestFalls(ctx);arcs(ctx,415,207);
      glints(ctx,333,92,12,4,'255,239,164');
    }else if(svg===camp){
      if(svg.dataset.room==='tenda'){
        falls(ctx,'tent');
        glints(ctx,236,81,8,.95,'255,216,118');
      }else{
        hearth(ctx);
        glints(ctx,175,48,8,.8,'255,227,135');
      }
    }else if(svg.dataset.region==='cova'){
      falls(ctx,'cave');arcs(ctx,89,166);arcs(ctx,209,196);
      // Drips stay away from the hidden symbol.
      for(let i=0;i<4;i++){
        const p=(time*.72+i*.39)%1;
        dot(ctx,151+i*30,58+(94+i*4)*p*p,.9,'rgba(187,247,255,'+.71*sin(PI*p)+')');
      }
    }else if(svg.dataset.region==='bosc'){
      glints(ctx,143,131,19,3.8,'202,255,153');
      glints(ctx,72,177,7,1.8,'255,230,141');
    }else if(svg.dataset.phase==='found'){
      glints(ctx,75,213,11,1.5,'255,230,144');
    }
    petals(ctx);
  }

  const flowerSites = {
    nestView: [[34,203],[87,17],[347,108],[467,28]],
    tenda: [[40,20],[192,15],[440,249]],
    caseta: [[20,140],[233,32],[432,21]],
    bosc: [[19,112],[72,9],[211,9]]
  };
  for (const {svg} of sections){
    svg.addEventListener('pointerdown', e => {
      if (!active || svg!==active.svg || !e.isPrimary || e.target.closest('[role=button]')) return;
      if (svg.id==='secretView' && svg.dataset.phase!=='found') return;
      const hit=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const sites=flowerSites[svg.dataset.room || svg.dataset.region || svg.id] || [];
      const flower=sites.find(([x,y])=>hypot(hit.x*.3-x,hit.y*.3-y)<16);
      if(flower)petalsAt(...flower);
    });
  }
  function tick(now){
    if(!active)return;
    if(now-last>=33){
      time+=last?min(.12,(now-last)/1000):0;
      last=now;
      paint(active);
    }
    frame=requestAnimationFrame(tick);
  }
  const dialogs = [...document.querySelectorAll('dialog')];
  function sync(){
    const next = !document.hidden && !reduced.matches && !dialogs.some(d=>d.open) &&
      sections.find(({scene})=>!scene.hidden && !scene.closest('[inert]'));
    if(next===active)return;
    cancelAnimationFrame(frame);
    active?.ctx?.clearRect(0,0,480,270);
    active=next || null;
    particles.length=0;
    last=0;
    if(active)frame=requestAnimationFrame(tick);
  }
  const sceneObserver = new MutationObserver(sync);
  for(const {scene} of sections)sceneObserver.observe(scene,{attributes:true,attributeFilter:['hidden','inert']});
  for(const dialog of dialogs)sceneObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame);
    active?.ctx?.clearRect(0,0,480,270);
    active=null;
  });
  window.addEventListener('pageshow',sync);
  sync();
})();
