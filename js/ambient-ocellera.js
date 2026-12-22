'use strict';

(() => {
  const app = document.getElementById('app');
  const music = document.getElementById('music');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, min, max, PI} = Math;
  const wing = new Path2D('M694 63 Q703 50 717 44 Q730 40 732 53 Q733 65 714 73 Q698 77 683 74 Q690 68 694 63 Z');
  const chest = new Path2D('M739 37 Q750 33 753 47 Q755 63 745 75 Q733 84 721 84 Q729 70 731 53 Q732 42 739 37 Z');
  // Blue jay feather beside the eggs, in the same coordinates as the painted wing.
  const plume = new Path2D('M370 126 L377 107 Q373 95 382 76 L384 80 L384 73 Q391 59 400 48 L401 53 L403 45 Q416 31 429 28 Q432 39 424 52 L420 56 L424 54 Q417 70 405 81 L400 83 L403 84 Q394 93 382 101 L373 126 Z');
  const falls = new Path2D('M549 219 Q565 215 580 219 L570 229 Q570 260 555 289 L527 289 Q540 275 541 250 Z');
  const petals=[];
  function blossom(x,y){
    if(reduced.matches || petals.length>18)return;
    for(let i=0;i<6;i++)petals.push({x,y,t:clock+i*.095,k:Math.random()*6});
  }
  function scenery(t){
    if(!image.naturalWidth)return;
    // The chicks bob in turn when the parent calls.
    for(const [x,delay] of [[568,0],[602,.28]]){
      const age=t-gestureAt-delay;
      const lift=age>0 && age<1.6 ? 5*sin(age*PI/1.6)*sin(age*6)**2 : 1.4*max(0,sin(t*3+delay*9))**6;
      ctx.save();ctx.beginPath();ctx.ellipse(x,69,16,19,0,0,PI*2);ctx.clip();
      ctx.drawImage(image,0,-lift,1200,675);ctx.restore();
    }
    ctx.save();ctx.clip(falls);
    for(let i=0;i<26;i++){
      const p=(t*(.68+i%4*.11)+i*.381)%1;
      const x=551+i*13%28-16*p, y=219+69*p;
      ctx.strokeStyle='rgba(232,253,255,'+(.65*sin(PI*p))+')';
      ctx.lineWidth=.7+i%3*.55;ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x-1,y+7,x-4,y+12);ctx.stroke();
    }
    ctx.restore();
    for(let i=0;i<18;i++){
      const p=(2*t+i*.38)%1;
      ctx.fillStyle='rgba(246,255,255,'+(1-p)*.85+')';
      ctx.beginPath();ctx.arc(524+i*17%44,288-9*sin(p*PI),1.2-p,0,2*PI);ctx.fill();
    }
    // Sunlight travels between dew drops on the leaf and the spider web.
    [[353,582],[387,599],[358,612],[107,374],[142,352],[121,391],[846,176]].forEach(([x,y],i)=>{
      const a=max(0,cos(t*1.65-i*1.23))**16;
      if(a<.03)return;
      ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;ctx.fillStyle='#fffee6';
      ctx.shadowBlur=6;ctx.shadowColor='#fffac4';ctx.scale(a,a);
      ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(1,-1,7,0);ctx.quadraticCurveTo(1,1,0,9);
      ctx.quadraticCurveTo(-1,1,-7,0);ctx.quadraticCurveTo(-1,-1,0,-9);ctx.fill();ctx.restore();
    });
    for(let i=petals.length-1;i>=0;i--){
      const {x,y,k,t:start}=petals[i], p=(t-start)/(2.9+k*.23);
      if(p<0)continue;
      if(p>=1){petals.splice(i,1);continue}
      ctx.save();ctx.translate(x+sin(p*9+k)*36+p*(k-3)*27,y+p*187);
      ctx.rotate(k+p*5);ctx.scale(.45+.55*Math.abs(cos(k+6*p)),1);
      ctx.globalAlpha=min(1,p*12,(1-p)*5);
      const g=ctx.createLinearGradient(0,-8,0,7);
      g.addColorStop(0,'#fff6ef');g.addColorStop(.52,'#ffb0bd');g.addColorStop(1,'#da4973');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,7);ctx.bezierCurveTo(-10,1,-6,-10,0,-6);
      ctx.bezierCurveTo(6,-10,10,1,0,7);ctx.fill();ctx.restore();
    }
  }
  let room, image, canvas, ctx, controls, birdSound;
  let frame=0, last=0, clock=0, featherAt=-Infinity, nextFeather=5.5, gestureAt=-Infinity, stillTimer;

  function active(){
    return room?.isConnected && !document.hidden && !room.closest('[inert]') &&
      !room.querySelector('.bib-forest-chest-prompt');
  }
  function canChirp(){
    return active() && !music?.muted && music?.volume!==0 &&
      (typeof mapNatureOn==='undefined' || mapNatureOn);
  }
  function hush(){
    if(birdSound && !birdSound.paused)birdSound.pause();
  }
  function chirp(){
    if(!canChirp())return;
    if(!birdSound){
      birdSound=new Audio('audio/mapa-expedicions/ocell.mp3');
      birdSound.volume=.16;
    }
    if(!birdSound.paused)return;
    birdSound.currentTime=0;
    birdSound.play().catch(()=>{});
  }

  function bird(t,reacting){
    if(!image.complete || !image.naturalWidth)return;
    const age=reacting ? t-gestureAt : 0;
    const gesture=reacting ? max(0,1-age/1.15) : 0;
    ctx.save();
    ctx.clip(wing);
    ctx.translate(718,58);
    ctx.rotate(.021*sin(t*4.6)-.115*gesture*sin(age*23));
    ctx.translate(-718,-58);
    ctx.drawImage(image,0,0,1200,675);
    ctx.restore();

    ctx.save();
    ctx.clip(chest);
    const shift=.75*sin(t*3.1)+gesture*.9*sin(age*18);
    ctx.drawImage(image,0,shift,1200,675);
    ctx.restore();

    const wink=max(0,1-Math.abs((t+1.6)%6.3-5.8)/.115);
    if(wink){
      ctx.fillStyle=`rgba(120,75,43,${wink*.96})`;
      ctx.beginPath();ctx.ellipse(741,31,3.8,2.1,0,0,PI*2);ctx.fill();
      ctx.strokeStyle=`rgba(54,34,25,${wink})`;
      ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(738,31);ctx.quadraticCurveTo(741,33,744,31);ctx.stroke();
    }
  }
  function feather(p){
    if(!image.naturalWidth)return;
    const phase=p*PI*4.3, sway=sin(phase);
    ctx.save();
    ctx.translate(710+55*p+72*sway*sin(PI*p),69+316*p-8*sin(phase*2));
    ctx.rotate(-.8+.86*cos(phase)+.17*sin(phase*2));
    ctx.scale(.72+.13*cos(phase*2),.78);
    ctx.globalAlpha=min(1,p*12,(1-p)*6);
    ctx.translate(-400,-77);
    ctx.clip(plume);
    ctx.drawImage(image,0,0,1200,675);
    ctx.restore();
  }
  function paint(){
    const quiet=reduced.matches;
    ctx.clearRect(0,0,1200,675);
    if(!quiet){scenery(clock);bird(clock,clock-gestureAt<1.15)}
    const p=quiet && Number.isFinite(featherAt) ? .32 : (clock-featherAt)/3.9;
    if(p>=0 && p<1)feather(p);
  }
  function resume(){
    const visible=!!active();
    if(controls && controls.hasAttribute('inert')===visible)controls.toggleAttribute('inert',!visible);
    if(!canChirp())hush();
    if(!visible || reduced.matches){
      cancelAnimationFrame(frame);frame=0;last=0;
      if(visible)paint();
      else ctx?.clearRect(0,0,1200,675);
    }else if(!frame){
      frame=requestAnimationFrame(tick);
    }
  }
  function tick(now){
    frame=0;
    if(!active() || reduced.matches){resume();return}
    if(now-last>=33){
      clock+=last?min(.12,(now-last)/1000):0;
      last=now;
      if(clock<2 && !petals.length)blossom(395,34);
      if(clock>=nextFeather){featherAt=clock;nextFeather=clock+17}
      paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function touchBird(){
    if(!active())return;
    gestureAt=clock;
    if(clock-featherAt>=3.9 || reduced.matches)featherAt=clock;
    nextFeather=clock+17;
    chirp();
    resume();
    if(reduced.matches){
      clearTimeout(stillTimer);
      stillTimer=setTimeout(()=>{featherAt=-Infinity;resume()},850);
    }
  }
  function bind(){
    const next=app.querySelector('.bib-forest-sub-stage--bird');
    if(next===room){resume();return}
    cancelAnimationFrame(frame);clearTimeout(stillTimer);hush();
    frame=0;last=0;clock=0;featherAt=gestureAt=-Infinity;nextFeather=5.5;
    petals.length=0;room=next;image=canvas=ctx=controls=null;
    if(!room)return;
    image=room.querySelector('.bib-forest-bg');
    canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=675;
    canvas.className='ocellera-ambient';
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      objectFit:'cover',objectPosition:'center',pointerEvents:'none',zIndex:'1'});
    ctx=canvas.getContext('2d');
    const ns='http://www.w3.org/2000/svg';
    controls=document.createElementNS(ns,'svg');
    controls.classList.add('ocellera-controls');
    controls.setAttribute('viewBox','0 0 1200 675');
    controls.setAttribute('preserveAspectRatio','xMidYMid slice');
    Object.assign(controls.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      pointerEvents:'none',zIndex:'2'});
    const style=document.createElementNS(ns,'style');
    style.textContent='.ocellera-controls [data-ocellera-au]:focus{outline:none}' +
      '.ocellera-controls [data-ocellera-au]:focus-visible{stroke:#fff2c5;stroke-width:2}';
    const hit=document.createElementNS(ns,'ellipse');
    const attrs={cx:719,cy:56,rx:46,ry:34,fill:'transparent',role:'button',tabindex:'0',
      'aria-label':'Fer piular l’ocellet','data-ocellera-au':''};
    for(const [name,value] of Object.entries(attrs))hit.setAttribute(name,value);
    hit.style.pointerEvents='all';hit.style.cursor='pointer';
    hit.addEventListener('click',touchBird);
    hit.addEventListener('keydown',e=>{
      if((e.key===' ' || e.key==='Enter') && !e.repeat){e.preventDefault();touchBird()}
    });
    controls.append(style,hit);
    room.addEventListener('click',e=>{
      if(!active() || e.target.closest('button,[role=button]'))return;
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(controls.getScreenCTM().inverse());
      for(const [x,y] of [[170,56],[246,100],[395,34],[482,12],[831,29],[989,18],[1060,46],[647,449],[375,415]]){
        if(Math.hypot(pt.x-x,pt.y-y)<44){blossom(x,y);break}
      }
    });
    room.append(canvas,controls);
    resume();
  }
  new MutationObserver(bind).observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['inert']});
  music?.addEventListener('volumechange',()=>{if(!canChirp())hush()});
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',resume);
  window.addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame);clearTimeout(stillTimer);hush();
    frame=0;last=0;featherAt=gestureAt=-Infinity;
  });
  window.addEventListener('pageshow',resume);
  bind();
})();
