'use strict';

// Ambient del saló. Les coordenades són les de la il·lustració original.
(() => {
  const app = document.getElementById('app');
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, hypot, min, max, PI} = Math;
  const tau = PI * 2;
  const lamps = [[145,132,22],[409,182,17],[597,261,8],[738,238,8],[954,238,8],
    [1096,216,15],[1281,191,15],[1660,192,17],[1127,795,25]];
  const ceiling = [[567,14,5],[642,42,6],[683,63,8],[697,104,4],[733,31,5],
    [791,7,5],[894,14,5],[947,45,5],[990,108,5],[1014,63,8],[1049,26,6],[1071,67,4]];
  const flasks = [[1486,125],[1514,120],[1537,114],[1566,112],[1592,116],[1618,118],
    [1511,197],[1537,199],[1565,194],[1594,185],[1620,189],
    [1488,268],[1521,275],[1546,273],[1574,269],[1601,267],[1628,270]];
  const starDoor = [859,434];
  const glass = [150,691,53,92];
  const book = [873,822,114,52];
  const steps = [[655,374,1038],[648,394,1047],[646,416,1053],[649,440,1063],
    [656,464,1075],[671,488,1088]];
  const near = (x,y,[cx,cy,rx,ry]) => ((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  let room, layer, life, observer, mounted, frame=0, previous=0, elapsed=0, reaction;

  function glow(x,y,r,color,strength){
    const g=layer.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,`rgba(${color},${strength})`);
    g.addColorStop(.4,`rgba(${color},${strength*.52})`);
    g.addColorStop(1,`rgba(${color},0)`);
    layer.fillStyle=g;
    layer.fillRect(x-r,y-r,r*2,r*2);
  }
  function sparkle(x,y,size,strength,color='255,236,171'){
    glow(x,y,size*2.7,color,strength*.46);
    layer.fillStyle=`rgba(${color},${strength})`;
    layer.beginPath();
    layer.moveTo(x,y-size);
    layer.quadraticCurveTo(x+2,y-2,x+size*.7,y);
    layer.quadraticCurveTo(x+2,y+2,x,y+size);
    layer.quadraticCurveTo(x-2,y+2,x-size*.7,y);
    layer.quadraticCurveTo(x-2,y-2,x,y-size);
    layer.fill();
  }
  function ember(x,y,t,i){
    const u=(t*(.33+i*.04)+i*.61)%1;
    glow(x+13*sin(i*3+u*5),y-37*u,3.8,'255,189,104',.80*sin(PI*u));
  }
  function lantern(x,y,r,t,i){
    const pulse=.5+.5*sin(t*(2.45+i%3*.22)+i*2.4);
    const flicker=sin(t*7.7+i)*r*.13;
    glow(x,y,r*2.5,'255,167,68',.2+.49*pulse);
    glow(x+flicker,y,r*.92,'255,222,127',.35+.46*pulse);
    layer.fillStyle=`rgba(255,244,191,${.38+.48*pulse})`;
    const h=r*(.43+.28*pulse);
    layer.beginPath();
    layer.moveTo(x-r*.20,y+h*.32);
    layer.quadraticCurveTo(x-r*.29,y-h*.20,x+flicker,y-h);
    layer.quadraticCurveTo(x+r*.36,y-h*.1,x+r*.23,y+h*.32);
    layer.quadraticCurveTo(x,y+h*.56,x-r*.20,y+h*.32);
    layer.fill();
  }
  function stepGlint(x,y,i,light){
    const width=15+i*2.2;
    const g=layer.createLinearGradient(x-width,y,x+width,y);
    g.addColorStop(0,'#ffb56600');
    g.addColorStop(.5,`rgba(255,225,164,${light})`);
    g.addColorStop(1,'#ffb56600');
    glow(x,y,20+i*1.6,'255,182,89',light*.45);
    layer.strokeStyle=g;
    layer.lineWidth=2.2+i*.19;
    layer.beginPath();
    layer.moveTo(x-width,y);
    layer.lineTo(x+width,y);
    layer.stroke();
  }
  function mist(t){
    for(let i=0;i<9;i++){
      const u=(t*(.40+i%3*.10)+i*.618)%1;
      const x=1396+22*sin(i*4+u*5)+u*24;
      const y=243-u*83;
      sparkle(x,y,3.8+i%3*1.35,.76*sin(PI*u),'255,177,243');
    }
    glow(1390,347,43,'255,149,55',.42+.26*sin(t*4.05));
    for(let i=0;i<10;i++){
      const u=(t*(.70+i%4*.11)+i*.618)%1;
      const x=1389+(30+19*u)*sin(i*3.47+u*1.6), y=348-(5+19*(i%4))*u;
      glow(x,y,6+i%3*1.4,'255,204,108',.92*sin(PI*u));
    }
  }
  function paint(){
    const t=quiet.matches?0:elapsed;
    layer.clearRect(0,0,1672,941);
    lamps.forEach(([x,y,r],i)=>lantern(x,y,r,t,i));
    ceiling.forEach(([x,y,r],i)=>{
      const f=max(0,sin(t*(1.12+i%3*.16)+i*2.7))**2.5;
      if(f>.05)sparkle(x,y,r*1.8,.96*f);
    });
    steps.forEach(([x,y,other],i)=>{
      const a=.1+.75*max(0,sin(t*2.6-i*.72+.5))**2;
      const b=.1+.75*max(0,sin(t*2.6-i*.72+1.9))**2;
      stepGlint(x,y,i,a);
      stepGlint(other,y+2,i,b);
    });
    flasks.forEach(([x,y],i)=>{
      const color=i%3===0?'220,168,255':i%3===1?'159,231,255':'255,204,115';
      const shine=.26+.45*max(0,sin(t*2.2+i*.76))**1.5;
      glow(x,y+4,15,color,shine*.57);
      for(let j=0;j<2;j++){
        const phase=(t*(.55+i%3*.13)+i*.618+j*.5)%1;
        const px=x+3.1*sin(phase*tau+i+j),py=y+8-phase*19,r=2.1+i%3*.6+j*.4;
        const opacity=.93*sin(PI*phase);
        layer.beginPath();layer.arc(px,py,r,0,tau);
        layer.fillStyle=`rgba(${color},${opacity*.44})`;layer.fill();
        layer.strokeStyle=`rgba(255,247,233,${opacity})`;
        layer.lineWidth=1.55;layer.stroke();
      }
    });
    mist(t);
    glow(book[0],book[1]-19,60,'255,197,122',.18+.08*sin(t*2.4));
    for(let i=0;i<7;i++)ember(book[0]+(i*53)%78-39,book[1]-19,t*.65,i);
    const beacon=max(0,sin(t*.85+.33))**7;
    sparkle(...starDoor,31,.90*beacon);
    glow(...starDoor,52,'255,202,110',.37*beacon);

    if(!reaction)return;
    const u=quiet.matches?.30:(elapsed-reaction.at)/1.35;
    if(u>=1){reaction=null;return}
    if(reaction.kind==='glass'){
      const [x,y,rx,ry]=glass;
      layer.save();
      layer.beginPath();layer.ellipse(x,y,rx,ry,0,0,tau);layer.clip();
      layer.beginPath();layer.ellipse(reaction.x,reaction.y,9+u*87,12+u*115,0,0,tau);
      layer.strokeStyle=`rgba(211,240,255,${.86*(1-u)})`;layer.lineWidth=3;layer.stroke();
      glow(reaction.x,reaction.y,28+43*u,'153,216,255',.24*(1-u));
      layer.restore();
    }else if(reaction.kind==='star'){
      sparkle(reaction.x,reaction.y,31+22*u,.97*(1-u));
      for(let i=0;i<9;i++){
        const a=i*tau/9,r=18+u*(52+i%3*11);
        sparkle(reaction.x+cos(a)*r,reaction.y+sin(a)*r,5+i%3,.9*(1-u));
      }
    }else{
      sparkle(reaction.x,reaction.y,17+12*u,.93*(1-u));
      for(let i=0;i<7;i++){
        sparkle(reaction.x+sin(i*2.4)*u*68,reaction.y-14-u*(30+i*7),3+i%3,.88*(1-u));
      }
    }
  }

  function canPaint(){
    return room?.isConnected && layer && !document.hidden && !app.inert &&
      !document.querySelector('.cm-niu') &&
      !room.classList.contains('castell-porta-staging') &&
      !room.querySelector('.castell-welcome-overlay, .cm-pending');
  }
  function resync(){
    if(!canPaint()){
      cancelAnimationFrame(frame);frame=0;previous=0;reaction=null;
      layer?.clearRect(0,0,1672,941);
    }else if(quiet.matches){
      cancelAnimationFrame(frame);frame=0;previous=0;
      paint();
    }else if(!frame){
      frame=requestAnimationFrame(tick);
    }
  }
  function tick(now){
    frame=0;
    if(!canPaint()){resync();return}
    if(now-previous>=32){
      elapsed+=previous?min(.12,(now-previous)/1000):0;
      previous=now;
      paint();
    }
    frame=requestAnimationFrame(tick);
  }

  function tighten(svg,signal){
    const bounds=new Map();
    function syncRings(){
      bounds.clear();
      for(const hit of svg.querySelectorAll('rect.hit[data-hotspot],circle.hit[data-hotspot]')){
        const decoration=hit.nextElementSibling;
        const rim=decoration?.matches('.firefly') && decoration.querySelector('circle');
        if(!rim)continue;
        const {cx,cy,r}=rim;
        const x=cx.baseVal.value,y=cy.baseVal.value,radius=r.baseVal.value;
        bounds.set(hit,[x,y,radius]);
        const props=hit.tagName.toLowerCase()==='rect'
          ? {x:x-radius,y:y-radius,width:2*radius,height:2*radius}
          : {cx:x,cy:y,r:radius};
        for(const [key,value] of Object.entries(props))hit.setAttribute(key,value);
        if(hit.tagName.toLowerCase()==='rect'){
          hit.style.clipPath='circle(50% at 50% 50%)';
        }
      }
    }
    const newRings=new MutationObserver(syncRings);
    newRings.observe(svg,{childList:true});
    signal.addEventListener('abort',()=>newRings.disconnect(),{once:true});
    syncRings();
    const point=e=>{
      const matrix=svg.getScreenCTM();
      return matrix && new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    };
    let press=null;
    svg.addEventListener('pointerdown',e=>{if(e.isPrimary)press=point(e)}, {capture:true,signal});
    svg.addEventListener('pointercancel',()=>{press=null}, {capture:true,signal});
    svg.addEventListener('click',e=>{
      const origin=press || point(e);
      press=null;
      if(e.detail===0 || !origin)return;
      const hit=e.target.closest('.hit[data-hotspot]');
      const ring=bounds.get(hit);
      const {x,y}=origin;
      if(ring && hypot(x-ring[0],y-ring[1])>ring[2]){
        e.preventDefault();e.stopImmediatePropagation();
        return;
      }
      if(hit || !canPaint())return;
      const kind=near(x,y,glass)?'glass':near(x,y,book)?'book':near(x,y,[...starDoor,38,38])?'star':null;
      if(!kind)return;
      reaction={kind,x,y,at:elapsed};
      resync();
      if(quiet.matches){
        clearTimeout(mounted.timer);
        mounted.timer=setTimeout(()=>{reaction=null;resync()},550);
      }
    }, {capture:true,signal});
  }

  function bind(){
    const next=app.querySelector('.world.castell');
    if(next===room){resync();return}
    cancelAnimationFrame(frame);frame=0;previous=0;elapsed=0;reaction=null;
    life?.abort();observer?.disconnect();
    clearTimeout(mounted?.timer);
    room=next;
    mounted=null;
    layer=null;
    if(!room)return;
    const svg=room.querySelector('.hit-layer');
    if(!svg)return;
    life=new AbortController();
    const canvas=document.createElement('canvas');
    canvas.width=1672;canvas.height=941;
    canvas.className='castell-ambient-salo';
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      pointerEvents:'none',zIndex:'2'});
    layer=canvas.getContext('2d');
    mounted={timer:0};
    svg.before(canvas);
    tighten(svg,life.signal);
    observer=new MutationObserver(resync);
    observer.observe(room,{attributes:true,attributeFilter:['class']});
    resync();
  }

  new MutationObserver(bind).observe(app,{childList:true,subtree:true,
    attributes:true,attributeFilter:['inert']});
  document.addEventListener('visibilitychange',resync);
  quiet.addEventListener('change',resync);
  window.addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame);frame=0;previous=0;reaction=null;
  });
  window.addEventListener('pageshow',resync);
  bind();
})();
