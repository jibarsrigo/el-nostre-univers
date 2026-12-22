'use strict';
(()=>{
 const view=document.querySelector('#pondView'), scene=document.querySelector('#pondScene');
 const animal=document.querySelector('#pondAnimal'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI,min,max,hypot}=Math;
 // Match the visible travel ring including its outer stroke, even when selected.
 const map=document.querySelector('#map');
 let spot=map.querySelector('[data-zone="bassa"]');
 function fitRing(){
  if(!spot)return;
  const hit=spot.querySelector('.hot'),rim=getComputedStyle(spot.querySelector('.ring'));
  if(map.dataset.mode==='travel'){
   hit.style.r=(parseFloat(rim.r)+parseFloat(rim.strokeWidth)/2)+'px';
   hit.style.pointerEvents='fill';
  }else{hit.style.removeProperty('r');hit.style.removeProperty('pointer-events')}
 }
 function watchSpot(){
  spot=map.querySelector('[data-zone="bassa"]');
  if(!spot)return;
  const observer=new MutationObserver(fitRing);
  observer.observe(map,{attributes:true,attributeFilter:['data-mode']});
  observer.observe(spot,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',fitRing);fitRing();
 }
 if(spot)watchSpot();
 else{
  const loaded=new MutationObserver(()=>{if(map.querySelector('[data-zone="bassa"]')){loaded.disconnect();watchSpot()}});
  loaded.observe(map,{subtree:true,childList:true});
 }
 const ns=view.namespaceURI, layer=document.createElementNS(ns,'foreignObject');
 layer.setAttribute('width',1600);layer.setAttribute('height',900);
 layer.setAttribute('aria-hidden',true);layer.style.pointerEvents='none';
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
 canvas.width=1600;canvas.height=900;canvas.style.display='block';
 layer.append(canvas);animal.after(layer);
 c.scale(1/.7,1/.7);
 const art=new Image(),fish=new Image(),fly=new Image();
 const water=new Path2D('M82 287 L346 236 L955 238 L1026 297 L964 384 Q612 394 582 509 L282 539 L185 490 L338 434 L331 385 L235 387 L266 320 L90 309Z');
 const fall=new Path2D('M976 85 Q863 72 850 124 L821 244 L930 252 Q946 113 976 85Z');
 const patches=[
 ['M33 416 Q50 394 75 396 L93 381 L121 397 L167 421 L124 447 L60 446Z',100,443],
 ['M182 427 Q185 394 270 399 Q324 400 327 428 Q312 454 206 444Z',249,425],
 ['M76 332 L90 306 L115 300 L147 316 L161 330 L126 344 L93 342Z',111,343],
 ['M42 300 L70 146 L71 131 L91 127 L95 140 L71 204Z',46,290],
 ['M59 294 L91 202 L100 189 L114 189 L112 210 L85 242Z',60,285],
 ['M983 386 L985 356 L1003 327 L1038 350 L1054 367 L1033 379 L1024 420Z',1020,418]
 ].map(([d,x,y])=>[new Path2D(d),x,y]);
 let t=0,last=0,frame=0,dart=-10,targetX=0,targetY=0;
 const waves=[],school=[{x:352,y:299,v:42},{x:725,y:345,v:-54},{x:385,y:469,v:37}];
 const ready=img=>img.complete&&img.naturalWidth;
 function ripple(x,y){if(waves.length>=9)waves.shift();waves.push({x,y,start:t})}
 function river(){
  c.save();c.clip(fall);
  for(let i=0;i<50;i++){
   const k=(i*19%51)/51,p=(t*(.82+.13*(i%4))+i*.618)%1;
   const x=915+k*65-58*Math.sqrt(p)-p*(35-40*k),y=85+165*p*p;
   c.strokeStyle='rgba(225,252,255,'+(.82*sin(PI*p))+')';c.lineWidth=1+i%4;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-7,y+6*p,x-10,y+38*p);c.stroke();
  }
  c.restore();
  for(let i=0;i<65;i++){
   const p=(t*1.7+i*.41)%1;
   c.fillStyle='rgba(238,254,255,'+(1-p)+')';c.beginPath();
   c.arc(814+i*31%132+p*(i%2?18:-18),252+i%9-4*p*(1-p)*(8+i%22),.6+i%3,0,PI*2);c.fill();
  }
 }
 function pond(dt){
  c.save();c.clip(water);
  if(ready(fish)&&view.dataset.stage==='3'&&view.dataset.phase!=='observe'){
   school.forEach((f,i)=>{
    const y=f.y+12*sin(t*1.5+i), x=f.x;
    f.x+=dt*f.v*(1+2.7*max(0,f.until-t||0));
    if(f.x>1080||f.x<110){f.v*=-1;f.x=max(110,min(f.x,1080))}
    const opacity=min(1,(x-110)/130,(1080-x)/180);
    c.save();c.translate(x,y);c.scale(Math.sign(f.v),1);c.rotate(.12*cos(t*1.5+i));
    c.globalAlpha=.72*max(0,opacity);
    const size=63+i*7;
    for(let n=0;n<16;n++){
     const w=fish.naturalWidth/16;
     c.drawImage(fish,n*w,0,w,fish.naturalHeight,(n/16-.5)*size,-size/2+sin(t*8+n*.26)*4*(1-n/16)**3,size/16+.5,size);
    }
    c.restore();
   });
  }
  for(let i=0;i<107;i++){
   const x=108+i*73%894+12*sin(t+i),y=243+i*47%290+2*cos(t+i);
   c.fillStyle='rgba(205,255,248,'+(.49*max(0,sin(t*2+i*31)))+')';
   c.beginPath();c.ellipse(x,y,4+i%14,.55+i%2*.5,0,0,PI*2);c.fill();
  }
  for(let i=waves.length-1;i>=0;i--){
   const w=waves[i],age=t-w.start;
   if(age>1.8){waves.splice(i,1);continue}
   for(let j=0;j<3;j++){
    const p=(age-j*.18)/1.44;if(p<=0||p>=1)continue;
    c.lineWidth=2.6-p;c.strokeStyle='rgba(218,255,255,'+(1-p)+')';c.beginPath();
    c.ellipse(w.x,w.y,108*p,32*p,0,0,PI*2);c.stroke();
   }
  }
  c.restore();
 }
 function dragon(){
  const p=max(0,1-(t-dart)/1.9);
  const x=333+151*sin(t*.48)+144*(1-p)*p*4,y=225+48*sin(t*.96)+6*sin(t*4)-85*sin(p*PI);
  targetX=x;targetY=y;
  if(!ready(fly))return;
  c.save();c.translate(x,y);c.rotate(.22*sin(t*3));
  c.scale(1,.91+.09*sin(t*34));c.drawImage(fly,-38,-38,76,76);c.restore();
 }
 function breathe(){
  if(view.dataset.stage!=='3'||view.dataset.asset!=='original'||animal.getAnimations().length){
   animal.style.scale='';return;
  }
  animal.style.scale='1 '+(1+.021*sin(t*3));
  if(t%5.1>4.93){
   for(const [x,y,r] of [[868,390,10],[900,381,6]]){
    c.fillStyle='#a9971f';c.beginPath();c.ellipse(x,y,r+1,r,0,0,PI*2);c.fill();
    c.strokeStyle='#4b3719';c.lineWidth=2;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+r*.65,x+r,y);c.stroke();
   }
  }
 }
 function tick(now){
  frame=0;if(scene.hidden||document.hidden||reduce.matches)return;
  if(now-last>=32){
   const dt=last?min(.08,(now-last)/1000):0;t+=dt;last=now;
   c.clearRect(0,0,1120,630);
   river();pond(dt);
   if(ready(art))patches.forEach(([path,x,y],i)=>{
    c.save();c.clip(path);c.translate(x,y);c.rotate((i<3?.028:.049)*sin(t*1.67+i));
    c.translate(-x,-y+(i<3?2.6*sin(t*2+i):0));c.drawImage(art,0,0,1120,630);c.restore();
   });
   dragon();breathe();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;waves.length=0;animal.style.scale='';c.clearRect(0,0,1120,630);
  if(scene.hidden||document.hidden||reduce.matches)return;
  if(!art.src){
   art.src=document.querySelector('#pondBase').href.baseVal;
   fish.src='imagenes/mirador-bosc/mirador-peix.webp';
   fly.src='imagenes/mirador-bosc/mirador-libellula.webp';
  }
  frame=requestAnimationFrame(tick);
 }
 view.addEventListener('pointerdown',e=>{
  if(e.target.id==='pondHit'||reduce.matches||!e.isPrimary)return;
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(view.getScreenCTM().inverse());
  const x=pt.x*.7,y=pt.y*.7;
  if(hypot(x-targetX,y-targetY)<39){dart=t;return}
  if(!c.isPointInPath(water,pt.x,pt.y))return;
  ripple(x,y);
  for(const f of school)if(hypot(f.x-x,f.y-y)<152)f.until=t+1.1;
 });
 new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['hidden']});
 reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
 sync();
})();
