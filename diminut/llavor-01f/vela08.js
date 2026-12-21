// FORMIGUER-08 · La vela de rosella. The seed remains intact on the bow side.
// Only the lake has wind. The rig lowers for the passage behind the waterfall.
const vela08=(()=>{
 const fan={x:1342,y:156};
 let S,link,petal;
 function reset(){
   link=outer&&parent.enllac;
   const gift=!!link?.has?.(1,4),rig=gift&&!!link.state().sail;
   petal=gift&&link.art('sail');
   S={gift:!!petal,rig,open:!!rig,hoist:rig?1:0,sheet:.16,trim:0,turn:0,spin:0,
     fans:0,drags:0,show:-30,blast:-30,puff:-30,roar:-30,wave:-30,spray:-30,side:1};
 }
 function live(){return S?.gift&&port.mode==='sail'&&bay.place==='lake'&&!bay.travel}
 function span(){return live()?S.hoist:0}
 function raise(){
   if(!S.rig){link.rig();S.rig=true;chime()}
   else{note(475,.49,.11,0,791);note(950,.44,.066,.094,1370)}
   S.open=true;S.show=t;
   note(627,.61,.09,.04,1743,true);
   port.heave=-56;port.spin=-.2*port.dir;
 }
 function fold(){
   S.open=false;S.blast=-30;port.aim=null;
   note(874,.53,.087,0,500);note(680,.53,.084,.013,252,true);
   port.heave=-32
 }
 function blow(){
   const P=port;
   if(!S.open)raise();
   const side=P.x>1450?-1:P.x<549?1:P.dir;
   S.side=side;S.blast=t;S.fans++;
   // A little fish follows the bow wave and dives back in before the turn.
   S.fish={x:P.x+213*side,y:P.y<550?P.y+90:P.y-65,dived:false};
   P.aim=waterGoal(P.x+side*825,mix(P.y,529,.34));
   note(320,1.58,.173,0,978,true);note(756,.86,.06,.25,265,true);
   note(730,.4,.04,.16,1274);note(1340,.47,.045,.36,966);
   P.spin=-.41*side;P.heave=-91;ripple(P.x,P.y,190,false);
 }
 // Screen-space deflection is independent of the scrolling water and of the
 // boat changing tack. Release leaves an inertial coast, never a stuck throttle.
 function steer(h,p,final){
   if(!live()||h.kind!=='rig')return;
   const P=port,dx=p.x-h.from.x,dy=p.y-h.from.y;
   if(move<16&&!h.tacking&&dist(dx,dy)<16){
     if(final){if(S.open)fold();else raise()}
     return
   }
   if(!h.tacking){
     h.tacking=true;S.drags++;if(!S.open)raise();
     S.blast=-30;note(304,.79,.112,0,1051,true)
   }
   const a=clamp(dx/123,-1,1);
   P.aim=waterGoal(P.x+a*(final?266:380),h.startY+dy*1.3);
   S.trim=a;
   if(final)S.puff=t;
 }
 function tick(dt){
   if(!live())return;
   const P=port,h=P.down,age=t-S.blast;
   S.hoist=soft(S.hoist,S.open&&!bay.approach?1:0,8.5,dt);
   if(h?.kind==='rig')steer(h,h.p,false);
   else S.trim=soft(S.trim,0,3.8,dt);
   S.spin=soft(S.spin,(1-ease((age-.12)/2.5))*16+.36+Math.sin(t*1.8)*.18,7.5,dt);
   S.turn=(S.turn+dt*S.spin)%(pi*2);
   if(S.fish&&!S.fish.dived&&age>.98&&age<1.38){
      const X=S.fish.x+S.side*317,Y=S.fish.y;
      S.fish.dived=true;ploc(579,.41);splash(X,Y,19,172);ripple(X,Y,136,false);
   }
   const v=Math.abs(P.vx+P.waveForce),power=clamp(v/580,0,1.1)*span();
   S.sheet=soft(S.sheet,power*.71+Math.abs(S.trim)*.27,5.7,dt);
   if(power>.52&&!bay.approach){
    if(t-S.wave>.29){
     S.wave=t;ripple(P.x-P.dir*79,P.y+4,105+power*62,false);
    }
    if(t-S.spray>.127){
     S.spray=t;splash(P.x+P.dir*77,P.y+4,3,111*power);
    }
    if(t-S.roar>1.3){
     S.roar=t;note(448,1.74,.068*power,0,912,true)
    }
   }
 }
 function force(){
   return live()&&!bay.approach?S.hoist*(.42+.41*Math.abs(S.trim)+.48*ease(1-(t-S.blast)/2.5)):0
 }
 function fox(){
   if(!live()||surfing())return 0;
   return S.hoist*Math.max(ease((Math.abs(port.vx)-186)/418),ease(1-(t-S.blast)/1.53),ease(1-(t-S.show)/1.16))
 }
 // Mast, cloth and hit test all share the current yaw, heave, scale and heel.
 function pose(P){
   const w=boatWidth(P.y),turn=clamp((t-P.turn)/.31,0,1);
   const y=P.y+P.bob+3*Math.sin(3*t)+6*Math.sin(pi*turn);
   const face=P.dir;
   const a=P.angle+.016*Math.sin(t*2.26)-.023*face*S.sheet;
   const x0=-face*w*.343,y0=-w*.157;
   const px=P.x+x0*Math.cos(a)-y0*Math.sin(a),py=y+x0*Math.sin(a)+y0*Math.cos(a);
   const room=face===1?px-P.cam:P.cam+1280-px;
   const L=Math.min(w*.676,Math.max(58,room-11));
   const width=L*(.77+.22*S.hoist-.16*Math.abs(S.trim));
   const H=w*(.33+.51*S.hoist);
   return {x:px,y:py,face,a,w,width,H}
 }
 function anchor(f,X,Y){
   return {x:f.x-f.face*X*Math.cos(f.a)-Y*Math.sin(f.a),y:f.y-f.face*X*Math.sin(f.a)+Y*Math.cos(f.a)}
 }
 function mark(f){
   if(S.hoist>.72&&art09())return anchor(f,f.width*.22,-f.H*.62)
   return S.hoist>.34?anchor(f,f.width*.56,-f.H*.365):anchor(f,59,-40)
 }
 function input(p){
   if(!live())return false;
   const P=port,X=p.x+P.cam,Y=p.y,f=pose(P);
   const dx=X-f.x,dy=Y-f.y;
   const u=-(dx*Math.cos(f.a)+dy*Math.sin(f.a))*f.face;
   const v=dx*Math.sin(f.a)-dy*Math.cos(f.a);
   const turbine=dist(X-fan.x,Y-fan.y)<67;
   const wide=S.hoist<.3?103:f.width*(1-.6*ease((v/f.H-.46)*2));
   const cloth=u>=-12&&u<wide+18&&v>=4&&v<Math.max(74,f.H+12);
   if(!turbine&&!cloth)return false;
   if(!turbine&&surfHit(X,Y))return false;
   P.down={kind:turbine?'fan':'rig',from:p,p,startY:P.y};
   P.aim=null;P.marked=t;sky.until=0;
   return true
 }
 function release(h,p){
   if(h.kind==='fan'){blow();return true}
   if(h.kind!=='rig')return false;
   steer(h,p,true);return true
 }
 function cue(){
   if(!live()||surfing()||bay.approach||port.board?.stage!=='drift')return;
   const f=pose(port),m=mark(f),x=m.x-port.cam;
   if(S.open&&S.fans&&t-S.blast<=1.16)return [''];
   if(S.open&&S.fans&&!S.drags&&t-S.blast<10.5)return ['MOU LA VELA',x,m.y,x<610?164:-164,-32,'drag'];
   if(port.x>1540)return;
   if(!S.rig)return ['TOCA EL PÈTAL VERMELL',x,m.y];
   if(!S.open&&t-port.first<13)return ['ALÇA LA VELA',x,m.y];
   if(S.open&&!S.fans&&!S.drags&&fan.x-port.cam<1225&&t-port.first<14)return ['TOCA EL MOLINET',fan.x-port.cam,fan.y];

 }
 function spot(x,y){
   c.save();glow(x,y,36+3*Math.sin(t*3),'#ffdf75');
   dot(x,y,15,'#ffe9ae');dot(x,y,13,'#281735');dot(x,y,9.5,'white');c.restore()
 }
 function stick(x,y,X,Y,r){
   c.save();c.lineCap='round';
   for(const [w,s] of [[r+3,'#501f0b'],[r,'#b65518'],[r*.64,'#e68a30'],[r*.22,'#fff09a']]){
    c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   }
   c.restore()
 }
 function spinner(){
   if(!live()||fan.x-port.cam>1347)return;
   const {x,y}=fan;
   c.save();c.translate(x,y);
   stick(0,0,-1,102,7);
   for(let j=0;j<4;j++)stick(-6,93+j*3,5,95+j*3,2);
   if(!S.fans)glow(0,0,84+Math.sin(t*4)*6,'#ffe27c');
   c.rotate(S.turn);
   c.shadowColor='#49220080';c.shadowBlur=6;c.shadowOffsetY=3;
   c.drawImage(link.art('fan'),-67,-65,135,130);
   c.restore()
 }
 function drawWind(){
   const P=port,age=t-S.blast;
   if(age>2.65)return;
   const fish=S.fish;
   if(fish&&age>.13&&age<.98){
      const u=(age-.13)/.85,h=4*u*(1-u),w=74*Math.min(1,h*2.7);
      c.save();c.translate(fish.x+S.side*317*u,fish.y-79*h);c.scale(-S.side,1);
      c.rotate(Math.atan((2*u-1)*.92));c.drawImage(link.art('fish'),-w/2,-w*.428,w,w*.856);c.restore();
   }
   c.save();c.lineCap='round';
   for(let j=0;j<11;j++){
     let u=(age-j*.13)/1.29;
     if(u<0||u>1)continue;
     const Y=fan.y+54+(P.y-fan.y-141)*u-31*Math.sin(j*4);
     const X=mix(fan.x,P.x+S.side*265,u)-226*Math.sin(pi*u);
     c.globalAlpha=.78*Math.sin(pi*u);
     c.strokeStyle='#fff9d8';c.lineWidth=2+(j%3);c.beginPath();
     c.moveTo(X,Y);c.bezierCurveTo(X+79,Y+23,X+89,Y-15,X+115,Y-15);c.stroke();
     if(j%3===0)glint(X-9,Y,8);
     else{c.save();c.translate(X,Y);c.rotate(Math.sin(4*j+t*8)*1.5);dot(0,0,10,'#ffb998',4);dot(-1,-1,8,'#e52a13',3.3);c.restore()}
   }
   c.restore()
 }
 function art09(){return parent.obra09?.img('vela')}
 // Keep the picture legible on either tack. Without a poppy this is a pennant,
 // not an upgrade to the boat's speed or a shortcut past the workshop.
 function tela09(f,x,y,w){
   c.save();c.translate(x,y);c.scale(-f.face,1)
   c.shadowBlur=0;c.shadowOffsetY=0
   parent.obra09.draw(c,'vela',0,0,w,.584*w,.025*Math.sin(t*4.4))
   c.restore()
 }
 function rig(){
   const painting=art09()
   if(!live()&&(!painting||port.mode!=='sail'||bay.place!=='lake'||bay.travel))return
   if(live())drawWind();
   const f=pose(port),h=f.H,u=S.hoist;
   const turn=clamp((t-port.turn)/.31,0,1);
   c.save();c.translate(f.x,f.y);c.rotate(f.a);c.scale(-f.face,1);
   c.globalAlpha*=1-.8*Math.sin(pi*turn);
   c.lineCap=c.lineJoin='round';
   const width=f.width,lift=h-11,base=-22;
   if(painting&&!S.rig&&!bay.approach){
      const size=Math.min(width*1.16,f.w*.564),top=-(S.gift?82:36)-size*.64
      stick(-1,5,0,top,5.6)
      dot(0,top,6,'#ffd262')
      stick(0,top+4,20,top+4,2)
      tela09(f,16+size*.5,top+7+size*.292,size)
   }
   if(!live()){c.restore();return}
   c.shadowBlur=4;c.shadowColor='#431c0d80';c.shadowOffsetY=3;
   if(u>.05){
      c.save();c.rotate(.018*Math.sin(t*3.1)+.022*S.sheet*Math.sin(t*12));
      c.drawImage(petal,1,-lift,width,Math.max(2,lift+base+9));
      if(painting&&u>.55){
         c.globalAlpha*=ease((u-.55)/.4)
         const size=Math.min(width*.61,h*.5)
         tela09(f,width*.175+size*.5,-29-size*.292,size)
      }
      c.restore()
   }
   if(u<.94){
     const n=1-ease((u-.05)/.89);c.save();c.globalAlpha*=n;
     c.drawImage(petal,1,-74,108,62);c.restore()
   }
   stick(-1,5,0,-h,5.6);
   const spar=Math.max(96,width*.87),ay=base-3*Math.sin(t*4);
   stick(-3,-14,spar,ay,3.9);
   for(let i=0;i<3;i++)stick(-5,-6-i*3.7,4,-3-i*3.7,1.45);
   dot(0,-h,7,'#8b4114');dot(0,-h,5.5,'#fdbc33');dot(-1.5,-h-2,2.4,'#ffffe4');
   if(u>.5){
     c.beginPath();c.moveTo(0,-h+6);c.quadraticCurveTo(17,-h-9,48+6*Math.cos(7*t),-h+2+4*Math.sin(t*8));
     c.lineTo(31,-h+8);c.lineTo(44,-h+18+4*Math.sin(t*6));c.quadraticCurveTo(15,-h+8,0,-h+22);
     c.fillStyle='#ffcf42';c.fill();c.strokeStyle='#ac4b0d';c.lineWidth=1.5;c.stroke();
   }
   c.restore()
 }
 function hints(){
   if(!live()||bay.approach||surfing()||guia.guests)return;
   const P=port,u=pose(P);
   const q=mark(u),near=t-P.first;
   if(P.down?.kind==='rig'&&P.down.tacking){
      const end=P.down.p;
      c.save();c.globalAlpha=.65;
      c.beginPath();c.moveTo(q.x,q.y);c.lineTo(end.x+P.cam,end.y);
      c.lineWidth=3.4;c.strokeStyle='#fff4c9';c.setLineDash([6,8]);c.stroke();c.restore();
   }else if(!S.open&&near>.25&&!surfHit(q.x,q.y))spot(q.x,q.y);
   else if(S.open&&!S.drags&&t-S.blast>1.32&&t-S.blast<10.5&&port.board?.stage==='drift')spot(q.x,q.y);
   else if(S.open&&!S.drags&&near>.35&&near<12&&t-S.blast>2&&port.board?.stage==='drift'){
     glint(q.x,q.y,13+Math.sin(4*t)*3)
   }
   if(S.open&&!S.fans&&fan.x-P.cam<1232&&near>.35&&near<14)spot(fan.x+38,fan.y-25)
   else if(t-S.blast>2.8)glint(fan.x+7,fan.y-8,8+Math.sin(5*t)*3)
 }
 function miniature(B){
   const painting=art09()
   if(!S?.rig&&!painting)return;
   c.save();c.translate(B.x-15,B.y-3);
   c.rotate(.05*Math.sin(t*2))
   if(S?.rig)c.drawImage(petal,0,-40,34,36)
   stick(0,-4,0,-42,2.4)
   if(painting)parent.obra09.draw(c,'vela',-25,-25,48,28)
   c.restore()
 }
 return {reset,input,release,tick,force,fox,cue,spinner,rig,hints,miniature,art09,rigged:()=>!!S?.rig};
})();

// Workshop shortcut. Share the standard landing and launch states, including
// the frog, backdrop and camera. The usual butterfly route remains available.
window.apropaPort08=()=>{
 if(!outer||mode!=='enter'||port.mode!=='air'||(!parent.enllac.has(1,4)&&!parent.trip13))return false;
 if(parent.trip13&&!parent.trip13.train){bridge.loc='pier';bridge.save=function(x){this.loc=x};restartFrog();start13()}sky.visits++;sky.high=true;sky.airDir=1;sky.startAt=t;sky.X=1032;sky.Y=394;
 sky.flyX=1097;sky.flyY=182;rest=null;played=true;
 beginLanding();
 port.level=1;port.touchdown=port.splash=true;
 advancePort(0);
 mode='flight';entry=t;canvas.style.cursor='default';back.style.visibility='visible';
 draw();guiaDraw();return true
};

function start13(){
 const tag=document.createElement('button'),pic=document.createElement('canvas'),caption=document.createElement('span');
 const tr=parent.trip13;
 pic.width=118;pic.height=94;pic.style.cssText='height:93%;width:auto;pointer-events:none';
 caption.className='caption';tag.append(pic,caption);
 tag.style.cssText='position:absolute;left:50%;transform:translateX(-50%);top:13%;height:9%;font:900 clamp(14px,1.64vw,24px) system-ui;border:.21vw solid #ffe799;padding:0 1.2%;background:#46203ee6;color:#ffefb6;z-index:25;touch-action:manipulation';
 canvas.parentNode.append(tag);guia.guests=tag;
 const q=pic.getContext('2d');
 function stage(){
   if(frog?.state!=='boat'||bridge.loc!=='boat'||frog.jump)return 0;
   return port.x>836?1:2
 }
 guia.finishParty=()=>{
   if(mode==='flight'&&port.mode==='sail'&&bay.place==='lake'&&!bay.travel&&stage()===2&&!tr.guests.includes(3))tr.guests.push(3)
 };
 let shown=-1;
 tag.onclick=()=>{
   if(frog.jump||mode!=='flight'||port.mode!=='sail'||bay.travel||bay.place!=='lake')return;
   const i=stage();
   if(i===0)jumpTo('boat');
   else if(i===1){port.aim=waterGoal(585,507);guiaWin()}
   else{if(!tr.guests.includes(3))tr.guests.push(3);exitFlight()}
 };
 function update(){
   if(mode!=='flight'||!tag.isConnected){tag.hidden=true;return}
   tag.hidden=port.mode!=='sail'||bay.place!=='lake'||!!bay.travel||!!bay.approach;
   const i=stage();
   if(shown!==i){
     if(shown>=0&&!frog.jump)guiaWin();
     shown=i;
     const label=['TOCA LA GRANOTA','CAP A L’ESQUERRA','TORNAM A LA FESTA'][i];
     caption.textContent=label;tag.setAttribute('aria-label',label);
     q.clearRect(0,0,118,94);
     if(i===1){
       q.strokeStyle='#ffed9f';q.fillStyle='#ffed9f';q.lineWidth=12;q.lineJoin=q.lineCap='round';
       q.stroke(new Path2D('M98 47H17 M49 18L17 47L49 76'))
     }else if(i===2){
       q.strokeStyle='#ffcb5c';q.lineWidth=4;
       q.stroke(new Path2D('M4 3 Q59 23 114 3'));
       ['#ff5470','#ffcc44','#76e4cf','#f699fc','#ffcc44'].forEach((col,j)=>{
         const x=6+j*22,y=6+(2-Math.abs(j-2))*4;
         q.fillStyle=col;q.beginPath();q.moveTo(x,y);q.lineTo(x+20,y);q.lineTo(x+10,y+23);q.closePath();q.fill()
       });
       const f=parent.enllac.art('galeta'),fruit=parent.enllac.art('berry');
       if(f)q.drawImage(f,16,40,86,52);
       if(fruit)q.drawImage(fruit,39,30,39,43)
     }else{
       const f=parent.enllac.art('granota');
       if(f){q.save();q.beginPath();q.ellipse(59,47,51,43,0,0,2*pi);q.clip();
         const k=Math.max(102/f.width,86/f.height);
         q.drawImage(f,(118-k*f.width)/2,(94-k*f.height)/2,k*f.width,k*f.height);
         q.restore()}
     }
   }
   requestAnimationFrame(update)
 }
 requestAnimationFrame(update)
}
