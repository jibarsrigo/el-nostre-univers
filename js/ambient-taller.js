'use strict';

customElements.define('enu-ambient-taller', class extends HTMLElement {
  connectedCallback() {
    const room = this.parentElement, art = room.querySelector('img'), rings = room.querySelector('.hit-layer');
    const ns = 'http://www.w3.org/2000/svg';
    const life = new AbortController();
    const on = (el, type, fn, options) => el.addEventListener(type, fn, {...options, signal:life.signal});
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
    if (!c) return;
    this.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    canvas.setAttribute('aria-hidden','true');
    const controls = document.createElementNS(ns,'svg');
    controls.setAttribute('viewBox','0 0 1672 941');
    controls.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    this.append(canvas,controls);
    const targets = [
      ['wool-purple','M1411 685 C1403 634 1446 593 1497 594 C1553 595 1581 632 1581 663 C1554 667 1511 677 1493 728 C1462 735 1429 720 1411 685Z','Fes rodolar el cabdell violeta'],
      ['wool-blue','M1494 733 C1502 688 1541 660 1580 662 C1630 665 1650 701 1647 752 C1608 757 1541 751 1494 733Z','Fes rodolar el cabdell blau'],
      ['scissors','M551 757 Q566 735 613 744 L731 727 748 724 745 745 683 782 Q670 833 614 825 Q584 827 573 802 Q546 804 544 783Z','Fes anar les tisores'],
      ['paint-yellow','M363 674 Q395 665 429 672 L438 753 Q408 773 361 759Z','Fes botar una gota groga'],
      ['paint-blue','M432 649 Q454 643 476 654 L489 747 450 757 442 710Z','Fes botar una gota blava'],
      ['paint-pink','M491 661 Q539 655 569 676 L573 742 Q546 774 487 755Z','Fes botar una gota rosa'],
      ['flower','M235 429 L233 382 Q280 363 334 380 L319 485 248 484Z','Mou les fulles de la finestra'],
      ['doll','M1435 410 Q1416 362 1455 331 L1442 310 Q1478 300 1512 324 Q1552 303 1589 330 Q1620 363 1589 421 L1454 432Z','Saluda el peluix'],
      ['table','M585 701 L743 699 742 723 607 739 582 728Z M798 722 L865 719 882 743 838 758 800 749Z M760 833 L1045 823 1137 830 1100 860 845 866 760 852Z M1273 750 L1312 748 1365 775 1332 801 1262 813 1235 786Z','Fes aparèixer confeti damunt la taula']
    ];
    const paths = new Map(), started = new Map();
    const clamp = x => Math.max(0,Math.min(1,x));
    const wave = x => Math.sin(Math.PI*clamp(x));
    const phase = (t,id,seconds) => clamp((t-(started.get(id)??-1e4))/1000/seconds);
    function run(id,x,y) {
      if (!active()) return;
      started.set(id,performance.now());
      if (id==='table') confettiOrigin=[x??773,y??716];
      if (id==='scissors') sound();
      request();
    }
    for (const [id,d,label] of targets) {
      const button = document.createElementNS(ns,'path');
      button.setAttribute('d',d);button.setAttribute('fill','transparent');
      button.setAttribute('role','button');button.setAttribute('tabindex','0');
      button.setAttribute('aria-label',label);
      button.style.cssText='pointer-events:fill;cursor:pointer;touch-action:manipulation;outline:none';
      button.dataset.tallerFx=id;
      controls.append(button);
      paths.set(id,new Path2D(d));
      on(button,'focus',()=>{
        if(button.matches(':focus-visible')){button.setAttribute('stroke','#fff0ad');button.setAttribute('stroke-width','3');}
      });
      on(button,'blur',()=>button.removeAttribute('stroke'));
      on(button,'keydown', e => {
        if(e.repeat||!['Enter',' '].includes(e.key))return;
        e.preventDefault();run(id);
      });
    }
    let confettiOrigin=[773,716], audio, audioTimer, frame=0, last=0, contact;
    function closeAudio(){
      clearTimeout(audioTimer);
      if(audio){audio.close().catch(()=>{});audio=null;}
    }
    function sound(){
      const music=document.getElementById('music');
      if(!window.AudioContext||music?.muted||music?.volume===0||
          (typeof mapNatureOn!=='undefined'&&!mapNatureOn))return;
      try{
        closeAudio();audio=new AudioContext();audio.resume().catch(()=>{});
        const src=audio.createBufferSource(), gain=audio.createGain(), filter=audio.createBiquadFilter();
        src.buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.11),audio.sampleRate);
        const points=src.buffer.getChannelData(0);
        for(let i=0;i<points.length;i++)points[i]=(Math.random()*2-1)*Math.exp(-5*i/points.length);
        filter.type='bandpass';filter.frequency.value=2900;filter.Q.value=.8;
        gain.gain.value=.105;src.connect(filter);filter.connect(gain);gain.connect(audio.destination);
        src.start();audioTimer=setTimeout(closeAudio,440);
      }catch{closeAudio();}
    }
    function active(){
      return thisTaller.isConnected&&!document.hidden&&!thisTaller.closest('[inert]')&&
        !document.querySelector('dialog[open],#mussol-overlay:not([hidden])');
    }
    const thisTaller=this;
    function locate(e){
      const matrix=rings.getScreenCTM();
      return matrix&&new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    }
    function visibleRing(hit){
      return hit.nextElementSibling?.matches('.firefly')
        ? hit.nextElementSibling.querySelector('circle') : null;
    }
    function outerRadius(rim){
      const style=getComputedStyle(rim);
      return (parseFloat(style.r)||rim.r.baseVal.value) +
        (style.stroke==='none'?0:(parseFloat(style.strokeWidth)||0)/2);
    }
    function fitRings(){
      for(const hit of rings.querySelectorAll('circle.hit')){
        const rim=visibleRing(hit);
        if(!rim)continue;
        hit.setAttribute('cx',rim.cx.baseVal.value);
        hit.setAttribute('cy',rim.cy.baseVal.value);
        hit.setAttribute('r',outerRadius(rim));
        hit.style.pointerEvents='visibleFill';
      }
    }
    function onRing(hit,p){
      const rim=visibleRing(hit);
      return rim&&p&&Math.hypot(p.x-rim.cx.baseVal.value,p.y-rim.cy.baseVal.value)<=outerRadius(rim);
    }
    // Chromium can snap a near miss onto an interactive element. Respect the original contact.
    on(room,'pointerdown',e=>{contact=e.isPrimary&&e.button===0?e:null},{capture:true});
    on(room,'pointercancel',()=>{contact=null},{capture:true});
    on(room,'click',e=>{
      const start=contact??e;
      contact=null;
      const origin=locate(start);
      const ring=e.target.closest('circle.hit'), button=e.target.closest('[data-taller-fx]');
      if(!e.detail){
        if(button)run(button.dataset.tallerFx);
        return;
      }
      if(!origin||e.target.closest('.iv-room-actor'))return;
      const rawRing=[...rings.querySelectorAll('circle.hit')].find(el=>onRing(el,origin));
      if(ring&&ring===rawRing)return;
      if(ring||button){
        e.stopPropagation();
        e.preventDefault();
      }
      if(rawRing){
        rawRing.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        return;
      }
      c.save();c.resetTransform();
      const effect=[...paths].find(([,shape])=>c.isPointInPath(shape,origin.x,origin.y));
      c.restore();
      if(effect)run(effect[0],origin.x,origin.y);
    },{capture:true});
    function glow(x,y,r,colour,a){
      if(a<=.005)return;
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+colour+','+a+')');
      g.addColorStop(1,'rgba('+colour+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function star(x,y,r,colour){
      c.beginPath();
      for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?r*.25:r;c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));}
      c.closePath();c.fillStyle=colour;c.fill();
    }
    function patch(shape,x,y,angle,dx=0,dy=0){
      c.save();c.translate(x+dx,y+dy);c.rotate(angle);c.translate(-x,-y);
      c.clip(shape);c.drawImage(art,0,0,1672,941);c.restore();
    }
    const woolPositions=[['wool-purple',1495,664,72,61],['wool-blue',1572,711,68,42]];
    const upper=new Path2D('M549 768 Q560 747 588 743 Q617 741 633 751 L673 746 L696 738 L746 729 Q746 737 738 741 L696 763 L651 768 Q621 783 587 795 Q549 802 549 778Z');
    const lower=new Path2D('M577 792 Q594 776 633 768 L677 756 Q712 742 747 728 L747 738 706 762 677 776 Q682 804 650 818 Q611 837 588 821 Q570 812 577 792Z');
    const sprig=new Path2D('M276 424 Q239 399 244 385 Q260 375 276 404 Q267 382 279 375 Q291 366 304 379 Q306 389 294 408 Q316 387 321 392 Q324 411 288 430Z');
    const dollEar=new Path2D('M1490 337 Q1460 320 1458 310 L1468 292 1474 309 1487 317 1480 299 1486 294 1495 321 1507 330Z');
    const paint=[['paint-yellow',400,686,'#ffd23e'],['paint-blue',455,665,'#61c3fd'],['paint-pink',531,674,'#ff77bf']];
    const sparkles=[[767,142],[845,134],[921,143],[1067,151],[1111,179],[1160,138],[579,687]];
    const jarReflections=[
      [1090,264,13,35,.18,'255,221,158'],
      [1175,266,16,42,.53,'255,232,146'],
      [1516,178,15,37,.79,'255,223,246'],
      [1431,228,12,25,.15,'255,220,122'],
      [936,369,12,28,.46,'255,236,147']
    ];
    function daylight(t){
      // Dust drifts through the window light and disappears as it leaves the beam.
      for(let i=0;i<28;i++){
        const phase=(t*(.09+i%3*.02)+i*.38197)%1;
        const x=147+phase*587+15*Math.sin(t*.8+i);
        const y=170+phase*393+((i*37)%140)-60+19*Math.sin(t*.56+i);
        const strength=Math.sin(Math.PI*phase)**1.6;
        c.fillStyle='rgba(255,244,206,'+(.74*strength)+')';
        c.beginPath();c.arc(x,y,.8+i%4*.53,0,Math.PI*2);c.fill();
        if(i%5===0)glow(x,y,9,'255,230,174',strength*.38);
      }
    }
    function reflections(t){
      for(const [x,y,rx,ry,offset,color] of jarReflections){
        const p=(t*.33+offset)%1;
        const opacity=Math.sin(Math.PI*p)**3;
        c.strokeStyle='rgba('+color+','+opacity*.92+')';
        c.lineWidth=2.2;
        c.lineCap='round';
        c.beginPath();
        c.ellipse(x,y,rx,ry,.13,Math.PI*(.76+p*.23),Math.PI*(.88+p*.23));
        c.stroke();
        glow(x+rx*.2,y+ry*.73,21,color,opacity*.31);
      }
    }
    function paintFrame(now){
      c.clearRect(0,0,1672,941);
      const t=reduce.matches?0:now/1000;
      const light=.23+.065*Math.sin(t*2.7)+.035*Math.sin(t*4.4);
      glow(846,190,135,'255,200,76',light);
      c.save();c.translate(835,718);c.scale(1,.34);glow(0,0,320,'255,190,61',light*.56);c.restore();
      sparkles.forEach(([x,y],i)=>{
        const strength=reduce.matches?.29:Math.pow(Math.max(0,Math.sin(t*1.65-i*.73)),5);
        glow(x,y,24,'255,225,129',strength*.65);
        if(strength>.18){c.globalAlpha=strength;star(x,y,4+10*strength,'#fff2bd');c.globalAlpha=1;}
      });
      if(!reduce.matches){daylight(t);reflections(t);}
      const auto=(t%17)/17;
      for(const [id,x,y,rx,ry] of woolPositions){
        const q=phase(now,id,1);
        if(q<1&&!reduce.matches&&art.complete&&art.naturalWidth){
          c.save();c.beginPath();c.ellipse(x,y,rx*.83,ry*.85,0,0,Math.PI*2);c.clip();
          patch(paths.get(id),x,y,.17*Math.sin(2*Math.PI*q)*wave(q));c.restore();
        }
        glow(x,y,89,'255,226,160',.22*wave(q));
      }
      const snip=phase(now,'scissors',.82);
      if(snip<1){
        const strength=wave(snip);
        if(!reduce.matches&&art.complete&&art.naturalWidth){
          c.save();c.clip(upper);c.drawImage(art,550,829,210,26,545,724,206,113);c.restore();
          c.save();c.clip(lower);c.drawImage(art,550,829,210,26,545,724,206,113);c.restore();
          patch(upper,680,760,.145*strength);
          patch(lower,680,760,-.145*strength);
        }
        c.globalAlpha=strength;star(751,731,8,'#fff6bd');c.globalAlpha=1;
      }
      for(const [id,x,y,colour] of paint){
        const q=phase(now,id,1.1);if(q>=1)continue;
        c.save();c.globalAlpha=wave(q);
        for(let i=0;i<4;i++){
          const px=x+(reduce.matches?i*7:(i-1.6)*26*q),py=y-17-(reduce.matches?0:(44-i*8)*wave(q));
          c.beginPath();c.ellipse(px,py,i===0?9:4,i===0?13:5,.32,0,Math.PI*2);
          c.fillStyle=colour;c.fill();glow(px-3,py-3,5,'255,255,255',.8);
        }
        c.restore();
      }
      const breeze=phase(now,'flower',2.45), sway=reduce.matches?0:.1*Math.sin(t*2.1)+.22*Math.sin(breeze*8)*wave(breeze);
      if(!reduce.matches&&art.complete&&art.naturalWidth)patch(sprig,280,427,sway);
      for(let i=0;i<4;i++){
        const q=clamp(breeze-i*.09);if(breeze>=1||q<=0)continue;
        c.save();c.globalAlpha=wave(q);c.translate(290+i*11+(reduce.matches?0:q*51),390+(reduce.matches?0:q*90));
        if(!reduce.matches)c.rotate(q*5+i);c.beginPath();c.ellipse(0,0,8,4,0,0,Math.PI*2);
        c.fillStyle=['#fff2c2','#f7adc9','#ffe38a','#f7c4c0'][i];c.fill();c.restore();
      }
      const tap=phase(now,'doll',1.45), react=tap<1?wave(tap):!reduce.matches&&auto>.37&&auto<.43?wave((auto-.37)/.06)*.58:0;
      if(react>0){
        if(!reduce.matches&&art.complete&&art.naturalWidth)patch(dollEar,1500,337,-.13*react*Math.sin(t*15));
        glow(1475,390,19,'255,136,129',react*.61);glow(1545,391,21,'255,136,129',react*.61);
        c.globalAlpha=react;star(1576,351,10,'#ffe5ae');c.globalAlpha=1;
      }
      const cloud=phase(now,'table',2);
      if(cloud<1){
        const colours=['#ff8fd1','#fff297','#aee8ff','#bfa0ff','#99e6be'];
        for(let i=0;i<18;i++){
          const angle=i*2.399,dist=reduce.matches?22+i%5*7:Math.sqrt(cloud)*(37+i%7*17);
          const x=confettiOrigin[0]+Math.cos(angle)*dist,y=confettiOrigin[1]+Math.sin(angle)*dist*.7-(reduce.matches?0:75*wave(cloud));
          c.save();c.translate(x,y);if(!reduce.matches)c.rotate(i+cloud*4);
          c.scale(1.17,1.17);c.globalAlpha=Math.min(1,cloud*8)*(1-cloud**2);c.fillStyle=colours[i%5];
          if(i%4===0)star(0,0,8,colours[i%5]);
          if(i%4===1){c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-18,-5,-6,-12,0,-5);c.bezierCurveTo(6,-12,18,-5,0,8);c.fill();}
          if(i%4===2){for(let j=0;j<5;j++){c.beginPath();c.arc(5*Math.cos(j*1.257),5*Math.sin(j*1.257),3.7,0,Math.PI*2);c.fill();}c.fillStyle='#ffed9d';c.fillRect(-2,-2,4,4);}
          if(i%4===3){for(const side of [-1,1]){c.beginPath();c.ellipse(side*4,-1,4,6,side*.4,0,Math.PI*2);c.fill();}}
          c.restore();
        }
      }
    }
    function request(){if(!frame&&active())frame=requestAnimationFrame(tick);}
    function tick(now){
      frame=0;
      if(now-last>=29){paintFrame(now);last=now;}
      if(!reduce.matches||[...started.values()].some(t=>now-t<2500))request();
    }
    function fit(){
      const k=Math.min(1,room.clientWidth*devicePixelRatio/1672);
      if(!k)return;
      canvas.width=Math.round(1672*k);canvas.height=Math.round(941*k);
      c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);
      paintFrame(performance.now());
    }
    function refresh(){
      cancelAnimationFrame(frame);frame=0;
      if(active()){paintFrame(performance.now());request();}
      else closeAudio();
    }
    const resize=new ResizeObserver(()=>{fitRings();fit();});resize.observe(room);fitRings();fit();
    const observer=new MutationObserver(refresh);
    for(const node of [room.closest('.world'),room.closest('#app')]){
      if(node)observer.observe(node,{attributes:true,attributeFilter:['inert','hidden']});
    }
    on(document,'visibilitychange',refresh);on(window,'pagehide',closeAudio);
    on(reduce,'change',refresh);on(art,'load',refresh);
    this.dispose=()=>{life.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);closeAudio();};
    request();
  }
  disconnectedCallback(){this.dispose?.();}
});
