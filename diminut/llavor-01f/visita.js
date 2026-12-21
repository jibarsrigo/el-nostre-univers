// Un visitant de Llegim! The bank, the tickle area and the face share world coordinates.
let conill;
function visitaReset(){
 conill={stage:'quiet',area:'',alpha:0,at:t,nx:1020,ny:190,seen:false,automatic:false,waiting:0,
   turn:1,held:null,now:0,start:-50,gust:-50,count:0,skyCount:0,boatCount:0,cool:-50,manual:false,
   wave:[],pebbles:0,phase:0,blink:0,push:1,meet:0};
}
function visitaZone(){
 if(mode!=='flight'||sky.trip||bay.travel||bay.approach)return '';
 if(port.mode==='sail'&&bay.place==='lake')return 'lake';
 if(port.mode==='air'&&sky.high)return 'sky';
 return ''
}
function visitaStart(manual){
 const V=conill;
 // A spontaneous greeting never replaces a clue that is being read.
 V.passive=!manual&&(guia.age>=9||!!guia.asked);V.manual=manual;V.at=V.start=t;V.stage='leaves';V.pebbles=0;V.alpha=0;V.meet++;
 soRabbit('leaves')
}
function visitaCancel(){if(conill)conill.held=null}
function visitaPress(p){
 const V=conill,zone=visitaZone();if(!zone||zone!==V.area)return false;
 const air=zone==='sky',X=p.x+(air?sky.cam:port.cam),Y=p.y;
 // The painted clover by the jetty and the wild strawberry above it invite a visit.
 const patch=air?((X-670)/83)**2+((Y-262)/73)**2:((X-916)/87)**2+((Y-146)/73)**2;
 if(air&&sky.swarm&&sky.swarm.drawing)return false;
 if(V.stage==='quiet'&&patch<1&&t>=V.cool){
   V.held={what:'call',x:X,y:Y};return true
 }
 const rad=air?74:109;
 if((V.stage==='sniff'||(V.stage==='rise'&&V.alpha>.82))&&((X-V.nx)/rad)**2+((Y-V.ny)/(rad*.74))**2<=1){
   V.held={what:'nose',x:X,y:Y,total:0};V.manual=true;
   soRabbit('tickle');return true
 }
 return false
}
function visitaMove(p){
 const V=conill,h=V.held;if(!h)return false;
 if(h.what==='nose'){
   const X=p.x+(V.area==='sky'?sky.cam:port.cam);
   if(dist(X-V.nx,p.y-V.ny)<135){
     h.total+=Math.min(55,dist(X-h.x,p.y-h.y));
     if(h.total>44&&V.stage!=='tickle'&&V.stage!=='sneeze'&&V.stage!=='bye')visitaTic()
   }
   h.x=X;h.y=p.y
 }
 return true
}
function visitaRelease(p){
 const V=conill,h=V.held;if(!h)return false;
 V.held=null;
 if(h.what==='call'){
   if(move<38&&V.stage==='quiet'&&V.area===visitaZone())visitaStart(true)
 }else if((V.stage==='sniff'||V.stage==='rise')&&dist(p.x+(V.area==='sky'?sky.cam:port.cam)-V.nx,p.y-V.ny)<135)visitaTic();
 return true
}
function visitaTic(){
 guiaWin();
 const V=conill;V.stage='tickle';V.at=t;
 soRabbit('tickle');
 if(V.area==='lake'){port.aim=null;port.down=null}
 else{sky.target=null;sky.raw=null}
}
function visitaPuff(){
 const V=conill,h=sky,P=port;
 V.stage='sneeze';V.at=V.gust=t;V.count++;soRabbit('sneeze');
 const air=V.area==='sky';
 if(air){
   h.target=null;h.raw=null;h.drag=false;h.landed=false;
   V.push=h.X>=1330?-1:1;V.skyCount++;
   h.lean=-.18*V.push;
 }else{
   V.boatCount++;if(bridge.loc==='boat')jumpTo('nose');
   V.push=P.x>1410?-1:1;P.aim=null;
   P.waveForce=V.push*772;P.heave=-386;P.spin=-.55*V.push;
   splash(P.x,P.y,34,210);ripple(P.x,P.y,244,false);
   ripple(V.nx,395,560,true,.67);
   if(surfing()&&P.board.stage==='ride'&&P.board.z<7){
     Object.assign(P.board,{vz:434,z:3,kicked:t,jumps:P.board.jumps+1})
   }
 }
 const x=V.nx,y=V.ny+35;
 V.wave=Array.from({length:44},(_,i)=>({x:x+(R()-.5)*95,y:y+R()*25,
  dx:V.push*(100+530*R())+95*Math.cos(i),dy:air?140-338*R():160+179*R(),i,
  scale:.7+R(),spin:R()*6,drop:R()*.27,life:1.04+R()*.82}))
}
function visitaTick(dt){
 const V=conill,h=sky,P=port;
 const zone=visitaZone(),air=zone==='sky';
 if(zone!==V.area){
  V.stage='quiet';V.area=zone;V.alpha=0;V.held=null;V.waiting=0;V.wave=[];V.gust=-40;V.manual=false;V.cool=t;
 }
 if(!zone)return;
 const xt=air?662:1024,yt=air?143:190,cam=air?h.cam:P.cam;
 const visible=xt-cam>100&&xt-cam<1170;
 if(V.stage==='quiet'){
   if(!air&&!guia.guests&&!V.seen&&visible&&t-P.first>5&&P.x>=740&&P.x<1355&&!P.down&&!surfing()&&!P.aim&&!V.held){
     V.waiting+=dt;
     if(V.waiting>5.8)visitaStart(false)
   }
   return
 }
 let e=t-V.at;
 if(V.stage==='leaves'){
   if(!air&&V.pebbles<3&&e>.24+.24*V.pebbles){
     const x=898+V.pebbles*43;V.pebbles++;splash(x,352,6,73);ripple(x,352,58,false);ploc(681+82*V.pebbles,.27)
   }
   if(e>.96){V.at=t;V.stage='rise';e=0}
 }
 if(V.stage==='rise'){
   V.alpha=ease(e/1.49);
   if(e>1.49){V.seen=true;V.stage='sniff';V.at=t;V.phase=t;soRabbit('sniff');e=0}
 }
 if(V.stage==='sniff'){
   if(t-V.phase>4.53){V.phase=t;if(visible)soRabbit('sniff')}
   if(!V.held&&((!V.manual&&e>14)||!visible)){V.stage='bye';V.at=t;e=0}
 }
 if(V.stage==='tickle'&&e>.91){visitaPuff();e=0}
 if(V.stage==='sneeze'&&e>1.75&&!(frog.state==='nose'&&e<5)){V.stage='bye';V.at=t;e=0}
 if(V.stage==='bye'){
   V.alpha=1-ease(e/1.2);
   if(e>=1.2){V.stage='quiet';V.alpha=0;V.manual=false;V.cool=t+.28;V.held=null;return}
 }
 let k=t-V.gust;
 if(air&&k<1.46&&!h.target&&!h.drag){
   const f=Math.sin(pi*k/1.46);
   h.X=clamp(h.X+V.push*dt*292*f,104,2056);h.Y=clamp(h.Y-dt*(398*f-100*ease((k-.94)/.42)),173,640);
   h.lean=-V.push*.21*f+.053*Math.sin(k*11);
 }
 const sniffD=t-V.phase;
 const twitch=V.stage==='sniff'&&sniffD>1.3&&sniffD<2.32?Math.sin((sniffD-1.3)*pi/1.02):0;
 const w=V.stage==='sniff'?Math.exp(-2.6*sniffD)*Math.sin(23*sniffD):0;
 const pre=V.stage==='tickle'?Math.sin(pi*e/.91):0;
 const puff=k<.7?Math.sin(k*8)*Math.exp(-4*k):0;
 V.turn=.027*twitch*Math.cos(sniffD*13)+.041*Math.sin(1.34*t)+.019*Math.sin(e*25)*pre;
 V.nx=xt+9*twitch*Math.sin(sniffD*13)+21*Math.sin(t*.92)+7*pre*Math.sin(e*24)+16*puff;
 V.ny=yt-(air?380:520)*(1-V.alpha)+5.5*Math.sin(2.6*t)+14*w-46*pre+60*puff;
 V.blink=(V.stage==='sniff'&&sniffD>2.86&&sniffD<3.01)||(V.stage==='tickle'&&e>.26)||(k<.34);
 V.zoom=(air?.52:.84)*(1+.006*Math.sin(t*5)+.028*w-.076*pre+.11*puff)
}
// Occlusion boundaries trace the wildflowers and the posts of the actual paintings.
const vBank=new Path2D('M0 -40H1280V186Q1040 191 999 204L994 246 993 207Q987 198 979 206L978 243 956 245 951 227Q939 219 926 229L926 248Q903 240 864 251L862 207Q852 199 846 210L845 252 815 259 810 207Q801 199 791 208L795 264Q771 262 765 244L758 253 751 243Q748 249 740 248Q727 242 716 250L718 262Q702 257 692 240L680 253 663 247Q654 268 639 262L627 268 622 250Q611 268 600 256L591 267Q568 255 558 273Q549 259 542 269Q519 239 503 261L495 248 503 243 496 237Q497 223 486 235L474 247 480 262Q467 271 457 257L441 261Q421 241 412 257Q395 243 376 263L366 257 361 242Q343 224 330 248Q322 232 312 226L278 238 251 210Q226 193 208 212L0 155Z');
const vRidge=new Path2D('M-150 -30H938V137L613 129Q586 151 545 162L526 167Q517 143 488 140Q461 138 425 128L392 126Q401 133 392 138Q421 136 414 148Q408 160 370 171L362 182 352 180 343 197Q328 198 322 192Q341 195 338 185Q333 176 326 181Q332 166 321 172Q319 161 310 165Q297 149 295 171Q279 168 280 176Q277 186 294 185Q282 191 279 194L266 190 263 170Q287 180 282 151Q273 135 257 141Q240 142 246 159Q249 167 262 162L262 192 234 198 226 179Q246 181 242 166Q245 152 228 154Q222 142 211 155Q195 157 208 169Q191 181 208 185L223 176 228 193Q209 188 208 201L196 197Q171 205 181 227Q161 227 144 246Q109 225 83 244L-88 199Z');
const vClover=new Path2D('M496 151C473 143 455 134 449 108C441 84 470 53 495 85C518 59 558 82 547 110Q543 134 509 151Q554 107 585 137Q597 151 579 166C616 194 579 223 547 208Q517 193 503 159Q491 200 448 202C402 199 409 175 420 166Q386 151 412 128Q444 99 496 151Z');
function visitaDraw(air){
 const V=conill;if(visitaZone()!==(air?'sky':'lake'))return;
 const off=air?392:420;
 const cueX=air?670:916, cueY=air?270:149;
 const elapsed=t-V.start;
 const shake=V.stage==='quiet'?0:Math.sin(elapsed*20)*Math.max(0,1-elapsed/2)+.9*Math.sin((t-V.gust)*21)*Math.max(0,1-(t-V.gust)/1.32);
 if(V.alpha>0){
    c.save();c.translate(off,0);c.clip(air?vRidge:vBank);c.translate(V.nx-off,V.ny);c.rotate(V.turn);c.scale(V.zoom,V.zoom);
    // Change to a second, hand-painted sneeze pose, keeping the nose fixed.
    const j=V.blink?1:0;
    c.drawImage(visitant,j*887,0,887,887,-445,-(j?529:522),887,887);
    c.restore()
 }
 if(!air&&(V.alpha>0||Math.abs(shake)>.001)){
   c.save();c.translate(420,0);
   const tilt=-1.174*ease((V.alpha-.69)/.31)+.052*shake;
   c.translate(500,315);c.rotate(tilt);c.translate(-500,-315);
   if(V.alpha>.69){
     c.beginPath();c.moveTo(500,305);c.quadraticCurveTo(482,214,500,151);
     c.strokeStyle='#405627';c.lineWidth=7;c.stroke();
     c.strokeStyle='#a5bd3f';c.lineWidth=3.1;c.stroke()
   }
   c.clip(vClover);c.drawImage(shore,-420,0,2160,720);c.restore();
   if(V.stage==='leaves'){
     for(let i=0;i<3;i++){let q=(elapsed-.24*i)/.24;if(q>0&&q<1){
       dot(860+43*i+38*q,253+100*q*q-26*Math.sin(q*pi),5,'#93634e',3);dot(859+43*i+38*q,252+100*q*q-26*Math.sin(q*pi),2,'#ffe98e')
     }}
   }
 }
 if(V.stage==='quiet'&&V.cool<=t){
   const k=(t*.49)%1;
   if(!air||V.seen){
     c.save();c.globalAlpha=.88;glint(cueX+7*Math.sin(t*2),cueY-8*Math.sin(pi*k),10+5*Math.sin(pi*k));
     if((air&&V.boatCount&&!V.skyCount)||(!air&&guia.surf&&!V.boatCount)){
       c.globalAlpha=.87;ovalLine(cueX,cueY,17,17,'#614524a0',6);ovalLine(cueX,cueY,17,17,'#fffae5',3);
     }
     c.globalAlpha=.62*(1-k);ovalLine(cueX,cueY,8+27*k,8+27*k,'#fffada',3);c.restore()
   }
 }
 if(V.stage==='sniff'){
   const q=(t-V.at)%3.8;
   if(q<1.55){
     c.save();c.globalAlpha=Math.sin(pi*q/1.55)*.76;
     const X=V.nx+31*Math.cos(q*4.1),Y=V.ny+4*Math.sin(q*5.2);
     glint(X,Y,9);ovalLine(X,Y,11,11,'#ffffff',2.45);c.restore()
   }
 }
 if(V.stage==='tickle')for(let j=0;j<5;j++){
   const k=(t-V.at)*5+j*1.257;
   glint(V.nx+Math.cos(k)*60,V.ny+Math.sin(k)*23,5+3*Math.sin(k*3))
 }
 if(V.wave.length){
  const k=t-V.gust;
  for(let m of V.wave){
   const a=k-m.drop,q=a/m.life;if(q<0||q>1)continue;
   c.save();c.translate(m.x+m.dx*a,m.y+m.dy*a+(air?-74:61)*a*a);c.rotate(m.spin+a*7);
   c.globalAlpha=clamp((1-q)*2.1,0,1);
   if(m.i%4===0){
    c.scale(m.scale,m.scale);c.beginPath();c.ellipse(0,0,12,4,0,0,2*pi);c.fillStyle=m.i%8===0?'#ffe584':'#f99399';c.fill()
   }else if(m.i%3===0)glint(0,0,5*m.scale);else dot(0,0,3*m.scale,'#fffecd',6);
   c.restore()
  }
 }
}
