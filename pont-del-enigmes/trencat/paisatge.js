/* Coordenades del paisatge i del primer terme independents.
   Cada illa és una sola peça encara que enllaci dos ponts. */
function parcel(d,u){
 const id=d.fragile?'poma':routes[d.route].cargo;
 if(id==='letter'){
  c.fillStyle='#ffedb9';c.strokeStyle='#925320';c.lineWidth=2;
  c.beginPath();c.roundRect(-29,-21,58,43,4);c.fill();c.stroke();
  c.beginPath();c.moveTo(-28,-20);c.lineTo(0,0);c.lineTo(28,-20);c.stroke();
  oval(0,0,6,6,'#a62417');return
 }
 const art=id==='corona'?(u===22?'cofre':u===0?'e-flor':id):id;
 if(id==='fanal')light(0,-14,56,.7);
 let h={sac:61,cristall:57,corona:48,fanal:70}[art]||49,w=h*A[art].width/A[art].height;
 picture(art,-w*.5,19-h,w,h)
}
function shineWorld(x,y,strength=1){
 if(!reduced.matches)voyage.sparks.push({x,y,t:now,strength})
}
function shower(x,y,f,k){
 if(f<=0||f>=1)return;
 c.save();c.globalAlpha=1-f*f;
 for(let i=0;i<17;i++){
  const u=i*2.39,w=(38+(i*59)%124)*k*Math.sqrt(f);
  const a=x+w*Math.cos(u),b=y-w*Math.sin(u)+k*f*(f*108-114);
  light(a,b,21,.66,['255,232,92','255,122,85','148,255,255'][i%3]);star(a,b,5+(i%4)*2.8)
 }
 c.restore()
}
function farBank(id,at,thumb=false){
 const bg=A['pais'+(id+1)],w=bg.width*H/bg.height;
 c.save();
 if(id===3){c.translate(W,0);c.scale(-1,1);at=1-at}
 c.drawImage(bg,(W-w)*at,0,w,H);c.restore();
 if(thumb)return;
 if(id!==4)for(let k=1;k<=59;k++){
  const b=Math.sin(k*752.36+now*2.31);
  if(b<.41)continue;
  const x=(k*277+W*3-at*(w-W)*1.3)%W+6*Math.cos(now),y=500+k*89%374;
  oval(x,y,(k%5+9)*b,1.83,'#fff7b887');
  if(k%2===0){light(x,y,21,b*.65);star(x,y,8*b)}
 }
 for(let k=0;k<15;k++){
  let t=k*14.75+now*.51,x=(k*271+237+Math.cos(t)*55+3*W-at*w)%W,y=193+k*239%242+Math.sin(t)*41;
  let a=.43*(1+Math.cos(t*2));light(x,y,23,a);oval(x,y,4.3*a,4.3*a,'#fff5b4')
 }
 if(id===4){
  for(let i=0;i<4;i++){let x=i*775+278-at*1281,y=244+Math.sin(now*.65+i)*14+i*27;
   if(x>-100&&x<W)picture('globus',x,y,i%2?70:91)}
 }
 const shade=c.createLinearGradient(0,640,0,H);
 shade.addColorStop(0,'#1b092b00');shade.addColorStop(1,'#18092a6b');c.fillStyle=shade;c.fillRect(0,640,W,H-640)
}
function mooring(id,j,tiny=false){
 const r=routes[id],end=j===r.parts.length,sky=r.sky;
 const tex=sky?'cim':(j+id)%2===0&&id!==1||id===3||id===0?'moll':'illot';
 const img=A[tex],x=220+j*STRIDE,y=r.levels[j];
 const w=j===0||end?435:383,base=x-w/2+(j===0?-26:end?26:0),top=y-23,wl=694;
 const below=sky?167:wl-y-41;
 if(!sky)oval(x,wl-9,188,23,'#2e363349');
 c.drawImage(img,0,0,img.width,138,base,top,w,86);
 c.drawImage(img,0,138,img.width,img.height-138,base,top+85,w,below);
 if(!sky&&!tiny){
  for(let i=-1;i<=1;i++)wakes(x+i*125,wl-6+3*i,51,now+j*.325);
  if(id===1||id===2||id===0){
   const b=x+(j%2?61:-144);
   picture('nenufar',b,wl-15+Math.sin(now+j)*3,115);
   picture(j%2?'herbes':'flors',x+(j%2?-170:12),wl-87,128,112)
  }else if(id===5){
   light(x-70,wl-39,91,.58,'70,232,255');picture('cristall',x-115,wl-91,98,104)
  }else if(id===7||id===3)picture('flors',x-142,wl-85,151,108)
 }
 if(tiny)return;
 if(end){
  if(id===1){
   oval(x+93,y,72,8,'#3b1b115e');picture('06-mare',x+2,y-163,187,167)
  }else if(id===4){picture('globus',x+12,y-260+6*Math.sin(now),152)}
  else if(![3,6,7].includes(id)){
   const pose=trial?.phase==='end'?'01-meli-riu':Math.sin(now*.7)>.65?'01-meli-somriu':'01-meli';
   oval(x+160,y,42,7,'#3b1b115e');picture(pose,x+107,y-153,111,156)
  }else if(id!==6){picture('bandera',x+126,y-128,95,131)}
 }
 if(id===6){
  const u=x+99;picture('fanalet',u-29,y-205,143,205);light(u+83,y-119,99,.63+.1*Math.sin(now*3+j))
 }
 if(id===0&&j>0&&j<=2&&trial&&trial.index<j)picture('sac',x-25,y-77,71);
 if(id===2&&j!==0&&j%2===0)picture('caixa',x+73,y-85,95);
 if(id===7&&!end&&j>0)picture(j===4?'caixa':'cofre',x+69,y-76,87,79)
}
function travelers(d,x,f,ending){
 const r=routes[d.route],n=r.party?2:2+d.part;
 for(let j=0;j<n;j++){
  const spacing=r.party?68:Math.min(73,281/(n-1));
  const lead=r.party?-248:48;
  const nearStart=!trial||trial.phase==='fail'||trial.first===d.part;
  const cx=x+lead-(r.ducks&&d.part===r.parts.length-1?119*ease((x-R)/(cartEnd-R)):0)-j*spacing+(r.party&&nearStart?Math.max(0,116-(x-cartStart)):0);
  const walking=trial?.playing&&!ending;
  const u=walking?cx*.057:now*2.7+j;
  const y=(cx<40&&d.part?profile(voyage.doc.span[d.part-1],cx+STRIDE):f(cx))+(r.party&&nearStart?16*clamp((382-x)/128,0,1):0);
  oval(cx,y,29,4,'#3b1b115e');c.save();c.translate(cx,y-(walking?13:3)*Math.abs(Math.sin(u)));c.rotate(Math.sin(u)*.09);
  if(j%2===0)picture('06-petit',-36,-67,72,68);
  else{c.scale(-1,1);picture('06-ales',-34,-60,68,61)}c.restore()
 }
}
function barcaRoad(d,t,front,editing){
 const sc=sector(d),p=t?.boat||0;
 if(!sc.boat||front!==(p>.64))return;
 const lag=editing&&voyage.lane&&!reduced.matches?voyage.lane:null;
 const at=lag?mix(lag.from,d.lane,ease((now-lag.t)/.26)):d.lane;
 const a=ease(p/.62),b=ease((p-.64)/.36),off=t?.block?.type==='post'?(t.block.x<=X(at)?106:-106):0;
 const x=X(at)+b*163+off*a,y=mix(382,water(d),a)+92*b;
 const h=mix(153,sc.boat,ease((p-.21)/.39))+61*b;
 if(a<1){
  c.save();c.globalAlpha=1-a;
  const g=c.createLinearGradient(0,217,0,390);
  g.addColorStop(0,'#a4f5ff50');g.addColorStop(.63,'#7fe4fca6');g.addColorStop(1,'#0e7079e6');
  oval(x,305,84,86,g);oval(x,305,84,86,'#ffd267',4);oval(x,305,81,83,'#fffada',2);
  star(x-50,239,8);c.restore()
 }
 if(editing){
  c.save();c.strokeStyle='#fff9d2';c.fillStyle='#22c9de36';c.lineWidth=3;
  c.fillRect(x-57,water(d)-67,114,64);c.setLineDash([6,8]);c.beginPath();
  for(let dx of [-57,57]){c.moveTo(x+dx,water(d)-68);c.lineTo(x+dx,water(d)-5)}
  c.stroke();wakes(x,water(d),54);c.restore();
  light(x,305,105,.26);c.save();c.strokeStyle='#854818';c.lineWidth=10;c.lineCap='round';c.lineJoin='round';
  for(let dir of [-1,1]){
   c.beginPath();c.moveTo(x+dir*56,296);c.lineTo(x+dir*72,310);c.lineTo(x+dir*56,324);c.stroke();
   c.save();c.strokeStyle='#fffbdd';c.lineWidth=6;c.stroke();c.restore()
  }c.restore()
 }
 sail({x,y,h,w:h*.67,p},t?.phase==='fail'&&!!t.block&&p>=.62)
}
function objective(d,t,editing){
 const s=sector(d),v=voyage;
 if(s.lift){
  const y=profile(d,R)+91;
  c.save();c.translate(1435,y);
  light(0,0,85,.76);oval(0,0,52,52,'#411844');oval(0,0,52,52,'#fff2b7',4);
  if(editing&&v.gear&&!reduced.matches)c.rotate(ease((now-v.gear.t)/.47)*Math.PI*2);
  picture('ui-icon-engranatge',-51,-51,102,102);c.restore();
  if(editing)star(1476,y-36,10+6*Math.cos(now*3))
 }
 if(s.wind){
  const dx=Math.sign(s.wind),x=dx<0?1407:246,y=216;
  c.save();c.translate(x,y);c.scale(dx,1);
  picture('bandera',-12,-62,102+6*Math.sin(now*6),117);
  for(let i=0;i<3;i++){let b=93+((now*109+i*27)%66);oval(b,-32+i*13,23-i*4,2,'#fff9e0ca')}
  c.restore()
 }
 if(!s.gem)return;
 const x=X(s.gemAt||6),y=s.gem-72,crystal=d.route===5;
 let collected=t?.collected||!!trial&&trial.gifts.includes(d.part),pose=collected?(t&&!reduced.matches?ease((now-t.take)/.65):1):0;
 let dx=s.boat&&d.lane===6?-154:0;
 if(pose===1&&crystal)return;
 if(!collected){
  c.save();c.setLineDash([6,8]);c.lineWidth=5;c.strokeStyle='#fffccf';
  c.beginPath();c.moveTo(x+dx,y+21);c.lineTo(x,s.gem);c.stroke();c.restore();
  light(x,s.gem,43,.85);oval(x,s.gem,43,6,'#ffe792');oval(x,s.gem-2,37,3,'#ffffe4')
 }
 const a=mix(x+dx,crystal?t?.x||x:x+52,pose),b=mix(y+Math.sin(now*2)*5,crystal&&t?t.ride.floor(t.x)-87:y-96,pose);
 const size=crystal?94-58*pose:112+13*pose;
 light(a,b,108+pose*36,.69+pose*.2,crystal?'91,253,255':'255,204,62');
 picture(crystal?'cristall':'fanal',a-size*(crystal?.44:.32),b-size/2,size*(crystal?.88:.64),size);
 star(a+22,b-21,8+4*Math.sin(now*4))
}
function roadThumb(cv,d){
 const old=c;c=cv.getContext('2d');c.save();
 try{
  c.scale(cv.width/W,cv.height/H);c.translate(-STRIDE*d.part,0);
  c.save();c.translate(STRIDE*d.part,0);farBank(d.route,d.part/(routes[d.route].parts.length-1),true);
  bridge(d,x=>profile(d,x),false);c.restore();
  mooring(d.route,d.part,true);mooring(d.route,d.part+1,true)
 }finally{c.restore();c=old}
}
function paintRoad(){
 const v=voyage,r=v.def,t=trial,doc=v.doc,list=doc.span,n=list.length,j=m.part,off=j*STRIDE;
 let a=Math.max(0,Math.floor((v.cam-410)/STRIDE)),b=Math.min(n-1,Math.floor((v.cam+W-L)/STRIDE));
 c.save();c.imageSmoothingQuality='medium';
 farBank(v.id,v.cam/(STRIDE*(n-1)));
 c.translate(-v.cam,0);
 const editing=!t&&!v.pan,ending=t?.phase==='end';
 if(editing||!v.pan&&t?.phase==='fail'){a=b=j}
 else if(t&&!v.pan){
  a=Math.max(0,Math.floor((v.cam-410)/STRIDE));b=Math.min(n-1,Math.floor((v.cam+W-L+45)/STRIDE))
 }
 for(let i=a;i<=b;i++){
  const live=i===j,active=live&&editing,run=live?t:null;
  let d=active&&drag?.preview?drag.preview:list[i];
  if(active&&v.gear&&!reduced.matches&&now-v.gear.t<.42&&!drag){
   const f=ease((now-v.gear.t)/.42);
   d={...d,h:d.h.map((h,k)=>mix(v.gear.from.h[k],h,f))}
  }
  c.save();c.translate(i*STRIDE,0);
  if(t&&!v.pan&&i!==j){
   const approach=i>j?v.cam+(W-100)-(i*STRIDE+L):i*STRIDE+R-v.cam-100;
   c.globalAlpha=ease(approach/110)
  }
  if(!t||i>=j)barcaRoad(d,run,false,active);
  const floor=run?.ride?.floor||(x=>profile(d,x));
  bridge(d,floor,active);
  c.restore()
 }
 for(let i=a;i<=b+1;i++)if(i*STRIDE+439>=v.cam&&i*STRIDE-10<=v.cam+W)mooring(v.id,i);
 for(let i=a;i<=b;i++){
  c.save();c.translate(i*STRIDE,0);
  let d=list[i];
  if(t&&!v.pan&&i!==j)c.globalAlpha=ease((i>j?v.cam+W-i*STRIDE-392:(i+1)*STRIDE-116-v.cam)/164);
  objective(d,i===j?t:null,editing&&i===j);
  barcaRoad(d,i===j?t:null,true,editing&&i===j);c.restore()
 }
 c.save();c.translate(off,0);
 if(!r.ducks){
  if(t)t.rest=t.clock;
  rolling(m,t?.ride,ending);drawSkid(m,t?.ride);
  if(m.fragile)drawSpill({...m,id:7},t?.ride,t?.clock||0)
 }
 if(r.ducks||r.party)travelers(m,t?.x??cartStart,t?.ride?.floor||(x=>profile(m,x)),ending);
 if(editing){motionHint();dragPaint();glitter()}
 if(t?.problem)halo(t.problem.x,t.problem.y,47,true);
 c.restore();
 if(!reduced.matches){
  v.sparks=v.sparks.filter(a=>a.t+1.04>now);
  for(let a of v.sparks)shower(a.x,a.y,(now-a.t)/1.04,a.strength);
  if(ending&&r.party)for(let k=0;k<8;k++)shower(off+211+k*571%1243,292+k*159%179,(t.clock-k*.35)/1.19,1.36)
 }
 c.restore()
}
