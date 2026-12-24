'use strict';
// Cada parella del conte correspon als dos ramals d'una agulla.
// El plànol i els objectes són independents de la mecànica de la canica.
const viatges={
 13:{
  camins:['salt','baixada','volta'],
  preguntes:['QUÈ ENVIAREM?','QUI HO DURÀ?','A QUI LI ARRIBARÀ?'],
  opcions:[[0,1],[12,'05-estrella'],[2,3],[30,'05-campana'],[4,5],[7,28]]
 },
 14:{
  camins:['tobogan','roda','llac'],
  preguntes:['QUI VOL UN DOLÇ?','A QUÈ VOLEM PUJAR?','AMB QUI ANAM A LA FIRA?'],
  opcions:[[8,9],['01-tinet','01-meli-somriu'],['e-carrusel',35],['05-estrella','05-petal'],['01-rabbit','06-petit'],[10,34]]
 },
 15:{
  camins:['pont','llac','salt'],
  preguntes:['QUÈ EN SORTIRÀ?','QUINA FLOR S’OBRIRÀ?','QUI VENDRÀ AL JARDÍ?'],
  opcions:[[20,21],[14,15],[12,13],['05-petal','05-estrella'],['04-repos','06-petit'],[30,'e-lluna']]
 },
 16:{
  camins:['baixada','pujada','tobogan'],
  preguntes:['QUI PUJA AL TREN?','QUÈ DU EL TREN?','ON ATURARÀ EL TREN?'],
  opcions:[[4,'01-rabbit'],[5,6],[1,0],[32,30],[28,29],[15,'e-lluna']]
 },
 17:{
  camins:['volta','pont','pujada'],
  preguntes:['QUIN CRISTALL ENCENEM?','QUÈ S’OBRIRÀ?','QUIN DRAC HI VIU?'],
  opcions:[[24,25],[31,'05-campana'],[21,1],['05-estrella',12],[26,27],[7,28]]
 },
 18:{
  camins:['roda','tobogan','volta'],
  preguntes:['QUI VENDRÀ A LA FESTA?','COM TRAVESSAM EL RIU?','COM IL·LUMINAM EL PONT?'],
  opcions:[['01-tinet','01-meli-somriu'],[4,'01-rabbit'],[34,35],[33,'05-campana'],[12,'05-estrella'],[32,30]]
 }
};
// Les agulles poden obrir-se en ventall, fer dues ziga-zagues,
// passar per la sínia o tornar en sentit contrari per la riba de baix.
function construeixTram(tipus,variant,arribada){
 const vies=[],peus=[],junts=[],agulles=[];
 let maquina=null;
 function via(id,d,next,mat='wood',opts={}){
  const r=rail(id,d,next,mat,{limit:340,...opts});vies.push(r);return r;
 }
 function bifurca(x,y,branques,punts,despres,dir=1){
  const idx=agulles.length,key='abcdef'[2*tram+idx],prefix='via'+key;
  const a={idx,key,x,y,dir,opcions:[],name:prefix};agulles.push(a);
  for(const [j,d] of branques.entries()){
   const [px,py]=punts[j];
   const r=via(prefix+j,'M'+[x,y]+d,despres,(j+variant+idx)%2?'glass':'wood',{active:()=>cfg[key]===j});
   let near=0;
   for(let i=1;i<r.p.length;i++)if(dist(r.p[i],[px,py])<dist(r.p[near],[px,py]))near=i;
   const [tx,ty]=r.p[near],onRail=tipus==='baixada'||tipus==='tobogan';
   r.trigger={idx,key,j,x:tx,y:ty,s:r.len*near/(r.p.length-1)};
   const [dx,dy]=at(r,36);
   a.opcions.push({r,x:tx,y:onRail?ty+2:ty-56,onRail,angle:Math.atan2(dy-y,dx-x)});
   for(const q of [.22,.80]){
    let p=at(r,r.len*q),z=at(r,r.len*q+2);
    if(dist(p,[tx,ty])>56)junts.push([...p,Math.atan2(z[1]-p[1],z[0]-p[0]),10]);
   }
  }
  return b=>{b.v=354;return prefix+cfg[key]};
 }
 function motor(kind,x,y,ex,ey,next,dur){
  maquina={kind,x,y,ex,ey,next,dur};
  return b=>{b.mode='motor';b.age=0;effect('motor',x,y,kind==='salt'?'air':kind==='llac'?'splash':'spin')};
 }
 const v=variant%3;
 const fi=(x,y)=>{peus.push([x,y]);return [x,y]};
 let final;
 if(tipus==='baixada'||tipus==='tobogan'){
  // Dues grans llaçades horitzontals. La segona es recorre de dreta a esquerra.
  const ample=tipus==='baixada';
  const desvia=bifurca(226,234,[
   ['C303 114 386 200 490 184 S708 131 792 188 Q876 233 947 234',
    'C333 103 387 185 523 178 S669 140 760 166 Q846 205 947 234',
    'C283 153 405 141 477 170 S615 194 690 175 S829 147 947 234'][v],
   ['C315 325 422 282 509 302 S693 326 757 297 S867 254 947 234',
    'C275 291 365 328 467 300 S582 279 712 309 Q836 338 947 234',
    'C329 377 436 271 526 284 S759 362 947 234'][v]
  ],[[v===2?610:435,174],[v===1?410:550,302]],'costa');
  via('inici','M72 342 C170 342 118 227 226 234',desvia,'glass');
  if(ample){
   via('costa','M947 234 C1032 244 1121 130 1181 231 C1254 361 970 282 982 365 Q988 400 1103 380 C1251 354 1235 473 1058 470','retorn','glass');
  }else{
   via('costa','M947 234 C1059 233 1095 143 1170 198 C1256 260 1116 340 1069 274 C1002 176 1262 255 1190 404 Q1162 474 1058 470','retorn','glass');
  }
  const torna=bifurca(971,470,[
   ['C878 386 813 412 686 410 S379 377 246 470','C884 358 745 405 663 417 S437 353 246 470','C869 379 830 392 711 406 S393 380 246 470'][v],
   ['C849 564 741 522 615 534 S356 556 246 470','C926 533 817 554 727 535 S379 569 246 470','C862 566 739 501 620 534 S341 552 246 470'][v]
  ],[[v===1?732:650,405],[v===0?648:766,530]],'andana',-1);
  via('retorn','M1058 470 L971 470',torna);
  via('andana','M246 470 C115 460 69 515 102 571 Q124 607 227 601','fons');
  via('fons','M227 601 C474 602 722 600 899 602 C1113 608 1195 591 1195 510',arribada,'glass',{limit:415});
  peus.push([92,345],[316,201],[809,213],[1159,239],[922,465],[250,470],[656,408],[1068,471]);
  junts.push([946,234,0],[1058,470,0],[244,470,0],[225,603,0],[912,606,.04],[524,598,0]);
  final=fi(1195,510);
 }else if(tipus==='roda'||tipus==='pujada'){
  // Una sínia o una cabina puja la canica de la riba baixa a la passarel·la.
  const roda=tipus==='roda',w=roda?424:503;
  const desviament=bifurca(172,342,[
   'C142 241 217 154 316 200 C438 255 238 349 358 411 Q394 431 '+w+' 480',
   'C174 450 54 435 91 518 C124 596 289 565 '+w+' 480'
  ],[[273,195],[238,556]],'entrada');
  via('inici','M72 342 L172 342',desviament);
  const x=625;
  via('entrada','M'+w+' 480 Q490 524 625 512',motor(tipus,x,512,x,174,'sortida',roda?2.16:1.76),'wood');
  const gira=bifurca(864,253,[
   'C933 169 1040 165 1146 205 C1246 242 1203 321 1110 348',
   'C876 328 800 383 882 493 C1007 640 1117 470 1110 348'
  ],[[1038,188],[960,541]],'andana');
  via('sortida','M625 174 C762 168 727 255 864 253',gira,'glass');
  via('andana','M1110 348 Q1171 339 1208 342',arribada);
  peus.push([72,342],[226,201],[w,480],[862,255],[1076,188],[1106,348]);if(roda)peus.push([625,356]);
  junts.push([w,480,.46],[752,221,.67],[1111,348,0]);
  final=fi(1208,342);
 }else{
  // Dos ventalls amb pont de corda, tir parabòlic, barca o volta completa.
  const arrels=[171,781],ends=[491,1110];
  const tria=[];
  for(const i of [0,1]){
   const x=arrels[i],z=ends[i],k=(variant+2*i)%4;
   let up=[
    'c27 -49 -15 -147 137 -134 s97 108 '+(z-x-137)+' 134',
    'c28 -112 44 -160 155 -127 s42 74 '+(z-x-155)+' 127',
    'c-18 -81 39 -159 153 -128 s49 73 '+(z-x-153)+' 128',
    'c74 -68 6 -124 142 -126 s78 142 '+(z-x-142)+' 126'
   ][k];
   let down=[
    'c56 80 20 224 167 192 s62 -167 '+(z-x-167)+' -192',
    'c-13 94 27 182 141 190 s99 -154 '+(z-x-141)+' -190',
    'c93 60 17 197 160 194 s76 -158 '+(z-x-160)+' -194',
    'c56 91 -14 177 128 191 s86 -94 '+(z-x-128)+' -191'
   ][k];
   let alta=[x+147,211],baixa=[x+156,533];
   // Hi ha dreceres i meandres: la tria també modifica la llargada de la tirada.
   if(tipus==='llac'){
    if(i===0){
     up='C253 291 110 212 246 186 C390 161 508 228 491 342';alta=[242,186];
     down='C154 440 179 560 281 542 C401 525 311 407 491 342';baixa=[260,548];
    }else{
     up='C925 256 766 220 903 195 Q1118 164 1110 342';alta=[991,200];
     down='C839 426 736 509 889 544 C1091 594 1054 395 1110 342';baixa=[931,551];
    }
   }else if(tipus==='pont'){
    if(i===0){
     up='C146 269 223 181 328 209 S508 256 491 342';
     down='C197 402 397 322 397 398 C397 465 117 387 132 496 C143 592 472 581 491 342';
     baixa=[264,552];
    }else{
     up='C804 305 1052 370 1080 298 C1114 212 961 155 902 203 C856 240 956 258 1002 256 Q1143 251 1110 342';
     alta=[998,205];
     down='C793 572 1188 543 1110 342';baixa=[956,498];
    }
   }else if(tipus==='volta'){
    if(i===0){
     up='C151 155 388 158 432 224 Q457 307 491 342';alta=[271,191];
     down='C189 382 364 313 389 384 C416 453 107 373 117 491 C126 590 286 550 358 512 Q480 446 491 342';baixa=[226,550];
    }else{
     down='C767 581 1201 576 1110 342';baixa=[994,510];
     up='C798 254 1108 349 1146 241 C1187 167 917 183 921 238 Q921 284 1110 342';alta=[1030,193];
    }
   }
   tria.push(bifurca(x,342,[up,down],[alta,baixa],i?'andana':'centre'));
   const {x:tx,y:ty}=agulles[i].opcions[0].r.trigger;
   peus.push([x,342],[tx,ty],[z,342]);
   junts.push([z,342,0]);
  }
  via('inici','M72 342 L171 342',tria[0],'glass');
  if(tipus==='volta'){
   via('centre','M491 342 C573 346 740 376 737 242 C733 108 536 116 536 245 C537 386 744 397 737 483 C722 612 532 565 552 470 C572 393 717 333 781 342',tria[1],'glass');
   junts.push([638,149,.03],[631,559,.21]);
  }else if(tipus==='pont'){
   via('centre','M491 342 C562 346 527 492 630 493 S719 352 781 342',tria[1],'wood');
   maquina={kind:'pont',x:630,y:493};
  }else if(tipus==='salt'){
   via('centre','M491 342 Q518 344 539 307',motor('salt',539,307,731,307,'sortida',.91));
   via('sortida','M731 307 Q749 342 781 342',tria[1]);
  }else{
   via('centre','M491 342 Q505 435 548 454',motor('llac',548,454,716,454,'sortida',1.62),'glass');
   via('sortida','M716 454 Q747 448 781 342',tria[1],'glass');
  }
  via('andana','M1110 342 C1168 344 1167 342 1208 342',arribada);
  final=fi(1208,342);
 }
 return {vies,agulles,peus,junts,maquina,final};
}
