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
    mark:0,band:'',zone:'',row:null,slides:0,returns:0,boatHops:0,called:false,again:false,lit:false};
}
function guiaPress(){
 guia.still=t;
 if(guia.zone==='lake'&&guia.cameBack)guia.cameBack=false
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
 const visitor=V.manual&&V.stage!=='quiet';
 if(visitor&&V.stage!=='bye'&&V.stage!=='sneeze'){
    if(V.stage==='leaves'||V.stage==='rise')return [''];
    return ['FES-LI PESSIGOLLES',V.nx-(zone==='high'?h.cam:P.cam)-35,V.ny,70,0,'tickle']
 }
 const collectCue=llavors07.guide(zone);
 if(collectCue)return collectCue;
 if(zone==='garden'&&atPier()&&!G.didHigh)return pointCue('TOCA LA PAPALLONA',butterfly().x,butterfly().y);
 if(zone==='garden'){
    if(rest==='flower')G.didFlower=true;
    if(steam>=0||rest==='train')G.didTrain=true;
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
    if(h.cam<82){
      if(h.tune.length>1&&!h.met)return pointCue('VOLA FINS AL NIU',1226,332);
      const b=bells[0];return pointCue('TOCA LES FLORS',b.x-h.cam,b.y+30)
    }
    if(h.cam>791&&h.met)return pointCue('TORNAM A LES FLORS?',54,332);
    if(h.cam>750&&!h.met)return pointCue('TOCA EL NIU',NEST-h.cam,378);
    if(P.visits&&V.boatCount&&!V.skyCount&&670-h.cam>96&&670-h.cam<1170)
      return pointCue('TOCA LA MADUIXA',670-h.cam,270);
    if(h.tune.length>1&&!h.met)return pointCue('TOCA L’OCELLET',1226,332);
    if(!G.flutter&&h.led&&!P.visits)return pointCue('TOCA LA COVA',1094-h.cam,198);
    const b=footprint();
    if(P.visits>0&&V.skyCount>0&&b.x-h.cam>145&&b.x-h.cam<1160)return pointCue('TORNA A LA NOU',b.x-h.cam,b.y);
    if(b.x-h.cam>85&&b.x-h.cam<1200)return pointCue('TOCA LA NOU',b.x-h.cam,b.y);
    return pointCue('TOCA EL MOLL',1150-h.cam,504)
 }
 if(zone==='lake'){
 const windCue=vela08.cue();if(windCue)return windCue;
 if(atPier()&&frog.x-P.cam>46&&frog.x-P.cam<1232)return pointCue('TOCA LA GRANOTA',frog.x-P.cam,frog.y-35);
 if(bridge.loc==='boat'&&frog.state==='boat'&&!frog.tried&&P.x<1500&&!surfing())return ['ESTIRA I AMOLLA',frog.x-P.cam,frog.y-32,-88,54,'drag'];

   const a=P.board;
   if(B.slides>G.slides||B.visits>G.returns){
     G.cameBack=true;G.slides=B.slides;G.returns=B.visits
   }
   if(G.cameBack)return pointCue('TOCA LA LLAVOR',P.x-P.cam-P.dir*20,P.y-boatWidth(P.y)*.78);
   if(P.x>=1530&&1940-P.cam<1248)return pointCue('TOCA LA CASCADA',1940-P.cam,322);
   const aboard=surfing()||a.stage==='pick'||a.stage==='jump';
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
   if(!P.borrowed&&P.snail.x-P.cam>112&&P.snail.x-P.cam<1150&&P.down?.kind==='snail')return pointCue('TOCA EL CARAGOL',P.snail.x-P.cam,P.snail.y-58);
   if(P.visits>1&&P.x<910&&!surfing())return pointCue('TOCA EL PÈTAL ROSA',a.x-P.cam,a.y-11);
   return ['NAVEGA A LA DRETA',Math.min(807,P.x-P.cam+80),531,324,-4,'drag']
 }
 if(zone==='cove'){
   if(B.fox&&!B.fox.back)return pointCue('TOCA LA BOMBOLLA',B.fox.x,B.fox.y);
   if(B.ready){
     const n=B.frog===4?2:4,[xx,yy]=bayLens[n];
     return ['TRIA UNA FINESTRA',826,573,xx-826,yy+22-573,'drag']
   }
   if(B.frog<0)return pointCue('TOCA UNA FINESTRA',585,119);
   return pointCue('TOCA LA CANYA',868,537)
 }
 if(zone==='pools'){
    if(G.boatHops||B.rides>1||B.hops>=2)return pointCue('BAIXA PER LA FULLA',929,551);
    const i=B.slot>=2?0:4,[X,Y]=bayPools[i];
    if(B.hops===0&&B.frog>=0)return pointCue('TOCA UN BASSIOT',X,Y);
    const b=bayBoat();return ['ARROSSEGA LA NOU',b.x,b.y-23,X-b.x,Y-b.y+24,'drag']
 }
 return ['']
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
 let r=guiaChoice(zone);
 // A spontaneous visit leaves the chosen activity in charge of the text.
 G.row=r;
 if(G.step!==r[0]||hint.textContent!==r[0]){
   G.step=r[0];G.still=t;
   hint.textContent=r[0];
 }
 const op=r[0]?'1':'0';
 if(hint.style.opacity!==op)hint.style.opacity=op;
 if(ptr!==null||!zone||zone==='map'){G.still=t;return}
 if(V.stage==='sniff')r=['',V.nx-(zone==='high'?sky.cam:port.cam)-36,V.ny,72,0,'tickle'];
 if(r.length<3||r[1]<0||r[1]>1279)return;
 // No simulated input or loss of control. The illustration demonstrates only the gesture.
 const pause=V.stage==='sniff'?1.85:wordsOn?5.8:3.2;
 const age=t-G.still-pause;
 if(age<0)return;
 const q=(age%7.5)/2.46;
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
