'use strict';
(()=>{
 const view=document.querySelector('#gardenView'),scene=document.querySelector('#gardenScene');
 const dialog=document.querySelector('#harvestDialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI,min,max,hypot}=Math;
 // Match the visible travel ring including its outer stroke, even when selected.
 const map=document.querySelector('#map');
 let spot=map.querySelector('[data-zone="jardi"]');
 function fitRing(){
  if(!spot)return;
  const hit=spot.querySelector('.hot'),rim=getComputedStyle(spot.querySelector('.ring'));
  if(map.dataset.mode==='travel'){
   hit.style.r=(parseFloat(rim.r)+parseFloat(rim.strokeWidth)/2)+'px';
   hit.style.pointerEvents='visibleFill';
  }else{hit.style.removeProperty('r');hit.style.removeProperty('pointer-events')}
 }
 function watchSpot(){
  spot=map.querySelector('[data-zone="jardi"]');
  if(!spot)return;
  const observer=new MutationObserver(fitRing);
  observer.observe(map,{attributes:true,attributeFilter:['data-mode']});
  observer.observe(spot,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',fitRing);fitRing();
 }
 if(spot)watchSpot();
 else{
  const loaded=new MutationObserver(()=>{if(map.querySelector('[data-zone="jardi"]')){loaded.disconnect();watchSpot()}});
  loaded.observe(map,{subtree:true,childList:true});
 }
 const ns=view.namespaceURI, layer=document.createElementNS(ns,'foreignObject');
 layer.setAttribute('width',1600);layer.setAttribute('height',900);
 layer.setAttribute('aria-hidden',true);layer.style.pointerEvents='none';
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
 canvas.width=1600;canvas.height=900;canvas.style.display='block';
 layer.append(canvas);document.querySelector('#gardenInsect').after(layer);
 c.scale(1/.7,1/.7);
 const art=new Image(), petals=[], sprays=[], rings=[];
 const blossoms=[[36,203],[95,105],[161,66],[232,53],[295,114],[366,234],[346,330],[382,367],[326,429],[71,260],[68,358],[76,417]];
 const stream=new Path2D('M927 133 Q904 153 962 165 Q1026 192 936 236 Q900 247 922 270 L883 260 Q880 242 936 224 Q1000 190 940 170 Q880 146 927 133Z');
 const flow=document.createElementNS(ns,'path');
 flow.setAttribute('d','M932 134 C879 161 1000 164 980 201 S895 234 909 265');
 const length=flow.getTotalLength();
 const lavender=[395,446,493,563,615,656].map((x,i)=>{
  const y=[65,32,28,17,14,30][i];
  return {x,y,path:new Path2D('M'+(x-12)+' '+(y+70)+' l5 -63 q6 -18 13 0 l9 59Z')};
 });
 let frame=0,t=0,last=0,beeX=0,beeY=0,origin=[36,203],to=1,depart=1.6;
 const stops=[0,5,2,7,1,6,3,9,4,10];
 function lift(){
  origin=[beeX,beeY+26];to=(to+1)%stops.length;depart=t;
 }
 function oval(x,y,w,h,color,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=color;c.fill();
 }
 function bee(){
  const p=min(1,max(0,(t-depart)/2.7)),s=p*p*(3-2*p);
  const [x,y]=origin,[u,v]=blossoms[stops[to]];
  beeX=x+(u-x)*s+8*sin(t*3);beeY=max(29,y+(v-y)*s-26-68*sin(PI*p)+5*cos(t*4));
  c.save();c.translate(beeX,beeY);c.scale(x>u?-1:1,1);c.rotate(.17*cos(t*4));
  for(let i=0;i<2;i++){
   oval(-7+i*9,-11,6,11+3*sin(t*38),'rgba(222,249,255,.82)',i?.44:-.78);
   c.strokeStyle='#fff9de';c.lineWidth=1.2;c.stroke();
  }
  const gold=c.createRadialGradient(-7,-5,1,-5,0,15);
  gold.addColorStop(0,'#fff78b');gold.addColorStop(.55,'#ffb216');gold.addColorStop(1,'#aa4509');
  oval(-4,1,14,10,gold);c.strokeStyle='#5e3015';c.lineWidth=1.3;c.stroke();
  c.save();c.clip();c.lineWidth=4;
  for(const a of [-12,-3]){
   c.beginPath();c.moveTo(a,-10);c.quadraticCurveTo(a-5,0,a+2,12);c.stroke();
  }
  c.restore();
  oval(9,0,9,9,'#522814');oval(11,2,7,6,'#ffbd42');
  oval(12,0,2.7,3.8,'#25161a');oval(13,-1,1,1.3,'white');
  oval(8,4,2.1,1.5,'#ff7338');
  for(const a of [7,13]){
   c.beginPath();c.moveTo(a,-6);c.quadraticCurveTo(a,-14,a+5,-13);c.stroke();
   oval(a+5,-13,1.6,1.6,'#492516');
  }
  c.restore();
  if(t>depart+5.6)lift();
 }
 function water(){
  c.save();c.clip(stream);
  for(let i=0;i<34;i++){
   const k=(i*.382+t*.64)%1;
   const a=flow.getPointAtLength(length*k),b=flow.getPointAtLength(length*k+9);
   c.beginPath();c.moveTo(a.x+i%9-4,a.y+i%13-6);c.lineTo(b.x+i%9-4,b.y+i%13-6);
   c.lineWidth=.9+i%3*.44;c.strokeStyle='rgba(233,255,255,'+(.78*sin(k*PI))+')';c.stroke();
  }
  for(const r of rings){
   const p=t-r.t;c.strokeStyle='rgba(255,255,255,'+max(0,1-p)+')';c.lineWidth=2;
   c.beginPath();c.ellipse(r.x,r.y,2+26*p,2+16*p,0,0,2*PI);c.stroke();
  }
  c.restore();
  while(rings.length&&t-rings[0].t>1)rings.shift();
  for(let i=0;i<14;i++){
   const p=(t*2+i*.316)%1;
   oval(905+i%8*3,259+i%4-32*p*(1-p),1.6-p,1.9-p,'rgba(233,255,255,.86)');
  }
 }
 function flowers(x,y){
  if(petals.length>23)return;
  for(let i=0;i<7;i++)petals.push({x,y,k:Math.random()*6,start:t+i*.055});
 }
 function wind(){
  if(art.naturalWidth)for(const {x,y,path} of lavender){
   c.save();c.clip(path);c.translate(x,y+70);c.rotate(.065*sin(2*t+x*.018));
   c.translate(-x,-y-70);c.drawImage(art,0,0,1120,630);c.restore();
  }
  for(let i=petals.length-1;i>=0;i--){
   const {x,y,k,start}=petals[i],p=(t-start)/3.3;
   if(p<0)continue;
   if(p>1){petals.splice(i,1);continue}
   c.save();c.translate(x+(k-2)*24*p+32*sin(k+p*10)*sin(PI*p),y+200*p-13*sin(PI*p*2));
   c.rotate(k+5*p);c.scale(.4+.6*Math.abs(cos(7*p+k)),1);
   c.globalAlpha=min(1,10*p,5*(1-p));
   const g=c.createLinearGradient(0,-9,0,8);
   g.addColorStop(0,'#fff6ee');g.addColorStop(.45,'#ff98ba');g.addColorStop(1,'#d82064');
   c.fillStyle=g;c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-11,1,-7,-13,0,-7);
   c.bezierCurveTo(8,-13,11,0,0,8);c.fill();c.restore();
  }
 }
 // Trace the watering can in the background, leaving both handle openings clear.
 const canArt=new Path2D('M815 385 Q810 374 825 361 Q846 342 848 364 L845 377 L877 393 L875 370 Q875 360 895 357 Q899 322 922 322 Q947 322 951 361 Q981 345 993 377 Q997 400 964 429 L964 449 Q934 470 866 452 L870 435 L830 388Z M902 357 Q921 351 942 357 Q921 301 902 357Z M955 369 Q981 356 985 381 Q985 401 962 418Z');
 function shower(){
  for(let i=sprays.length-1;i>=0;i--){
   const {x,y,start,mx,my,first}=sprays[i],age=t-start;
   if(first&&art.naturalWidth&&age<1.24){
    const show=min(1,age*10,(1.24-age)*4);
    c.save();c.globalAlpha=show;c.translate(mx,my);
    c.rotate(-.97*show);c.scale(.54,.54);c.translate(-826,-382);
    c.clip(canArt,'evenodd');c.drawImage(art,0,0,1120,630);c.restore();
   }
   if(age>1.8){sprays.splice(i,1);continue}
   for(let j=0;j<28;j++){
    const p=(age-j*.032)/.71;if(p<0||p>1)continue;
    const dx=((j*19)%57)-28;
    const a=mx+(x+dx-mx)*p,b=my+(y-my)*p*p;
    oval(a,b,2,4,'#67cbee',-.46);oval(a-.6,b-1,1,2,'#efffff',-.46);
    if(p>.85)oval(a,b,7*(p-.85)*6,1.2,'#c7ffff');
   }
  }
 }
 const drops=document.querySelector('#hortDrops');
 new MutationObserver(()=>{
  if(!active()||drops.getAttribute('visibility')!=='visible')return;
  const a0=drops.children[1]?.getPointAtLength(0);
  if(!a0)return;
  const mx=a0.x*.7-12,my=a0.y*.7-43;
  for(let i=1;i<drops.children.length;i+=3){
   const a=drops.children[i].getPointAtLength(0);
   sprays.push({x:a.x*.7,y:(a.y+48)*.7,start:t,mx,my,first:i===1});
  }
 }).observe(drops,{childList:true});
 function active(){return !scene.hidden&&!dialog.open&&!document.hidden&&!reduce.matches}
 function tick(now){
  if(!active())return;
  if(now-last>32){
   t+=last?min(.09,(now-last)/1000):0;last=now;
   c.clearRect(0,0,1120,630);water();wind();shower();bee();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  petals.length=sprays.length=rings.length=0;c.clearRect(0,0,1120,630);
  if(!active())return;
  if(!art.src)art.src=document.querySelector('#gardenBase').href.baseVal;
  frame=requestAnimationFrame(tick);
 }
 view.addEventListener('pointerdown',e=>{
  if(!active()||!e.isPrimary||e.target.closest('[role=button]'))return;
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(view.getScreenCTM().inverse());
  const x=pt.x*.7,y=pt.y*.7;
  if(hypot(x-beeX,y-beeY)<31){
   flowers(beeX,beeY);
   lift();
   return;
  }
  if(c.isPointInPath(stream,pt.x,pt.y)){
   if(rings.length<7)rings.push({x,y,t});return;
  }
  for(const [a,b] of blossoms)if(hypot(x-a,y-b)<30){flowers(a,b);break}
 });
 const watcher=new MutationObserver(sync);
 for(const el of [scene,dialog])watcher.observe(el,{attributes:true,attributeFilter:['hidden','open']});
 reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
 sync();
})();
