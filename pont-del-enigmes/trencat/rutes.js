/* V4. Un itinerari és un sol camí en coordenades del món. Cada moll és compartit
   pels dos trams contigus. La càmera pot recórrer tota la distància. */
const STRIDE=1232,ROAD=9;
const routes=[
 {name:'EL MOLÍ DEL RIU',sign:'sac',cargo:'sac',end:'JA TENIM FARINA PER FER PA!',goal:'DU ELS SACS AL MOLÍ. A CADA MOLL N’HI HA MÉS.',levels:[495,472,517,445,490],
  parts:[
   {n:1,gaps:[[2,6],[8,10]],rock:[3,6,9],task:'FALTEN TAULONS. DU EL PRIMER SAC AL MOLÍ.'},
   {n:2,gaps:[[4,8]],rock:[4,6,8],rings:true,task:'UN ALTRE SAC! AGUANTARÀ LA FUSTA?'},
   {n:3,form:'step',rock:[3,5,7,9],rings:true,task:'AMB TRES SACS LA PUJADA COSTA MÉS.'},
   {n:3,gaps:[[0,2],[6,10]],form:'pit',rock:[4,8],rings:true,task:'A L’ALTRE COSTAT JA ENS ESPEREN ELS FORNERS.'}
  ]},
 {name:'ON ÉS LA MARE?',sign:'06-petit',ducks:true,end:'TOTS ELS ANEGUETS SÓN AMB LA MARE!',goal:'AJUDA ELS ANEGUETS A RETROBAR LA MARE.',levels:[531,439,498,391,465],
  parts:[
   {n:0,form:'step',gaps:[[1,3]],task:'ELS ANEGUETS TENEN LES POTES CURTES. FEIM CAMÍ?'},
   {n:0,form:'hill',gaps:[[6,10]],task:'UN GERMANET MÉS! QUE NO HI HAGI CAP GRAÓ.'},
   {n:0,form:'pit',gaps:[[0,4],[8,12]],task:'FEIM UNA PUJADA SUAU PER A TOTA LA COLLA.'},
   {n:0,form:'teeth',gaps:[[4,6]],task:'LA MARE ELS CRIDA. ALLISA ELS BONYS DEL CAMÍ.'}
  ]},
 {name:'LES POMES DEL TURÓ',sign:'poma',cargo:'poma',fragile:true,surface:true,end:'TOTES LES POMES A PUNT PER FER EL PASTÍS!',goal:'DU LES POMES SENCERES FINS A LA CUINA.',levels:[369,536,440,488,395,544],
  parts:[
   {n:3,form:'step',rock:[4,6,8],fixed:[4,8],task:'BAIXA EL TURÓ SENSE PERDRE CAP POMA.'},
   {n:3,gaps:[[2,6],[8,10]],rock:[4,6,8],rings:true,fr:2,task:'SI PATINA O ES FRENA, PROVA UN ALTRE TIPUS DE FUSTA.'},
   {n:3,form:'hill',rock:[3,6,9],rings:true,fr:0,task:'ALERTA AMB LA VELOCITAT DESPRÉS DEL CIM!'},
   {n:3,form:'pit',rock:[4,6,8],rings:true,gaps:[[8,10]],task:'APROFITA L’IMPULS PER SORTIR DEL CLOT.'},
   {n:3,form:'step',rock:[3,6,9],rings:true,fr:0,gaps:[[0,4]],task:'LA DARRERA BAIXADA! FRENA ABANS D’ARRIBAR.'}
  ]},
 {name:'LA REGATA DEL FAR',sign:'barca',cargo:'e-flor',end:'EN TINET I NA MELI HAN ARRIBAT AL FAR!',goal:'FEIS VIA PLEGATS, PER DAMUNT I PER DAVALL DEL PONT.',levels:[471,489,466,473,455,477],
  parts:[
   {n:2,boat:129,lane:6,rock:[3,6,9],fixed:[6],rings:true,gaps:[[8,10]],task:'DEIXA PAS A NA MELI. TOCA LA BARCA PER CANVIAR DE CANAL.'},
   {n:2,boat:137,lane:4,rock:[4,6,8],fixed:[4],form:'pit',rings:true,task:'TRIA PER ON PASSARÀ LA BARCA I ARREGLA EL CAMÍ.'},
   {n:3,boat:146,lane:8,wl:659,rock:[4,6,8],rings:true,gaps:[[0,4],[8,12]],task:'EL PES AUGMENTA. ON POTS POSAR ELS SUPORTS?'},
   {n:2,boat:163,lane:6,wl:650,rock:[3,6,9],rings:true,form:'step',lift:true,task:'HA PUJAT LA MAR! PROVA LA RODA O FES UN ARC.'},
   {n:3,boat:179,lane:4,wl:645,rock:[3,5,7,9],rings:true,gaps:[[4,8]],lift:true,task:'SOTA EL FAR, LA VELA NECESSITA MÉS ESPAI.'}
  ]},
 {name:'EL CORREU DEL CEL',sign:'globus',cargo:'letter',sky:true,surface:true,end:'LES CARTES HAN ARRIBAT ALS GLOBUS!',goal:'DU LES CARTES D’UN NÚVOL A L’ALTRE.',levels:[517,431,513,473,374,461],
  parts:[
   {n:3,rings:true,gaps:[[2,6]],task:'NO HI HA ROQUES ENTRE ELS NÚVOLS. COM AGUANTARÀ EL PONT?'},
   {n:3,rings:true,form:'pit',wire:[2,-1],wind:32,task:'LA CORDA ÉS MASSA A PROP DE L’ANELLA. PROVA DE MOURE-LA.'},
   {n:3,rings:true,gaps:[[0,2],[6,10]],wire:[-1,10],form:'hill',wind:-28,task:'EL VENT BUFA DE CARA. EVITA UNA COSTA MASSA DRETA.'},
   {n:2,rings:true,form:'step',wind:-42,fr:2,task:'COSTA PUJAR AMB AQUEST VENT. QUINA FUSTA RODA MILLOR?'},
   {n:3,rings:true,form:'teeth',gaps:[[2,4],[8,10]],wind:42,task:'REPARTEIX EL PES ENTRE LES DUES ANELLES.'}
  ]},
 {name:'LA COVA DELS CRISTALLS',sign:'cristall',cargo:'cristall',end:'ELS CINC CRISTALLS IL·LUMINEN LA COVA!',goal:'ACOSTA EL CARRETÓ ALS CRISTALLS PER RECOLLIR-LOS.',levels:[501,497,459,504,481,490],
  parts:[
   {n:0,gem:430,lift:true,gaps:[[3,7]],rock:[4,6,8],task:'EL CRISTALL ÉS ALT. PUJA EL CENTRE AMB LA RODA O LA FUSTA.'},
   {n:1,gem:415,gemAt:7,rock:[3,6,9],rings:true,form:'pit',task:'EL CARRETÓ HA DE PASSAR PER LA LLUM DEL CRISTALL.'},
   {n:2,gem:426,rock:[4,6,8],form:'step',rings:true,gaps:[[0,4]],task:'EL CARRETÓ PESA MÉS. QUE LA FUSTA NO S’ENFONSI.'},
   {n:3,gem:436,rock:[3,6,9],rings:true,lift:true,boat:150,wl:663,lane:6,task:'AGAFAM EL CRISTALL I DEIXAM PAS A LA BARCA.'},
   {n:3,gem:427,rings:true,rock:[4,8],gaps:[[2,4],[8,12]],task:'ENCARA EN FALTA UN! CERCA LA LLUM DAMUNT EL PONT.'}
  ]},
 {name:'LA NIT DELS FANALETS',sign:'fanal',cargo:'fanal',night:true,end:'HEM ENCÈS TOTS ELS FANALETS DEL POBLE!',goal:'ENCÉN ELS FANALETS I OBRE CAMÍ A NA MELI.',levels:[475,460,482,468,483,462,458],
  parts:[
   {n:1,gem:418,gaps:[[1,5],[9,11]],lift:true,rock:[3,6,9],task:'ACOSTA LA LLUM DEL CARRETÓ AL FANALET.'},
   {n:2,boat:141,lane:6,rock:[4,6,8],fixed:[6],rings:true,form:'pit',task:'EL PRIMER CANAL ÉS FOSC. DEIXA LLIURE EL PAS DE LA BARCA.'},
   {n:3,gem:423,rings:true,rock:[4,8],gaps:[[4,8]],task:'ARRIBA A LA LLUM SENSE QUE EL PONT CEDEIXI.'},
   {n:2,boat:165,lane:8,rock:[4,6,8],wl:659,rings:true,form:'hill',fixed:[8],task:'LA VELA FREGA LA FUSTA. CERCA UN ALTRE PAS.'},
   {n:3,gem:411,rings:true,lift:true,wire:[4,-1],task:'UN FANALET MOLT ALT! L’ALTRA ANELLA ET POT AJUDAR.'},
   {n:2,boat:178,lane:6,wl:635,gem:419,rock:[3,6,9],rings:true,gaps:[[0,4]],lift:true,task:'EL RIU HA CRESCUT. ENCÉN EL DARRER FANALET.'}
  ]},
 {name:'LA FESTA DEL CASTELL',sign:'corona',cargo:'corona',party:true,surface:true,end:'TOTHOM HA ARRIBAT! QUE COMENCI LA FESTA!',goal:'GUIA TOTA LA COLLA FINS A LA FESTA DEL CASTELL.',levels:[519,439,467,494,385,510,475,437],
  parts:[
   {n:1,gaps:[[2,6],[6,8]],form:'step',rock:[3,6,9],task:'DU LA CORONA A LA FESTA. ELS ANEGUETS ET SEGUEIXEN!'},
   {n:2,rings:true,gaps:[[0,2],[6,10]],form:'hill',rock:[4,8],task:'ARRIBA UN ALTRE REGAL. FEIM UN CAMÍ SENSE GRAONS.'},
   {n:3,boat:151,lane:6,wl:675,rock:[4,6,8],fixed:[6],rings:true,task:'NA MELI S’AFEGEIX A LA FESTA. PER ON PASSARÀ?'},
   {n:2,form:'teeth',rings:true,fr:2,wind:-30,gaps:[[2,4]],task:'EL VENT BUFA DE CARA A LA PUJADA.'},
   {n:3,fragile:true,form:'step',rings:true,rock:[3,6,9],fr:0,gaps:[[8,10]],task:'DU LES POMES DEL PASTÍS SENSE QUE CAIGUIN.'},
   {n:3,gem:440,rock:[3,6,9],rings:true,lift:true,form:'pit',gaps:[[4,8]],task:'ENCÉN EL FANALET DE LA TORRE.'},
   {n:3,boat:179,lane:6,wl:641,rock:[4,6,8],rings:true,lift:true,gaps:[[0,4],[10,12]],task:'UN DARRER ARC PER A TOTHOM. JA ES VEU EL CASTELL!'}
  ]}
];
function sector(d){return routes[d.route].parts[d.part]}
function reach(d){
 const r=routes[d.route],s=sector(d);
 const keys=['taula','curt'];
 if(s.rock?.length||s.fixed)keys.push('pilar');
 if(s.rings)keys.push('corda');
 keys.push('falca','llapis','goma');
 return {keys,rocks:s.rock||s.fixed||[],rings:!!s.rings,bounds:r.levels.slice(d.part,d.part+2),bg:'pais'+(d.route+1)}
}
function roadModel(id,j){
 const r=routes[id],s=r.parts[j],l=Y-r.levels[j],b=Y-r.levels[j+1];
 const d={id:ROAD,route:id,part:j,v:2,plank:Array.from({length:N},(_,i)=>1+Math.floor(i/4)),
 h:Array.from({length:N+1},(_,i)=>Math.round(mix(l,b,i/N))),anchor:Array(N+1).fill(''),nuts:s.n,river:0,last:null,serial:4,friction:s.fr??1,lane:s.lane||6,wl:s.wl||678,wind:s.wind||0,fragile:!!(s.fragile||r.fragile)};
 if(s.form==='step')d.h=d.h.map((_,i)=>i<=5?l:b);
 if(s.form==='hill')d.h[6]=Math.min(190,d.h[6]+116);
 if(s.form==='pit')d.h[6]=Math.max(-102,d.h[6]-122);
 if(s.form==='teeth'){d.h[4]+=88;d.h[8]-=56}
 for(const [a,b] of s.gaps||[])d.plank.fill(0,a,b);
 for(const i of s.fixed||[])d.anchor[i]='pilar';
 s.wire?.forEach((i,k)=>{if(i>0)d.anchor[i]='corda'+k});
 return d
}
function laneBlock(d){
 const s=sector(d);if(!s.boat)return null;
 const x=X(d.lane),top=water(d)-s.boat;
 for(let i=1;i<N;i++)if(d.anchor[i]==='pilar'&&Math.abs(X(i)-x)<88)
  return {type:'post',x:X(i),y:Math.min(water(d)-34,profile(d,X(i))+80),i};
 for(let [f,w] of veil)for(let q=x-w;q<=x+w;q+=3)
  if(d.plank[cell(q)]&&profile(d,q)+37>top+f*s.boat-4)return {type:'mast',x:q,y:profile(d,q)+35};
 return null
}
// La mateixa ordenació temporal per a PISTA i per a la partida.
function roadFault(d,x,ride,duck,block){
 if(ride?.end&&ride.end.type!=='ok')return ride.end;
 if(duck&&x>=(duck.type==='hole'?X(duck.i):duck.x)-29)return duck;
 const s=sector(d);
 if(s.gem){
  const at=X(s.gemAt||6);
  if(x>=at-30&&profile(d,at)>s.gem+9)return {type:'high',x:at,y:s.gem-72}
 }
 if(block&&(x-360)/860>=.62)return block;
 return null
}
function roadReport(d){
 const r=routes[d.route],exit=d.part===r.parts.length-1?cartEnd:cartStart+STRIDE;
 const ride=r.ducks?null:runCart(d,0,exit);
 const duck=r.ducks||r.party?duckBlock(d):null,block=laneBlock(d);
 for(let x=cartStart;x<exit-.001;){
  if(ride){ride.update();x=ride.x}else{x=Math.min(exit,x+227*step)}
  const why=roadFault(d,x,ride,duck,block);
  if(why)return why;
  if(ride?.end)break
 }
 return null
}
function roadDoc(id){
 const span=routes[id].parts.map((_,j)=>roadModel(id,j));
 return {span,done:0,index:0}
}
function roadLength(id){return STRIDE*(routes[id].parts.length-1)+cartEnd-cartStart}
function shapeLift(d){
 const s=sector(d);
 const goal=Math.min(s.gem??495,s.boat?water(d)-s.boat-54:500)-4;
 const y=profile(d,CX);
 return pull(d,CX,y<goal+6?Math.round((profile(d,L)+profile(d,R))/2):goal,6)
}
function workshopSpan(d){
 const z=copy(d),h=d.h;
 z.id=WORK;z.origin=0;z.h=h.map((y,i)=>clamp(Math.round(y-mix(h[0],h[N],i/N)),-107,196));
 z.anchor=z.anchor.map((v,i)=>v==='pilar'&&!chapter(z).rocks.includes(i)?'':v);
 for(let i=1;i<N;i++)if(d.anchor[i]==='pilar'&&!z.anchor[i]){
  let j=nearestRock(z,X(i));if(j&&!z.anchor[j]&&attached(z,j))z.anchor[j]='pilar'
 }
 for(const k of ['part','route','lane','wl','wind','fragile'])delete z[k];
 return z
}
