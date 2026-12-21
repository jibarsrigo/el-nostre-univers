// En Rosset. A separate pose clock leaves flight, collisions and all hit areas intact.
// The original drawings supply the eyes, ears, forepaw and scarf. The neck and shoulder
// pivot independently. The paws on the stalk and the far side of the hull remain fixed.
const amic=(()=>{
 const pi2=2*Math.PI;
 const win=(v,start,attack,end,release)=>ease((v-start)/attack)*ease((end-v)/release);
 const pulse=(q)=>q<=0||q>=1?0:Math.sin(q*Math.PI);
 let A;
 function reset(){
  A={clock:t,look:0,meet:0,alert:-20,stage:'quiet',reach:0,side:1,held:-20,pull:0,
    spotted:-20,pick:-20,cycle:0,water:-20,dir:1,route:null,last:'',rides:0};
 }
 function frame(){
  const dt=clamp(t-A.clock,0,.09);A.clock=t;
  if(mode!=='flight')return;
  const P=port,B=bay,h=sky,b=P.board,tr=B.travel;
  const C=typeof conill!=='undefined'?conill:null;
  const high=h.high&&P.mode==='air',lake=P.mode==='sail'&&B.place==='lake'&&!tr;
  const seen=C&&((lake||high)&&!h.trip)&&C.stage!=='quiet'&&C.stage!=='bye';
  if(seen&&A.stage!==C.stage&&(C.stage==='leaves'||C.stage==='sniff'||C.stage==='sneeze'))A.alert=t;
  A.stage=seen?C.stage:'quiet';
  A.meet=soft(A.meet,seen?1:0,9,dt);
  if(seen){
   const f=high?h.airDir||1:P.dir;
   A.dir=(C.nx-(high?h.X:P.x))*f<-74?-1:1;
  }
  const clock=t-h.startAt,look=guiaLook();
  const pos=look&&guiaFox(guia.zone),next=guia.row;
  A.glance=pos?look:0;
  if(pos){
   A.gx=(next[1]-pos[0])*(lake?P.dir:h.airDir||1);
   A.gy=clamp((next[2]-pos[1])/145,-1,1);
   if(look>.1&&!A.alerted){A.alerted=true;A.alert=t}
  }else A.alerted=false;
  // Look over the edge just after clearing the clover and when gliding over the lake.
  const scan=high&&!h.trip&&(win(clock%8.4,.15,.6,3.8,.7)>.5||
     (clock%5.5<2.8&&Math.abs(h.X-1090)<258&&h.Y<490)||t-h.lastLake<1.6);
  A.look=soft(A.look,scan&&!seen?1:0,6.6,dt);
  const leaf=lake&&P.down?.kind==='leaf'?P.down.leaf:null,fall=lake&&P.falls[0];
  if(leaf||fall){
   A.side=((leaf||fall).x-P.x)*P.dir<-21?-1:1;
   A.held=t;A.pull=leaf?clamp(.24+leaf.bend,0,1):1
  }
  const pull=lake&&(leaf||fall||t-A.held<.31);
  A.reach=soft(A.reach,pull?1:0,pull?13:7.3,dt);
  if(!lake)A.reach=0;
  if(lake&&b&&b.stage==='drift'&&b.x-P.cam>48&&b.x-P.cam<1232&&!b.rest&&
     t-P.first>.79&&t-A.spotted>8.5&&Math.abs(P.vx)<78&&!leaf)A.spotted=t;
  if(lake&&b?.stage==='pick'&&A.last!=='pick'){A.pick=t;A.rides++}
  A.last=lake?b?.stage:'';
  if(tr&&tr!==A.route){
    A.route=tr;
    if(tr.kind==='in'||tr.kind==='out'){
      A.water=tr.at+tr.len*(tr.kind==='in'?.81:.70);A.cycle++;
    }
  }else if(!tr&&A.route){
    if(t<A.water)A.water=-20;
    A.route=null
  }
  if(P.mode!=='sail')A.water=-20;
 }
 // Each exclusion path follows the seam of the scarf. No second fox is drawn underneath.
 function cut(path){
   const p=new Path2D();p.rect(-20,-20,1370,1370);p.addPath(path);return p
 }
 const faceF=new Path2D('M635 775L644 741L644 672L648 628H872V785L792 814Q739 801 648 798Z');
 const faceB=new Path2D('M499 296H691V445L621 466Q572 449 529 451L505 417Z');
 const noF=cut(faceF),noB=cut(faceB);
 const curious=new Path2D('M405 23H606L608 154L571 191Q518 202 459 194L411 181Z');
 const wrist=new Path2D('M1 83H46L56 116L69 122Q83 145 63 157L0 134Z');
 const far=new Path2D('M616 498Q622 515 627 515L674 510L673 538L652 552L619 553L616 540L608 525Z');
 const near=new Path2D('M553 533Q577 527 602 534L614 542L622 564L604 572L564 563L550 546Z');
 const noFar=cut(far),noNear=cut(near);
 // A small flick at the tip of the left ear follows a rustle from the bank.
 const earF=new Path2D('M644 729L645 642L710 670L714 682L668 735Z');
 const earB=new Path2D('M508 383L502 313L559 337L571 349L533 387Z');
 const noEarF=cut(earF),noEarB=cut(earB);
 function turn(x,y,a){c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
 function head(f,angle,nod,pose,flip=1,twitch=0){
  const px=f?709:574,py=f?786:441,img=f?pair:nou;
  c.save();
  c.translate(px,py+nod);
  c.rotate(angle);
  if(pose){
    c.scale(flip*(f?1.09:.93),f?1.09:.93);
    c.translate(-513,-180);c.clip(curious);
    c.drawImage(fox,391,0,232,207,391,0,232,207)
  }else{
    c.scale(flip,1);c.translate(-px,-py);
    const crop=f?[627,621,245,206]:[483,284,225,199];
    c.save();c.clip(f?faceF:faceB);
    if(Math.abs(twitch)>.008){c.clip(f?noEarF:noEarB,'evenodd')}
    c.drawImage(img,...crop,...crop);c.restore();
    if(Math.abs(twitch)>.008){
      c.save();c.clip(f?earF:earB);
      c.fillStyle='#D86612';c.beginPath();
      if(f)c.ellipse(689,710,29,25,0,0,pi2);else c.ellipse(550,373,22,18,0,0,pi2);
      c.fill();c.restore();
      turn(f?665:530,f?714:367,twitch);c.clip(f?earF:earB);c.drawImage(img,...crop,...crop)
    }
  }
  c.restore()
 }
 function twitch(){
   const q=t-A.alert;
   return win(q,0,.12,.87,.42)*Math.sin(q*16)*.16
 }
 function air(){
   const u=A.look, m=A.meet,g=A.glance||0;
   if(u<.015&&m<.015&&g<.015){c.drawImage(pair,-102,-201,204,204);return}
   const tilt=g>.1?A.gy*g*.21:.245*u+.033*u*Math.sin(t*4.8)-.089*m;
   c.save();c.translate(-102,-201);c.scale(204/1254,204/1254);
   c.save();c.clip(noF,'evenodd');c.drawImage(pair,0,0);c.restore();
   head(true,tilt,7*u+4*m,g>.3?A.gy>.25:u>.57,g>.57&&A.gx<-75?-1:1,twitch());
   c.restore()
 }
 // The elbow stays low while the paw opens under the approaching drop.
 function arm(lift,which){
   const right=which>0,mask=right?far:near;
   c.save();c.clip(mask);
   if(right){
     c.clip(new Path2D('M604 553Q638 548 674 533V563H603Z'));
     c.fillStyle='#99501e';c.fillRect(604,520,80,40);
     c.drawImage(nou,478,565,53,28,604,531,78,40);
     c.strokeStyle='#ffe790';c.lineWidth=7;c.beginPath();c.moveTo(606,558);c.quadraticCurveTo(644,550,677,535);c.stroke()
   }else{
     c.drawImage(nou,533,498,40,25,544,520,76,45);
     c.clip(new Path2D('M546 550Q588 560 628 552V579H546Z'));
     c.fillStyle='#99501e';c.fillRect(546,551,89,35);
     c.drawImage(nou,476,565,56,35,546,555,89,35);
     c.strokeStyle='#ffe790';c.lineWidth=7;c.beginPath();c.moveTo(543,552);c.quadraticCurveTo(581,562,637,554);c.stroke()
   }
   c.restore();
   const x0=right?608:552, y0=right?511:505;
   const theta=mix(-.79,-.31+.25*A.pull,lift)+.036*Math.sin(13*t);
   c.save();c.translate(x0,y0);c.scale(-which,1);c.rotate(theta);
   c.scale(1.65,1.63);c.translate(-67,-141);c.clip(wrist);
   c.drawImage(surfros,0,82,74,86,0,82,74,86);c.restore();
   if(right){
     c.save();c.clip(new Path2D('M574 499H615V546H586Z'));
     c.drawImage(nou,574,499,41,48,574,499,41,48);c.restore()
   }
   const splash=t-port.lastSurf;
   if(splash>=0&&splash<.82){
    for(let i=0;i<5;i++){
      const q=clamp((splash-i*.047)/.51,0,1);
      if(q>0&&q<1)beadWater(x0+which*(78+q*(i*22-32)),y0+33-143*q*(1-q)*4,8*pulse(q),1.2)
    }
   }
 }
 function spray(q){
   if(q<0||q>1.91)return;
   for(let i=0;i<21;i++){
     const v=q-(i%7)*.126,side=i%2===0?1:-1;
     if(v<0||v>.81)continue;
     const x=576+side*(45+v*(150+123*Math.sin(i*3.4)**2)),y=373-119*Math.cos(i)**2-v*(65+238*Math.cos(i*.77)**2)+639*v*v;
     const r=(7+10*Math.abs(Math.sin(i*1.12)))*win(v,0,.087,.81,.19);
     if(r>.6)beadWater(x,y,r,1+.3*v)
   }
 }
 function boat(w,h,line){
   const g=A.glance||0;
   if(g>.1&&!A.reach){A.side=A.gx<0?-1:1;A.pull=clamp(.51+A.gy*.42,0,1)}
   const b=port.board,pick=b?.stage==='pick',pull=Math.max(A.reach,g);
   const attention=bay.place==='lake'&&!bay.travel&&!pick&&pull<.05&&A.meet<.2?win(t-A.spotted,0,.26,1.95,.36):0;
   const wait=pick?pulse(clamp((t-A.pick)/.52,0,1)):0;
   const wet=t-A.water,shake=win(wet,.05,.19,1.42,.57),rabbit=A.meet;
   const wind=vela08.fox()*(1-Math.max(pull,rabbit,shake));
   if(wind+attention+shake+pull+rabbit+wait<.015&&(wet<0||wet>1.9))return false;
   const lift=pull>.20?ease((pull-.20)/.8):0;
   const dir=lift>.14?A.side:rabbit>.5?A.dir:(pick||attention>.48)&&b?(b.x-port.x)*port.dir<0?-1:1:1;
   const up=lift>.015||rabbit>.5||pick;
   const bounce=win(t-A.spotted,.04,.12,1.5,.57)*Math.abs(Math.sin((t-A.spotted)*6.7));
   const a=(g>.1?A.gy*g*.19:0)+shake*(.21*Math.sin(wet*26)+.052*Math.cos(wet*19))+.1*attention-.073*pull-.094*rabbit-wind*(.16+.047*Math.sin(t*13));
   const nod=2.3-wind*(5+3*Math.sin(t*8))+7*shake*Math.sin(wet*22)+6*pull-9*wait+attention*(7-10*bounce);
   const shocked=(!up&&attention>.45)||(wait>.7&&A.rides%2===0)||(rabbit>.55&&A.stage==='sneeze')||(shake>.68&&A.cycle%2===0);
   c.save();c.translate(-w/2,-h*line);c.scale(w/740,h/740);
   c.save();c.clip(noB,'evenodd');
   if(lift>.1)c.clip(A.side>0?noFar:noNear,'evenodd');
   c.drawImage(nou,0,0);c.restore();
   if(lift>.1)arm(lift,A.side);
   head(false,a,nod,shocked,dir,twitch()+.14*wind*Math.sin(t*18)+.16*shake*Math.cos(wet*28));
   spray(wet);c.restore();return true
 }
 function hop(kick,after){
   return 13*kick+(sneezeCount%2===0?16*pulse((after-.28)/.49):0)+(sneezeCount%3===0?9*pulse(after/.5):0)
 }
 function pollen(X,Y){
   if(sneezeCount%2===0){
    for(let i=0;i<11;i++){
      const a=i/10*Math.PI;
      fx.push({x:X+39,y:Y-36,dx:Math.cos(a)*109,dy:-119-122*Math.sin(a),life:.95+Math.sin(a)*.33,age:0,r:1.55,shine:i%2===0})
    }
   }
 }
 // Alternate bank after a crest. The angle returns to zero before the board lands.
 function bank(b){
   if(b.stage!=='ride'||b.z<1)return 0;
   return (b.jumps%2===0?-.3:.16)*ease(b.z/75)*clamp(b.vz/430,-1,1)
 }
 return {reset,frame,air,boat,hop,pollen,bank}
})();
function amicReset(){amic.reset()}
function amicFrame(){amic.frame()}
