/* Definicions de les vuit aventures. El taller comparteix el món físic. */
const scenes={
 riu:[500,500],bassa:[550,450],abisme:[500,500],berenar:[500,500],hort:[345,540],taller:[500,500]
};
const chapters=[
 {name:'EL PRIMER PONT',bg:'riu',sign:'e-flor',keys:['taula','curt','goma'],goal:['cart'],load:0,rocks:[],
 task:'DUIM UNA FLOR A NA MELI. QUINS TAULONS HI CABEN?',final:'UNA FLOR PER A NA MELI!',hint:'POSA EL TAULÓ LLARG I DESPRÉS EL CURT.'},
 {name:'LES PETJADES PETITES',bg:'bassa',sign:'06-petit',keys:['falca'],goal:['ducks'],load:0,rocks:[],
 task:'FEIM UNA RAMPA PER ALS ANEGUETS. TOCA EL COSTAT BAIX.',final:'TOTS DOS HAN PUJAT!',hint:'UNEIX ELS DOS COSTATS DEL GRAÓ AMB UNA RAMPA LLARGA.'},
 {name:'EL CARRETÓ D’EN TINET',bg:'riu',sign:'carro',keys:['pilar','goma'],goal:['cart'],load:0,loadable:true,rocks:[1,4,6,8,11],
 task:'PROVA EL CARRETÓ BUIT. DESPRÉS, POSA-HI TRES AVELLANES.',final:'TRES AVELLANES A L’ALTRA RIBA!',hint:'TOCA LES AVELLANES FINS QUE N’HI HAGI TRES.'},
 {name:'LA RAMPA QUE DIBUIXES',bg:'bassa',sign:'falca',keys:['llapis','forma'],goal:['cart'],load:1,rocks:[4,8],
 task:'SUAVITZA LA PUJADA. DIBUIXA DAMUNT LA FUSTA.',final:'EL CARRETÓ HA PUJAT SUAUMENT!',hint:'DIBUIXA DES DEL MOLL DE BAIX FINS AL DE DALT.'},
 {name:'EL PONT PENJANT',bg:'abisme',sign:'corda',keys:['corda','goma'],goal:['cart'],load:3,rocks:[],rings:true,
 task:'NO HI HA ROQUES! LLIGA LES ANELLES AL PONT.',final:'LES CORDES AGUANTEN EL CARRETÓ!',hint:'DU UNA CORDA DE CADA ANELLA FINS A LA FUSTA.'},
 {name:'EL BERENAR SENCER',bg:'berenar',sign:'nou',keys:['taula','pilar','falca','goma'],goal:['cart'],load:3,rocks:[1,4,8,11],
 task:'HAN D’ARRIBAR LES TRES AVELLANES JUNTES.',final:'JA PODEM BERENAR!',hint:'COMPLETA EL PONT, REFORÇA’L I SUAVITZA LA PUJADA.'},
 {name:'LA BARQUETA DE NA MELI',bg:'riu',sign:'barca',keys:['pilar','corda','goma'],goal:['cart','boat'],load:3,rocks:[3,4,6,8,9],rings:true,
 task:'HI HAN DE PASSAR EL CARRETÓ I LA BARCA.',final:'EL BERENAR ÉS PER A TOTS DOS!',hint:'DEIXA EL CENTRE DEL RIU LLIURE PER A NA MELI.'},
 {name:'EL CARRETÓ ESBOJARRAT',bg:'hort',sign:'poma',keys:['falca','llapis'],goal:['cart'],load:3,rocks:[3,8],
 task:'QUE NO CAIGUIN LES POMES! TOCA EL COSTAT ALT.',final:'NI UNA POMA HA CAIGUT!',hint:'ALLARGA LA BAIXADA D’UNA RIBA A L’ALTRA.'},
 {name:'EL MEU TALLER',bg:'taller',sign:'ui-icon-engranatge',keys:['taula','curt','pilar','corda','falca','llapis','goma'],goal:['cart','boat'],load:1,loadable:true,rocks:[2,4,6,8,10],rings:true,
 task:'CONSTRUEIX O DIBUIXA. QUI VOL PASSAR?',hint:'PROVA EL MATEIX CAMÍ AMB DIFERENTS CÀRREGUES.'}
];
const WORK=chapters.length-1;
function chapter(d){
 if(d.id===9)return reach(d);
 const def=chapters[d.id];
 if(Number.isInteger(d.lesson)&&def&&typeof lessons!=='undefined'&&lessons[d.lesson]?.id===d.id)return {...def,...lessons[d.lesson]};
 if(d.id===WORK&&Number.isInteger(d.origin)&&d.origin>=0&&d.origin<WORK){
  const old=chapters[d.origin];
  return {...def,bg:['hort','bassa'].includes(old.bg)?old.bg:'taller',rocks:[...new Set([...def.rocks,...old.rocks])].sort((a,b)=>a-b)}
 }
 return def
}
const title={taula:'TAULÓ LLARG',curt:'CURT',pilar:'PILAR',corda:'CORDA',falca:'RAMPA',llapis:'DIBUIXA',forma:'MODELA',goma:'LLEVA'};
const toolsHelp={
 taula:'TOCA UN BUIT PER POSAR-HI UN TAULÓ LLARG.',
 curt:'TOCA UN BUIT PETIT PER POSAR-HI UN TAULÓ CURT.',
 pilar:'TOCA UNA ROCA PER ALÇAR-HI UN PILAR.',
 corda:'ARROSSEGA LA CORDA DES DE L’ANELLA FINS AL PONT.',
 falca:'TOCA ON VOLS QUE COMENCI LA RAMPA.',
 llapis:'DIBUIXA EL CAMÍ D’UNA RIBA A L’ALTRA.',
 forma:'ARROSSEGA LA FUSTA AMUNT O AVALL PER FER UNA CORBA.',
 goma:'TOCA LA PEÇA QUE VOLS LLEVAR.'
};
