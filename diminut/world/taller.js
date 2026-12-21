'use strict';
window.taller08=({g,art,pic,dot,play,spark,boat,has})=>{
 const guide=pistaCollita(g,spark)
 let t=0,hand=null,armed=!!enllac.state().sail,done=-5,jump=-5,hop=-5,leap=-5,go=false
 const origin=()=>[411,316+6*Math.sin(t*2.7)],sin=Math.sin,pi=Math.PI
 const awake=(a,d)=>Math.sin(Math.PI*Math.min(1,(t-a)/d))
 function line(x,y,X,Y,r,col){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineCap='round';g.lineWidth=r;g.strokeStyle=col;g.stroke()
 }
 function oval(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill()}
 function post(x,y,u,v){
  for(const [w,col] of [[20,'#502204'],[15,'#99501c'],[9,'#dc8d3c'],[3,'#ffdb86']])line(x-w*.16,y,u-w*.16,v,w,col)
  for(const a of [.026,.05,.916,.948])line(x+(u-x)*a-9,y+(v-y)*a,u-(u-x)*(1-a)+9,y+(v-y)*a,6,'#ffcb71')
 }
 function cut(key,x,base,w,a,flip=false){
   const f=art(key);pic(f,x,base-w*f.height/f.width/2,w,a,flip)
 }
 function sail(x,y,w,a=0){
  g.save();g.shadowColor='#53171b88';g.shadowBlur=15;g.shadowOffsetY=8;pic('sail',x,y,w,a);g.restore()
 }
 function arrow(){
  g.save();g.translate(1348+6*sin(3*t),661)
  let d=g.createLinearGradient(0,-64,0,64);d.addColorStop(0,'#fff5b4');d.addColorStop(.4,'#ffda62');d.addColorStop(1,'#da6712')
  g.beginPath();g.moveTo(-111,-42);g.lineTo(42,-42);g.lineTo(42,-72);g.lineTo(120,0);g.lineTo(42,72);g.lineTo(42,42);g.lineTo(-111,42);g.closePath()
  g.lineJoin='round';g.shadowColor='#46180188';g.shadowBlur=16;g.shadowOffsetY=7
  for(const [w,c] of [[14,'#713407'],[7,'#fff3b1']]){g.lineWidth=w;g.strokeStyle=c;g.stroke();g.shadowBlur=g.shadowOffsetY=0}
  g.fillStyle=d;g.fill();g.fillStyle='#552205';g.font='900 30px system-ui';g.textAlign='center';g.fillText('NAVEGA',-20,11)
  g.restore()
 }
 function frame(dt){
  t+=dt
  g.drawImage(art('port'),0,0,1536,864)
  const bob=sin(2.54*t),ex=awake(done,.64)
  for(let i=0;i<38;i++)spark((i*179+129)%1480+20,348+(i*221)%460,Math.max(0,6*sin(i+3*t)))
  if(t-leap<1.6){
    let f=(t-leap)/1.6
    pic('fish',1460-175*f,470-177*sin(f*pi),122,(f-.46)*2)
    if(f<.25||f>.75)pic('splash',f<.25?1450:1280,508,125)
  }
  for(const x of [164,502])oval(x,456,85,12,'#47190264')
  let j=awake(jump,.65),h=awake(hop,.47)
  // En Rosset du la gorra de capità durant tota la visita al moll.
  const prompt=!armed&&!hand&&t>3.7?Math.max(0,sin((t-3.7)*pi*2/9))**8:0
  cut('catch',164,458-55*j-8*prompt,182,.017*bob+.14*j+.08*prompt,true)
  cut('mouse',510,456-38*h,158,-.22*h+.026*sin(t*4.5))
  if(armed||hand){pic('box4',343,403,165);if(armed)dot(112,349,12)}
  for(let i=0;i<4;i++){
    const f=(t*.58+i/4)%1
    g.save();g.globalAlpha=(1-f)*.77;g.strokeStyle='#fffee4';g.lineWidth=3
    g.beginPath();g.ellipse(933,671,150+173*f,25+54*f,0,0,2*pi);g.stroke();g.restore()
  }
  oval(933,674,212,36,'#00484077')
  g.save();g.translate(928,582+7*bob+10*ex);g.rotate(.017*sin(2*t)+.06*ex);g.translate(-928,-582)
  g.save();g.globalAlpha=.22;g.translate(0,1350);g.scale(1,-1);pic('nut',929,573,455);g.restore()
  line(834,157,724,521,4,'#8e4a1f');line(834,157,724,521,1.9,'#ffdfaa')
  post(834,148,834,560)
  post(834,481,1142,489)
  oval(834,141,16,16,'#9b410b');oval(833,139,14,14,'#ffbd34');oval(829,133,6,6,'#fffcbc')
  if(!armed){
    g.save();g.globalAlpha=hand?.57:.25+.09*bob;pic('sail',980,327,353);g.restore()
    g.save();g.setLineDash([6,14]);g.lineDashOffset=-t*32;g.strokeStyle='#fff9ce';g.lineWidth=5
    g.beginPath();g.moveTo(837,177);g.quadraticCurveTo(892,302,1144,441);g.quadraticCurveTo(1007,500,820,480);g.stroke();g.restore()
    spark(833,191,17+bob*5)
  }else{
    sail(980,327,353+5*bob+13*ex,-.008*bob)
    window.obra09?.draw(g,"vela",935,404,166,91,-.008*bob)
    for(const y of [187,200,441,456,470])line(822,y,850,y-4,5,'#fcd381')
    if(has(1,0))pic('flower0',832,157,79,t*.38)
  }
  pic('nut',929,573,455)
  g.restore()
  if(!armed){
   if(!hand){
    for(let i=0;i<9;i++){
     let a=((i/9+t*.43)%1)
     oval(514+309*a,335-59*sin(pi*a),5,5,'#fffad3')
    }
    const [x,y]=origin();sail(x,y,238,.04*bob);dot(414,379,17)
    if(guide.again)guide.show(t,'tap','TOCA LA VELA',[x,y],[207,269])
    else guide.show(t,'sail','POSA LA VELA',[x,y],[207,269],u=>[x+(980-x)*u,y-56*sin(pi*u)])
   }else sail(hand.x,hand.y,294,-.032)
  }else{
    if(t-done>.45)arrow()
    if(!go)guide.show(t,'boat','TOCA LA BARCA',[945,583],[207,269])
    if(t-done<1.6){
     for(let i=0;i<26;i++){
      let r=(t-done)*136+115
      spark(960+sin(i*2.4)*r,355+Math.cos(i*2.4)*r,15*(1-(t-done)/1.6))
     }
    }
  }
 }
 function down(x,y){
  if(armed){
   if((x>1200&&y>544&&y<765)||(x>695&&x<1187&&y>131&&y<714)){guide.reset(t);go=true;return}
  }else{
   if(x>267&&x<553&&y>153&&y<469){hand={x0:x,y0:y,x,y};play(1,.17,.6,'pop');return}
  }
  guide.miss(t)
  if(x<265&&y>176&&y<510){jump=t;play(2,.25,.6,'fox');leap=t;guide.ask()}
  else if(x<624&&x>=266&&y>190&&y<496){hop=t;play(2,.25,.6,'pop')}
  else if(x>1170||y>510){leap=t;play(3,.28,.7,'pea')}
 }
 function move(x,y){if(hand){hand.x=x;hand.y=y}}
 function up(x,y,cancel){
  if(go){go=false;if(!cancel&&x>680&&y>100)boat();return}
  if(!hand)return
  let ok=Math.hypot(hand.x0-x,hand.y0-y)<42||(x>640&&x<1220&&y>98&&y<698)
  hand=null
  if(!ok||cancel){if(!cancel)guide.miss(t);return}
  enllac.rig();armed=true;done=hop=jump=leap=t;play(1,.58,.91,'win')
 }
 return {frame,down,move,up,help:guide.ask,close(){hand=null}}
}
