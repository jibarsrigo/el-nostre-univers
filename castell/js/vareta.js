/* Escola d'encanteris · un sol escenari per al llibre i la pràctica.
   Les coordenades del llenç són locals, en unitats d'una sala de 500 d'alçada.
   L'estat d'aprenentatge i la validació del gest queden a càrrec de cada joc. */
(() => {
'use strict';
const {sin,cos,PI,min,max,abs}=Math, tau=2*PI;
const clamp=t=>max(0,min(1,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
const ramp=(t,start,dur)=>smooth((t-start)/dur);
const seed=i=>{const a=sin(i*17.53+1.27)*8391.369;return a-Math.floor(a)};
const mix=(x,y,t)=>x+(y-x)*t;
const gold='#ffc751',blue='#71ddff',pink='#ff8ccc',red='#ff445b',ice='#c9faff';
const colors={llum:gold,alohomora:'#ffe598',vola:'#dca1ff',accio:'#ffb45c',gel:blue,
 patronum:'#9beaff',protego:'#74dcff',expelliarmus:red,stupefy:'#ff7559',riddikulus:pink,obliviate:'#ccaeff'};
const art={bag:'practica-accio-bossa',flake:'practica-gel-floc',wand:'castell-vareta',
 gem0:'practica-accio-cristall-lila',gem1:'practica-accio-cristall-blau',gem2:'practica-accio-cristall-or',
 star:'laboratori-estrella',feather:'laboratori-ploma'};
const cache=new Map();
function picture(name){
 if(!cache.has(name)){
  const im=new Image();
  im.src='imagenes/'+(art[name]||'castell-result-'+name)+'.webp';
  cache.set(name,im);
 }
 return cache.get(name);
}
function surface(cls){
 const e=document.createElement('canvas');
 e.className=cls;e.setAttribute('aria-hidden','true');
 return e;
}
// Petites textures radials compartides. No es creen ombres ni filtres per partícula.
const lights=new Map();
function radiance(color){
 if(lights.has(color))return lights.get(color);
 const a=document.createElement('canvas');a.width=a.height=128;
 const g=a.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,color);gr.addColorStop(.24,color+'9c');gr.addColorStop(.62,color+'32');gr.addColorStop(1,color+'00');
 g.fillStyle=gr;g.fillRect(0,0,128,128);lights.set(color,a);return a;
}
function mount(host,id,already,bind){
 if(!host||!colors[id])return;
 const free=host.classList.contains('prop'),parent=free?host.parentElement:host.closest('.cm-content');
 const scene=surface('vr-scene'),arc=surface('vr-flight');
 const ctx=scene.getContext('2d'),beam=arc.getContext('2d');
 if(!ctx||!beam)return;
 const tint=colors[id],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const again=document.createElement('button');
 again.type='button';again.className='vr-again';again.hidden=!already;
 again.setAttribute('aria-label','TORNA A VEURE LA MÀGIA');
 again.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 14a10 10 0 1 1 2 9M6 6v9h9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 12l7 4-7 4z" fill="currentColor"/></svg>';
 host.prepend(scene);parent.append(arc);(free?parent:host).append(again);
 let c=ctx,W=800,X=400,H=500,age=0,time=-1,power=0,pointer=null,progress=0,flight=null;
 let start=null,last=0,raf=0,ended=false,dead=false,played=already,travel=.53,turn=0;
 const born=performance.now(),scaleLimit=free?1120:900;
 const need=[id,...({accio:['bag','gem0','gem1','gem2'],gel:['gem0','flake'],expelliarmus:['wand'],protego:['star'],obliviate:['feather','star','gem0','flake']}[id]||[])];
 const watch=new ResizeObserver(()=>{size();wake()});
 const observe=new MutationObserver(()=>{if(!host.isConnected||!scene.isConnected)dispose()});
 function size(){
  const b=scene.getBoundingClientRect();
  if(!b.width||!b.height)return;
  W=H*b.width/b.height;X=W*(free?.5:.43);
  const px=min(1.65,max(1.15,window.devicePixelRatio||1),scaleLimit/b.width);
  scene.width=Math.round(b.width*px);scene.height=Math.round(b.height*px);
  ctx.setTransform(scene.width/W,0,0,scene.height/H,0,0);
  ctx.lineCap=ctx.lineJoin='round';
  if(flight)prepareFlight();
 }
 function glow(x,y,r,col=tint,opacity=1,ry=r){
  if(opacity<=0||r<=0||ry<=0)return;
  c.save();c.globalAlpha*=clamp(opacity);c.globalCompositeOperation='lighter';
  c.drawImage(radiance(col),x-r,y-ry,r*2,ry*2);c.restore();
 }
 function ellipse(x,y,rx,ry,col,opacity=1,width=0){
  if(opacity<=0||rx<=0||ry<=0)return;
  c.save();c.globalAlpha*=clamp(opacity);c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}c.restore();
 }
 function line(points,col,width,opacity=1){
  if(opacity<=0||points.length<2)return;
  c.save();c.globalAlpha*=clamp(opacity);c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
  c.strokeStyle=col;c.lineWidth=width;c.stroke();c.restore();
 }
 function spark(x,y,r,col='#fff6d8',opacity=1,angle=0){
  if(opacity<=0||r<=0)return;
  c.save();c.globalAlpha*=clamp(opacity);c.translate(x,y);c.rotate(angle);
  c.fillStyle=col;c.beginPath();c.moveTo(0,-r*1.35);
  for(let j=0;j<4;j++){c.quadraticCurveTo(0,0,r*(j%2?1.35:1),0);c.rotate(PI/2)}
  c.fill();c.restore();
 }
 function sprite(name,x,y,width,angle=0,opacity=1,scaleY=1){
  const im=picture(name);
  if(!im.naturalWidth||opacity<=0||width<=0)return;
  const h=width*im.naturalHeight/im.naturalWidth;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(1,scaleY);
  c.globalAlpha*=clamp(opacity);c.drawImage(im,-width/2,-h/2,width,h);c.restore();
 }
 function scatter(x,y,t,col=tint,count=28,reach=190,gravity=80){
  if(t<=0||t>=1.55)return;
  for(let i=0;i<count;i++){
   const u=t/(.65+seed(i+2)*.9);if(u>1)continue;
   const a=tau*seed(43+i),r=reach*(.25+.75*seed(i))*(1-(1-u)**2);
   const px=x+r*cos(a),py=y+r*sin(a)+gravity*u*u,f=1-u*u;
   line([[px-11*(1-u)*cos(a),py-11*(1-u)*sin(a)],[px,py]],col,1.8,f);
   glow(px,py,11,col,.6*f);spark(px,py,(i%4?3:8)*f,'#fffbe9',f,a+t*3);
  }
 }
 function helix(t,x,y,rise,radius,col,front,phase=0){
  const chain=[];let segment=[];
  for(let j=0;j<=60;j++){
   const u=clamp(t-j*.009),ang=phase+u*12.7;
   const r=radius*(.6+.4*sin(u*PI));
   const a=[x+cos(ang)*r,y-rise*u+sin(ang)*r*.23];
   if((sin(ang)>0)===front){segment.push(a);if(!j){glow(...a,29,col,.88);spark(...a,13)}}
   else if(segment.length){chain.push(segment);segment=[]}
  }
  chain.push(segment);
  for(const s of chain){line(s,col,12,.13);line(s,col,4,.65);line(s,'#fffef2',1.45)}
 }
 function ground(){
  const bright=.24+.39*power+.25*progress;
  glow(X,260,345,tint,bright*.65);glow(X,399,308,tint,bright,63);
  ellipse(X,400,199,35,'#130d24',.45);
  for(const r of [176,187,209])ellipse(X,400,r,r*.18,tint,bright,1.7);
  for(let j=0;j<28;j++){
   const a=tau*j/28+age*.11;
   const x=X+198*cos(a),y=400+35*sin(a);
   if(j%4===0)spark(x,y,5,tint,bright);
   else line([[x,y],[x+5*cos(a),y+sin(a)]],tint,2,bright);
  }
  for(let i=0;i<32;i++){
   const y=(seed(i+9)*500+10000-age*(8+9*seed(i))%500)%500;
   const x=seed(i+14)*W+13*sin(i+age);const f=sin(i*74+age*1.6)**2;
   glow(x,y,7,tint,.32*f);spark(x,y,1+3*f,'#fff0c8',f*.85);
  }
 }
 function lamp(){
  const lit=ramp(time,0,.64),a=.048*sin(age*1.8)+.14*sin(time*8)*power*Math.exp(-max(0,time));
  const x=X-180*sin(a),y=223+6*cos(age*1.8);
  line([[X,-6],[x,y-146]],'#c69757',3);
  if(lit){
   c.save();c.translate(x,y+15);c.rotate(age*.12);c.globalCompositeOperation='lighter';
   for(let j=0;j<18;j++){
    const r=260+100*seed(j);c.rotate(tau/18);
    const fill=c.createLinearGradient(0,0,r,0);fill.addColorStop(0,'#ffb945');fill.addColorStop(1,'#ffcc6500');
    c.globalAlpha=lit*(.18+.1*sin(age+j));c.fillStyle=fill;c.beginPath();c.moveTo(0,0);c.lineTo(r,-7);c.lineTo(r,10+24*seed(j));c.fill();
   }c.restore();
  }
  glow(x,y,257,gold,lit*(.82+.08*sin(age*6)));
  ellipse(x,402,87,9,'#190519',.55);
  c.save();if(lit<1)c.filter='brightness('+(.41+.59*lit)+') saturate('+(.66+.34*lit)+')';
  sprite(id,x,y,285,a);c.restore();
  glow(x,y+18,86,gold,lit);glow(x,y+18,41,'#ffe97d',lit);
  spark(x,y+18,23+5*sin(age*4),'#ffffee',lit,age*.38);
  scatter(x,y,time,gold,44,235,-80);
  if(lit)for(let j=0;j<9;j++){
   const angle=2.4*j+age*(.57+j*.03),u=(j/9+age*.19)%1;
   const px=x+(136+30*sin(angle*2))*cos(angle),py=415-u*391;
   glow(px,py,20,gold,lit*sin(PI*u));spark(px,py,6,'#ffffcd',lit*sin(PI*u));
  }
 }
 // La clau gira abans que les dues fulles s'obrin cap enfora.
 function portal(){
  const u=ramp(time,.55,1.22),lock=ramp(time,.06,.47);
  c.save();c.translate(X,0);
  const arch=new Path2D('M-159 395V202 Q-159 85 0 32 Q159 85 159 202V395Z');
  c.fillStyle='#201634';c.fill(arch);
  for(const [w,color] of [[29,'#341632'],[23,'#d89241'],[16,'#6f3a43'],[9,'#fdda83'],[5,'#56274a']]){
   c.lineWidth=w;c.strokeStyle=color;c.stroke(arch);
  }
  c.save();c.clip(arch);
  const im=picture(id);
  if(im.naturalWidth)c.drawImage(im,-297+48*u,10,594-96*u,398);
  glow(0,220,210,gold,.52*(1-u));
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);c.translate(160,0);c.transform(1-u*.961,-.23*u,0,1,0,0);c.translate(-160,0);
   const fill=c.createLinearGradient(0,0,160,0);
   fill.addColorStop(0,'#210f25');fill.addColorStop(.48,'#813c36');fill.addColorStop(1,'#36172a');
   c.fillStyle=fill;c.fillRect(-1,15,170,389);
   for(let j=1;j<=6;j++){
    line([[j*24,25],[j*24,393]],'#210d1c',3);line([[j*24+2,25],[j*24+2,393]],'#d37644',1,.65);
    for(let k=0;k<4;k++)ellipse(24*j-9,90+80*k+20*seed(k+j),3,18,'#d28953',.18,1);
   }
   for(const y of [145,323]){
    line([[158,y],[67,y],[48,y]],'#321525',24);
    line([[158,y],[49,y]],'#cf8941',15);line([[158,y-5],[49,y-5]],'#ffe199',2);
    for(const x of [51,98,142])ellipse(x,y,5,5,'#ffdd78');
    spark(48,y,16,gold);
   }
   line([[5,30],[5,390]],'#ffdb80',4);c.restore();
  }
  c.restore();
  if(u>0){
   const f=c.createLinearGradient(0,392,0,500);f.addColorStop(0,'#ffe1a6ad');f.addColorStop(1,'#ffbe4400');
   c.fillStyle=f;c.beginPath();c.moveTo(-150*u,394);c.lineTo(150*u,394);c.lineTo(305*u,500);c.lineTo(-305*u,500);c.fill();
  }
  for(const sign of [-1,1])for(let j=0;j<5;j++)spark(sign*159,216+j*36,5,'#ffdfa0');
  if(u<.96){
   c.save();c.translate(-145*u,232-10*u);c.rotate(lock*PI*.52);c.scale(1-u,1-u);
   for(const [r,color] of [[45,'#2d1028'],[41,'#efb646'],[36,'#813e2e'],[31,'#ffd678']])ellipse(0,0,r,r,color);
   ellipse(0,-6,10,10,'#271535');line([[0,-6],[0,17]],'#271535',10);
   glow(0,0,76,gold,lock);spark(0,0,24,'#ffffcc',lock);c.restore();
  }
  scatter(0,232,time-.4,gold,30,168);c.restore();
 }

 function levitate(){
  const u=ramp(time,.12,1.42),lift=162*u+19*sin(PI*u);
  const x=X+u*23*sin(age*1.72),y=358-lift+9*u*sin(age*2.7),rot=.09*sin(age*2)*u;
  ellipse(X,400,155-67*u,21-9*u,'#0f0618',.8-u*.43);
  const h=(max(0,time)*.75)%1.55;
  if(played)helix(h,X,403,317,187,tint,false);
  // Amaga l'espiral de la il·lustració quan encara reposa sobre la taula.
  c.save();c.beginPath();c.rect(0,0,W,y+55+200*u);c.clip();sprite(id,x,y,311,rot);c.restore();
  if(played)helix(h,X,403,317,187,tint,true);
  for(let i=0;i<5;i++){
   const k=(time*.8-i*.22);
   if(k<=0||k>=1)continue;
   c.save();c.translate(x,y-26);c.rotate(rot);
   const v=113*cos(PI*k),b=64*sin(PI*k);
   c.fillStyle='#ffedbd';c.strokeStyle='#c18653';c.lineWidth=2;
   c.beginPath();c.moveTo(0,43);c.quadraticCurveTo(v/2,-b,v,13-b*.7);c.lineTo(v,-63-b*.45);c.quadraticCurveTo(v/2,-93-b,0,-45);c.closePath();c.fill();c.stroke();
   for(let j=0;j<4;j++)line([[v*.21,14*j-49-b*.27],[v*.8,14*j-58-b*.57]],'#bf8649',2,.7);
   c.restore();
  }
  scatter(X,365,time-.13,tint,33,178,-183);
 }
 function summon(){
  if(reduced.matches)return summonStatic();
  // Cada joia arriba per un arc propi i queda darrere la vora de la bossa.
  const bx=X-123,by=302,step=.43,hit=1.02;
  let impact=0;
  for(let j=0;j<3;j++){
   const s=time-hit-j*step;
   if(s>0&&s<.33)impact+=sin(s*24)*Math.exp(-10*s);
  }
  const squash=.092*impact,dy=82*squash;
  glow(bx+15,by-20,160,gold,.4+.55*impact);
  sprite('bag',bx,by+dy,260,0,1,1-squash);
  for(let j=0;j<3;j++){
   const t=time-j*step,dt=t-hit;
   const col=['#f0aaff',blue,gold][j];
   const sx=X+[106,226,155][j],sy=[98,195,311][j]+6*sin(age*2+j);
   const ex=bx+[-6,25,55][j],ey=by-[37,46,35][j];
   // Retrocés breu, acceleració i caiguda quasi vertical.
   function pos(s){
    const p=clamp((s-.13)/.89),q=p*p*(2-p),r=1-q;
    const pull=ramp(s,.01,.13)*(1-ramp(s,.14,.24));
    return [ex+(sx-ex)*r*r*(1+1.54*q)+16*pull,
     sy*r+ey*q-4*[103,147,168][j]*q*r+10*pull];
   }
   if(t>0&&dt<.25){
    for(let i=1;i<=12;i++){
     const [a,b]=pos(t-i*.021),k=(1-i/13)*(1-ramp(dt,0,.17));
     glow(a,b,13,col,.45*k);
     spark(a,b+6*sin(i+age*7),4,col,k);
    }
   }
   let [x,y]=pos(t);
   const u=ramp(t,.16,.86),lean=[-.31,.03,.32][j];
   if(dt>=0){
    const lift=clamp(dt/.245);
    y+=(by+82-ey)*squash-14*4*lift*(1-lift);
   }
   const angle=(1-u)*sin(age+j)*.25+u*(tau+lean)+.28*impact;
   const width=76-35*ramp(t,.51,.5);
   glow(x,y,65-32*u,col,.47-.19*u);
   c.save();
   if(t>.91){
    // Contorn de la boca en les coordenades de la il·lustració (714 × 522).
    const rim=v=>by+dy+(v-261)*(260/714)*(1-squash);
    c.beginPath();c.moveTo(bx-110,0);c.lineTo(bx-110,rim(161));
    c.lineTo(bx-27,rim(161));c.bezierCurveTo(bx-20,rim(197),bx+38,rim(233),bx+88,rim(185));
    c.lineTo(bx+124,rim(175));c.lineTo(bx+124,0);c.closePath();c.clip();
   }
   sprite('gem'+j,x,y,width,angle);c.restore();
   if(dt>=0&&dt<.6){
    scatter(ex,ey,dt*2.4,col,12,72,75);
    glow(ex,ey,52,col,.64*(1-ramp(dt,0,.23)));
   }
   if(dt>.15)spark(ex-5,ey-21,6+2*sin(age*3+j),col,ramp(dt,.15,.12));
  }
 }
 function summonStatic(){
  const bx=X-123,by=302;
  const pulse=[0,.36,.72].reduce((a,d)=>a+Math.exp(-((time-1.11-d)**2)*98),0);
  glow(bx,by,160,gold,.4+.5*pulse);sprite('bag',bx,by+9*pulse,260,0,1,1-.08*pulse);
  for(let j=0;j<3;j++){
   const t=time-j*.36,u=ramp(t,.12,1.04);
   const sx=X+[106,226,155][j],sy=[98,195,311][j]+6*sin(age*2+j);
   const col=['#f0aaff',blue,gold][j];
   function pos(q){return [mix(sx,bx,q)+47*sin(q*PI),mix(sy,by-17,q)-(98+j*25)*sin(PI*q)]}
   const [x,y]=pos(u);
   if(t>0&&t<1.6){
    for(let i=1;i<=15;i++){
     const [a,b]=pos(ramp(t-i*.021,.12,1.04));
     glow(a,b,13,col,.45*(1-i/16));
     spark(a,b+7*sin(i+age*7),4,col,(1-i/16));
    }
   }
   if(u<1){
    glow(x,y,75,col,.55);sprite('gem'+j,x,y,76*(1-u**6),sin(age+j)*.25+u*4);
   }
   scatter(bx,by-32,t-1.045,col,18,102,75);
   if(t>1.06){
    const a=clamp((t-1.06)*4);
    glow(bx,by-33,67,col,1-a);
    spark(bx-52+j*52,by-125+4*sin(age+j),17*a,col);
   }
  }
 }
 function freeze(){
  const u=ramp(time,.05,1.44);
  glow(X,235,168,'#ff647c',.73*(1-u));
  sprite('gem0',X,234+5*sin(age*1.8),182,-.46,1-ramp(time,.44,.47));
  const frost=420-451*u;
  c.save();c.beginPath();c.moveTo(0,500);
  for(let i=-21;i<=21;i++)c.lineTo(X+13*i,frost+28*seed(i+43)+abs(i)*.85);
  c.lineTo(W,500);c.closePath();c.clip();sprite('gel',X,237,390);c.restore();
  if(time<1.62&&time>0){
   glow(X,frost+12,207,ice,.85,38);
   for(let j=0;j<15;j++)spark(X+144*sin(j*63),frost+34*seed(j),seed(j+16)*11,ice);
  }
  // Agulles de glaç que creixen des de baix, cadascuna amb sis branques.
  for(let i=0;i<8;i++){
   const s=i%2?1:-1,k=ramp(time,i*.094,.8);
   if(!k)continue;
   c.save();c.translate(X+s*(62+i*6),399);c.rotate(s*(.29+i*.126));
   const L=(122+95*seed(i+1))*k;
   line([[0,0],[0,-L]],blue,6,.47);line([[0,0],[0,-L]],ice,2,.87);
   for(let j=0;j<6;j++){
    const a=L*(j+2)*.116,h=(L-a)*.31;
    for(const dir of [-1,1])line([[0,-a],[dir*h,-a-h*1.3]],ice,1.5,.87);
   }
   spark(0,-L,7,ice);c.restore();
  }
  for(let i=0;i<16&&u;i++){
   const a=(seed(i)+age*(.13+.043*seed(10+i)))%1;
   sprite('flake',W*seed(i+71)+23*sin(tau*a),a*495,13+25*seed(i+43),age*.7+i,u*sin(a*PI));
  }
  scatter(X,268,time-.62,ice,29,235);
 }
 function patronus(){
  const u=ramp(time,.14,1.45),t=ramp(time,.28,1.8);
  for(let i=0;i<28;i++){
   const s=i%2?1:-1,x=X+s*(28+i*8+27*sin(i+age*.64)+u*360);
   const y=275+cos(i*9.3+age*.8)*83;
   c.save();c.globalAlpha=.73;c.drawImage(radiance(i%3?'#443360':'#9382b6'),x-164,y-119,328,238);c.restore();
  }
  // Un corrent de llum avançant en ones arrossega la boira cap als costats.
  const x=X-208*(1-t)+16*sin(age*1.2)*t,y=342-111*t-93*sin(t*PI)+8*sin(age*2.2);
  if(u){
   glow(x,y,224,blue,.58);
   for(let j=0;j<8;j++){
    const trail=[];
    for(let i=0;i<36;i++){
     const v=i/35;
     trail.push([x-v*(196+220*sin(t*PI)),y+57+v*22+(12+v*26)*sin(6*v+age*3+j*.31)+j*5]);
    }
    line(trail,ice,1+j%2,u*(.35+.18*sin(age*2+j)));
   }
   c.save();
   sprite('patronum',x,y,403*(.55+.45*t),-.21*sin(t*PI),u);
   c.restore();
   for(let j=0;j<30;j++){
    const a=(age*.34+seed(j))%1;
    const px=x+112+sin(7*j+age)*42-a*320,py=y-93+70*sin(5*a+j)-102*a;
    glow(px,py,9,ice,.6*sin(a*PI));spark(px,py,6*sin(a*PI),ice,u);
   }
  }
  if(!u)for(let i=0;i<18;i++)glow(X+sin(3*i+age*.9)*143,271+cos(i*9+age*.9)*94,7,ice,.64);
  scatter(X-87,300,time-.18,ice,41,273,-70);
 }
 function shield(){
  const k=ramp(time,0,.62),r=185*k;
  glow(X,227,96,gold,.6);
  sprite('star',X,233+sin(age*2)*8,155,.13*sin(age),1-k);
  if(!k)return;
  glow(X,224,r*1.26,blue,.26);
  sprite(id,X,224,368,0,k);
  const a=c.createRadialGradient(X,224,r*.62,X,224,r);
  a.addColorStop(0,'#4682ff00');a.addColorStop(1,'#73deff88');
  ellipse(X,224,r,r,a);ellipse(X,224,r,r,ice,.96,2);
  for(let j=0;j<3;j++){
   const t=time-.5-j*.53;if(t<0||t>1.55)continue;
   const dir=[-2.57,-.72,3.01][j],u=clamp(t/.34);
   const x=X+r*cos(dir),y=224+r*sin(dir);
   if(u<1){
    const px=x+236*(1-u)*cos(dir),py=y+236*(1-u)*sin(dir);
    line([[px,py],[px+86*cos(dir),py+86*sin(dir)]],red,11,.42);
    glow(px,py,33,red,1);spark(px,py,15);
   }else{
    const v=t-.34;
    c.save();c.translate(x,y);c.rotate(dir);
    for(let i=0;i<3;i++){
     const q=clamp(v*1.6-i*.17);ellipse(0,0,q*42,q*114,ice,1-q,3);
    }
    c.restore();glow(x,y,81,blue,1-2*v);
    scatter(x,y,v,ice,21,92,55);
    const px=x+v*426*cos(dir+1),py=y+v*426*sin(dir+1);
    glow(px,py,23,red,1-v);spark(px,py,12);
   }
  }
 }
 function disarm(){
  const t=max(time,0),u=clamp(t/1.53);
  const x=X-50+163*u,y=266+118*u-228*sin(PI*u)-abs(sin((t-1.53)*10))*max(0,1-(t-1.53)*2)*25*(u===1);
  ellipse(x,405,126-(394-y)*.19,13,'#120b1b',.67);
  const a=t>1.53?.13*sin((t-1.53)*13)*clamp(2.5-t):0;
  sprite('wand',x,y,301,.21+tau*u+a);
  if(time<0||time>1.72)return;
  scatter(X-52,267,t,red,42,234,160);
  for(let i=0;i<38;i++){
   const q=clamp(u-i*.007),ang=.21+q*tau-.18;
   glow(X-50+163*q+137*cos(ang),266+118*q-228*sin(PI*q)+137*sin(ang),12,red,(1-i/38)*(1-u));
  }
 }
 function stopTarget(){
  const t=clamp(time/.54),d=1-t;
  const a=played?turn+1.54*t*(2-t):age*5.7;
  const shock=played?sin(max(0,time)*21)*d*16:0;
  ellipse(X,396,106,14,'#140716',.68);
  // El peu roman fix mentre gira el disc sobre el seu eix.
  const im=picture('stupefy'),w=274,h=im.naturalHeight*w/(im.naturalWidth||1);
  if(!h)return;
  const cy=396-h*.551;
  sprite('stupefy',X,396-h/2,w);
  c.save();c.translate(X+shock,cy);c.rotate(a);
  c.beginPath();c.arc(0,0,w*.124,0,tau);c.clip();
  sprite('stupefy',0,h*.051,w);c.restore();
  if(d)for(let i=0;i<5;i++){
   const q=a+tau*i/5;
   spark(X+cos(q)*68,cy+sin(q)*68,7,gold,d,q);
  }
  if(time<0)return;
  glow(X,cy,178,red,d*.9);scatter(X,cy,time,'#ffae43',31,224);
  for(let i=0;i<6;i++){
   const q=age*3+i*PI/3;
   spark(X+cos(q)*127,cy-113+30*sin(q),11+6*sin(q),gold,t,q);
  }
 }
 function skate(){
  const t=max(0,time),v=ramp(t,0,.7),run=ramp(t,.68,2.23);
  const x=X+sin(age*1.5)*39*(1-v)+195*sin(run*tau)*sin(PI*run)**.45;
  const y=179+9*cos(age*2)+93*v-69*sin(PI*v)-28*abs(sin(run*PI*3));
  if(v<1){
   line([[X,0],[x,y]],'#d2d7ff',1.8,1-v);
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const h=12*sin(age*5+i),leg=[[x+s*26,y-27+i*14],[x+s*(70+11*i),y-82+30*i+h],[x+s*(92+11*i),y-24+32*i+h]];
    line(leg,'#673132',13,1-v);line(leg,'#df8a41',5,1-v);
   }
   const fur=c.createRadialGradient(x+8,y-28,10,x,y,81);
   fur.addColorStop(0,'#ffb355');fur.addColorStop(.6,'#ad4819');fur.addColorStop(1,'#4d1720');
   ellipse(x,y,77,69,fur,1-v);
   for(let j=0;j<175;j++){
    const a=seed(j)*tau,h=seed(j+21)*13;
    const px=x+69*cos(a),py=y+60*sin(a);
    line([[px,py],[px+(8+h)*cos(a+.29),py+(7+h)*sin(a+.29)]],j%3?'#ac5725':'#ffd281',1.8,(1-v)*.81);
   }
   for(let j=-1;j<2;j++)line([[x+j*8,y-61],[x+j*14-9,y-75-8*cos(j)]],'#ffd080',3,1-v);
   for(const s of [-1,1]){
    ellipse(x+24*s,y-9,23,28,'#fff3d4',1-v);ellipse(x+22*s+sin(age)*6,y-8,15,20,'#31132b',1-v);
    ellipse(x+22*s-4,y-15,5,6,'#ffffff',1-v);
    ellipse(x+42*s,y+19,13,6,'#ff876d',.8*(1-v));
    line([[x+39*s,y-39],[x+17*s,y-47]],'#552528',5,1-v);
   }
   line([[x-12,y+30],[x,y+24],[x+12,y+30]],'#381729',4,1-v);
  }
  ellipse(x,400,125,13,'#130d24',v*.52);
  if(run>0&&run<1){
   for(const side of [-1,1]){
    const trail=[];
    for(let j=0;j<22;j++){
     const u=clamp(run-j*.008);trail.push([X+side*44+195*sin(u*tau)*sin(PI*u)**.45,400-j*1.2]);
    }
    line(trail,pink,5,.65);line(trail,'#fff0c1',1.7);
   }
  }
  sprite(id,x,y,316,.19*sin(run*tau*2)+.04*sin(age*3),v);
  scatter(X,240,time-.16,pink,55,248,112);
 }
 function memories(){
  const icons=['gem0','star','feather','flake'];
  for(let i=0;i<4;i++){
   const t=time-i*.32,u=ramp(t,.02,.56),r=(64+9*sin(i))*(1+.32*sin(u*PI));
   const x=X+[-154,2,142,-37][i]+12*sin(age+i),y=[210,115,231,324][i]+10*sin(age*1.7+i*2);
   if(u<1){
    const g=c.createRadialGradient(x-r*.29,y-r*.29,4,x,y,r);
    for(const [a,col] of [[0,'#d7eaff33'],[.60,'#5149ae52'],[.84,'#c286ff70'],[.95,'#f8cbffbb'],[1,'#b3fcff']])g.addColorStop(a,col);
    ellipse(x,y,r,r,g,1-u);
    ellipse(x-24,y-36,15,6,'#ffffff',.86*(1-u));
    sprite(icons[i],x,y,r*.92,.17*sin(age+2*i),1-u);
    ellipse(x,y,r,r,ice,1-u,1.5);
   }
   if(t>.31){
    scatter(x,y,t-.31,ice,21,119,-105);
    const a=clamp((t-.31)*1.3);ellipse(x,y,r*(1+a),r*(1+a),ice,1-a,2.2);
   }
  }
  const u=ramp(time,1.36,.98);
  if(u){
   glow(X,232,168,'#c7abff',.38);sprite(id,X,215,320,0,u*.52);
   for(let i=0;i<9;i++){
    const t=(age*.22+i/9)%1;
    spark(X+137*cos(i*24+t*2),360-t*269,10*sin(t*PI),ice,u);
   }
  }
 }

 const paint={llum:lamp,alohomora:portal,vola:levitate,accio:summon,gel:freeze,patronum:patronus,
  protego:shield,expelliarmus:disarm,stupefy:stopTarget,riddikulus:skate,obliviate:memories}[id];
 function point(e){
  const r=parent.getBoundingClientRect();
  return [(e[0]-r.left)/r.width,(e[1]-r.top)/r.height];
 }
 function prepareFlight(){
  const b=parent.getBoundingClientRect(),r=scene.getBoundingClientRect(),k=min(1.35,1450/b.width);
  arc.width=Math.round(k*b.width);arc.height=Math.round(k*b.height);
  beam.setTransform(k,0,0,k,0,0);beam.lineCap=beam.lineJoin='round';
  const [x,y]=flight.from,dx=id==='expelliarmus'?-50:id==='accio'?-120:0;
  flight.a=[b.width*x,b.height*y];
  flight.b=[r.left-b.left+(X+dx)*r.width/W,r.top-b.top+(id==='accio'? .55:.45)*r.height];
 }
 function bolt(t){
  if(!flight)return;
  c=beam;c.clearRect(0,0,arc.width*2,arc.height*2);
  if(t>1.47){flight=null;arc.hidden=true;arc.width=arc.height=1;c=ctx;return}
  const {a,b}=flight;
  function location(u,side){
   const f=sin(u*PI),h=free?81:53;
   return [mix(a[0],b[0],u)+f*(free?80:8)*cos(3.6*u),mix(a[1],b[1],u)-f*h+side*f*sin(u*15)*15];
  }
  for(const s of [-1,1,0]){
   const pts=[];
   for(let j=0;j<=32;j++)pts.push(location(clamp(t-j*.014),s));
   line(pts,tint,s?6:23,.21);line(pts,tint,s?1.8:9,.73);line(pts,'#fffae7',s?1:3.3);
   if(!s){
    for(let i=0;i<19;i++){
     const [x,y]=pts[i];glow(x,y,21,tint,.27-i*.012);
     spark(x+8*sin(i*2),y+17*sin(i*19+t*8),4.2*(1-i/19),ice,clamp((1.45-t)*3));
    }
    const [x,y]=pts[0],u=1-ramp(t,1,.43);
    glow(x,y,53,tint,.88*u);glow(x,y,23,'#fff4d8',u);spark(x,y,17,'#ffffea',u,t*6);
   }
  }
  c=ctx;
 }
 function tick(now){
  raf=0;
  if(dead||document.hidden)return;
  if(!host.isConnected||!scene.isConnected){dispose();return}
  const slow=reduced.matches;
  if(!slow&&now-last<(flight||pointer||(!ended&&played)?16:39)){wake();return}
  last=now;age=slow?0:(now-born)/1000;
  const elapsed=start===null?10:(now-start)/1000;
  time=played?(slow?8:elapsed-travel):-1;
  ended=time>3.9;power=ramp(time,-.03,.22);
  if(played&&time>.55&&again.hidden)again.hidden=false;
  if(played&&time>=0&&!host.classList.contains('vr-hit'))host.classList.add('vr-hit');
  ctx.clearRect(0,0,W,H);
  ground();paint();
  if(pointer&&!slow){
   const r=parent.getBoundingClientRect(),q=scene.getBoundingClientRect();
   const x=(pointer[0]*r.width+r.left-q.left)*W/q.width,y=(pointer[1]*r.height+r.top-q.top)*H/q.height;
   glow(X,253,163,tint,progress*.4);
   if(free){glow(x,y,47,tint);spark(x,y,18,'#fffade',1,age*3)}
   else{
    for(let i=0;i<6;i++)spark(X+178*cos(i*PI/3+age),260+101*sin(i*PI/3+age),5+7*progress,tint);
   }
  }
  if(flight)bolt(slow?2:elapsed/travel);
  if(!slow)wake();
 }
 function wake(){
  if(!raf&&!dead&&!scene.hidden&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function cast(from){
  if(dead)return;
  played=true;ended=false;turn=(age*5.7)%tau;
  again.hidden=true;host.classList.remove('vr-hit');
  flight={from:from?point(from):pointer||(free?[.28,.76]:[.25,.35])};
  pointer=null;progress=0;
  arc.hidden=false;prepareFlight();start=performance.now();if(!scene.hidden)wake();
 }
 function trace(pt,ratio=0){
  if(played||dead)return;
  pointer=pt?point(pt):null;progress=clamp(ratio);wake();
 }
 function dispose(){
  if(dead)return;
  dead=true;cancelAnimationFrame(raf);watch.disconnect();observe.disconnect();
  document.removeEventListener('visibilitychange',wake);reduced.removeEventListener('change',wake);
  arc.remove();scene.remove();again.remove();
  host.classList.remove('vr-on','vr-hit');
 }
 if(!free){
  const caption=document.createElement('span');
  caption.textContent='TORNA A VEURE LA MÀGIA';again.append(caption);
 }
 bind(again,()=>cast());
 arc.hidden=true;scene.hidden=true;
 observe.observe(document.getElementById('app'),{childList:true});
 observe.observe(host,{childList:true});
 // Si un recurs no arriba, la representació original continua disponible.
 Promise.all(need.map(k=>picture(k).decode())).then(()=>{
  if(dead)return;
  scene.hidden=false;host.classList.add('vr-on');
  size();watch.observe(scene);
  document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
  wake();
 }).catch(dispose);
 return {cast,trace,dispose};
}
window.CMVareta=Object.freeze({mount});
})();
