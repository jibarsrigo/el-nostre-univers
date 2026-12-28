/* La mateixa corba dóna la pista, el cantell, la llum lliure i el suport de cada roda. */
const $=id=>document.getElementById(id), stage=$('stage'), A={}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
let c=stage.getContext('2d'), flow=$('water').getContext('2d'), now=0;
let m=fresh(), free=false, tool='taula', drag=null, guide=null, trial=null, glint=null, drop=null;
const picture=(id,x,y,w,h=w*A[id].height/A[id].width)=>c.drawImage(A[id],x,y,w,h);
function oval(x,y,a,b,col,line=0){
 c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);
 if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function light(x,y,r,alpha=1,col='255,219,90'){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+alpha+')');g.addColorStop(1,'rgba('+col+',0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(x,y,r){
 c.fillStyle='#fffee2';c.beginPath();c.moveTo(x,y-r);
 for(let i=0;i<4;i++){let a=Math.PI*i/2;c.quadraticCurveTo(x,y,x+r*Math.cos(a),y+r*Math.sin(a))}c.fill();
}
function halo(x,y,r=43,focus=false){
 let k=1+Math.sin(now*4)*.06;r*=k;
 light(x,y,r*1.7,.58,focus?'255,162,28':'255,235,107');oval(x,y,r,r,'#95551bd6',8);
 oval(x,y,r,r,focus?'#ffcd45':'#fffde1',5);star(x+r*.75,y-r*.69,12*k)
}
function burst(x,y){glint={x,y,t:now}}
function glitter(){
 if(!glint)return;
 let p=(now-glint.t)/.84;if(p>=1){glint=null;return}
 c.save();c.globalAlpha=1-p;
 for(let j=0;j<10;j++){let a=j*2.4,r=(18+j*4)*(1+p),x=glint.x+r*Math.cos(a),y=glint.y+r*Math.sin(a)-36*p;
  light(x,y,16);star(x,y,j%2?7:12)}
 c.restore()
}
function wakes(x,y,r,t=now,amount=2){
 for(let i=0;i<amount;i++){let q=((t*.83+i/amount)%1),w=r*(.83+q*.5);
  oval(x,y+q*4,w,w*.146,'rgba(249,255,235,'+(.82*(1-q))+')',2.4)}
}
// En pujar el riu, l'aigua tapa també les bases dels pilars pintats a les ribes.
const banks={};
function flooded(wl){
 if(!banks[wl]){
  let f=document.createElement('canvas');f.width=W;f.height=209;const g=f.getContext('2d');
  // Redibuix dels puntals amb la seva pròpia textura i els reflexos originals.
  let height=wl-574;
  g.drawImage(A.taller,0,574,W,125,0,0,W,height+4);
  g.drawImage(A.taller,0,699,W,57,0,height+4,W,182-height-4);
  g.globalCompositeOperation='destination-in';
  const h=g.createLinearGradient(0,0,W,0);
  for(const [x,a] of [[0,0],[37,0],[83,1],[419,1],[513,0],[1160,0],[1250,1],[1598,1],[1645,0],[1672,0]])h.addColorStop(x/W,'rgba(0,0,0,'+a+')');
  g.fillStyle=h;g.fillRect(0,0,W,209);
  const v=g.createLinearGradient(0,0,0,182);
  for(const [y,a] of [[0,0],[4,1],[136,1],[182,0]])v.addColorStop(y/182,'rgba(0,0,0,'+a+')');
  g.fillStyle=v;g.fillRect(0,0,W,209);
  banks[wl]=f;
 }
 c.drawImage(banks[wl],0,574)
}
function waterScene(d){
 let base=c;c=flow;c.clearRect(0,0,W,H);
 const wl=water(d);
 if(d.river){
  let g=c.createLinearGradient(0,wl-30,0,725);g.addColorStop(0,'#52dce000');g.addColorStop(.28,'#46cbc955');g.addColorStop(1,'#08c4cb00');c.fillStyle=g;c.fillRect(0,wl-30,W,750-wl);
  if(chapter(d).bg==='taller')flooded(wl);
  for(let i=0;i<15;i++)oval(458+i*54+7*Math.sin(now+i),wl+4*Math.sin(i),19+12*Math.sin(now*2+i),1.9,'#fffae19c')
 }
 const lamps={riu:[[400,255],[1428,300],[179,302],[1560,309]],hort:[[1291,226]],abisme:[[396,248],[1423,300]],taller:[[456,166],[1215,166],[1603,128]]};
 for(let [x,y] of lamps[chapter(d).bg]||[])light(x,y,63+9*Math.sin(now*2+x),.54);
 if(d.id!==4)for(let k=1;k<=59;k++){
  let t=(now*.075+k*.737)%1,x=830+Math.sin(k*237.31)*(252+t*310)+Math.sin(k+now)*11,y=430+t*445;
  let a=Math.sin(now*2+k*k);if(a<.25)continue;
  oval(x,y,11*a,1.55,'rgba(255,255,216,'+a*.75+')');
  if(k%3===0){light(x,y,18,a*.68);star(x,y,8*a)}
 }
 for(let k=0;k<11;k++){
  let p=k*37.97+now*.36,x=120+(k*389)%1410+Math.cos(p)*42,y=180+(k*173)%230+Math.sin(p*1.3)*29;
  let a=(1+Math.cos(3*p))*.46;light(x,y,16,a);oval(x,y,3.8*a,3.8*a,'#fff6b8')
 }
 c=base;
}
function deck(d,floor){
 for(let i=0;i<N;){
  if(!d.plank[i]){i++;continue}
  let j=i+1;while(j<N&&d.plank[j]===d.plank[i])j++;
  if(j<N&&d.plank[j]){
   c.fillStyle='#bc733b';c.fillRect(X(j)-12,floor(X(j))-11,24,22);
  }
  let x=X(i)-2,w=X(j)-x+2, tex=A.taula;
  if(d.h.slice(i,j+1).every(v=>v===d.h[i])&&floor(x+w*.5)===Y-d.h[i])picture('taula',x,Y-d.h[i]-15,w,52);
  else{
   let count=Math.ceil(w/4.5);
   for(let p=0;p<count;p++){
    let b=x+w*p/count,h=w/count,y=floor(b);
    c.save();c.translate(b,y-15);c.transform(1,(floor(b+h)-y)/h,0,1,0,0);
    c.drawImage(tex,p*tex.width/count,0,tex.width/count,tex.height,0,0,h+.64,52);c.restore();
   }
  }
  i=j;
 }
}
function rope(x,y,x2,y2,bow=12){
 let u=(x+x2)/2,v=(y+y2)/2+bow;
 c.save();c.lineCap='round';
 for(let [dy,w,col] of [[2,12,'#522115'],[0,9,'#d58826'],[-2,5,'#ffdf84'],[-1,6,'#a35816b0']]){
  if(w===6)c.setLineDash([2.4,6]);
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y+dy);c.quadraticCurveTo(u,v+dy,x2,y2+dy);c.stroke()
 }c.restore()
}
function socket(x,y,big=false,active=false){
 const r=big?23:11;
 oval(x,y+3,r+3,r+3,'#45182bbf');oval(x,y,r+2,r+2,'#935022');oval(x,y,r,r,active?'#ffcd45':'#fff6cf',big?5:3);
 oval(x,y,r*.54,r*.54,active?'#fffbd8':'#efad3b')
}
function openings(d){
 for(let {a,b,k} of segments(d))if(!k){
  const block=d.id===0||b-a<4?b-a:4;
  for(let i=a;i<b;i+=block){
   let end=Math.min(b,i+block),x=X(i)+5,w=X(end)-x-5,y=profile(d,x)-16,mid=x+w/2;
   c.save();c.beginPath();c.roundRect(x,y,w,52,10);c.fillStyle='#ffebb354';c.fill();
   c.setLineDash([14,10]);c.strokeStyle='#175849ad';c.lineWidth=7;c.stroke();c.strokeStyle='#fff9d6';c.lineWidth=4;c.stroke();
   c.restore();if(lesson>=0||d.id===9&&!(tool==="curt"||tool==="taula"))continue;light(mid,y+26,47,.8);socket(mid,y+26,true);c.fillStyle='#754127';c.fillRect(mid-11,y+23,22,6);c.fillRect(mid-3,y+15,6,22)
  }
 }
}
function bridge(d,floor,ghosts){
 const prompting=lesson>=0||!!guide||!!drag?.moved;
 const def=chapter(d),wl=water(d),showRings=def.rings&&(d.id!==WORK||tool==='corda'&&ghosts||d.anchor.some(isRope));

 for(let i of def.rocks){
  const x=X(i),y=floor(x),top=wl-26;
  if(d.anchor[i]==='pilar'){
   oval(x,wl,58,11,'#16423b65');
   picture('pilar',x-42,y+20,84,Math.max(28,wl-y-35))
  }
  if(d.id!==WORK||d.anchor[i]==='pilar'||ghosts&&tool==='pilar'){
   picture('roca',x-61,top-5,122,46);wakes(x,wl+9,62);
   if(ghosts&&!prompting&&tool==='pilar'&&!d.anchor[i]&&attached(d,i))socket(x,wl-11,true)
  }
 }
 if(showRings)for(let k=0;k<2;k++){
  const p=ring(k),j=d.anchor.indexOf('corda'+k),selected=ghosts&&(pin===k||drag?.source===k);
  c.save();c.translate(p.x,p.y);c.rotate(Math.PI/2);picture('taula',-27,-17,floor(p.x)-p.y+30,34);c.restore();
  if(j>0){
   const f=trial?.ride?.ties.find(a=>a.i===j)?.tension||0;
   rope(p.x,p.y,X(j),floor(X(j))+12,Math.max(2,34-26*f));
   if(f>1.3)light(X(j),floor(X(j)),46,.74)
  }
  if(selected&&!prompting)light(p.x,p.y,79,.96);
  picture('anella',p.x-39,p.y-68,78,109);
  if(ghosts&&!prompting&&tool==='corda'&&j<0)light(p.x,p.y,46,.42)
 }
 if(ghosts&&(d.id===9||!prompting||lesson>=0&&awaitTool||free&&tool!=='falca'))openings(d);
 deck(d,floor);
 d.anchor.forEach((v,i)=>{if(isRope(v))picture('corda',X(i)-17,floor(X(i))-3,34,40)});
 if(ghosts&&tool==='falca'){
  if(rampStart&&!drag?.moved){
   const x=X(snap(rampStart.x));capRampa(x,floor(x)+4,false)
  }else if(d.last&&(!guide||guide.kind==='mark'||drag?.moved)){
   for(const i of d.last)capRampa(X(i),floor(X(i))+4,drag?.moved&&drag.handle===d.last.indexOf(i))
  }
 }
}
function motionHint(){
 if(!guide||guide.kind==='mark')return;
 if(guide.warning){halo(guide.x,guide.y,39,true);return}
 if(guide.preview&&now-guide.since<3.52){
  senyal({...guide,phase:'trace'});return
 }
 senyal(guide)
}
function dragPaint(){
 if(!drag?.moved)return;
 let {t,x,y,source}=drag;
 if(t==='corda'&&source!=null){
  let p=ring(source);rope(p.x,p.y,x,y,18);picture('corda',x-22,y-24,44,52)
 }else if(t==='llapis'||t==='forma'||t==='falca'){
  if(!drag.preview){
   c.beginPath();for(let p of drag.pts)c.lineTo(p.x,clamp(p.y,305,607));
   c.lineJoin=c.lineCap='round';c.lineWidth=27;c.strokeStyle='#ffdd9988';c.stroke()
  }
  halo(x,y,24)
 }else if(t==='pilar'){
  let i=nearestRock(m,x),ok=i&&y<721,top=ok?profile(m,X(i))+20:y-92;
  c.save();c.globalAlpha=.72;picture('pilar',(ok?X(i):x)-42,top,84,ok?Math.max(35,water(m)-top-12):106);c.restore()
 }else if(t==='taula'||t==='curt'){
  let s=plankSlot(m,x,t==='taula'?4:2);if(y>690)s=null;
  c.save();c.globalAlpha=.86;picture('taula',s?X(s.a):x-92,s?profile(m,x)-15:y-43,s?(s.b-s.a)*S:185,52);c.restore()
 }
}
function rolling(d,ride,done=false){
 const spill=ride?.end?.type==='spill';
 const coast=spill?Math.min(1,(trial?.clock||0)/.68):0;
 let x=ride?.x??(done?(d.id===7?1450:d.id===0?1425:cartEnd):cartStart),f=ride?.floor??(x=>profile(d,x));
 const release=x;
 if(spill)x=mix(x,Math.min(x+169,1281),coast*(2-coast));
 // Adaptam la distància horitzontal entre les rodes a la inclinació real.
 let dx=43,low=0,high=43;
 if(Math.abs(f(x+43)-f(x-43))>4)for(let k=0;k<8;k++){
  dx=(low+high)*.5;
  if(Math.hypot(2*dx,f(x+dx)-f(x-dx))>86)high=dx;else low=dx
 }
 const a=f(x-dx),b=f(x+dx),y=(a+b)*.5;
 const rot=Math.atan2(b-a,2*dx),len=178,fx=release-155,fy=f(fx);
 let active=ride&&!ride.end, pose=active?1+Math.floor((x-cartStart)/24)%4:1;
 const handle={x:x-95*Math.cos(rot)+65*Math.sin(rot),y:y-95*Math.sin(rot)-65*Math.cos(rot)};
 oval(fx,fy+2,49,6,'#49210e59');
 if(ride?.end?.type==='spill'){picture('01-tinet',fx-75,fy-152,147,154)}
 else if(done){
  const turn=reduced.matches?1:ease((trial?.rest||0)/.37);
  c.save();c.translate(fx,fy-12*Math.sin(turn*Math.PI));c.scale(d.id===9?1:-1,1);
  picture('01-tinet',-75,-150,147,154);c.restore();
 }else{
 c.save();c.translate(fx,fy+2);c.rotate(clamp(Math.atan2(handle.y-fy,handle.x-fx)+.797,-.49,.49));
 const scale=clamp(Math.hypot(handle.x-fx,handle.y-fy)/84,.94,1.1);
 c.scale(scale,scale);picture('passa'+pose,-68,-147+(active&&pose%2===0?2:0),141,149);c.restore();
 }
 c.save();c.translate(x,y);c.rotate(rot);
 oval(0,0,88,5,'#4d190c50');
 let nuts=ride?.end?.type==='spill'?0:d.nuts-(trial?.gift||drop&&d===m?1:0);
 const spring=drop&&!reduced.matches?Math.sin(clamp((now-drop.t)/.69,0,1)*Math.PI)*1.6:0;
 const rise=(3-d.nuts)*1.8+spring;
 let stack=[[-25,-74-rise,.16],[22,-74-rise,-.32],[0,-98-rise,.19]];
 stack.slice(0,nuts).reverse().forEach(([u,v,r])=>{c.save();c.translate(u,v);c.rotate(r);if(d.id===9)parcel(d,u);else picture(d.id===7?'poma':'nou',-24,-24,48,48);c.restore()});
 if(d.id===0){c.fillStyle='#4d8630';c.fillRect(-3,-107,7,65);picture('e-flor',-34,-133,68,65)}
 picture('carro',-104,-71,len,72);
 if(rise){
  c.save();c.beginPath();c.rect(-106,-85,len+3,49);c.clip();picture('carro',-104,-71-rise,len,72+rise);c.restore()
 }
 if(ride)for(let k of [-43,43]){
  c.save();c.translate(k,-23);c.beginPath();c.arc(0,0,20.8,0,Math.PI*2);c.clip();c.rotate(ride.rot+(x-release)/23);picture('carro',-104-k,-48,len,72);c.restore()
 }
 c.restore()
}
function vessel(d,p=0,fault=null){
 let t=ease(clamp(p/.74,0,1)), pass=ease((p-.74)/.26), side=0;
 if(fault?.type==='post'){
  let sign=fault.x>CX?-1:1;
  side=(fault.x+sign*86-CX)*ease((p-.31)/.36)
 }
 let x=mix(762,CX,t)+side+pass*271, y=mix(397,water(d),t)+pass*94;
 let h=mix(158,vesselHeight,ease((p-.275)/.36))+pass*58,w=h*2/3;
 if(trial?.splash&&!reduced.matches){
  let j=clamp((trial.clock-.95)/.83,0,1);
  y+=7.5*Math.sin(j*Math.PI*2)*(1-j)
 }
 return {x,y,h,w,p,pass}
}
function sail(v,hit=false){
 let {x,y,h,w,p}=v;
 const tilt=(Math.sin(now*2.45)*.021+(hit ? .089 : 0)), bob=(p>.68&&p<.8?0:2.6*Math.sin(now*2.7));
 oval(x,y,w*.55,9,'#0e57487a');wakes(x,y,w*.6,now,3);
 c.save();c.translate(x,y+bob);c.rotate(tilt);picture('barca',-w*.536,-h,w,h);c.restore();
 oval(x,y+2,w*.43,3,'#ffffff82');
}
function chicks(d,p){
 for(let j=0;j<2;j++){
  const x=313+1120*p-j*84,hop=Math.abs(Math.sin(x*.057)),y=profile(d,x);
  oval(x,y,29,4,'#3b1b115e');c.save();c.translate(x,y-13*hop);c.rotate(Math.sin(x*.061)*.09);
  if(j===0)picture('06-petit',-36,-67,72,68);else{c.scale(-1,1);picture('06-ales',-34,-60,68,61)}c.restore()
 }
}
function draw(){
 if(demo&&!trial){
  trial=demo;
  try{paintScene()}finally{trial=null}
 }else paintScene()
}
function paintScene(){
 const d=trial?.model||drag?.preview||m;
 const hasBoat=free||chapter(d).goal.includes('boat');
 c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const boat=vessel(d,trial?.boat||0,trial?.block),inFront=boat.p>=.74&&!trial?.block;
 if(!inFront&&hasBoat){
  if(trial?.who==='boat'&&boat.p>0&&boat.p<.72){
   for(let j=0;j<4;j++){
    let yy=mix(boat.y,water(d),j/4);
    if(yy>boat.y+10)oval(boat.x,yy,7,3,'#fff5b890')
   }
  }
  sail(boat,!!trial?.problem)
 }
 let ride=trial?.ride;
 bridge(d,ride?.floor??(x=>profile(d,x)),!trial);
 if(inFront&&hasBoat)sail(boat);
 if(trial?.problem?.type==='mast'){
  const p=trial.problem;
  c.save();c.translate(p.x,p.y);c.rotate(-.74);
  c.beginPath();c.moveTo(0,0);c.lineTo(22,4);c.lineTo(2,10);c.fillStyle='#bd203a';c.fill();
  oval(0,0,4,4,'#ffe395');c.restore()
 }
 if(d.id===1){oval(1569,450,75,8,'#49210e59');picture('06-mare',1486,304,168,152)}
 if(d.id===0||d.id===7){
  const laugh=trial?.problem?.type==='leaves',happy=trial?.cartDone;
  const feet=d.id===7?505:500;
  oval(1593,feet,42,6,'#49210e59');
  picture(laugh?'01-meli-riu':happy?'01-meli-somriu':'01-meli',1522,feet-157,132,161)
 }
 if(trial?.who==='ducks'||d.id===1)chicks(d,trial?.p||0);
 if(d.id!==1&&(trial?.who!=='ducks'||trial?.cartDone))rolling(d,ride,trial?.cartDone);
 drawSkid(d,ride);drawLeaves(d,ride,trial?.clock||0);drawSpill(d,ride,trial?.clock||0);
 if(trial?.gift){
  const k=trial.gift;
  if(k<1){let x=mix(cartEnd,boat.x,k),y=mix(410,boat.y-45,k)-1030*k*(1-k);light(x,y,41,.65);picture('nou',x-19,y-19,38,38)}
  else{picture('nou',boat.x-16,boat.y-53,32,32);star(boat.x+16,boat.y-54,12)}
 }
 if(trial?.phase==='pause'&&trial.cartDone&&!trial.problem&&!reduced.matches&&[0,7].includes(d.id)){
  let u=clamp(trial.clock/1.6,0,1);
  c.save();c.globalAlpha=Math.sin(u*Math.PI);
  for(let n=0;n<3;n++){
   c.save();c.translate(1544+n*40+14*Math.sin(6*u+n),326-u*73+n%2*22);
   c.scale(.72+.18*n,.72+.18*n);c.beginPath();c.moveTo(0,20);
   c.bezierCurveTo(-40,-4,-12,-29,0,-12);c.bezierCurveTo(12,-29,40,-4,0,20);
   c.fillStyle='#d93c50';c.fill();c.strokeStyle='#fff0bc';c.lineWidth=3;c.stroke();c.restore()
  }c.restore()
 }
 if(!trial&&drop){
  let p=(now-drop.t)/(drop.opening?1.18:.69);if(p>1){drop=null;burst(cartStart,403)}
  else{
   const ny=profile(m,L)-[74,74,98][m.nuts-1],nx=cartStart+[-25,22,0][m.nuts-1];
   const x=mix(drop.x,nx,ease(p)),q=clamp(p/.62,0,1);
   const y=drop.opening?mix(drop.y,ny,q*q)-(p>.62?43*Math.sin(Math.PI*(p-.62)/.38):0):mix(drop.y,ny,p)-147*Math.sin(Math.PI*p);
   c.save();c.translate(x,y);c.rotate((p-1)*3.9);picture('nou',-24,-24,48,48);c.restore()
  }
 }

 if(trial?.problem&&!['leaves','spill'].includes(trial.problem.type))halo(trial.problem.x,trial.problem.y,43,true);
 else if(!trial&&!drag?.moved)motionHint();
 dragPaint();glitter()
}
