// El pètal que surfeja. X, Y and the speed of a wave are in lake coordinates.
// The fox and the petal have independent flight arcs. They only share a
// contact point while Rosset is actually surfing.
function surfReset(){
 port.board={stage:'drift',x:565,y:578,z:0,vx:0,vy:0,vz:0,face:1,side:-1,
  rider:false,lean:0,bank:0,phase:0,sit:0,cruise:0,peak:0,brakes:0,jumps:0,
  kicked:-10,drop:-10,water:-10,hinted:false,turned:-10}
}
function surfing(){return !!port.board?.rider}
function surfReturn(){
 if(!port.board)return;
 let b=port.board;
 if(b.stage!=='drift'){
   b.stage='drift';b.x=565;b.y=578;b.phase=b.sit=b.z=b.vz=b.vx=b.vy=b.cruise=b.peak=b.bank=b.lean=0;
   b.rider=false;b.side=-1;b.face=1;b.rest=null;b.homeDir=null;b.loose=null;
 }
}
function drawSoloBoat(px,Y,w,ang){
 // The child looks back over her shoulder while she pilots the walnut.
 keepAfloat(surfsola,px,Y,w,w,.932,-port.dir,ang+.016*Math.sin(t*2.26),Math.abs(port.vx+port.waveForce));
}
function boardSize(b){return clamp(142+.132*(b.y-490),128,166)}
function surfHit(X,Y){
 const b=port.board;
 if(!b)return false;
 let h=b.y-b.z,w=boardSize(b);
 return ((X-b.x)/(.64*w))**2+((Y-h+19)/52)**2<=1||
  (b.rider&&((X-b.x)/(.5*w))**2+((Y-h+.52*w)/(.59*w))**2<=1)
}
function surfCall(){
 const b=port.board;
 if(b.stage==='drift'||b.stage==='call')return;
 if(!b.rider){surfReturn();return}
 b.from=surfPose(b);
 b.phase=0;b.stage='call';b.homeDir=port.x>b.x?1:-1;b.sit=0;
 note(750,.45,.06,0,490);splash(b.x,b.y,11,120)
}
function surfTap(){
 const P=port,b=P.board;
 if(!b)return;
 if(b.stage!=='drift'){surfCall();return}
 b.stage='pick';b.phase=0;b.cruise=b.peak=b.sit=0;b.side=b.x<P.x?-1:1;
 b.face=-b.side;b.rest=null;
 P.aim=null;
 ripple(b.x,b.y,81,false);
 ploc(515,.65);note(738,.37,.09,.08,1034);
}
function surfPose(b){
 const P=port,w=boatWidth(P.y),B=boardSize(b);
 const bob=2.3*Math.sin(t*3.27+b.x*.016),angle=b.bank+.034*Math.sin(t*4);
 const riding={x:b.x-b.face*4,y:b.y-b.z+bob-.074*B,rot:angle+clamp(-b.vz*.0005,-.295,.31)*b.face+b.lean,dir:b.face};
 if(b.stage!=='jump'&&b.stage!=='call')return riding;
 const call=b.stage==='call',a=clamp(b.phase/(call?.58:.62),0,1);
 const A=call?b.from:b.launch;
 const D=call?{x:P.x+P.dir*w*.22,y:P.y-w*.18+P.bob}:riding;
 const dir=call?b.homeDir:b.leapDir;
 return {x:mix(A.x,D.x,a),y:mix(A.y,D.y,a)-Math.sin(a*pi)*(call?133:147),
  rot:dir*(a-.48)*.8,dir}
}
function surfTick(dt){
 const P=port,b=P.board;
 if(!b)return;
 b.phase+=dt;
 if(b.stage==='drift'){
   // The loose board drifts back to the daisy, including after a jump home.
   const xx=565+11*Math.sin(t*.84),yy=578+3*Math.sin(t*1.38);
   let xx0=xx,yy0=yy;
   if(b.rest){
    const u=ease((t-b.rest.start)/b.rest.time);
    xx0=mix(b.rest.x,xx,u);yy0=mix(b.rest.y,yy,u);
    if(u>=1)b.rest=null;
   }
   // The bow wave nudges a loose board sideways. Keep it clear of the sail
   // so tapping the petal at rest can never accidentally begin a flight.
   if(!b.loose||Math.abs(P.x-xx0)>205)b.loose=P.x>xx0?-1:1;
   if(P.x+b.loose*205<90||P.x+b.loose*205>2068)b.loose*=-1;
   const dest=Math.abs(P.x-xx0)<205?P.x+b.loose*205:xx0;
   b.x=soft(b.x,dest,8,dt);
   const bypass=ease((186-Math.abs(b.x-P.x))/84);
   b.y=soft(b.y,mix(yy0,P.y<563?650:398,bypass),10,dt);
   if(!b.hinted&&P.x<815&&t-P.first>2.2&&t>sky.until+.4&&!P.down){
    tip('TOCA EL PÈTAL ROSA',2.8);b.hinted=true
   }
   return
 }
 const speed=P.vx+P.waveForce, v=Math.abs(speed);
 const motion=speed>0?1:-1;
 if(b.stage==='pick'||b.stage==='jump'){
   // The current first brings the petal alongside, even if it was far away.
   const ax=P.x+b.side*199;
   if(ax<88||ax>2072)b.side*=-1;
   let dx=P.x+b.side*199-b.x,dy=clamp(P.y+45,415,641)-b.y;
   let f=1/Math.max(1,Math.hypot(dx*8,dy*8)/780);
   b.vx=speed+dx*8*f;b.vy=P.vy+dy*8*f;
   b.bank=soft(b.bank,-b.vx*.00009,11,dt);
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.stage==='pick'&&Math.hypot(dx,dy)<53){
    b.phase=0;b.stage='jump';b.rider=true;b.face=-b.side;
    b.leapDir=b.side;
    b.launch={x:P.x+P.dir*boatWidth(P.y)*.223,y:P.y+P.bob-47};
    b.lean=0;
    note(436,.39,.09,0,919);note(1172,.21,.062,.28,1101)
   }else if(b.stage==='jump'&&b.phase>=.62){
    b.stage='ride';b.phase=0;b.kicked=t;
    splash(b.x,b.y,19,213);ploc(378,.74);ripple(b.x,b.y,117,false);
    tip('FES UNA ONA AMB UNA GOTA!',3.15)
   }
 }else if(b.stage==='call'){
   b.vx=soft(b.vx,0,4.2,dt);b.vy=soft(b.vy,0,5,dt);
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.phase>=.58){
     b.rider=false;b.stage='drift';b.phase=0;b.sit=0;b.vx=b.vy=b.vz=b.bank=b.lean=b.z=0;
     P.heave=-91;P.spin=-.36*P.dir;
     ploc(455,.68);splash(P.x,P.y,16,150);
     b.loose=b.x<P.x?-1:1;b.rest={x:b.x,y:b.y,start:t,time:.9+Math.abs(b.x-565)/435};b.homeDir=null;return
   }
 }else{
   // Follow the curved wake. The petal keeps its sideways momentum while
   // the walnut turns. A sudden stop sends Rosset gliding past her bow.
   if(v>230&&!b.sit&&b.z<=0&&Math.abs(P.vx)>205){
     b.cruise=Math.min(.72,b.cruise+dt);b.peak=motion;
   }else if(v<112&&b.cruise>.24&&!b.sit&&b.z<=0&&t-b.kicked>1.3){
     b.sit=2.72;b.brakes++;b.cruise=0;b.side=b.peak;
     b.lane=1;b.turned=t;b.drop=t;
     b.vx+=245*b.side;
     note(685,.43,.075,0,243);ploc(354,.92);
     splash(b.x,b.y,27,244)
   }
   b.sit=Math.max(0,b.sit-dt);
   if(v>145&&(!b.sit||b.sit<1.6)&&b.side===motion){
    b.side=-motion;b.turned=t;b.lane=P.y<542?1:-1
   }
   if((P.x+b.side*208<81||P.x+b.side*208>2079)){
    b.side*=-1;b.turned=t;b.lane=P.y<534?1:-1
   }
   if(b.sit&&b.sit<1.34&&v>165)b.sit=0;
   const targetX=clamp(P.x+b.side*(220+.084*v),105,2055);
   const flank=ease((244-Math.abs(P.x-b.x))/136);
   const inside=t-b.turned<1.05?Math.sin(pi*(t-b.turned)/1.05):0;
   let offset=b.lane||1;
   let lane=offset*(Math.max(inside,flank)*201+.28*Math.abs(P.vy)) + 36*Math.sin(3*t)*clamp(v/345,0,1);
   const targetY=clamp(P.y+28+lane,390,651);
   const ax=clamp((targetX-b.x)*40+(speed-b.vx)*8.55,-4280,4280);
   const ay=clamp((targetY-b.y)*60+(P.vy-b.vy)*10,-4310,4310);
   b.vx=clamp(b.vx+ax*dt,-880,880);
   b.vy=clamp(b.vy+ay*dt,-550,550);
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(v>100)b.face=motion;
   else if(Math.abs(b.x-P.x)>115)b.face=b.x>P.x?-1:1;
   b.lean=soft(b.lean,clamp(-ax*.000069,-.3,.3),9,dt);
   b.bank=soft(b.bank,clamp(-.00018*b.vx-.000051*ay*b.face,-.29,.29),6,dt);
   for(const r of P.ripples){
     if(!r.push||r.fox)continue;
     const d=dist(b.x-r.x,(b.y-r.y)*2.1);
     if(d<r.age*596+56&&d<r.size+58){
       r.fox=true;
       if(t-b.kicked<.35)continue;
       b.jumps++;b.kicked=t;b.sit=b.cruise=0;
       b.vz=clamp(395+113*r.energy+168*(1-d/910),354,663);
       splash(b.x,b.y,23,248);note(465,.39,.095,0,1207);note(1151,.34,.049,.22,1277);
     }
   }
 }
 b.x=clamp(b.x,86,2074);b.y=clamp(b.y,376,664);
 if(b.vz||b.z){
   b.vz-=1152*dt;b.z+=b.vz*dt;
   if(b.z<=0){
    b.z=0;b.vz=0;b.bank=.18*b.face;b.kicked=t;
    splash(b.x,b.y,29,235);ripple(b.x,b.y,151,false);ploc(338,1.05)
   }
 }
 const swift=dist(b.vx,b.vy);
 if(!b.z&&swift>65&&t-b.water>.057){
   b.water=t;
   foam(b.x-35*Math.sign(b.vx),b.y,Math.sign(b.vx),Math.min(1.3,swift/333),1)
 }
}
// A small breaking wave follows the board, not the camera. The two
// halves of the wake settle independently after the petal leaves the water.
function surfWake(b,d){
 const travel=dist(b.vx,b.vy);
 const flying=b.z>0, impact=flying?.96:1-ease((t-b.kicked)/.53);
 const speed=clamp((travel-65)/380,0,1);
 const force=Math.max(speed*.51,impact);
 if(b.stage!=='ride'||force<.03)return;
 c.save();
 c.translate(b.x,d+6);c.scale(b.face,1);
 c.globalAlpha=clamp(force*2.7,0,1);
 const crest=force*(39+6*Math.cos(t*14));
 const span=90+57*force;
 const ink=c.createLinearGradient(0,-crest,0,12);
 ink.addColorStop(0,'#e1fffddd');ink.addColorStop(.28,'#6cffffa5');
 ink.addColorStop(.67,'#038f999c');ink.addColorStop(1,'#0eb9c008');
 c.beginPath();c.moveTo(-span,4);
 c.bezierCurveTo(-span*.5,3,-23,-crest*1.22,15,-crest);
 c.bezierCurveTo(32,-crest,38,5,span*.68,2);
 c.quadraticCurveTo(-9,27,-span,4);
 c.fillStyle=ink;c.fill();
 for(let i=0;i<34;i++){
   const k=i/33, cycle=(i*.31+t*1.6)%1;
   let a=(k-.5)*span*1.57-15;
   let z=Math.exp(-((k-.59)**2)*14);
   let h=-z*(crest+2.7*Math.sin(23*k+7*t));
   dot(a,h,3.8+1.5*Math.sin(i+3*t),i%3?'#effffba8':'#74e3f9be',2.4);
   if(i%2&&z>.18){
     const u=cycle*2-1;
     const r=(1-u*u)*(1.3+i%3)*force;
     dot(a-cycle*33,h-(1-u*u)*z*(11+i%6*4),r,'#efffffda',r*1.35)
   }
 }
 c.restore()
}
function surfDraw(fore=false){
 const P=port,b=P.board;
 if(!b||P.mode!=='sail'||(b.y>P.y+3)!==fore)return;
 let w=boardSize(b);
 let bob=2.3*Math.sin(t*3.27+b.x*.016);
 const d=b.y+bob, ang=b.bank+.034*Math.sin(t*4);
 const height=d-b.z;
 surfWake(b,d);
 c.save();
 c.translate(b.x,d);
 const strength=1-clamp(b.z/290,0,.74);
 c.globalAlpha=strength*.76;
 dot(0,4,w*.42,'#082944a8',w*.053);
 ovalLine(0,4,w*.52,w*.08,'#fff6ddbd',1.8);
 for(let i=0;i<5;i++){
  c.globalAlpha=strength*(.32-i*.058);
  c.drawImage(surfpetal,0,74-8*i,350,8,-w*.5+4*Math.sin(t*4+i),5+3*i,w,3.8)
 }
 c.restore();
 if(b.stage==='drift'&&d>410){
   c.save();c.globalAlpha=.42+.36*Math.sin(t*3);glow(b.x,height-11,w*.64,'#ffd7a3');c.restore()
 }
 c.save();c.translate(b.x,height);
 c.rotate(ang+clamp(-b.vz*.0005,-.295,.31)*b.face);
 c.drawImage(surfpetal,-w*.5,-w*.247,w,w*.334);
 c.restore();
 if(b.rider){
   const f=surfPose(b),sitting=b.sit>0;
   c.save();c.translate(f.x,f.y);
   c.scale(-f.dir,1);c.rotate(-f.dir*f.rot+amic.bank(b));
   const s=w*(sitting?.810:.814);
   c.drawImage(sitting?surfsit:surfros,-s*(sitting?.405:.318),-s*.988,s,s);
   if(sitting){
     const u=t-b.drop,r=ease(u/.39)*ease(b.sit/.24)*s*.114;
     if(r>.1)beadWater(-s*.158,-s*.743-r-s*.022*Math.abs(Math.sin(u*7)),r)
   }
   c.restore()
 }else if(b.stage==='drift'){
   glint(b.x+w*.265,height-14,6+3*Math.cos(t*3));
   if(!b.rest&&guia.step==='TOCA EL PÈTAL ROSA'&&dist(P.x-b.x,P.y-d)>153){
     point(b.x,height-53+Math.sin(t*3)*5)
   }
 }
}
