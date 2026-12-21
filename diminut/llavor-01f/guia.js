// Pistes que esperen. The five visible buttons keep their names for screen readers.
// View settings belong only to the current session, even when TORNAR ends a journey.
let guia,wordsOn=true;
const wordsBtn=$('#words'),musicBtn=$('#music');
wordsBtn.onclick=()=>{
 wordsOn=!wordsOn;
 document.body.classList.toggle('illustrated',!wordsOn);
 wordsBtn.setAttribute('aria-pressed',String(wordsOn));
 wordsBtn.setAttribute('aria-label',wordsOn?'Amaga el text':'Mostra el text');
 guia.still=t
};
musicBtn.onclick=()=>{
 musicOn=!musicOn;
 musicBtn.setAttribute('aria-pressed',String(musicOn));
 musicBtn.setAttribute('aria-label',musicOn?'Atura la música':'Activa la música');
 if(!muted)audio()
};
function guiaReset(){
 guia={still:t,step:'',didTrain:false,didFlower:false,didHigh:false,
    left:false,touched:false,flutter:false,surf:false,cameBack:false,
    mark:0,band:'',zone:'',row:null,slides:0,returns:0,boatHops:0,called:false,again:false,lit:false,
    wins:-20,tries:0,age:0,stepAt:-1,waiting:false,navigated:false,guests:null,
    pet:false,asked:'',showNow:false};
}
// Progress, not tapping speed, determines when Rosset lends a paw.
function guiaDone(){
 guia.tries=guia.age=0;guia.waiting=false;guia.still=t;guia.lastTry=null;
 guia.asked='';guia.showNow=false
}
function guiaWin(){guiaDone();guia.wins=t}
function guiaPress(){
 const G=guia;
 G.waiting=!!G.step;
 G.still=t;G.age=0;G.showNow=false
}
function guiaScene(){
 if(mode==='map')return 'map';
 if(mode!=='flight'||sky.trip||bay.travel||bay.approach||sky.enterTarget||sky.guide)return '';
 if(port.mode==='sail')return bay.place;
 if(port.mode==='air')return sky.high?'high':'garden';
 return ''
}
function guiaChoice(zone){
 const G=guia,V=conill,h=sky,P=port,B=bay;
 const pointCue=(txt,x,y)=>[txt,x,y];
 if(zone==='map')return ['EL VIATGE DE LA LLAVOR',149,415];
 if(!zone)return [''];
 if(V.stage==='sneeze'||V.stage==='tickle'||V.stage==='bye'&&t-V.gust<3.1)return [''];
 if(zone==='lake'&&G.guests){
   if(frog.jump)return [''];
   if(frog.state!=='boat'||bridge.loc!=='boat'){
     const x=frog.x-P.cam;
     if(x>38&&x<1242)return pointCue('TOCA LA GRANOTA',x,frog.y-36);
     return partyTarget('TOCA LA GRANOTA')
   }
   if(P.x>836)return ['CAP A L’ESQUERRA',P.x-P.cam,P.y-23,-334,0,'drag'];
   return partyTarget('TORNAM A LA FESTA')
 }
 const visitor=V.stage!=='quiet'&&(V.manual||!V.passive||G.askVisitor);
 if(visitor&&V.stage!=='bye'&&V.stage!=='sneeze'){
    if(V.stage==='leaves'||V.stage==='rise')return [''];
    return ['FES-LI PESSIGOLLES',V.nx-(zone==='high'?h.cam:P.cam)-35,V.ny,70,0,'tickle']
 }
 const collectCue=llavors07.guide(zone);
 if(collectCue)return collectCue;

 if(zone==='garden'){
    if(rest==='flower')G.didFlower=true;
    if(steam>=0||rest==='train')G.didTrain=true;
    if(h.resumeSong){const b=butterfly();return pointCue('TOCA LA PAPALLONA',b.x,b.y)}
    if(!G.didFlower&&!G.didTrain&&!G.didHigh)return pointCue('TOCA LA MARGARIDA',514,437);
    if(G.didFlower&&!G.didTrain&&!G.didHigh)return pointCue('VOLA SOBRE EL TREN',989,391);
    const b=butterfly();return pointCue('TOCA LA PAPALLONA',b.x,b.y)
 }
 if(zone==='high'){
    G.didHigh=true;
    if(h.swarm&&!G.flutter){
      if(h.swarm.repeat)G.flutter=true;
      else if(h.cam>115&&h.cam<680)return ['DIBUIXA UN CAMÍ',585,348,148,-97,'loop']
    }
    if(h.answering)return [''];
    // Even if we already met the bird, there is a new song to share.
    // The side arrow and the actual nest use different hit areas.
    const pending=h.tune.length&&!h.fresh;
    if(pending&&(h.tune.length>=2||h.resumeSong||h.cam>175)){
      if(NEST-h.cam>1180)return pointCue('VOLA FINS AL NIU',1226,332);
      return pointCue('TOCA L’OCELLET',NEST-h.cam,378)
    }
    if(P.visits&&V.boatCount&&V.skyCount&&!h.met&&!pending&&h.cam>=128)return pointCue('VOLA A LES FLORS',54,332);
    if(P.visits&&V.skyCount&&h.met&&!G.flutter&&!h.swarm&&h.cam>60)return pointCue('TOCA LA COVA',1094-h.cam,202);
    if(!pending&&P.visits&&V.boatCount&&!V.skyCount&&h.cam>490)return pointCue('TOCA LA FLETXA',54,332);
    if(!pending&&P.visits&&V.boatCount&&!V.skyCount&&h.cam<=490)
      return pointCue('TOCA LA MADUIXA',670-h.cam,270);
    if(h.cam<128||pending){
      if(h.fresh)return pointCue('TOCA LA NOU',inlet().x-h.cam,inlet().y);
      const b=bells.find((v,i)=>!h.tune.includes(i))||bells[0];
      return pointCue(pending?'TOCA UNA ALTRA FLOR':'TOCA UNA FLOR',b.x-h.cam,b.y+b.r*.52)
    }
    if(h.cam>750&&!h.met)return pointCue('TOCA EL NIU',NEST-h.cam,378);
    if(h.cam>750&&h.met&&!h.tune.length)return pointCue('VOLA A LES FLORS',54,332);
    if(!G.flutter&&!h.swarm&&h.led&&!P.visits)return pointCue('TOCA LA COVA',1094-h.cam,198);
    const b=inlet();
    if(P.visits>0&&V.skyCount>0&&b.x-h.cam>145&&b.x-h.cam<1160)return pointCue('TORNA A LA NOU',b.x-h.cam,b.y);
    if(b.x-h.cam>85&&b.x-h.cam<1200)return pointCue('TOCA LA NOU',b.x-h.cam,b.y);
    return pointCue('TOCA EL MOLL',1150-h.cam,504)
 }
 if(zone==='lake'){
 const windCue=vela08.cue();if(windCue)return windCue;
 if(atPier()&&!frog.jump&&frog.x-P.cam>46&&frog.x-P.cam<1232)return pointCue('TOCA LA GRANOTA',frog.x-P.cam,frog.y-35);
 if(bridge.loc==='boat'&&frog.state==='boat'&&!frog.tried&&P.x<1500&&!surfing())return ['ESTIRA I AMOLLA',frog.x-P.cam,frog.y-32,-88,54,'drag'];

   const a=P.board;
   if(B.slides>G.slides||B.visits>G.returns){
     G.cameBack=true;G.slides=B.slides;G.returns=B.visits
   }
   if(G.cameBack&&P.x<1590)G.cameBack=false;
   if(G.cameBack)return pointCue('TOCA LA LLAVOR',P.x-P.cam-P.dir*20,P.y-boatWidth(P.y)*.78);
   if(P.x>=1530&&1940-P.cam<1248)return pointCue('TOCA LA CASCADA',1940-P.cam,322);
   if(!G.navigated&&!surfing()&&a.stage==='drift'&&!P.dropCount){
     // The first bend keeps the floating petal in view on the left.
     return pointCue('TOCA L’AIGUA',P.x-P.cam+(P.x>918?-238:245),558)
   }
   const aboard=(surfing()&&a.stage!=='call')||a.stage==='pick'||a.stage==='jump';
   if(aboard)G.surf=true;
   if(aboard&&P.dropCount===0){
     let g=P.leaves.map(leafGeometry).find(v=>v.x-P.cam>74&&v.x-P.cam<1205);
     if(g)return ['ESTIRA LA GOTA',g.x-P.cam,g.y+38,0,133,'drag'];
   }
   if(a.stage==='drift'&&!G.surf&&a.x-P.cam>47&&a.x-P.cam<1211&&P.visits===1){
      return pointCue('TOCA EL PÈTAL ROSA',a.x-P.cam,a.y-11)
   }
   if(!V.boatCount&&V.stage==='quiet'&&G.surf&&916-P.cam>106&&916-P.cam<1174)
     return pointCue('TOCA EL TRÈVOL',916-P.cam,151);
   if(P.visits>1&&P.x<910&&!surfing()&&!G.surf)return pointCue('TOCA EL PÈTAL ROSA',a.x-P.cam,a.y-11);
   return ['MOU LA BARCA',P.x-P.cam,P.y-22,Math.min(330,1205-P.x+P.cam),0,'drag']
 }
 if(zone==='cove'){
   if(B.fox&&!B.fox.back&&!B.fox.ask)return pointCue('TOCA LA BOMBOLLA',B.fox.x,B.fox.y);
   if(B.ready){
     const n=B.frog===4?2:4,[xx,yy]=bayLens[n];
     return pointCue('TRIA UNA FINESTRA',xx,yy+22)
   }
   if(B.frog<0)return pointCue('TOCA UNA FINESTRA',585,119);
   return pointCue('TOCA LA CANYA',868,537)
 }
 if(zone==='pools'){
    if(G.boatHops)return pointCue('BAIXA PER LA FULLA',929,551);
    const i=B.slot>=2?0:4,[X,Y]=bayPools[i];
    if(B.hops===0&&B.frog>=0)return pointCue('TOCA UN BASSIOT',X,Y);
    const b=bayBoat();return ['ARROSSEGA LA NOU',b.x,b.y-23,X-b.x,Y-b.y+24,'drag']
 }
 return ['']
}
function partyTarget(label){
 const b=guia.guests.getBoundingClientRect(),r=canvas.getBoundingClientRect();
 return [label,(b.right-r.left-b.height*.61)*1280/r.width,(b.top-r.top+b.height*.5)*720/r.height]
}
// Location of the real Rosset in each view, including the moving hull.
function guiaFox(zone){
 if(zone==='garden'){
   const [X,Y]=spot();
   const paws=rest==='flower'?petalY(x+35)-petalY(x)+roll*35:0;
   return rest==='branch'||rest==='flower'?[X+42,Y+paws-42]:[X+20,Y-77]
 }
 if(zone==='high'){
   if(!sky.target&&dist(sky.X-1536,sky.Y-459)<40&&dist(sky.dx,sky.dy)<32)
     return [sky.X-sky.cam+33,sky.Y-33];
   return [sky.X-sky.cam+(sky.airDir||1)*16,sky.Y-62]
 }
 if(zone==='lake'){
   if(surfing()){const b=surfPose(port.board);return [b.x-port.cam,b.y-boardSize(port.board)*.45]}
   return [port.x-port.cam+port.dir*boatWidth(port.y)*.27,port.y-boatWidth(port.y)*.4]
 }
 if(zone==='pools'||zone==='cove'){
   if(bay.fox)return [bay.fox.x,bay.fox.y];
   const b=bayBoat();return [b.x+b.dir*b.w*.27,b.y-b.w*.4]
 }
}
function guiaFoxHit(p){
 const zone=guiaScene(),pos=guiaFox(zone);
 if(!pos||mode!=='flight')return false;
 if(zone==='high'&&guia.step==='TOCA LA MADUIXA'&&((p.x+sky.cam-670)/83)**2+((p.y-262)/73)**2<=1)return false;
 const dx=p.x-pos[0],dy=p.y-pos[1];
 if(zone==='lake'&&(atPier()||bridge.loc==='boat')&&!frog.jump){
    // On the bow the frog and the fox lean very close together.
    if(dist(p.x+port.cam-frog.x,p.y-frog.y+36)<dist(dx,dy))return false
 }
 // The pink petal itself still calls him back. Asking his advice while
 // he rides mustn't take him off the wave he's about to show us.
 if(zone==='lake'&&surfing()&&p.y>port.board.y-port.board.z-34)return false;
 const w=zone==='high'?34:zone==='pools'?33:zone==='lake'&&surfing()?59:46;
 return (dx/w)**2+(dy/(w+5))**2<=1
}
function guiaPet(direct=true){
 const zone=guiaScene(),G=guia;
 if(!zone||mode!=='flight'||ptr!==null)return false;
 if(direct){
  // Keep the sneeze, the little splash and his bubble.
  if(zone==='garden'&&rest==='flower'){
   if(sneeze<0&&t-ring>.72)sniff();
   else if(sneeze>0&&t-sniffAt>.57){sneeze=t+.26;sniffAt=sneeze-1.67}
  }
  if(zone==='lake'){
    if(surfing()){
      const b=port.board;b.lean=.14*b.face;
      ploc(515,.35);splash(b.x,b.y,6,85)
    }
    else {port.heave=-64;ploc(477,.6);splash(port.x,port.y,11,115)}
  }
  if(zone==='cove'){bayWindFox();bay.fox.ask=true}
 }
 if(conill.stage==='sniff')G.askVisitor=true;
 G.waiting=false;G.lastTry=null;G.tries=0;
 // First ask: he looks and a spark shows where. Ask again for the exact
 // gesture immediately, with a short caption if text is switched on.
 const row=guiaChoice(zone);
 G.showNow=!!row[0]&&G.asked===row[0];
 G.asked=row[0];G.step=row[0];G.row=row;
 G.age=G.showNow?7.12:3.93;G.still=t-G.age;
 return true
}
window.ajudaRosset=()=>trainFrame?!!trainFrame.contentWindow?.ajudaRosset?.():guiaPet(false);
function guiaLook(){
 const G=guia;
 if(!G||G.age<3.1||G.row?.length<3||ptr!==null||mode!=='flight')return 0;
 const k=G.age-3.1;
 return ease(k/.48)*(1-ease((k-4.1)/.6))
}
// One gold spark flies from his paw to the next gesture, then fades.
function guiaTrail(G,zone,r){
 const pos=guiaFox(zone);if(!pos)return;
 const [x0,y0]=pos,win=t-G.wins;
 if(win>=0&&win<1.2){
   c.save();c.globalAlpha=Math.sin(win/1.2*pi);
   for(let j=0;j<5;j++){
     const a=pi*(1.12+j*.19);
     glint(x0+Math.cos(a)*(39+29*win),y0+Math.sin(a)*(41+21*win)-9*win,6+j%2*4)
   }
   c.restore()
 }
 if(r.length<3||G.age<4||r[1]<0||r[1]>1279)return;
 const age=G.age-4;if(age>2.95)return;
 const [,X,Y]=r,d=dist(X-x0,Y-y0),bend=Math.min(77,d*.14);
 c.save();
 const q=age/1.64;
 for(let j=9;j>=0;j--){
   const u=q-j*.025;if(u<0||u>1)continue;
   const a=ease(u),x=mix(x0,X,a),y=mix(y0,Y,a)-bend*Math.sin(pi*a);
   c.globalAlpha=ease(u*8)*(1-j*.085);
   if(!j)glint(x,y,11);else dot(x,y,3.8-.22*j,'#fff5b4')
 }
 const v=clamp((age-1.42)/1.52,0,1);
 c.globalAlpha=Math.sin(pi*v);
 glow(X,Y,54,'#fff48d');ovalLine(X,Y,22+16*v,22+16*v,'#512942b0',6);ovalLine(X,Y,22+16*v,22+16*v,'#fff9ce',3);
 c.restore()
}
function guiaDraw(){
 const G=guia,zone=guiaScene(),V=conill;
 if(G.zone!==zone){
   G.zone=zone;G.still=t;
   document.body.classList.toggle('river',port.mode==='sail');
 }
 const top=zone==='high'||zone==='pools'||zone==='lake';
 const band=top?'top':'bottom';
 if(band!==G.band){G.band=band;hint.dataset.band=band}
 if(V.stage==='quiet')G.askVisitor=false;
 const r=guiaChoice(zone);
 G.row=r;
 if(G.step!==r[0]){
   guiaDone();G.step=r[0]
 }
 const busy=ptr!==null||!zone||zone==='map';
 if(busy)G.still=t;
 if(G.waiting&&ptr===null){
   G.waiting=false;
   // Repeated taps in the same place without a change of action.
   if(move>=28){G.tries=0;G.lastTry=null}
   else if(G.lastTry&&t-G.stepAt<6&&dist(down.x-G.lastTry.x,down.y-G.lastTry.y)<135)
     G.tries++;
   else G.tries=1;
   G.stepAt=t;if(move<28)G.lastTry=down;
   if(G.tries>=2)G.still=t-6.95;
 }
 G.age=busy?0:t-G.still;
 // Keep the intended button legible when the demonstration sits behind it.
 back.classList.toggle('guia-focus',G.age>=4&&G.step==='TORNA A L’HORT');
 if(G.guests)G.guests.classList.toggle('guia-focus',G.age>=4&&G.step==='TORNAM A LA FESTA');
 const label=zone==='map'||(!(G.guests&&zone==='lake')&&(G.age>=9.3||G.showNow))?r[0]:'';
 if(hint.textContent!==label)hint.textContent=label;
 const op=label?'1':'0';
 if(hint.style.opacity!==op)hint.style.opacity=op;
 if(busy)return;
 guiaTrail(G,zone,r);
 if(r.length<3||r[1]<0||r[1]>1279)return;
 // The illustration demonstrates only the gesture, without moving the player.
 const age=G.age-7;
 if(age<0)return;
 const q=age/2.46;
 if(q>=1)return;
 let [,X,Y,dx=0,dy=0,how='tap']=r;
 let z=ease((q-.14)/.65),tap=Math.sin(pi*clamp(q,0,1));
 if(how==='tickle')z=.5-.5*Math.cos(q*pi*5);
 const where=u=>how==='loop'?[X+dx*Math.sin(2*pi*u),Y+dy*Math.cos(2*pi*u)]:[X+dx*u,Y+dy*u];
 c.save();c.globalAlpha=.92*ease(q/.14)*ease((1-q)/.21);
 if(how!=='tap'&&how!=='tickle'){
   for(let j=1;j<20;j++){
     let f=j/20,[x,y]=where(f);
     dot(x,y,3.8,'#523654a8',2);dot(x,y,f<z?3.5:2.6,f<z?'#fff5b4':'#fffef696',3)
   }
 }
 const [xx,yy]=where(z);
 c.translate(xx,yy);
 const s=how==='tap'?1+.17*Math.cos(q*4*pi):1;
 c.scale(s,s);
 glow(0,0,38,'#ffec9d9c');
 ovalLine(0,0,20,20,'#5132569c',6);ovalLine(0,0,20,20,'#fff6b8',3);
 dot(0,0,6,'#fffef5',4);
 // An ivory pointing hand, outlined in plum like the other controls.
 c.translate(2,2);c.rotate(-.27);
 const hand=new Path2D('M-3 28V4C-3 -3 7 -3 7 4L7 19Q13 15 16 21Q22 18 25 24Q34 22 33 32L31 44Q30 49 25 54L24 58H2L0 52L-15 33C-19 25 -11 22 -6 28L-3 31Z');
 c.fillStyle='#fffbdf';c.strokeStyle='#563446';c.lineJoin='round';c.lineWidth=3.3;c.fill(hand);c.stroke(hand);
 c.strokeStyle='#ce9947';c.lineWidth=3;c.beginPath();c.moveTo(2,52);c.lineTo(24,52);c.stroke();
 c.restore()
}
