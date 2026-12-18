'use strict';
/* PADRINA-01 · Identificadors estables: no renumerar. */
const PADRINA_MISSATGES = Object.freeze([
  {
    "id": "p001",
    "text": "Petita meva, t'enviï una abraçada tan grossa com sa lluna!",
    "pose": "abracada"
  },
  {
    "id": "p002",
    "text": "Quina alegria veure't!",
    "pose": "salut"
  },
  {
    "id": "p003",
    "text": "No hi ha cap estrella que brilli com tu.",
    "pose": "emocionada"
  },
  {
    "id": "p004",
    "text": "Una abraçada és una màgia que no necessita vareta.",
    "pose": "magia"
  },
  {
    "id": "p005",
    "text": "Avui tenc una besada guardada només per a tu.",
    "pose": "besada"
  },
  {
    "id": "p006",
    "text": "Saps què? T'estim tal com ets.",
    "pose": "cor"
  },
  {
    "id": "p007",
    "text": "Vine, que te faré una abraçada de ses grosses!",
    "pose": "abracada"
  },
  {
    "id": "p008",
    "text": "Ses coses més polides no sempre es poden veure. A vegades se senten dins es cor.",
    "pose": "orgull"
  },
  {
    "id": "p009",
    "text": "A poc a poc, petita meva. No tenim pressa.",
    "pose": "paciencia"
  },
  {
    "id": "p010",
    "text": "Si no te surt a sa primera, ho pots tornar a provar.",
    "pose": "tendresa"
  },
  {
    "id": "p011",
    "text": "Ses flors no creixen totes en un dia.",
    "pose": "calma"
  },
  {
    "id": "p012",
    "text": "Cada petita passa és una passa endavant.",
    "pose": "aplaudiment"
  },
  {
    "id": "p013",
    "text": "No fa falta fer-ho tot tot d'una.",
    "pose": "paciencia"
  },
  {
    "id": "p014",
    "text": "A vegades, descansar és sa millor manera de continuar.",
    "pose": "somni"
  },
  {
    "id": "p015",
    "text": "Fins i tot ses padrines necessitam practicar!",
    "pose": "rialla"
  },
  {
    "id": "p016",
    "text": "Ses coses difícils poden tornar més fàcils amb es temps.",
    "pose": "calma"
  },
  {
    "id": "p017",
    "text": "Aquest univers és ple de coses que encara no has descobert.",
    "pose": "curiositat"
  },
  {
    "id": "p018",
    "text": "Mira bé es racons petits. Hi pot haver grans sorpreses!",
    "pose": "ulleres"
  },
  {
    "id": "p019",
    "text": "No deixis mai de fer preguntes.",
    "pose": "escolta"
  },
  {
    "id": "p020",
    "text": "A vegades, canviar de camí és una bona idea.",
    "pose": "idea"
  },
  {
    "id": "p021",
    "text": "Què creus que s'amaga darrere aquella porta?",
    "pose": "pensativa"
  },
  {
    "id": "p022",
    "text": "M'encanta quan descobreixes coses noves.",
    "pose": "aplaudiment"
  },
  {
    "id": "p023",
    "text": "Es món és molt més gran del que pareix.",
    "pose": "sorpresa"
  },
  {
    "id": "p024",
    "text": "Avui podria ser un bon dia per explorar un lloc diferent.",
    "pose": "salut"
  },
  {
    "id": "p025",
    "text": "Qui ha dit que ses muntanyes no poden ser de color lila?",
    "pose": "complicitat"
  },
  {
    "id": "p026",
    "text": "Tancant es ulls, pots arribar a llocs meravellosos.",
    "pose": "somni"
  },
  {
    "id": "p027",
    "text": "Una petita idea pot convertir-se en una gran aventura.",
    "pose": "idea"
  },
  {
    "id": "p028",
    "text": "Inventa una cosa que no hagi vist mai ningú!",
    "pose": "magia"
  },
  {
    "id": "p029",
    "text": "Què passaria si ses papallones duguessin sabates?",
    "pose": "entremaliada"
  },
  {
    "id": "p030",
    "text": "Ses coses més originals comencen amb un «I si...?».",
    "pose": "curiositat"
  },
  {
    "id": "p031",
    "text": "Amb un llapis pots crear un món sencer.",
    "pose": "magia"
  },
  {
    "id": "p032",
    "text": "No fa falta que es teu dibuix sigui perfecte. Ha de ser teu.",
    "pose": "orgull"
  },
  {
    "id": "p033",
    "text": "No tenguis por de provar coses noves.",
    "pose": "salut"
  },
  {
    "id": "p034",
    "text": "Ser valenta no vol dir no tenir por.",
    "pose": "consol"
  },
  {
    "id": "p035",
    "text": "Pots fer més coses de les que t'imagines.",
    "pose": "aplaudiment"
  },
  {
    "id": "p036",
    "text": "No has de ser sa millor per passar-t'ho bé.",
    "pose": "complicitat"
  },
  {
    "id": "p037",
    "text": "No passa res si t'equivoques.",
    "pose": "tendresa"
  },
  {
    "id": "p038",
    "text": "Està molt bé demanar ajuda quan la necessites.",
    "pose": "escolta"
  },
  {
    "id": "p039",
    "text": "Cada dia pots descobrir qualque cosa nova de tu mateixa.",
    "pose": "curiositat"
  },
  {
    "id": "p040",
    "text": "Confia en tu, petita meva.",
    "pose": "orgull"
  },
  {
    "id": "p041",
    "text": "No passa res si avui no tens ganes de riure.",
    "pose": "consol"
  },
  {
    "id": "p042",
    "text": "També hi ha dies per estar tranquil·la.",
    "pose": "calma"
  },
  {
    "id": "p043",
    "text": "Respira a poc a poc, com si olorassis una flor.",
    "pose": "paciencia"
  },
  {
    "id": "p044",
    "text": "Si estàs trista, no has d'amagar ses llàgrimes.",
    "pose": "consol"
  },
  {
    "id": "p045",
    "text": "A vegades, una abraçada va millor que mil paraules.",
    "pose": "abracada"
  },
  {
    "id": "p046",
    "text": "No has de fer res especial perquè t'estimi.",
    "pose": "cor"
  },
  {
    "id": "p047",
    "text": "Pren-te es temps que necessitis.",
    "pose": "paciencia"
  },
  {
    "id": "p048",
    "text": "Avui pots jugar, descansar o simplement imaginar.",
    "pose": "somni"
  },
  {
    "id": "p049",
    "text": "Un petit gest pot alegrar es dia a qualcú.",
    "pose": "tendresa"
  },
  {
    "id": "p050",
    "text": "És ben polit compartir ses coses que ens fan riure.",
    "pose": "rialla"
  },
  {
    "id": "p051",
    "text": "Es millors amics no han de ser tots iguals.",
    "pose": "pensativa"
  },
  {
    "id": "p052",
    "text": "Escoltar també és una manera d'estimar.",
    "pose": "escolta"
  },
  {
    "id": "p053",
    "text": "Pots ser amable i també dir que no.",
    "pose": "calma"
  },
  {
    "id": "p054",
    "text": "Demanar perdó pot ser un acte de valentia.",
    "pose": "orgull"
  },
  {
    "id": "p055",
    "text": "Tracta els animals amb tendresa.",
    "pose": "tendresa"
  },
  {
    "id": "p056",
    "text": "Sempre hi ha lloc per a un amic més.",
    "pose": "salut"
  },
  {
    "id": "p057",
    "text": "Ui! On he deixat ses ulleres? Ah! Les duc posades!",
    "pose": "ulleres"
  },
  {
    "id": "p058",
    "text": "Volia fer aparèixer una flor i m'ha sortit una patata!",
    "pose": "sorpresa"
  },
  {
    "id": "p059",
    "text": "Crec que sa meva vareta avui té son.",
    "pose": "entremaliada"
  },
  {
    "id": "p060",
    "text": "T'imagines un drac que té por dels mosquits?",
    "pose": "complicitat"
  },
  {
    "id": "p061",
    "text": "He intentat ensenyar a ballar a una granota. Era més bona que jo!",
    "pose": "rialla"
  },
  {
    "id": "p062",
    "text": "Què fa una padrina sense ulleres? Cercar ses ulleres!",
    "pose": "ulleres"
  },
  {
    "id": "p063",
    "text": "He perdut una estrella... No serà dins sa meva bossa?",
    "pose": "sorpresa"
  },
  {
    "id": "p064",
    "text": "Si veus un núvol amb bigotis, avisa'm!",
    "pose": "entremaliada"
  },
  {
    "id": "p065",
    "text": "Guarda ses coses que te fan somriure.",
    "pose": "emocionada"
  },
  {
    "id": "p066",
    "text": "Un dibuix pot guardar un record molt especial.",
    "pose": "tendresa"
  },
  {
    "id": "p067",
    "text": "No tots es tresors són d'or.",
    "pose": "secret"
  },
  {
    "id": "p068",
    "text": "M'agraden ses històries que inventes.",
    "pose": "escolta"
  },
  {
    "id": "p069",
    "text": "A vegades, es millors moments són es més senzills.",
    "pose": "calma"
  },
  {
    "id": "p070",
    "text": "Pots fer un dibuix de qualque cosa que t'hagi fet feliç.",
    "pose": "idea"
  },
  {
    "id": "p071",
    "text": "Ses coses petites també mereixen un lloc dins es teus records.",
    "pose": "orgull"
  },
  {
    "id": "p072",
    "text": "Quina cosa polida t'ha passat avui?",
    "pose": "escolta"
  },
  {
    "id": "p073",
    "text": "Es bosc amaga més secrets dels que t'imagines.",
    "pose": "secret"
  },
  {
    "id": "p074",
    "text": "En Rosset sempre està a punt per viure una aventura!",
    "pose": "salut"
  },
  {
    "id": "p075",
    "text": "Has anat a veure es teu conill?",
    "pose": "curiositat"
  },
  {
    "id": "p076",
    "text": "Dins es castell hi ha màgies que encara no coneixes.",
    "pose": "secret"
  },
  {
    "id": "p077",
    "text": "Cada llibre pot ser una porta cap a un altre món.",
    "pose": "magia"
  },
  {
    "id": "p078",
    "text": "Es Pont dels Enigmes està ple de sorpreses.",
    "pose": "sorpresa"
  },
  {
    "id": "p079",
    "text": "Fins i tot ses criatures més petites poden viure grans aventures.",
    "pose": "emocionada"
  },
  {
    "id": "p080",
    "text": "Records, històries, amics i aventures... Aquesta és sa màgia des nostre univers.",
    "pose": "magia"
  },
  {
    "id": "p081",
    "text": "Mira, he fet un cor amb ses mans. Hi caps tu tota sencera!",
    "pose": "cor"
  },
  {
    "id": "p082",
    "text": "T'enviï una besada. Agafa-la al vol i posa-te-la on vulguis!",
    "pose": "besada"
  },
  {
    "id": "p083",
    "text": "Conta-m'ho des del principi, que jo tenc tot es capvespre.",
    "pose": "escolta"
  },
  {
    "id": "p084",
    "text": "Si tu dius «un conte més», jo ja tenc es llibre obert.",
    "pose": "complicitat"
  },
  {
    "id": "p085",
    "text": "Si somies que voles, passa a cercar-me, que vendré amb tu!",
    "pose": "somni"
  },
  {
    "id": "p086",
    "text": "Vols que en parlem o que seguem juntetes una estona?",
    "pose": "consol"
  },
  {
    "id": "p087",
    "text": "He fet galetes en forma d'estrella. Una ja té una mossegada…",
    "pose": "entremaliada"
  },
  {
    "id": "p088",
    "text": "Quan me dius «padrina, mira!», ho deix tot per mirar-te.",
    "pose": "orgull"
  },
  {
    "id": "p089",
    "text": "T'esper aquí mateix, petitona. Acaba de fermar-te ses sabates.",
    "pose": "paciencia"
  },
  {
    "id": "p090",
    "text": "M'he posat ses ulleres per veure millor es teu somriure.",
    "pose": "ulleres"
  },
  {
    "id": "p091",
    "text": "Quan tu fas un cor i jo en faig un altre, ja en tenim dos!",
    "pose": "cor"
  },
  {
    "id": "p092",
    "text": "I si avui inventam un conte on sa padrina fa de drac?",
    "pose": "idea"
  },
  {
    "id": "p093",
    "text": "Psst! En Rosset ha deixat una petjada dins es meu llibre.",
    "pose": "secret"
  },
  {
    "id": "p094",
    "text": "Ai, quines ganes que tenia de sentir-te riure!",
    "pose": "emocionada"
  },
  {
    "id": "p095",
    "text": "Una besada a cada galta… i una de propina damunt es nas!",
    "pose": "besada"
  },
  {
    "id": "p096",
    "text": "Si poguessis dur una estrella dins sa butxaca, on la duries?",
    "pose": "curiositat"
  },
  {
    "id": "p097",
    "text": "Bravo! Ara fes una reverència, que jo encara aplaudesc!",
    "pose": "aplaudiment"
  },
  {
    "id": "p098",
    "text": "Vine, que et faré un lloc aquí, ben aferradeta a mi.",
    "pose": "tendresa"
  },
  {
    "id": "p099",
    "text": "Quina ha estat sa cosa més divertida d'avui? Som tota orelles!",
    "pose": "escolta"
  },
  {
    "id": "p100",
    "text": "Ses mans fan un coret petit. Saps quant t'estim? Obre bé es braços!",
    "pose": "cor"
  }
].map(Object.freeze));
