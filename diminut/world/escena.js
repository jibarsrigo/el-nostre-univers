'use strict';
// Una pista a la vegada. L'espurna surt del personatge, el dit mostra el
// gest i només al final apareixen les paraules. No es genera cap toc.
window.pistaCollita=(g,spark)=>{
 const {sin,cos,PI}=Math,clamp=x=>Math.max(0,Math.min(1,x))
 const finger=new Path2D('M-3 28V4C-3 -3 7 -3 7 4L7 19Q13 15 16 21Q22 18 25 24Q34 22 33 32L31 44Q30 49 25 54L24 58H2L0 52L-15 33C-19 25 -11 22 -6 28L-3 31Z')
 let phase='',start=0,misses=0,pending=false,asked=false,again=false
 // El gest es mostra una sola vegada. Si en Rosset està saltant o
 // sona la melodia, esperam fins que es torni a veure l'objectiu.
 function reset(t){start=t;misses=0;pending=asked=again=false}
 function ask(){again=(pending||asked)&&!again;pending=true;misses=0}
 function miss(){if(++misses===2)ask()}
 function ring(x,y,r,fill=false){
   g.beginPath();g.arc(x,y,r,0,2*PI)
   g.strokeStyle='#4b2538';g.lineWidth=fill?3:8;g.stroke()
   g.fillStyle=g.strokeStyle='#fff8c4';g.lineWidth=4
   if(fill)g.fill();else g.stroke()
 }
 function show(t,id,label,point,from,path,caption=[768,57]){
   if(pending){
     start=t-(asked||!from?6.51:3.71)
     pending=false;asked=true;phase=id
   }else if(id!==phase){phase=id;reset(t)}
   const age=t-start
   if(age<3.7)return
   const lap=age-3.7,[x,y]=point
   g.save()
   if(lap<1.6){
     if(from){
       for(let j=0;j<5;j++){
         const u=clamp((lap-j*.085)/1.22)
         if(u>0&&u<1)spark(from[0]+(x-from[0])*u,from[1]+(y-from[1])*u-56*sin(PI*u),(20-3*j)*sin(PI*u))
       }
     }
     if(lap>.88)spark(x,y,30*sin(PI*(lap-.88)/.72))
   }else if(lap>=2.8&&lap<5.4){
     const q=(lap-2.8)/2.6,k=clamp((q-.11)/.74),u=k*k*(3-2*k)
     g.save();g.globalAlpha*=Math.min(1,q*9,(1-q)*9)
     if(path){
       for(let j=0;j<=18;j++)ring(...path(j/18),j/18<=u?4.6:3.1,true)
     }
     const [a,b]=path?path(u):point
     g.translate(a,b);ring(0,0,path?22:24+6*cos(4*PI*q))
     g.scale(a>1410?-1.35:1.35,b>765?-1.35:1.35);g.rotate(-.27)
     g.fillStyle='#fffbdf';g.strokeStyle='#563446';g.lineJoin='round';g.lineWidth=3.3;g.fill(finger);g.stroke(finger)
     g.strokeStyle='#cf9742';g.lineWidth=3;g.beginPath();g.moveTo(2,52);g.lineTo(24,52);g.stroke()
     g.restore()
   }
   if(age>=10.3&&label){
     if(!path)ring(x,y,30)
     g.font='900 30px system-ui';g.textAlign='center';g.textBaseline='middle'
     const w=g.measureText(label).width+58
     g.translate(...caption);g.beginPath();g.roundRect(-w/2,-34,w,68,33)
     g.fillStyle='#fff4cc';g.fill();g.strokeStyle='#6b3514';g.lineWidth=9;g.stroke()
     g.strokeStyle='#f8b23b';g.lineWidth=5;g.stroke();g.fillStyle='#542409';g.fillText(label,0,1)
   }
   g.restore()
 }
 return {show,reset,miss,ask,get asked(){return asked||pending},get again(){return again}}
}
window.escena08=(()=>{
 const link=enllac,canvas=document.getElementById('joc'),stage=document.getElementById('visita')
 const g=canvas.getContext('2d',{alpha:false}),art=link.art,back=document.getElementById('tornar08'),mute=document.getElementById('so08'),full=document.getElementById('gran08')
 let game=null,restore=null,loading=false,sailing=false,last=0,clock=0,ac,bus,pointer=null,raf=0,epoch=0
 function audio(){
   if(link.quiet)return
   try{
    if(!ac){ac=new AudioContext;bus=ac.createGain();bus.gain.value=.56;bus.connect(ac.destination)}
    if(ac.state==='suspended')ac.resume().catch(()=>{})
   }catch{}
 }
 function play(i,dt=.4,volume=1,kind='bell'){
   if(!ac||link.quiet||document.hidden||sailing)return
   let f=[587.33,659.26,739.99,880,987.77][(Math.round(i)%5+5)%5]||659.26
   const chime=kind==='bell'||kind==='win',hit=kind==='pea'||kind==='pop'
   let start=ac.currentTime,l=Math.max(.09,Math.min(dt,2.7))
   function partial(hz,amp,end,d,delay=0){
     let a=start+delay,o=ac.createOscillator(),v=ac.createGain()
     o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+Math.max(.06,d*.79))
     v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*volume),a+.01)
     v.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(v).connect(bus);o.start(a);o.stop(a+d+.04)
   }
   if(chime){
     partial(f,.27,f,l*2);partial(2.006*f,.105,2*f,l);partial(2.71*f,.063,2.707*f,l*.47);partial(f*.5,.1,f*.5,l*1.35)
     if(kind==='win')for(let j of [1,2,3])partial(f*(1+j*.25),.17,f*(1+j*.25),l*1.4,j*.12)
   }else if(hit){
     partial(f*.48,.31,f*(kind==='pea'?1.09:1.55),l)
     partial(f*.235,.18,f*.14,l*.84)
   }else{
     partial(461,.24,1049,.136);partial(754,.17,591,.16,.07);partial(680,.13,1240,.14,.196)
   }
 }
 function pic(key,x,y,w,a=0,flip=false){
   const f=typeof key==='string'?art(key):key;if(!f||!w)return
   const h=w*f.height/f.width;g.save();g.translate(x,y);if(a)g.rotate(a);if(flip)g.scale(-1,1)
   g.drawImage(f,-w/2,-h/2,w,h);g.restore()
 }
 // Els passatgers tapen el fons de la nou, però no la vora davantera.
 function nutCabin(x,y,w,passengers){
   pic('nut',x,y,w)
   g.save()
   g.beginPath()
   const rim=(u,v)=>[x+(u-181)*w/362,y+(v-104.5)*w/362]
   // Contorn interior de la closca a kitB08 (362 × 209).
   g.moveTo(...rim(38,53))
   g.bezierCurveTo(...rim(54,91),...rim(288,87),...rim(323,35))
   g.lineTo(x+w,y-w*.5);g.lineTo(x+w,y-w*2)
   g.lineTo(x-w,y-w*2);g.lineTo(x-w,y-w*.5)
   g.closePath();g.clip()
   passengers()
   g.restore()
 }
 function dot(x,y,r=12){
   g.save();g.beginPath();g.arc(x,y,r+3+2*Math.sin(clock*4),0,7);g.strokeStyle='#ffde8a';g.lineWidth=4;g.shadowColor='#ffbf27';g.shadowBlur=15;g.stroke()
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='white';g.fill();g.shadowBlur=0;g.strokeStyle='#281529';g.lineWidth=Math.max(3,r*.36);g.stroke();g.restore()
 }
 function spark(x,y,r,col='#fff9cc'){
  g.save();g.fillStyle=col;g.shadowColor='#ffc344';g.shadowBlur=8;g.beginPath();g.moveTo(x,y-r)
  for(const [a,b,c,d] of [[.11,-.11,.75,0],[.11,.11,0,1],[-.11,.11,-.75,0],[-.11,-.11,0,-1]])g.quadraticCurveTo(x+a*r,y+b*r,x+c*r,y+d*r)
  g.fill();g.restore()
 }
 function song(){
  try{return (JSON.parse(link.storage.getItem('enu.diminut.formiguer.09.v1'))?.deep?.song||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=4).slice(-12)}catch{return []}
 }
 function step(ms){
  if(!game||sailing)return
  const dt=last?Math.min(.055,Math.max(0,(ms-last)*.001)):.016;last=ms;clock+=dt;
  g.save();game.frame(dt);g.restore()
  if(game&&!sailing)raf=requestAnimationFrame(step)
 }
 function soundUI(){mute.classList.toggle('quiet',link.quiet);mute.setAttribute('aria-pressed',String(!link.quiet))}
 function boat(){
   if(sailing||!game)return
   sailing=true;cancelAnimationFrame(raf);ac?.suspend().catch(()=>{});stage.inert=true
   window.navega08(()=>{stage.inert=false;sailing=false;window.trip13?.finish();last=0;soundUI();if(game)raf=requestAnimationFrame(step)})
 }
 async function open(id,fn){
   if(loading||game)return false
   const seq=++epoch;loading=true;restore=fn;audio()
   const msg=document.getElementById('wait');msg.textContent='UN MOMENT…';msg.hidden=false
   try{
    await Promise.all([link.ready,id===6?link.festa():id>=4?link.maduixa():link.background(['','port','llum','clot'][id]),window.obra09?.ready])
    if(seq!==epoch)return false
    const make=[null,window.taller08,window.concert08,window.pesols08,window.maduixa09,window.sol10,window.festa11][id]
    game=make({g,art,pic,nutCabin,dot,play,spark,audioBus:()=>[ac,bus],song:song(),has:link.has,boat});stage.dataset.room=id
    last=clock=0;pointer=null;loading=false;msg.hidden=true;soundUI();stage.hidden=false
    step(performance.now());back.focus({preventScroll:true})
    if(id>=1&&id<=5)link.visited(5-id)
    return true
   }catch(e){console.error(e);close();msg.textContent='TORNA-HO A PROVAR';msg.hidden=false;return false}
 }
 function close(){
   if(sailing||(!game&&!loading))return
   epoch++;loading=false;cancelAnimationFrame(raf);game?.close?.();game=null;pointer=null;stage.hidden=true
   document.getElementById('wait').hidden=true
   if(ac){ac.close().catch(()=>{});ac=bus=null}
   const fn=restore;restore=null;fn?.(link.quiet)
 }
 function pt(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*1536/r.width,(e.clientY-r.top)*864/r.height]}
 canvas.onpointerdown=e=>{
   if(!game||sailing||pointer!==null||e.button>0||e.isPrimary===false)return
   e.preventDefault();audio();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId
   game.down(...pt(e))
 }
 canvas.onpointermove=e=>{if(game&&pointer===e.pointerId)game.move(...pt(e))}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(game&&e.pointerId===pointer){pointer=null;game.up(...pt(e),e.type!=='pointerup')}
 }
 function out(){if(sailing)return;if(!game?.back?.())close()}
 window.ajudaRosset=()=>{
   if(!game||sailing||loading||pointer!==null||stage.inert||stage.hidden)return false
   game.help?.()
   return true
 }
 document.getElementById('ajuda08').onclick=window.ajudaRosset
 back.onclick=out
 mute.onclick=()=>{link.quiet=!link.quiet;soundUI();audio();if(bus)bus.gain.value=link.quiet?0:.56;play(1,.34)}
 full.hidden=!document.fullscreenEnabled;full.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)out()})
 document.addEventListener('visibilitychange',()=>{last=0;if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(!sailing)audio()})
 return {open,close,back:out,get sailing(){return sailing},get live(){return game}}
})();
window.sol10=({g,art,pic,nutCabin,dot,play,spark,party})=>{
 const guide=pistaCollita(g,spark)
 let recordedMotion=false,lightMoved=false,puppetMoved=false,rode=false,played=false,turned=false
 const {sin,cos,PI,atan2,hypot}=Math,T=2*PI,cl=(v,a,b)=>Math.max(a,Math.min(v,b))
 let a=PI/2,t=0,v=0,auto=0,ride=false,night=false,show=false,drag=null,spin=0,guest=0,bounce=0,light=[770,625],tint=0,sel=0,rec=null,replay=0,trail=[],blink=0
 const friends=['listen','girl','ant','granota','ala','ratoli','lady','bee'],slots=['ant','granota','ratoli','lady','bee'],puppets=[['listen',575,385],['girl',930,375]]
 const cache={}
 function mask(k){
 if(!cache[k]){let c=document.createElement('canvas'),i=art(k);c.width=i.width;c.height=i.height;let q=c.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#2c1832';q.fillRect(0,0,c.width,c.height);cache[k]=c}return cache[k]}
 function oval(x,y,r,h,c,b,w=4){g.beginPath();g.ellipse(x,y,r,h,0,0,T);g.fillStyle=c;g.fill();if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
 function line(x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function glow(x,y,r,c){let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,'#ffb02800');return z}
 let buttons=[]
 function btn(x,y,w,label,fn,on=false){
 g.save();g.beginPath();g.roundRect(x-w/2,y-39,w,78,38);let z=g.createLinearGradient(0,y-40,0,y+40);z.addColorStop(0,on?'#faac30':'#754184');z.addColorStop(1,on?'#8f370c':'#321939');g.fillStyle=z;g.fill();g.strokeStyle='#ffdf98';g.lineWidth=4;g.stroke();g.font='bold 28px sans-serif';g.textAlign='center';g.fillStyle='#fff9dc';g.fillText(label,x,y+10);g.restore();buttons.push([x,y,w,fn])}
 function lights(){
 for(let i=0;i<32;i++){let x=730+740*sin(i*35+t*.18),y=410+315*cos(i*67+t*.38),r=5+3*sin(t*3+i);oval(x,y,r*5,r*5,glow(x,y,r*5,'#fff479'));spark(x,y,r)}}
 function pair(x,y,w){
 nutCabin(x,y+w*.13,w,()=>{
   pic('girl',x-w*.17,y-w*.085,w*.32,.03*sin(5*t))
   pic('listen',x+w*.15,y-w*(.05+.22*bounce),w*.4,.09*sin(4*t),false)
 })}
 function garden(){
 let f=party?.bg||art('panorama09'),h=(1-sin(a))/2
 if(party){g.drawImage(f,ride?f.width*(.12+.11*cos(a)):0,ride?f.height*.21*(1-h):0,f.width*(ride?.76:1),f.height*(ride?.76:1),0,0,1536,864);night=party.night()}else
 g.drawImage(f,f.width*(ride?.11+.095*cos(a):.005),f.height*(ride?.35*(1-h):.005),f.width*(ride?.45:.64),f.height*(ride?.45:.64),0,0,1536,864)
 g.fillStyle=party?"#20032d30":night?'#180f4bbc':'#60200933';g.fillRect(0,0,1536,864)
 if(night&&!party)lights()
 if(ride){
 for(let x of [485,1051]){line(x,0,x,615,'#50251b',27);line(x,0,x,615,'#ecad4e',12)}
 if(party)party.cabin(0,768,585+10*sin(t*2),680,bounce);else pair(768,585+10*sin(t*2),680)
 pic('ala',760+560*sin(t*.65),212+90*sin(2*t),120,.23*cos(t*4))
 dot(987,421);pic('flower0',160,600,178,a);dot(160,600)
 }else{
 let x=706,y=417
 line(x,y,x-158,770,'#48321b',54);line(x,y,x+158,770,'#48321b',54)
 for(let d of [-1,1]){line(x,y,x+d*158,770,'#95a32e',35);pic('leaf08',x+d*218,653,191,d*.5,d<0)}
 oval(x,y,275,275,'#63340566','#482117',28);oval(x,y,275,275,'#0000','#ffbe38',11)
 for(let i=0;i<12;i++){let b=a+i*T/12;line(x,y,x+275*cos(b),y+275*sin(b),'#71351b',19);line(x,y,x+275*cos(b),y+275*sin(b),'#ffbc42',7);oval(x+275*cos(b),y+275*sin(b),11,11,'#fff69c','#9e4a14')}
 pic('flower0',x,y,439,a)
 for(let i=0;i<6;i++){
 let b=a+i*T/6,X=x+275*cos(b),Y=y+275*sin(b)
 g.save();g.translate(X,Y);g.rotate(.15*v+.035*sin(3*t+i))
 for(let j of [-1,1])line(0,-35,j*76,30,'#ffda78',6)
 if(party){party.cabin(i,0,0,174,0);if(!i)dot(81,-39,10)}else if(!i){pair(0,0,211);dot(90,-24)}
 else nutCabin(0,26,164,()=>pic(slots[(i-1+guest)%5],0,-21+6*sin(3*t+i),98,.1*sin(3*t+i)))
 g.restore()
 }
 dot(x,y,15);btn(party?208:1280,party?676:348,263,'MÉS DE PRESSA',()=>{auto=Math.sign(auto||1)*1.12},true)
 if(party)party.seats();else pic('firefly',1268,515+12*sin(2*t),155,.15*sin(t));if(!party)dot(1352,501)
 }
 btn(212,808,267,auto?'Ⅱ   ATURA':'▶   GIRA',()=>{auto=auto?0:.51;v=auto},true)
 btn(483,808,203,'↶   CANVIA',()=>{auto=-(auto||.5);v=auto})
 btn(743,808,233,night?'☀   DE DIA':'☾   DE NIT',()=>party?party.toggle():night=!night)
 btn(980,808,203,ride?'BAIXA':'PUJA-HI',()=>{ride=!ride;if(ride)auto=auto||.48})
 btn(1300,808,359,'TEATRE D’OMBRES',()=>show=true,true)
 }
 function snapshot(){return [t-rec,light.slice(),puppets.map(p=>p.slice()),tint]}
 function puppetShape([,u,w]){
   return [u+(u-light[0])*.19,w-22,cl(115+(w-165)*.37+(650-light[1])*.77,100,340)]
 }
 // Separam el punt del titella del de la llum, fins i tot si coincideixen.
 function grip(p){
   const x=p[1],y=p[2]+58,dx=x-light[0],dy=y-light[1]
   if(hypot(dx,dy)<145){
     const n=hypot(dx,dy)||1
     if(n===1)return [x-60,y]
     return [x+60*dx/n,y+60*dy/n]
   }
   return [x+43,y+9]
 }
 function theatre(){
 if(rec!==null){trail.push(snapshot());if(t-rec>=15){rec=null;if(!recordedMotion)trail=[]}}
 if(replay){let f=trail.find(e=>e[0]>=t-replay)||trail.at(-1);light=f[1].slice();puppets.splice(0,2,...f[2].map(p=>p.slice()));tint=f[3];if(t-replay>=trail.at(-1)[0])replay=0}
 g.drawImage(art('camp'),0,0,1536,864);g.fillStyle='#160c31cf';g.fillRect(0,0,1536,864);lights()
 let [x,y]=light
 g.save();g.beginPath();g.roundRect(199,109,1138,556,66);g.fillStyle='#53222a';g.fill();g.strokeStyle='#f6bb54';g.lineWidth=18;g.stroke();g.clip()
 let z=g.createRadialGradient(x,345,30,x,345,760);z.addColorStop(0,'#fffadd');z.addColorStop(.63,['#ffce77','#ff94ae','#91ebe3','#ccadff'][tint]);z.addColorStop(1,'#743749');g.fillStyle=z;g.fillRect(190,100,1160,580)
 for(let [k,u,w] of puppets){
 let [X,Y,size]=puppetShape([k,u,w])
 pic(mask(k),X,Y,size,(u-x)*.0004,u>768)
 }
 g.restore()
 for(let i=0;i<9;i++)pic('leaf08',298+i*117,95+15*sin(i*.8),124,i*.34)
 for(let j=0;j<2;j++){let [k,u,w]=puppets[j];if(!replay&&(rec===null||!recordedMotion)){pic(k,u,w+58,75,0,u>768);dot(...grip(puppets[j]),j===sel?13:8)}}
 oval(x,y,103,103,glow(x,y,103,'#ffff81'));pic('firefly',x,y,98,.1*sin(4*t));dot(x+51,y)
 for(let i=0;i<8;i++){let X=i<4?102:1434,Y=196+(i%4)*136;oval(X,Y,58,58,'#40213e',puppets[sel][0]===friends[i]?'#ffcd42':'#e8c994',5);pic(friends[i],X,Y,i===1?59:89)}
 btn(207,789,258,'LA SÍNIA',()=>{show=false;ride=false;rec=null;replay=0})
 btn(472,789,213,'COLOR',()=>tint=(tint+1)%4)
 btn(750,789,295,'CANVIA EL TITELLA',()=>sel=1-sel)
 btn(1055,789,261,rec!==null?'■   ATURA':'●   GRAVA',()=>{if(rec!==null){rec=null;if(!recordedMotion)trail=[]}else{replay=0;recordedMotion=played=false;rec=t;trail=[snapshot()]}},true)
 btn(1327,789,239,replay?'■   ATURA':'▶   MIRA',()=>{if(trail.length&&rec===null)replay=replay?0:t;else blink=t+2},!!trail.length)
 if(blink>t||rec!==null)dot(956,757)
 }
 function coach(){
   if(drag)return
   if(rec!==null&&!recordedMotion){
     const [u,w]=grip(puppets[sel]),dx=u<768?165:-165
     guide.show(t,'recordMove','MOU EL TITELLA',[u,w],light,r=>[u+dx*r,w-45*sin(PI*r)])
     return
   }
   if(replay||rec!==null){
     if(guide.asked)guide.show(t,'stop','ATURA',[replay?1327:1055,789],light)
     return
   }
   if(show){
     const [x,y]=light
     if(!lightMoved){
       const dx=(x>768?-1:1)*Math.min(295,Math.abs(768-x)),dy=y>393?-174:174
       guide.show(t,'light','MOU LA LLUM',light,[puppets[0][1],puppets[0][2]+58],u=>[x+dx*u,y+dy*u])
     }else if(!puppetMoved||guide.asked&&played){
       const [a,b]=grip(puppets[sel]),dx=a<768?187:-187
       guide.show(t,'puppet','MOU EL TITELLA',[a,b],light,u=>[a+dx*u,b-48*sin(PI*u)])
     }else if(!trail.length)guide.show(t,'record','GRAVA EL TEATRE',[1055,789],light)
     else if(!played)guide.show(t,'play','MIRA EL TEATRE',[1327,789],light)
     return
   }
   if(ride){
     rode=true
     if(!auto)guide.show(t,'ride','TOCA EL GIRA-SOL',[160,600],[853,493])
     else if(guide.asked)guide.show(t,'getoff','BAIXA',[980,808],[853,493])
     return
   }
   const dest=party?.destination?.()??-1
   if(dest>=0){const b=a+dest*T/6;guide.show(t,'place','TRIA UNA CISTELLA',[706+275*cos(b),417+275*sin(b)],[1300,386]);return}
   const seat=[706+275*cos(a),417+275*sin(a)]
   if(!turned&&!auto&&Math.abs(v)<.07){
     if(guide.again)return guide.show(t,'start','TOCA ▶',[212,808],seat)
     const arc=u=>[706+135*cos(-2.2+3.1*u),417+135*sin(-2.2+3.1*u)]
     guide.show(t,'spin','GIRA EL GIRA-SOL',arc(0),seat,arc)
   }else if(!rode&&(auto||turned)){
     guide.show(t,'cabin','PUJA A LA SÍNIA',[980,808],seat)
   }else if(rode&&(!lightMoved||guide.asked)){
     if(party)guide.show(t,'stage','TOCA EL TEATRE',[1300,808],seat)
     else guide.show(t,'firefly','TOCA LA LLUERNA',[1268,515],seat)
   }
 }
 function frame(dt){buttons=[];t+=dt;bounce=Math.max(0,bounce-dt*1.7)
 if(show){theatre();party?.audience(replay,puppets);coach();return}
 if(!drag){v+=(auto-v)*Math.min(1,dt*3);a+=v*dt}
 if(Math.floor(a*3/PI)!==spin){spin=Math.floor(a*3/PI);play(spin,.26,.33)}
 garden();coach()}
 function down(x,y){
 guide.reset(t)
 if(replay){replay=0;return}
 for(let [u,w,r,fn] of buttons)if(Math.abs(x-u)<r/2&&Math.abs(y-w)<46){fn();play(2);return}
 if(show){
 if(x<192||x>1340){
   const j=cl(Math.round((y-196)/136),0,3),i=j+(x>768?4:0)
   if(hypot(x-(x>768?1434:102),y-196-j*136)<72){
     puppets[sel][0]=friends[i];play(i);if(!i)guide.ask()
   }
   return
 }
 // La marca del titella té prioritat dins el seu cercle; la resta
 // de la lluerna continua essent arrossegable com abans.
 const marked=puppets.findIndex(p=>hypot(x-grip(p)[0],y-grip(p)[1])<32)
 if(marked>=0){sel=marked;drag={kind:'puppet',x,y,start:puppets[sel].slice(1)}}
 else if(hypot(x-light[0],y-light[1])<80||hypot(x-light[0]-51,y-light[1])<25)drag={kind:'light',x,y,start:light}
 else{
   // Només es pot agafar una figura o la seva ombra. Es conserva
   // la distància al dit fins i tot si l'agafam per la punta.
   let nearest=-1,score=Infinity
   puppets.forEach((p,i)=>{
     const [u,v,w]=puppetShape(p)
     const grip=hypot(x-p[1],y-p[2]-58)/76
     const edge=Math.max(68,w*.52)
     const shade=hypot((x-u)/edge,(y-v)/(edge*art(p[0]).height/art(p[0]).width+22))
     const d=grip<=1?grip:1+shade
     if(d<=2&&d<score){score=d;nearest=i}
   })
   if(nearest<0){guide.ask();return}
   sel=nearest;drag={kind:'puppet',x,y,start:puppets[sel].slice(1)}
 }
 play(sel,.2,.4);return}
 if(ride&&x<300){auto=auto?0:.48;v=auto;play(2);return}
 if(ride&&x>650&&x<1160&&y>275){bounce=1;play(4,.3,1,'pop');guide.ask();return}
 if(!ride&&!party&&x>1140&&y>390){show=true;play(4);return}
 if(!ride)for(let i=0;i<6;i++){let b=a+i*T/6;if(hypot(x-706-275*cos(b),y-417-275*sin(b))<101){if(party&&party.assign(i))return;if(!i){ride=true;auto=auto||.46;if(!party&&y<417+275*sin(b))guide.ask()}else if(party)party.swap(i);else guest=(guest+1)%5;play(i);return}}
 if(!ride&&party&&x>1008){party.pick(x,y);if(party.destination()>=0){auto=v=0;guide.ask()}return}
 drag={x,y,b:atan2(y-417,x-706),m:0,old:auto};auto=v=0
 }
 function move(x,y){if(!drag)return
 if(drag.kind){
   const [u,v]=drag.start,glow=drag.kind==='light'
   const X=cl(u+x-drag.x,glow?265:350,glow?1271:1186),Y=cl(v+y-drag.y,glow?171:192,glow?631:528)
   if(!drag.moved&&hypot(X-u,Y-v)<18)return
   drag.moved=true
   if(glow){lightMoved=true;light=[X,Y]}
   else{if(rec!==null)recordedMotion=true;puppetMoved=true;puppets[sel][1]=X;puppets[sel][2]=Y}
   return
 }
 let b=atan2(y-417,x-706),d=ride?(x-drag.x)*.006:atan2(sin(b-drag.b),cos(b-drag.b));a+=d;drag.m+=Math.abs(d);drag.b=b;drag.x=x;v=cl(d*22,-1.3,1.3)}
 function up(x,y,cancel){
   if(drag?.kind){
     if(!cancel)move(x,y)
     if(!cancel&&!drag.moved){if(drag.kind==='puppet'&&puppets[sel][0]==='listen')guide.ask();else guide.miss(t)}
   }else if(drag){
     if(drag.m<.06){auto=drag.old?0:.5;play(1)}
     if(drag.m>=.06)turned=true
   }
   if(!show&&auto)turned=true
   if(replay)played=true
   drag=null
 }
 return {frame,down,move,up,help:guide.ask,back(){if(show||ride){guide.reset(t);if(show)show=false;else ride=false;replay=0;rec=null;drag=null;return true}},state:()=>({show,ride,a,trail:trail.length,lightMoved,puppetMoved})}
}
