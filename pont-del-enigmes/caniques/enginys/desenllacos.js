'use strict';
// Sis petits escenaris. Les dotze tries hi són també a la imatge en repòs.
function desenllac(num,items,t){
 const {sin,cos,PI}=Math;
 if(reduced.matches)t=3.6;
 const vaive=sin(t*2.15);
 const pas=(inici,durada)=>smooth((t-inici)/durada);
 const bot=(inici,alt,durada=.5)=>alt*sin(PI*clamp((t-inici)/durada));
 function ombra(x,y,w){
  c.save();c.translate(x,y);c.scale(1,.17);
  alpha(.66,()=>light(0,0,w*.63,'#28102e'));c.restore();
 }
 function espurna(x,y,r,col='#fff18c'){
  light(x,y,r*1.95,col);
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle='#fffef4';
  c.fill(new Path2D('M0 -1Q.1 -.08 .74 0Q.1 .08 0 1Q-.1 .08 -.74 0Q-.1 -.08 0 -1'));
  c.restore();
 }
 function esclat(x,y,w,h,n=12,col){
  for(let i=0;i<n;i++){
   const a=TAU*(i+.1)/n+t*.21;
   espurna(x+w*cos(a),y+h*sin(a),6+5*sin(4*t+i*1.74),col);
  }
 }
 function ales(id,x,y,w,a=0,flip=false){
  c.save();c.translate(x,y);c.rotate(a);
  c.scale(.83+.17*sin(t*9+x*.04),1);
  estampa(id,0,0,w,0,flip);c.restore();
 }
 function penja(id,x,y,w){
  const a=.1*sin(t*2.7+x);
  if(id===30)light(x,y,w*.91,'#ffb32f');
  estampa(id,x-w*.47*sin(a),y,w,a);
 }
 function ones(x,y,w){
  pic('06-ones',x,y,w,Math.min(w*.17,49));
  alpha(.49,()=>pic('06-ones',x+3*vaive,y+9,w*(.73+.06*vaive),w*.09));
 }
 // La línia de l'aigua talla el casc. El mateix dibuix es reflecteix a sota.
 function sura(id,x,y,w,a=0,flip=false,altura=.43){
  c.save();c.translate(x,y);c.scale(1,-.28);
  alpha(.19,()=>estampa(id,0,-w*altura,w,a,flip));c.restore();
  ombra(x,y,w);
  c.save();c.beginPath();c.rect(x-w,0,2*w,y);c.clip();
  estampa(id,x,y-w*altura,w,a,flip);c.restore();
  ones(x,y,1.1*w);
 }
 function moll(x,y,w,h){
  c.save();c.beginPath();c.rect(x-w/2,0,w,y+h);c.clip();
  pic('02-moll',x,y+w*.16,w,w*.55);c.restore();
  for(const s of [-1,1])ones(x+s*w*.315,y+h,w*.34);
 }
 function illa(){
  const [cap,vaixell,guia,cel,cranc,neda,tresor,joia,regal,insignia,fanal,flor]=items;
  const arriba=pas(0,1.15),salta=pas(.92,.68),obri=pas(1.47,.66);
  const x=182-365*(1-arriba);
  moll(731,426,749,132);
  sura(vaixell,x,443+vaive*4,308,.025*vaive,vaixell===34);
  const px=x+76+206*salta,faCel=pas(1.48,.65);
  ombra(464,427,193*salta);
  estampa(cap,px,298+29*salta-100*sin(PI*salta),208,.065*vaive*(1-salta));
  if(faCel){
   const celX=351+8*vaive,celY=184+8*vaive+123*(1-faCel);
   if(cel===58)cord([368,401],[celX,celY],1);
   estampa(cel,celX,celY,115*faCel,-.09*vaive);
  }
  // El tresor sorgeix del moll quan hi arriba el capità.
  if(obri){
   const w=275*obri;
   light(696,324,188*obri,joia===24?'#ffd66c':'#baffeb');
   ombra(692,440,w);
   estampa(tresor,692,438-w*.46-bot(1.64,38,.68),w);
   if(t>2.13)esclat(690,291,130,136);
  }
  ombra(866,441,135);estampa(joia,866,369-bot(2.15,27),154);
  ombra(1000,437,113);estampa(regal,998,regal===1?379:391,121,-.09);
  pic('02-pilar',1072,298,37,258);
  base(1035,172,140);penja(fanal,997,234,119);
  for(const j of [565,699,833])estampa(flor,j,470,52);
  estampa(guia,457,465,114,-.14);estampa(insignia,973,469,95,.12);
  sura(neda,248+26*sin(1.5*t),568+4*vaive,159,.08*vaive,false,.31);
  sura(cranc,1105+11*vaive,560+4*cos(2*t),145,-.07*vaive,true,.32);
 }
 function pastisseria(){
  const [mestre,amic,pastis,fruita,dolc,galeta,regal,segell,abella,vola,flor,fanal]=items;
  const creix=pas(.19,.81);
  const cordill='M83 125 Q640 223 1197 125';
  path(cordill,'#743c23',5);path(cordill,'#ffd772',2);
  for(let i=1;i<=9;i++){
   const u=i/10,x=83+1114*u,y=125+196*u*(1-u);
   if(i===1||i===9)penja(fanal,x,y+50,113);
   else estampa(flor,x,y,66,.08*vaive);
  }
  ombra(323,463,221);estampa(mestre,323,353-bot(1.12,38),230,.04*vaive,mestre==='01-meli-somriu');
  ombra(953,466,222);estampa(amic,953,363-bot(1.57,44),222,-.04*vaive,true);
  ombra(639,531,397);
  if(creix){
   const w=343*creix;
   estampa(pastis,639,539-.47*w,w);
   // Tres guarniments cauen d'un en un i queden damunt la cobertura.
   for(let j=0;j<3;j++){
    const inici=.87+.32*j,u=pas(inici,.58);
    if(u)estampa(fruita,639+(j-1)*(82+112*(1-u)),206+u*(j===1?53:64)-bot(inici+.55,17,.29),84*u,.25*(j-1)+2*(1-u));
   }
   if(t>2.04)esclat(639,284,202,129,16);
  }
  ombra(151,544,161);estampa(regal,152,regal===1?466:484,163,-.09);
  estampa(segell,152,487,58);
  // La neula i el pal del cotó descansen dins el cistellet.
  pic('03-cistell',376,508,224,141);
  estampa(dolc,383,449-bot(2.12,17),159,.14);
  pic('03-davant',376,508,224,141);
  ombra(910,562,160);estampa(galeta,910,486-bot(2.34,25),157,.12);
  estampa(abella,119+16*vaive,309+14*cos(t*3),131,.1*vaive);
  ales(vola,1157-16*vaive,335+14*cos(t*2),154,-.25);
 }
 function corall(){
  const [torre,escull,rei,insignia,gran,petit,arena,flor,cofre,regal,corda,ritme]=items;
  // Les bombolles pugen des de l'arena i es desfan abans d'arribar al títol.
  for(let j=0;j<26;j++){
   const q=(j*.413+t*.15)%1,x=142+(j%5)*237+23*sin(5*q+j*17),y=536-403*q,r=5+j%6*2;
   alpha(Math.min(q,1-q)*4,()=>{
    disc(x,y,r,'#dcfff62a','#beffeebf',1.5);disc(x-r*.31,y-r*.39,r*.27,'#f3ffff');
   });
  }
  ombra(631,509,345);estampa(torre,631,335,366);
  for(const x of [423,792]){
   ombra(x,506,178);estampa(escull,x,428,182,0,x<600);
  }
  for(const x of [393,489,735,810])estampa(flor,x,523,78);
  const surt=pas(.23,1.5),guia=pas(1.51,.72);
  const x=243-348*(1-surt),y=390+9*vaive;
  estampa(rei,x,y,237,-.044*vaive);
  const dx=rei===48?48:2;
  if(guia){
   const corona=insignia===53;
   const py=y-(rei===48?93:122)-37*(1-guia);
   if(!corona)light(x+dx,py,94);
   estampa(insignia,x+dx,py,105*guia,corona?.09:.52+.13*vaive);
   if(t>2.25)esclat(x+dx,py,74,57,9);
  }
  estampa(gran,424+17*vaive,202+8*vaive,161,.064*vaive);
  estampa(petit,109+21*vaive,215-9*vaive,127,-.11*vaive);
  ombra(596,563,153);estampa(arena,596,502-bot(2.22,29),151,.11*vaive);
  ombra(944,524,202);estampa(cofre,944,429,206);
  ombra(1102,530,133);estampa(regal,1102,467,137,.09);
  const toc=sin(5*t);
  estampa(corda,920,224-10*toc,155,-.21+.11*toc);
  estampa(ritme,1082,261+14*toc,127,.23-.13*toc);
 }
 function globus(){
  const [aerostat,vela,pilot,passatger,carta,segell,nigul,saluda,papallona,abella,fanal,flor]=items;
  const puja=pas(.02,1.43),velaX=244-421*(1-pas(.31,1.52))+17*vaive;
  const velaY=257+8*cos(2*t);
  for(const s of [-1,1])cord([velaX+s*26,velaY+38],[velaX+s*55,velaY+209],1.7);
  estampa(vela,velaX,velaY,vela===57?312:255,.056*vaive,vela===57);
  estampa(carta,velaX,velaY+216,154,.079*vaive);
  estampa(segell,velaX,velaY+(carta===1?238:218),64,-.25);
  estampa(nigul,1000+17*vaive,212-8*vaive,174,-.046*vaive,true);
  estampa(saluda,953+21*vaive,443+17*sin(2*t),241,-.056*vaive,true);
  const x=635+13*vaive,y=282-99*(1-puja)+8*cos(t*2);
  const escala=.16+.84*puja;
  c.save();c.translate(x,y);c.scale(escala,escala);c.translate(-x,-y);
  // Canviam la panereta de la il·lustració per una panera de vímet
  // amb dos passatgers entre la nansa i la vora de davant.
  for(const s of [-1,1]){
   cord([x+s*60,y+9],[x+s*111,y+217],2.5);
   cord([x+s*21,y+43],[x+s*86,y+216],1.6);
  }
  c.save();c.translate(x,y);c.scale(318/280,318/280);
  c.clip(new Path2D('M-144 -144 H144 V2 H77 L51 21 L29 37 V48 H-30 V37 L-54 21 L-78 2 H-144Z'));
  estampa(aerostat,0,0,280);c.restore();
  pic('03-cistell',x,y+220,255,160);
  estampa(pilot,x-54,y+174-bot(1.48,25),131,.027*vaive,pilot==='01-meli-somriu');
  estampa(passatger,x+57,y+180-bot(1.84,25),122,-.031*vaive,true);
  pic('03-davant',x,y+220,255,160);
  for(const s of [-1,1])penja(fanal,x+s*116,y+258,82);
  estampa(flor,x,y+263,63);c.restore();
  ales(papallona,426+23*vaive,390+27*cos(2*t),118,-.1);
  estampa(abella,1167-13*vaive,332+14*cos(3*t),122,.1*vaive,true);
 }
 function neu(){
  const [casa,nin,trineu,pilot,amic,regal,petit,conill,gel,fanal,nigul,floc]=items;
  // El reflex s'escurça sobre el gel i s'esvaeix cap al primer pla.
  function gelat(id,x,y,w,alt=.47,flip=false){
   c.save();c.translate(x,y);c.scale(1,-.28);
   alpha(.16,()=>estampa(id,0,-w*alt,w,0,flip));c.restore();
   ombra(x,y,w);estampa(id,x,y-w*alt,w,0,flip);
  }
  estampa(nigul,139+9*vaive,194,142,.05*vaive);
  gelat(casa,932,428,316,casa===63?.397:.479);
  for(let i=0;i<32;i++){
   const u=(t*.18+.213*i)%1;
   const fx=54+(i*433)%1171+17*sin(i+6*u),fy=132+446*u;
   alpha(6*Math.min(u,1-u),()=>estampa(floc,fx,fy,16+5*(i%4),i+2*u));
  }
  gelat(nin,1152,449,196,.48,true);
  pic('02-pilar',743,375,36,275);base(725,234,140);
  penja(fanal,681,295,118);
  gelat(gel,801,504,147);
  gelat(conill,1026,546,165,.47,true);
  const x=412-734*(1-pas(.05,2.1));
  const tren=trineu===23;
  if(tren){
   // La finestra central emmarca el passatger. Els pilars tapen les potes.
   gelat(trineu,x,534,392,.389);
   c.save();c.beginPath();c.rect(x-39,282,78,92);c.clip();
   estampa(pilot,x,347,102,.045*vaive);c.restore();
   const gir=(x-412)/41;
   for(const s of [-1,1]){
    c.save();c.translate(x+s*86.8,493);c.rotate(gir);
    c.beginPath();c.arc(0,0,34,0,TAU);c.clip();
    estampa(trineu,-s*86.8,-111.5,392);c.restore();
   }
  }else{
   // La vora daurada del trineu queda per davant del pilot, que seu al coixí.
   gelat(trineu,x,534,358,.345);
   c.save();c.translate(x,534-358*.345);c.scale(358/280,358/280);
   estampa(pilot,2,-77,137,.03*vaive);
   c.clip(new Path2D('M-101 -75 Q-75 -1 -43 -8 Q28 6 62 -8 L91 -13 V36 H-101Z'));
   estampa(trineu,0,0,280);c.restore();
  }
  gelat(amic,x-265,437,164,.48,amic==='01-meli-somriu');
  gelat(regal,x-264,560,120);
  gelat(petit,665,548-bot(2.37,30),119,.44,true);
  if(t>2.12)esclat(x,512,182,46,16,'#cfffff');
 }
 function ball(){
  const [llum,alesDansa,flor,cristall,melodia,ritme,barca,amic,anec,ocell,foc,llumeta]=items;
  const col=cristall===24?'#ff8b95':'#83f9ff';
  // El rastre de la llum queda a l'aigua, amb els pètals o les estrelles.
  for(let i=0;i<17;i++){
   const x=133+(i*367)%1041,y=536+24*sin(i*8.1+t);
   light(x,y,24+6*vaive,col);
   estampa(llumeta,x,y,19+(i%4)*4,t*.54+i);
  }
  for(const x of [185,1041]){
   if(foc===30){
    for(let i=0;i<3;i++)penja(foc,x+(i-1)*76+11*vaive,182+i*15+7*sin(i+t),62+i*5);
   }else{
    const v=(t*.39+(x<600?0:.34))%1;
    const h=235-68*Math.min(1,v*3);
    if(v<.35)estampa(foc,x,h,77,-.4);
    else alpha(1-smooth((v-.7)/.3),()=>{
     const z=56*smooth((v-.3)/.42);
     esclat(x,179,z,z,16,col);esclat(x,179,.56*z,.56*z,8);
     estampa(foc,x,179,65,-.53);
    });
   }
  }
  moll(202,447,292,71);
  if(ocell===6){
   pic('02-pilar',332,380,23,126);base(332,316,61);
   estampa(ocell,332,269,87,.03*vaive,true);
  }else estampa(ocell,311,275+5*vaive,97,.062*vaive,true);
  const pols=sin(t*5);
  ombra(140,442,168);estampa(melodia,139,356,184,-.06+.1*pols);
  ombra(281,442,112);estampa(ritme,273,379-9*pols,121,.13*pols);
  const x=1051+383*(1-pas(.12,1.81))+8*vaive;
  sura(barca,x,493+4*vaive,283,.032*vaive,barca===35);
  sura(flor,x-180,501+3*vaive,188,.041*vaive,false,.14);
  estampa(amic,x-180,409-bot(2,34)+4*vaive,149,.051*vaive,amic==='01-tinet');
  sura(anec,385+14*vaive,553+5*vaive,143,.05*vaive,false,.32);
  light(615,409,222,col);
  sura(cristall,620,493,206,0,false,.39);
  sura(flor,620,504+5*vaive,276,.04*vaive,false,.094);
  // Els dos ballarins giren a l'entorn de la flor, cadascun amb la seva cua de llum.
  const a=sin(t*1.52)*.69;
  for(const s of [-1,1]){
   const x=610+s*139*cos(a),y=252+s*75*sin(a);
   const id=s===-1?llum:alesDansa;
   light(x,y,Math.min(y-116,124),s===-1?'#ffc840':col);
   ales(id,x,y,185,s*.1+a*.18);
   for(let j=1;j<=6;j++){
    const u=.69*sin((t-j*.048)*1.52);
    espurna(610+s*(164+j*6)*cos(u),y+45+9*j+s*75*(sin(u)-sin(a)),10-j,col);
   }
  }
 }
 c.save();
 c.beginPath();c.rect(0,115,1280,490);c.clip();
 switch(num){
  case 19:illa();break;
  case 20:pastisseria();break;
  case 21:corall();break;
  case 22:globus();break;
  case 23:neu();break;
  case 24:ball();break;
 }
 c.restore();
}
