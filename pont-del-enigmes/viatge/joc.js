
'use strict';
const $=id=>document.getElementById(id);
const number=Number(new URLSearchParams(location.search).get('n'))||7;
const horizon=!!aventures[number]&&number>=13;
const L=aventures[number]||aventures[7],P=L.points, stage=$('stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let flags,actors,graph,drag,frame,busy,done,step,dock,topFloor,hint,context;
const bells={star:6,moon:7,leaf:8},names={star:'S’ESTRELLA',moon:'SA LLUNA',leaf:'SA FULLA'};
const pos=k=>k==='lift'?L.lift[topFloor?1:0]:L.pieces[k][1];
const near=(a,b,r=23)=>distance(a,b)<=r;
const who=k=>actors.find(a=>near(a.p,P[k],21));
const at=k=>!!who(k);
const plus=(p,x,y)=>[p[0]+x,p[1]+y];
const pulleyAt=p=>plus(p,L.lift[2],L.lift[3]+Math.max(0,(P.low[1]-p[1])/(P.low[1]-P.high[1]))*112);
const object=k=>k==='lift'?pulleyAt(P[pos(k)]):L.pieces[k].slice(2,4);
const grey='#443164';
const label=a=>a.name==='tinet'?'EN TINET':'NA MELI';
function svg(parent,tag,attrs={}){
 const el=document.createElementNS(stage.namespaceURI,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 parent.append(el);return el;
}
function setXY(el,p){el.setAttribute('transform',`translate(${p.join(' ')})`)}
function group(parent,p,cls='',id=''){
 const el=svg(parent,'g',{class:cls});if(id)el.id=id;setXY(el,p);return el;
}
function art(g,href,x,y,w,h=w){
 return svg(g,'image',{href,x:x-w/2,y:y-h/2,width:w,height:h});
}
// Painted sprite atlas. The viewBoxes follow the silhouette of each separate piece.
const boxes=[[19,125,395,192],[488,16,268,391],[903,27,278,368],
 [17,532,396,201],[430,528,396,212],[855,431,370,381],
 [51,849,332,377],[478,849,300,377],[880,849,307,377]];
function piece(g,i,x,y,w,h){
 const box=boxes[i];h=h||w*box[3]/box[2];
 const crop=svg(g,'svg',{x:x-w/2,y:y-h/2,width:w,height:h,viewBox:box.join(' '),overflow:'hidden',preserveAspectRatio:'none'});
 svg(crop,'image',{href:'peces.png',width:1254,height:1254});
}
function rope(g,x,y,x2,y2){
 for(const [width,stroke] of [[4,'#53280b'],[2.5,'#c27b30'],[1,'#ffe79d']])
  svg(g,'line',{x1:x,y1:y,x2,y2,'stroke-width':width,stroke,'stroke-dasharray':width===1?'2 2':'none'});
}
function pad(g,x,y,rx=18,ry=10){
 svg(g,'ellipse',{cx:x,cy:y,rx,ry,class:'ring'});
}
function spin(el,a){el.setAttribute('transform',`rotate(${a})`)}
function gear(g,x,y,size){
 const slot=group(g,[x,y]);
 art(slot,'../mecanic/suport.webp',0,0,size,size);
 const rot=svg(slot,'g');art(rot,'../mecanic/engranatge.webp',0,0,size*.9);
 return rot;
}
function aim(parent,k,point,txt){
 const g=group(parent,point,'hot','action-'+k);
 g.setAttribute('role','button');g.setAttribute('tabindex','0');
 g.setAttribute('aria-label',txt);g.dataset.key=k;
 svg(g,'circle',{r:23,fill:'transparent'});
 g.addEventListener('keydown',e=>{
  if(!busy&&!done&&!e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();operate(k,true)}
 });
 return g;
}
function star(g,x,y){
 const el=group(g,[x,y],'flash');
 svg(el,'path',{d:'M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10',fill:'#fffbd1',stroke:'#e79419','stroke-width':1});
}
function drawLift(p){
 const el=$('lift-machine');el.replaceChildren();
 const [x,y]=p,anchor=P.high,wp=plus(anchor,-42,-23);
 const travel=(y-anchor[1])/(P.low[1]-anchor[1]);
 const bottom=number===7?273:258;
 const counterY=bottom-travel*82;
 rope(el,wp[0]-7,wp[1],wp[0]-7,counterY);
 if(flags.mounted||number===12)painted(el,'pes',wp[0]-7,counterY,24);
 else svg(el,'circle',{cx:wp[0]-7,cy:counterY,r:6,stroke:'#e9be68',fill:'none','stroke-width':3});
 rope(el,wp[0],wp[1],anchor[0]+41,anchor[1]-23);
 for(const side of [-1,1]){
  const fixed=plus(anchor,side*41,-23);
  rope(el,...fixed,x+side*35,y);
  const pulley=gear(el,...fixed,24);spin(pulley,side*travel*450);
 }
 const pull=pulleyAt(p);
 if(number!==12||!flags.up)rope(el,anchor[0]+41,anchor[1]-23,pull[0],pull[1]-9);
 piece(el,0,x,y+1,84,38);
}
function drawBoat(p){
 const el=$('boat');setXY(el,p);
}
// En aquesta vista, un tauler vertical es veuria de cantell. S'atura a
// 58 graus i deixa visible tant la fusta com el buit damunt l'aigua.
function mountLeaf(g,hinge,w,h){
 const bank=number===11?2*hinge:hinge,dir=-Math.sign(hinge);
 const rise=number===11?46:68,edge=h*.38;
 const rear=svg(g,'g'),deck=svg(g,'g'),front=svg(g,'g');
 // El cantell queda per davall dels taulons en baixar.
 svg(deck,'rect',{x:-w*.46,y:-edge+3,width:w*.92,height:2*edge,rx:2,
  fill:'#81421d',stroke:'#49230e','stroke-width':2});
 piece(deck,4,0,0,w,h);
 const cables=[-1,1].map(side=>{
  const support=side<0?rear:front,y=side*edge;
  const mast=group(support,[bank-dir*3,y]);
  const top=-rise,anchor=bank-dir*3;
  const cable=svg(support,'g');
  rope(cable,anchor,y+top,bank,y);
  const pin=group(support,[bank,y]);
  for(const [x,width,fill] of [[0,8,'#53250f'],[0,6,'#a85522'],[-1.4,1.8,'#efaa52']]){
   svg(mast,'rect',{x:x-width/2,y:top,width,height:rise+4,rx:1,fill});
  }
  for(const dy of [top+2,top+9,-4]){
   svg(mast,'rect',{x:-5,y:dy,width:10,height:3,rx:1,fill:'#f7bd4c',stroke:'#743804','stroke-width':1});
  }
  const pulley=gear(mast,0,top,16);
  for(const [r,fill] of [[4.8,'#512407'],[3.5,'#ffc752'],[1.9,'#89521a']]){
   svg(pin,'circle',{r,fill});
  }
  return {cable,pulley,pin,y};
 });
 g.lower=t=>{
  const a=(1-t)*58*Math.PI/180,dx=Math.cos(a),dy=-dir*.91*Math.sin(a);
  const cx=bank-hinge*dx,cy=-hinge*dy;
  deck.setAttribute('transform','matrix('+[dx,dy,0,1,cx,cy].join(' ')+')');
  for(const {cable,pulley,pin,y} of cables){
   const x=bank-hinge*1.82*dx,end=y-hinge*1.82*dy;
   for(const line of cable.children){
    line.setAttribute('x2',x);line.setAttribute('y2',end);
   }
   setXY(pin,[x,end]);spin(pulley,dir*t*300);
  }
 };
}
function openBridge(g,t,hinge){
 if(g.lower){g.lower(t);return}
 // A la festa, la llum fa pujar sa passarel·la des de l'aigua.
 const depth=1-t;
 setXY(g,[0,depth*73]);
 g.style.opacity=.32+.68*t;
}
// J09. La barca sempre navega. El far i els dos cristalls il·luminen
// el camí de terra cobert de boira. Cap encert depèn de la velocitat.
const prisms=['sun','sea'];
function beamTarget(k){return k==='sun'?object('sea'):L.lantern}
function activePrism(){return !flags.beacon?null:!flags.sun?'sun':!flags.sea?'sea':null}
function bearing(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI}
function azimuth(k){return bearing(object(k),beamTarget(k))}
function beamOffset(k){return flags[k]?0:(flags[k+'Angle']??(k==='sun'?36:-52))}
function beamTip(k,offset){
 const [x,y]=object(k),a=(azimuth(k)+offset)*Math.PI/180;
 const dx=Math.cos(a),dy=Math.sin(a);
 const len=Math.min(distance(object(k),beamTarget(k)),dx>0?(809-x)/dx:(23-x)/dx,dy>0?(392-y)/dy:(69-y)/dy);
 return offset===0?beamTarget(k):[x+dx*len,y+dy*len];
}
function beam(g,from,to,lit){
 for(const [w,c] of [[17,'#ffb32930'],[9,'#ffac1a73'],[5,'#ffce3c'],[2.5,'#fffada']]){
  svg(g,'line',{x1:from[0],y1:from[1],x2:to[0],y2:to[1],stroke:c,'stroke-width':w,'stroke-linecap':'round'});
 }
 svg(g,'line',{x1:from[0],y1:from[1],x2:to[0],y2:to[1],class:'light-ripple'});
 if(!lit){
  const tip=group(g,to,'ray-tip');
  svg(tip,'circle',{r:24,fill:'url(#shine)'});
  svg(tip,'circle',{r:11,fill:'#fffbdc60',stroke:'#fff8ca','stroke-width':1.7});
  star(tip,0,0);
 }
}
function aimLight(k,offset){
 const arm=$('ray-'+k);
 if(!arm)return;
 arm.replaceChildren();
 beam(arm,object(k),beamTip(k,offset),!offset);
 const crown=$('gem-'+k);
 if(crown)spin(crown,azimuth(k)+offset-52);
}
function seaMist(g){
 const gradient=svg(g,'radialGradient',{id:'mist-blue'});
 for(const [offset,color,opacity] of [[0,'#f8faff',1],[.55,'#c7e0f6',.94],[.82,'#a4bfec',.5],[1,'#93b7d7',0]]){
  svg(gradient,'stop',{offset,'stop-color':color,'stop-opacity':opacity});
 }
 const fog=svg(g,'g',{id:'sea-mist','pointer-events':'none'});
 for(const [cx,cy,rx,ry] of [[630,305,94,49],[665,265,54,38],[601,270,43,38],[582,307,47,37],[682,305,35,28],[629,333,52,24],[634,286,62,54],[579,276,36,19],[684,286,61,14],[612,316,75,17]]){
  svg(fog,'ellipse',{cx,cy,rx,ry,fill:'url(#mist-blue)'});
 }
}
function seaLight(g){
 const [x,y]=L.lantern;
 if(!flags.sea)seaMist(g);
 if(flags.beacon){
  beam(g,object('beacon'),object('sun'),true);
  for(const key of prisms){
   if(key==='sea'&&!flags.sun)break;
   svg(g,'g',{id:'ray-'+key});
   aimLight(key,beamOffset(key));
  }
 }
 const lamp=lampPost(g,x,y,flags.sea,74);
 lamp.id='shore-lamp';
 if(flags.sun&&!flags.sea)star(lamp,-17,-17);
}
function crystal(g,k){
 const active=k===activePrism();
 const base=group(g,[0,16]);art(base,'../mecanic/suport.webp',0,0,40,29);
 if(active||flags[k])svg(g,'circle',{r:35,fill:'url(#shine)'});
 const gem=svg(g,'g',{id:'gem-'+k});
 art(gem,'../../castell/imagenes/practica-accio-cristall-'+(k==='sun'?'or':'blau')+'.webp',0,0,29,36);
 spin(gem,azimuth(k)+beamOffset(k)-52);
 if(active){
  svg(g,'path',{class:'arrow',d:'M-23 -7 A24 24 0 0 1 22 -9 M14 -10 L23 -7 25 -17'});
 }
}
function turnLight(k,offset){
 if(activePrism()!==k||!at(pos(k)))return;
 // Tocar també permet recórrer les posicions sense haver de fer un gest fi.
 if(offset==null){
  const stops=k==='sun'?[36,18,0]:[-52,-26,0];
  const i=stops.findIndex(v=>Math.abs(v-beamOffset(k))<1);
  offset=stops[i+1];
 }
 flags[k+'Angle']=offset;
 aimLight(k,offset);
 if(offset){tone(392);say(k==='sun'?'CERCA ES CRISTALL BLAU AMB SA LLUM!':'IL·LUMINA ES FANAL DINS SA BOIRA!');return}
 flags[k]=true;
 tone(659);tone(880,.13);
 if(k==='sea'){
  const mist=$('sea-mist');
  say('SA BOIRA SE’N VA!');
  animate(1150,t=>{
   mist.style.opacity=1-t;
   for(const [i,puff] of Array.from(mist.children).entries()){
    setXY(puff,[(i%2?1:-1)*t*62,-30*t]);
   }
  },()=>{});
 }else refresh();
}
function islandMission(){
 const passage=(to,text)=>[dock,at(dock)?'TOCA ES MOLL O ARROSSEGA SA BARCA!':text,to];
 if(flags.sea)return dock==='bay'?['home','ES CAMÍ ÉS CLAR! VES A VEURE NA MELI!']:passage('bay','TORNA A SA BARCA. NA MELI T’ESPERA!');
 if(dock==='bay')return passage(flags.light&&!flags.sun?'pier':'islet','HI HA BOIRA! TORNA A SA BARCA.');
 if(!flags.light)return dock==='islet'?['light','AGAFA ES FANALET DE S’ILLOT!','light']:passage('islet',L.intro);
 if(!flags.beacon)return dock==='pier'?['beacon','DU SA LLUM AL FAR I TOCA’L!','beacon']:passage('pier','TORNA AL FAR AMB ES FANALET!');
 const k=activePrism();
 if(k==='sun'&&dock!=='pier')return passage('pier','TORNA A S’ILLA DES FAR!');
 if(k==='sea'&&dock!=='islet')return passage('islet','VES AMB SA BARCA A S’ILLOT DES CRISTALL BLAU!');
 if(at(pos(k)))return [pos(k),k==='sun'?'GUIA ES RAIG CAP AS CRISTALL BLAU!':'GUIA ES RAIG CAP AS FANAL DE SA BOIRA!',k];
 return [pos(k),k==='sun'?'SEGUEIX SA LLUM FINS AS CRISTALL DAURAT!':'ACOSTA’T AS CRISTALL BLAU!',k];
}
function scenery(){
 const bg=$('scenery');bg.replaceChildren();
 if(L.bridge){
  const [x,y,w,h,flag]=L.bridge;
  const base=group(bg,[x,y],'shadow');
  const g=svg(base,'g',{id:'bridge'});
  // Each half of the two-mill bridge has its own winding drum.
  if(number===11){
   for(const side of [-1,1]){
    const id=side===-1?'lc':'rc';
    const half=group(g,[0,0],'','half-'+id);
    mountLeaf(half,side*w/4,w/2+1,h*.83);
    openBridge(half,flags[id]?1:0,side*w/4);
   }
  }else{
   if(number===8)mountLeaf(g,-w/2,w,h);
   else piece(g,4,0,0,w,h);
   openBridge(g,flags[flag]?1:0,-w/2);
  }
 }
 if(L.gate){
  const [x,y,key]=L.gate;
  if(!flags[key])piece(group(bg,[x,y],'shadow','gate'),5,0,-13,number===12?40:48);
 }
 if(L.lift){group(bg,[0,0],'shadow','lift-machine');drawLift(P[pos('lift')])}
 if(L.docks){
  seaLight(bg);
  for(const key of L.docks){
   const b=boatAt(key);
   const pin=group(bg,b,'landing','land-'+key);
   if(key!==dock){
    svg(pin,'ellipse',{rx:25,ry:9,stroke:'#fff8ca',fill:'#7efbff44','stroke-width':2,'stroke-dasharray':'5 3'});
    svg(pin,'path',{d:'M-8 -17 L0 -10 8 -17',fill:'none',stroke:'#fff9cf','stroke-width':4});
   }
  }
  if(flags.sea){
   for(const [x,y,size] of [[328,344,39],[369,335,19],[403,353,27],[442,345,20]]){
    const lily=group(bg,[x,y]);
    painted(lily,'flor',0,0,size);
    if(!reduced.matches)lily.animate([{opacity:0},{opacity:1}],{duration:480});
   }
  }
  const boat=group(bg,boatAt(dock),'shadow','boat');
  const wake=svg(boat,'g',{id:'wake',visibility:'hidden'});
  for(const s of [-1,1])svg(wake,'path',{d:'M-24 '+(s*5)+' Q-36 '+(s*12)+' -59 '+(s*15),fill:'none',stroke:'#c3fff4','stroke-width':2,'stroke-linecap':'round','stroke-dasharray':'9 5 2 5'});
  piece(boat,3,0,0,73);
 }
}
function drawStations(){
 const layer=$('stations');layer.replaceChildren();
 for(const [k,[type,,x,y,title]] of Object.entries(L.pieces)){
  const [cx,cy]=object(k);
  if(type==='score'&&flags.song)continue;
  if(k==='sea'&&!flags.light||number===12&&k==='crank'&&!flags.sent)continue;
  if(['weight','acorn','flame'].includes(type)&&flags[k]||type==='lift'&&number===12&&flags.up)continue;
  const g=aim(layer,k,[cx,cy],title);
  const ready=available(k);
  if(ready)g.classList.add('ready');
  if(type==='mill')windmill(g,k,ready);
  else if(type==='crystal')crystal(g,k);
  else if(type==='pad'){
   svg(g,'ellipse',{rx:25,ry:15,cy:2,fill:'#6a3520',stroke:'#ffca63','stroke-width':2});
   svg(g,'ellipse',{rx:22,ry:12,cy:at(k)?2:-2,fill:at(k)?'#8bd8a2':grey,stroke:'#ffdf9a','stroke-width':2});
   if(number===11)piece(g,k==='lp'?7:6,0,-3,20);
   else piece(g,2,0,-4,14);
  }else if(type==='bell'){
   piece(g,bells[k],0,0,38);
  }else if(type==='weight')painted(g,'cistell',0,0,39);
  else if(type==='acorn')art(g,'../arrels/gla.webp',0,0,28,32);
  else if(type==='flame'||type==='beacon'){
   const lit=type==='flame'||flags.beacon;
   if(lit)svg(g,'circle',{fill:'url(#shine)',r:32});
   art(g,'../lluernes/fanal-'+(lit?'ences':'apagat')+'.webp',0,0,25,48);
  }else if(type==='lift'){
   piece(g,1,0,0,36);
  }else if(type==='score'){
   painted(g,'papallona',0,0,41);
  }else if(type==='wheel'){
   const pivot=group(g,[0,-6]);
   const wheel=svg(pivot,'g',{id:'turn-'+k});
   art(wheel,'../canvia/mec01-roda.webp',-2,6,47,57);
   spin(wheel,flags[k]?90:0);
   art(pivot,'../canvia/mec01-suport.webp',-2,6,47,57);
  }else if(type==='crank'){
   const shaft=gear(g,0,0,44);shaft.id='turn-'+k;
   art(shaft,'../mecanic/manivela.webp',11,-7,34,24);
   if(flags[k])spin(shaft,155);
   if(number===11)piece(g,k==='lc'?6:7,0,-30,20);
  }
  if(ready){
   const marker=group(layer,P[pos(k)],'floor','ring-'+k);
   pad(marker,0,0);
   if(type==='weight'||type==='acorn'||type==='flame')star(g,16,-18);
   if(type==='crank'||type==='wheel')
    svg(g,'path',{class:'arrow',d:'M-26 -7 A27 27 0 0 1 26 -6 M17 -11 L26 -5 30 -15'});
   if(type==='lift')svg(g,'path',{class:'arrow',d:'M20 3 V27 M14 20 L20 27 26 20'});
  }
  if(flags[k]&&!['score','beacon','crystal'].includes(type))svg(g,'path',{d:'M9 10 l5 5 10 -12',class:'check'});
 }
 if(L.docks){
  const [x,y]=P[dock];pad(layer,x,y);
 }
 refreshStations();
 drawSong();drawExtras();
}
function refreshStations(){
 for(const k of Object.keys(L.pieces)){
  const el=$('ring-'+k);
  if(el)el.classList.toggle('here',at(pos(k)));
 }
}
function makeMouse(name,key,id){
 const el=group($('mice'),P[key],'mouse',id);
 svg(el,'ellipse',{rx:14,ry:4,fill:'#44241372'});
 const sprite=group(el,[0,0],'body');
 const rest=art(sprite,'../lluernes/'+name+'-model.webp',0,-22,name==='meli'?41:44,47);
 const pack=group(el,[0,0],'pack');
 const poses=[1,2].map(n=>art(sprite,'../comu/'+name+'-caminar-0'+n+'.webp',-2,-26,64,58));
 for(const pose of poses)pose.style.display='none';
 return {name,p:P[key],el,rest,poses,pack,steps:0};
}
function move(a,p,walking=false){
 const len=distance(a.p,p);a.p=p;setXY(a.el,p);
 a.steps+=len;
 const which=walking&&!reduced.matches?Math.floor(a.steps/8)%4:-1;
 a.rest.style.display=which===0||which===2?'none':'';
 a.poses.forEach((img,i)=>img.style.display=which===2*i?'':'none');
}
function carry(){
 const pack=actors[0].pack;pack.replaceChildren();
 if(flags.weight&&!flags.mounted)painted(pack,'cistell',-16,-11,19);
 if(flags.acorn)art(pack,'../arrels/gla.webp',16,-10,16,18);
 if(flags.light&&!flags.beacon)art(pack,'../lluernes/fanal-ences.webp',16,-11,13,24);
}

function available(k){
 if(!L.pieces[k])return false;
 const type=L.pieces[k][0];
 if(type==='crystal')return k===activePrism();
 if(type==='pad')return !flags.both&&!flags.up&&!(k==='lp'&&flags.rc)&&!(k==='rp'&&flags.lc);
 if(type==='lift')return number===7?!!flags.mounted:!flags.up&&at('pad');
 if(type==='bell')return flags.score&&!flags.song;
 if(type==='score')return !flags.score;
 if(k==='beacon')return flags.light&&!flags.beacon;
 if(k==='lc'||k==='rc')return !flags[k]&&at(k==='lc'?'rp':'lp');
 if(k==='crank'&&number===12)return flags.sent&&!flags.crank;
 return !flags[k];
}
function boatAt(key){
 return {pier:[330,217],islet:[475,211],bay:[434,307]}[key];
}
function mission(){
 if(horizon)return horitzo.goal();
 // El tercer valor és l'acció suggerida, mai una drecera a l'estat següent.
 const home=['home','ARA VES A VEURE '+(L.hero==='meli'?'EN TINET!':'NA MELI!')];
 if(number===7){
  if(!flags.weight)return ['weight',at('weight')?'TRIA DOS PESOS QUE SUMIN QUATRE ESTRELLES!':L.intro,'weight'];
  if(!flags.mounted)return ['low','DU ES CISTELL A S’ASCENSOR!','lift'];
  if(!topFloor)return ['low',at('low')?'ESTIRA SA CORDA CAP AVALL!':'PUJA DAMUNT SA PLATAFORMA!','lift'];
  return home;
 }
 if(number===8){
  if(!flags.acorn&&!flags.sluice&&!at('sluice'))return ['acorn',L.intro,'acorn'];
  if(!flags.sluice)return ['sluice',at('sluice')?'GIRA SES PEDRES I DU S’AIGUA A SA RODA!':'CERCA SA RODA DE S’AIGUA!','sluice'];
  if(!flags.crank)return ['crank',at('crank')?'GIRA SA MANIVELA AMB ES DIT!':'TRAVESSA ES PONT I CERCA SA MANIVELA!','crank'];
  if(!flags.acorn)return ['acorn','ENS FALTA SA GLA PER COMPARTIR!','acorn'];
  return home;
 }
 if(number===9)return islandMission();
 if(number===11){
  if(flags.both)return together();
  const first=flags.rc||(!flags.lc&&at('rp')&&!at('lp'))?'lc':'rc';
  const padKey=first==='rc'?'lp':'rp';
  if(!at(padKey))return [padKey,(!flags.lc&&!flags.rc)?L.intro:'ARA CANVIAU ES PAPERS! TREPITJA S’ALTRA PLACA.',padKey];
  return [first,at(first)?'APUNTA SA CAMPANA CAP A SA SEVA PARELLA!':'ARA MOU S’ALTRE RATOLÍ!',first];
 }
 if(number===12){
  if(!flags.up){
   if(!at('pad'))return ['pad',L.intro,'pad'];
   return ['low',at('low')?'ESTIRA SA CORDA CAP AVALL!':'NA MELI FA DE PES! DU EN TINET A S’ASCENSOR.','lift'];
  }
  if(flags.crank)return together();
  if(flags.sent)return ['crank',at('crank')?'GIRA SA MANIVELA!':'NA MELI JA POT FER PUJAR ES PONT!','crank'];
  if(flags.song){
   if(!at('west'))return ['west','DU EN TINET A SA VORERA DES PONT!',null,actors[0]];
   if(!at('east'))return ['east','ARA DU NA MELI A S’ALTRA VORERA!',null,actors[1]];
   return ['west','PASSA ES FANALET D’EN TINET A NA MELI!'];
  }
 }
 if(!flags.score)return ['score',at('score')?'TOCA SA PAPALLONA I MIRA ON VA!':L.intro,'score'];
 if(!flags.song){
  const k=L.song[step];
  if(number===10)return [k,at(k)?'TOCA SA CAMPANA!':'RECORDA ES VOL. TOCA SA PAPALLONA PER TORNAR-LO A VEURE!',k];
  return [k,at(k)?'TOCA SA CAMPANA DE '+names[k]+'!':'TOCAU SES CAMPANES PER ENCENDRE ES FANALETS!',k];
 }
 return home;
}
function together(){
 const a=actors.find(a=>!near(a.p,P.meeting,16));
 return ['meeting',a?'DU '+label(a)+' AL MIG DES PONT!':'JA HI SOM!',null,a];
}
function say(t){if($('mission-text').textContent!==t)UIPont.setNarrative(t)}
function tell(){
 if(!busy&&!done)say(mission()[1]);
}
function finish(){
 if(number===18){if(!flags.both)return}
 else{
 if(!L.duo&&(!near(actors[0].p,P.home,17)||mission()[0]!=='home'))return;
 if(L.duo&&(!(actors.every(a=>near(a.p,P.meeting,16))||actors.every(a=>near(a.p,P.meeting,43))&&near(actors[0].p,actors[1].p,22))||!(flags.both||flags.crank)))return;
 }
 done=true;release();clearHint();mute();
 PontStory.start(number>=11?'celebracio':'salutacio',L.end);
}
function clearHint(){
 $('guide').setAttribute('points','');
 if(hint)hint.classList.remove('hinted');
 hint=null;
}
function guide(){
 if(done||busy)return;
 clearHint();
 if(horizon)return horitzo.help();
 if(otherHint())return;
 const [key,,k,actor]=mission();
 const options=(actor?[actor]:actors).map(a=>[a,graph.pathTo(a.p,P[key])]).filter(v=>v[1].length);
 const [a,route]=options[0]||[];
 if(!a)return;
 const target=$(L.docks?.includes(k)?'land-'+k:'action-'+k);
 if(at(key)&&target&&(available(k)||L.docks?.includes(k))){
  hint=target;
  const type=L.pieces[k]?.[0];
  const text={lift:'ESTIRA SA CORDA CAP AVALL!',wheel:'TOCA SA RODA!',crank:'GIRA SA MANIVELA AMB ES DIT!',bell:'TOCA SA CAMPANA QUE BRILLA!',beacon:'TOCA ES FAR!',score:'TOCA SA PAPALLONA!',mill:'GIRA SES ASPES FINS QUE SES CAMPANES COINCIDEIXIN!'};
  if(type==='crystal'){
   const dest=beamTarget(k);
   $('guide').setAttribute('points',[object(k),dest].map(p=>p.join(',')).join(' '));
   say('ARROSSEGA SA LLUM O TOCA ES CRISTALL!');
  }else say(text[type]||'TOCA ES MOLL QUE BRILLA!');
 }else{
  $('guide').setAttribute('points',route.slice(0,7).map(p=>p.join(',')).join(' '));
  hint=a.el;say('MOU '+label(a)+' PEL CAMÍ QUE BRILLA!');
 }
 hint?.classList.add('hinted');
}
function mute(){
 if(context){context.close().catch(()=>{});context=null}
}
function tone(hz,delay=0){
 if(!window.AudioContext||document.hidden)return;
 try{
  const music=parent.document.getElementById('pont-session-music');
  if(music?.muted||music?.volume===0)return;
  context??=new AudioContext();context.resume().catch(()=>{});
  const t=context.currentTime+delay;
  for(const [ratio,peak] of [[1,.065],[2.01,.015]]){
   const o=context.createOscillator(),v=context.createGain();
   o.frequency.value=hz*ratio;
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(peak,t+.015);
   v.gain.exponentialRampToValueAtTime(.0001,t+.75);
   o.connect(v);v.connect(context.destination);o.start(t);o.stop(t+.8);
   o.onended=()=>{o.disconnect();v.disconnect()};
  }
 }catch{mute()}
}
const pitch={star:784,moon:523.25,leaf:659.25};
$('notes').addEventListener('keydown',e=>{
 if(!e.repeat&&!done&&!busy&&['Enter',' '].includes(e.key)){e.preventDefault();playSong()}
});
function refresh(){
 graph=roads(L,flags);scenery();drawStations();carry();
 if(horizon)horitzo.draw();
 tell();
}
function animate(ms,draw,end){
 release();clearHint();busy=true;
 const start=performance.now();
 function tick(now){
  const t=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/ms));
  draw(t*t*(3-2*t));
  if(t<1)frame=requestAnimationFrame(tick);
  else{busy=false;end();refresh();if(L.song&&flags.score&&!flags.song&&number===12)playSong();finish()}
 }
 frame=requestAnimationFrame(tick);
}
function mechanism(k){
 const key=k==='lc'||k==='rc'?(flags[k==='lc'?'rc':'lc']?'both':k):k;
 const rot=$('turn-'+k);
 const b=L.bridge?.[4]===key?$('bridge'):null;
 const gate=L.gate?.[2]===key?$('gate'):null;
 const start=number===11?millAngle(k):Number(rot.dataset.angle||0);
 tone(293);tone(440,.18);
 animate(760,t=>{
  if(number!==11)spin(rot,start+(L.pieces[k][0]==='wheel'?360:155-start)*t);
  if(number===11)openBridge($('half-'+k),t,(k==='lc'?-1:1)*L.bridge[2]/4);
  else if(b)openBridge(b,t,-L.bridge[2]/2);
  if(gate){setXY(gate,plus(L.gate.slice(0,2),0,-54*t));gate.style.opacity=1-t}
 },()=>{flags[k]=true;flags[key]=true});
}
function ride(){
 const current=pos('lift'),next=topFloor?'low':'high',a=who(current);
 const start=a.p;
 say(topFloor?'BAIXAM!':'AMUNT!');
 tone(330);tone(495,.23);
 animate(1250,t=>{
  const p=between(P[current],P[next],t);
  drawLift(p);move(a,between(start,P[next],t));
  const ropeEl=$('action-lift');
  setXY(ropeEl,plus(pulleyAt(p),0,Math.sin(Math.PI*t)*10));
 },()=>{
  topFloor=!topFloor;flags.up=true;
  if(L.song)flags.score=true;
 });
}
function sail(to){
 const a=actors[0],start=a.p;
 say('BON VENT, TINET!');tone(440);tone(554,.12);
 animate(1380,t=>{
  const from=boatAt(dock),dest=boatAt(to);
  const u=Math.max(0,Math.min(1,(t-.15)/.70));
  const boat=plus(between(from,dest,u),0,-3*Math.sin(u*Math.PI*4));
  drawBoat(boat);
  const wake=$('wake');
  wake.setAttribute('visibility',!reduced.matches&&u>.05&&u<.95?'visible':'hidden');
  wake.setAttribute('transform','translate(0 10) rotate('+bearing(from,dest)+')');
  wake.setAttribute('stroke-dashoffset',-u*110);
  move(a,t<.15?between(start,from,t/.15):t>.85?between(dest,P[to],(t-.85)/.15):boat);
 },()=>{dock=to});
}
function operate(k,keyboard=false){
 if(done||busy)return;
 clearHint();
 if(L.docks&&L.docks.includes(k)){
  if(!at(dock)||k===dock){tell();return}
  sail(k);return;
 }
 if(k==='score'&&flags.score){playSong();return}
 const [type]=L.pieces[k];
 if(!available(k)||!at(pos(k))){tell();return}
 if(type==='crank'||type==='lift'){
  if(!keyboard){say(type==='lift'?'ESTIRA SA CORDA CAP AVALL!':'GIRA SA MANIVELA AMB ES DIT!');return}
  if(type==='lift')ride();else mechanism(k);
  return;
 }
 if(type==='crystal'){turnLight(k);return}
 if(type==='mill'){turnMill(k);return}
 if(type==='wheel'){otherHint();return}
 if(type==='bell'){
  stopConcert();tone(pitch[k]);
  const el=$('action-'+k);
  if(!reduced.matches)el.animate([{opacity:.55},{opacity:1}],{duration:380});
  if(L.song[step]!==k){say(number===10?'PROVA-HO DE NOU. SA PAPALLONA T’AJUDA!':'ESCOLTA! ARA TOCA '+names[L.song[step]]+'.');return}
  step++;flags.song=step===L.song.length;
  if(flags.song&&L.gate?.[2]==='song'){
   const gate=$('gate');animate(620,t=>{setXY(gate,plus(L.gate.slice(0,2),0,-50*t));gate.style.opacity=1-t},()=>{});return;
  }
  if(flags.song)drawStations();
  drawSong();tell();return;
 }
 if(type==='score'){flags.score=true;refresh();playSong();return}
 else if(type==='beacon'){tone(523);tone(784,.18)}
 else return;
 flags[k]=true;refresh();
}

function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
 return [p.x,p.y];
}
function release(){
 if(!drag)return;
 const d=drag;drag=null;
 if(d.task)horitzo.restore(d);
 if(stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);
 if(d.actor)move(d.actor,d.actor.p);
 if(d.ray!=null)aimLight(d.k,beamOffset(d.k));
 if(d.turn){spin(d.turn,d.mill?millAngle(d.k):0);if(d.mill)spin($('bell-'+d.k),-millAngle(d.k));d.turn.dataset.angle=0}
 if(d.toy==='light'&&$('toy-light'))setXY($('toy-light'),sender);
}
function moveMouse(a,target){
 clearHint();
 const station=number===7?'weight':number===8?'sluice':null,wasNear=station&&at(station);
 const before=L.duo?['lp','rp','pad','east','west'].map(k=>P[k]&&at(k)).join():'';
 let p=graph.follow(a.p,target);
 // Once both halves are connected each friend can wait at the centre for the other.
 if(!horizon&&L.duo&&(flags.both||flags.crank)&&((a===actors[0]&&p[0]>P.meeting[0])||(a===actors[1]&&p[0]<P.meeting[0])))p=P.meeting;
 move(a,p,true);
 if(number===17)horitzo.placeStamps();
 if(horizon)for(const ring of document.querySelectorAll('#extras [id^="stop-"]'))ring.classList.toggle("here",at(ring.id.slice(5)));
 for(const [k,[type,key]] of Object.entries(L.pieces)){
  if(!flags[k]&&['acorn','flame'].includes(type)&&near(p,P[key],17)){
   flags[k]=true;tone(587);tone(880,.15);refresh();
  }
 }
 if(number===7&&flags.weight&&!flags.mounted&&at('low')){
  flags.mounted=true;refresh();tone(392);
 }
 if(L.duo&&before!==['lp','rp','pad','east','west'].map(k=>P[k]&&at(k)).join()){
  drawStations();if(number===12?at('pad'):at('lp')||at('rp'))tone(392);
 }
 if(station&&at(station)!==wasNear)drawExtras();
 refreshStations();tell();finish();
}
function mouseAt(p){
 return actors.filter(a=>L.duo||a===actors[0]).find(a=>near(p,plus(a.p,0,-18),28)||near(a.p,p,19));
}
function begin(e){
 if(done||busy||drag||!e.isPrimary||e.button!==0)return;
 e.preventDefault();
 const p=point(e),a=mouseAt(p);
 if(horizon&&(horitzo.down(e,p,a)||a&&!horitzo.walking(a)))return;
 if(number===10&&flags.score&&!flags.song&&near(p,object('score'),24)&&!a){
  playSong();return;
 }
 if(e.target.closest('.score')&&!a){playSong();return}
 const toy=e.target.closest('[data-toy]');
 if(toy){
  clearHint();drag={id:e.pointerId,p,toy:toy.dataset.toy};
  stage.setPointerCapture(e.pointerId);return;
 }
 let k=Object.keys(L.pieces).find(key=>available(key)&&at(pos(key))&&near(p,object(key),L.pieces[key][0]==='mill'?46:25)&&L.pieces[key][0]!=='pad');
 if(L.docks&&activePrism()){
  const key=activePrism();
  if(at(pos(key))&&near(p,beamTip(key,beamOffset(key)),26))k=key;
 }
 if(L.docks&&at(dock)){
  const to=L.docks.find(key=>key!==dock&&(near(p,boatAt(key),31)||near(p,P[key],24)));
  if(to)k=to;
  else if(near(p,boatAt(dock),27)&&!a)k='boat';
 }
 if(a&&(!k||L.pieces[k]&&distance(p,plus(a.p,0,-20))<distance(p,object(k))))k=null;
 if(!k&&!a){
  const button=e.target.closest('[data-key]');
  if(button){
   const key=button.dataset.key;
   if(available(key)){
    const kind=L.pieces[key][0];
    if(kind==='weight')say('ACOSTA EN TINET AS CISTELL!');
    else say(kind==='pad'?'DEIXA UN RATOLÍ DAMUNT SA PLACA!': ['weight','flame','acorn'].includes(kind)?'ACOSTA ES RATOLET A SA LLUMETA!':'POSA ES RATOLET DINS ES CERCLE BLANC!');
   }else tell();
  }
  return;
 }
 clearHint();
 drag={id:e.pointerId,p,k};
 if(!k){
  drag.actor=a;drag.dx=p[0]-a.p[0];drag.dy=p[1]-a.p[1];
 }else if(['crank','mill'].includes(L.pieces[k]?.[0])){
  drag.mill=L.pieces[k][0]==='mill';
  drag.turn=$('turn-'+k);drag.angle=0;
  const [x,y]=object(k);
  if(!near(p,[x,y],5))drag.last=Math.atan2(p[1]-y,p[0]-x);
 }
 stage.setPointerCapture(e.pointerId);
}
function advance(p){
 const d=drag;if(!d)return;
 if(d.task)return horitzo.slide(d,p);
 if(d.toy!=null){
  if(d.toy==='light'){
   const t=Math.max(0,Math.min(1,(p[0]-sender[0])/(receiver[0]-sender[0])));
   setXY($('toy-light'),plus(between(sender,receiver,t),0,-24*Math.sin(t*Math.PI)));
  }
  return;
 }
 if(d.actor){moveMouse(d.actor,plus(p,-d.dx,-d.dy));return}
 if(L.pieces[d.k]?.[0]==='crystal'){
  if(near(p,d.p,12))return;
  const from=object(d.k);
  if(near(p,from,18))return;
  const diff=bearing(from,p)-azimuth(d.k);
  const a=(diff+540)%360-180;
  d.ray=Math.abs(a)<=11?0:Math.min(68,Math.max(-68,a));
  aimLight(d.k,d.ray);
  return;
 }
 if(d.k==='lift'){
  if(p[1]-d.p[1]>28&&Math.abs(p[0]-d.p[0])<52)ride();
 }else if(d.turn){
  const [x,y]=object(d.k);
  if(near(p,[x,y],5)||!near(p,[x,y],70)){d.last=undefined;return}
  const angle=Math.atan2(p[1]-y,p[0]-x);
  if(d.last!==undefined){
   const diff=angle-d.last,delta=Math.atan2(Math.sin(diff),Math.cos(diff));
   if(Math.abs(delta)<1.9)d.angle+=delta*180/Math.PI;
  }
  d.last=angle;spin(d.turn,(d.mill?millAngle(d.k):0)+d.angle);d.turn.dataset.angle=d.angle;
  if(d.mill){spin($('bell-'+d.k),-millAngle(d.k)-d.angle);return}
  if(Math.abs(d.angle)>=100){d.turn=null;mechanism(d.k)}
 }
}
stage.addEventListener('pointerdown',begin);
stage.addEventListener('pointermove',e=>{
 if(e.pointerId!==drag?.id)return;
 const batch=e.getCoalescedEvents?.()||[];
 for(const ev of batch.length?batch:[e])advance(point(ev));
});
stage.addEventListener('pointerup',e=>{
 if(e.pointerId!==drag?.id)return;
 const p=point(e);advance(p);if(!drag)return;
 if(drag.task){const d=drag;release();horitzo.up(d,p);return}
 const {k,p:start,ray,toy,mill,angle}=drag;
 release();
 if(toy!=null){
  if(toy==='light'&&near(p,receiver,42)){
   setXY($('toy-light'),receiver);flags.sent=true;tone(880);refresh();
  }else if(near(start,p,14))useToy(toy);
  return;
 }
 if(mill&&Math.abs(angle)>25){turnMill(k,millAngle(k)+angle);return}
 if(ray!=null){turnLight(k,ray);return}
 if(k==='boat'){
  const dest=L.docks.find(key=>key!==dock&&(near(boatAt(key),p,46)||near(P[key],p,48)));
  if(dest)operate(dest);
 }else if(k&&near(start,p,14))operate(k);
});
for(const event of ['pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{if(e.pointerId===drag?.id)release()});
function interrupt(){release();stopConcert();mute()}
window.addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
window.addEventListener('pagehide',()=>{interrupt();cancelAnimationFrame(frame)});
window.addEventListener('pageshow',e=>{if(e.persisted&&busy)reset()});
function reset(){
 interrupt();cancelAnimationFrame(frame);PontStory.clear();clearHint();
 flags={};topFloor=false;dock='pier';step=0;busy=done=false;newSong();
 $('mice').replaceChildren();
 const player=makeMouse(L.hero,'start','player');
 const friend=makeMouse(L.hero==='tinet'?'meli':'tinet',L.friend,'friend');
 actors=L.duo?[player,friend]:[player];
 if(horizon)horitzo.start();
 refresh();
}
// Chromium may omit the compatibility click immediately after a fast drag.
// Accept one complete tap inside the same control and keep native keyboard clicks.
function tapButton(button){
 let press=null,handled=-Infinity;
 button.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.pointerType!=='mouse')press=[e.pointerId,e.clientX,e.clientY];
 });
 button.addEventListener('pointercancel',()=>{press=null});
 button.addEventListener('pointerup',e=>{
  const start=press;press=null;
  if(!start||start[0]!==e.pointerId||button.hidden||button.disabled||
     Math.hypot(start[1]-e.clientX,start[2]-e.clientY)>14||
     !button.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  e.preventDefault();handled=performance.now();button.click();
 });
 button.addEventListener('click',e=>{
  if(e.isTrusted&&e.detail&&performance.now()-handled<420){
   e.stopImmediatePropagation();e.preventDefault();
  }
 },true);
}
for(const id of ['mission-continue','retry','hint','back'])tapButton($(id));
$('back').onclick=()=>{interrupt();cancelAnimationFrame(frame);location.replace('../aventures.html?lot='+(horizon?4:3)+'#jocs')};
$('retry').onclick=reset;$('hint').onclick=guide;
document.title=L.title;
$('frame').setAttribute('aria-label',L.title);
document.querySelector('.title-text').lastChild.textContent=L.title;
$('land').setAttribute('href',(aventures[number]?number:7)+'.webp');
UIPont.mount({wireFullscreen:true});reset();

