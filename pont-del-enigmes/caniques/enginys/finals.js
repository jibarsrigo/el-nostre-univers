'use strict';
// Cada parella del recorregut aporta dues peces a la mateixa escena.
function dibuixaFinal(num,items,t){
 const [a,b,d,e,f,g]=items;
 const {sin,cos,PI}=Math;
 const quiet=reduced.matches;
 if(quiet)t=3.5;
 const balanc=sin(2.1*t);
 const tram=(inici,durada)=>smooth((t-inici)/durada);
 const bot=(inici,h,durada=.55)=>h*sin(PI*clamp((t-inici)/durada));
 function ombra(x,y,r){
  c.save();c.translate(x,y);c.scale(1,.14);
  light(0,0,r,'#160b25');c.restore();
 }
 function ones(x,y,w){
  pic('06-ones',x,y,w,Math.min(w*.16,53));
  alpha(.54,()=>pic('06-ones',x+2*balanc,y+9,w*(.67+balanc*.04),24));
 }
 // Les parts que entren dins l'aigua queden amagades sota la línia d'ones.
 function barca(id,x,y,w,ang=0){
  const pos=y-.44*w;
  c.save();c.translate(x,y);c.scale(1,-.28);
  alpha(.20,()=>estampa(id,0,pos-y,w,ang));c.restore();
  ombra(x,y,w*.55);
  c.save();c.beginPath();c.rect(x-w,70,w*2,y-70);c.clip();
  estampa(id,x,pos,w,ang);c.restore();
  ones(x,y,w*1.22);
 }
 function moll(x,y,w){
  for(const s of [-1,1]){
   const h=x+s*(w*.5-36);
   pic('02-pilar',h,y+21,38,66);
   ones(h,y+48,115);
  }
  pic('06-balanci',x,y+6,w,35);
  for(const s of [-1,1])pic('06-roseta',x+s*(w*.5-32),y+9,26);
 }
 function llumeta(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r);
  c.fillStyle='#fffee2';c.fill(new Path2D('M0 -1 Q.06 -.05 .66 0 Q.06 .05 0 1 Q-.06 .05 -.66 0 Q-.06 -.05 0 -1'));
  c.restore();
 }
 function purpurina(x,y,w,h,n=13){
  for(let i=1;i<=n;i++){
   const k=t*1.6+i*7.82,v=.5+.5*sin(k*2);
   const px=x+cos(i*13.8)*w,py=y+sin(i*4.2)*h+cos(k)*10;
   if(py<99||py>588)continue;
   light(px,py,6+13*v);llumeta(px,py,2+9*v);
  }
 }
 function pluja(id,x,y,w,h){
  for(let i=0;i<25;i++){
   const u=(t*.26+i*.341)%1;
   const px=x+w*cos(i*63.3)+26*sin(u*7+i),py=y+h*u;
   alpha(Math.min(1,7*Math.min(u,1-u)),()=>estampa(id,px,py,17+i%4*4,i+u*5));
  }
 }
 function fanal(x,y,w){
  light(x,y,w*.88,'#ffc844');estampa(30,x,y,w,.08*sin(x+t*2));
  light(x,y,w*.3,'#fffba8');
 }
 function cel(id,x,y,w){
  if(id==='e-lluna'){
   c.save();c.fillStyle='#210d5959';c.fillRect(0,0,1280,720);c.restore();
   purpurina(622,189,505,84,38);
  }
  light(x,y,w*1.11);
  estampa(id,x,y,w,id===15?.12*balanc:0);
 }
 function foc(x,y,w,retard,color){
  const u=(t-retard)%3.45;
  if(u<0)return;
  if(u<.75){
   const f=1-(1-u/.75)**2;
   const h=545+(y-545)*f;
   const px=x+190*(f-1);
   for(let j=1;j<=6;j++)alpha(1-j/7,()=>light(px-j*4,h+j*6,14,color));
   estampa(32,px,h,73,-.3+.49*f);
   return;
  }
  const p=(u-.75)/2.7;
  const r=w*(1-(1-p)**3);
  alpha(1-smooth(p),()=>{
   for(let i=0;i<32;i++){
    const a=TAU*i/32;
    const dx=r*cos(a)*(i%2?.65:1),dy=r*sin(a)*(i%2?.65:1);
    const yy=y+92*p*p;
    path('M'+(x+dx*.79)+','+(yy+dy*.79)+' L'+(x+dx)+','+(yy+dy),color+'ae',2.2);
    light(x+dx,yy+dy,11,color);llumeta(x+dx,yy+dy,7);
   }
  });
 }
 function fanalets(x,y,w){
  for(let i=0;i<7;i++){
   const u=(t*.132+.34*i)%1;
   alpha(Math.min(1,Math.min(1-u,u)*8),()=>fanal(x+w*(.5+.45*cos(i*4.13)) + 16*sin(i+t),y+333*(1-u),46+12*(i%3)));
  }
 }
 function correu(){
  const paquet=a===1,ocell=d===2;
  moll(832,506,681);
  ombra(943,498,183);estampa(g,943,327,356);
  const x=766-tram(1.42,.84)*55;
  ombra(x,506,124);
  estampa(f,x,(f===4?416:422)-bot(1.75,72)-bot(2.36,26,.42),193,.035*balanc,true);
  // El missatger arriba, deixa el paquet segellat i s'aparta.
  const arriba=tram(.06,1.43),baixa=tram(1.48,.66);
  const px=-120+676*arriba,py=236-57*sin(PI*arriba);
  const mx=px-209*baixa,my=py+33*baixa+balanc*11;
  const carta=py+111+(paquet?93:106)*baixa-bot(2.14,13,.29);
  if(!baixa)cord([px,my+52],[px,carta-39],2);
  estampa(d,mx,my,ocell?188:221,ocell?.06*sin(12*t):.07*balanc);
  ombra(565,505,baixa*78);
  estampa(a,px+11*baixa,carta,135,-.11+.18*baixa);
  estampa(b,px+11*baixa,carta+(paquet?20:4),47);
  pic('02-pilar',1127,374,24,266);base(1111,238,131);
  const gir=tram(2.05,.24);
  if(e===30)fanal(1092,294,101);
  else estampa(e,1092,289,95,quiet?0:gir*.47*Math.sin((t-2.04)*13)*Math.exp(-Math.max(0,t-2.7)*1.9));
  if(t>2.05){purpurina(575,428,93,76);burst(595,407,t-2.05,b===12?'e-flor':b,13,121,55)}
 }
 function fira(){
  const cavalls=d==='e-carrusel';
  const baixa=tram(.69,1.48);
  if(g===10){
   moll(944,493,348);estampa(10,944,344,322);
  }else barca(34,943,491,345,balanc*.022);
  if(cavalls){
   moll(318,498,322);carousel(318,322,292,t,1);
  }else barca(35,302,509+4*balanc,351,.028*balanc);
  moll(660,546,437);
  pluja(e,630,103,481,340);
  const botet=bot(1.81,41)+bot(2.4,17,.4);
  ombra(776,535,95);estampa(f,776,454-bot(1.58,58),172,balanc*.028,f==='06-petit');
  ombra(559,535,100);estampa(b,559,428-botet,220,.028*balanc,b==='01-meli-somriu');
  const x=325+344*baixa,y=251+149*baixa-95*sin(PI*baixa)-botet;
  light(x,y,106);
  estampa(a,x,y,154,-.6+.88*baixa);
  if(t>2.05)purpurina(671,367,59,65);
 }
 function jardi(){
  const fruit=[17,16,18,19][(a===21?2:0)+(b===15?1:0)];
  const neix=tram(1.35,.69),vola=tram(1.7,1.37);
  if(g!==30)cel(g,1009,170,134);
  else fanal(1000,186+8*balanc,156);
  const rega=tram(.22,.6)-tram(1.55,.65);
  if(b===14){
   estampa(14,290,235,214,.61*rega-.18);
   for(let j=0;j<15;j++){
    const q=(t*1.47+j*.19)%1;
    alpha(rega,()=>estampa('05-petal',404+151*q+(j%3)*16,239+131*q*q,17,-.71));
   }
  }else cel(15,295,231,211);
  const y=520+4*balanc;
  for(const [x,py,s] of [[255,481,147],[391,543,124],[952,522,251],[1052,560,76]]){
   ones(x,py+s*.2,s*1.22);
   estampa(d,x,py,s,0,false,s*.51);
  }
  const hop=bot(2.02,51);
  estampa(f,949,409-hop,182,.028*balanc,true);
  ones(604,552,379);
  estampa(d,600,y-35,302,0,false,189);
  const mida=145*(1-neix);
  if(mida>1)estampa(a,592,376,mida,.15*sin(t*24)*rega);
  if(neix){
   const x=593+103*vola+57*vola*sin(t*1.6),h=376-135*vola+25*vola*sin(t*3);
   burst(599,380,t-1.42,e,18,174,90);
   purpurina(x,h,140,109);
   const mida=neix*222;
   c.save();c.translate(x,h);c.rotate(.11*sin(t*4));
   if(fruit<=17)c.scale(.77+.23*sin(t*12),1);
   estampa(fruit,0,0,mida);c.restore();
   pluja(e,614,123,246,406);
  }
 }
 function tren(){
  cel(g,893,162,136);
  if(e===32)foc(350,226,116,.87,'#ffb83d');
  else fanalets(198,107,582);
  // Encavallades de la via per damunt els niguls.
  for(let i=0;i<3;i++)pic('06-balanci',216+i*427,594,437,20);
  for(let i=0;i<8;i++){
   const k=52+i*172;
   for(const s of [-1,1])pic('06-barrera',k+s*43,557,118,17,-s*.72);
   pic('06-roseta',k,593,30);
  }
  for(let i=0;i<=2;i++)pic('06-balanci',216+i*427,519,437,39);
  for(let i=0;i<27;i++)pic('03-biga',i*50,500,35,12);
  path('M0 495 H1280','#532617',10);
  path('M0 492 H1280','#ffde89',5);
  estampa(f,1062,334,329);
  const x=761-962*(1-tram(.17,2.52));
  for(let i=0;i<5;i++){
   const u=(t*.84+i*.2)%1;
   alpha(.7*(1-u*u),()=>{
    for(let j=0;j<5;j++)disc(x+90-153*u+cos(j*2.7)*(6+16*u),268-121*u+sin(j*2.7)*(5+14*u),9+18*u,'#fffbeace');
   });
  }
  pic('06-barrera',x-182,437,95,19);
  const xe=x-332;
  for(const [id,p] of [[a,xe-68],[b,xe+1],[d,xe+68]]){
   estampa(id,p,331-(id===d?0:bot(2.49,14,.46)),73);
  }
  estampa(23,xe,370,294);
  estampa(22,x,368,330);
  // Les llantes no giren amb el dibuix del tren. Movem els radis dins
  // cada llanta i desplaçam la biela entre els perns de les dues rodes.
  const fase=(x-761)/39;
  function radis(cx,cy,r,angle){
   c.save();c.translate(cx,cy);c.rotate(angle);
   c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
   const k=r/25;
   estampa(23,65*k,-84*k,294*k);c.restore();
  }
  radis(xe-65,454,24,(x-761)/34);radis(xe+65,454,24,(x-761)/34);
  radis(x-96,436,39,fase);radis(x-15,452,21,(x-761)/29);radis(x+55,445,32,fase);
  const radi=14*(1-tram(2.38,.31));
  const ax=x-96+radi*sin(fase),ay=436-radi*cos(fase);
  pic('06-barrera',ax+75,ay+4,153,13,.060);
  pic('06-roseta',ax,ay,19);pic('06-roseta',ax+151,ay+9,19);
  if(t>2.5)purpurina(1044,279,131,111);
 }
 function cova(){
  const clau=b===31,verd=f===26;
  const color=a===24?'#ff365f':'#52fcff';
  const passa=tram(.51,1.0),surt=tram(1.45,.78);
  moll(682,524,733);
  estampa(g,922,352,337);
  const llum=1+.1*balanc;
  light(306,386,201*llum,color);
  ones(284,523,266);estampa(a,293,391,288);
  for(let k=0;k<4;k++){
   const x=188+66*k,y=541-9*cos(k);
   estampa(a,x,y,79+k*6,k*.17-.23);ones(x,y+38,114);
  }
  const ang=clau?-.6+tram(0,1.2)*1.14:.36*sin(13*t)*Math.exp(-.6*t);
  estampa(b,411,214+balanc*8,148,ang);
  const px=441+166*passa,py=226+186*passa*passa;
  light(px,py,124,color);
  for(let i=0;i<12;i++){
   const q=passa-i*.032;
   if(q<0)break;
   const y=223+186*q*q;
   light(441+166*q,y,23-i,color);llumeta(441+166*q,y,13-i);
  }
  // Al costat del drac queda un record de com ha arribat,
  // també quan es prefereix veure directament el desenllaç.
  const mida=173-92*surt;
  if(surt){
   const w=surt*(verd?308:351);
   const botet=verd?bot(2.17,29):0;
   ombra(615,518,196*surt);
   estampa(f,615,520-(verd?.45:.344)*w-botet+3*balanc,w,0,verd);
   for(let i=0;i<9;i++){
    const x=624+174*cos(i*TAU/9+t*.36),y=348+155*sin(i*TAU/9+t*.36);
    if(y<410)estampa(e,x,y,35*surt,balanc*.16);
   }
   burst(618,390,t-1.47,e===12?'e-flor':e,19,202,143);
   purpurina(624,340,175,155);
  }
  const record=613-168*surt;
  ombra(record,515,mida*.6);
  estampa(d,record,518-.49*mida-57*sin(PI*surt),mida,.08*passa*sin(23*t)*(1-surt));
 }
 function festa(){
  if(g===32){
   foc(242,229,118,.09,'#f195ff');
   foc(997,233,131,.58,'#ffcc3b');
   foc(576,221,104,1.65,'#70ffff');
  }else fanalets(116,109,1032);
  const x=610+75*balanc-724*(1-tram(0,2.28)),y=535+4*sin(2.7*t);
  // El seguici du una plataforma davant les veles, amb la barana en primer pla.
  barca(d,x+143,y-24,366,.019*balanc);
  for(let i=0;i<9;i++){
   const k=((t*.085+i*.113)%1),px=1198-k*1066;
   const py=558+12*sin(i*4+t);
   ones(px,py+11,58);estampa(f,px,py,43,.26*cos(i+t));
  }
  c.save();c.translate(x,y);c.rotate(.023*balanc);
  const toc=.5+.5*cos(8*t);
  estampa(a,-177,-125-13*toc,201,.06*balanc,a==='01-meli-somriu');
  estampa(b,41,-118-13*(1-toc),184,-.055*balanc,true);
  estampa(e,-67,-91-10*toc,131,.12*balanc);
  pic('06-balanci',0,-14,589,56);
  for(let i=-3;i<=3;i++)estampa(f,i*83,-11,52,balanc*.15);
  c.restore();
  ones(x,y+8,658);purpurina(x-62,333,224,104);
 }
 c.save();
 switch(num){
  case 13:correu();break;
  case 14:fira();break;
  case 15:jardi();break;
  case 16:tren();break;
  case 17:cova();break;
  case 18:festa();break;
 }
 c.restore();
}
