'use strict';
// Each page has a caption, optional play prompt and writing areas in the
// illustration's own space (0–1000): centre, width, height, optional angle.
const PLOMA_STORIES = {
  ou: {
    title:'L’OU MÀGIC', cover:'QUI S’AMAGA DINS L’OU?',
    pages:[
      ['EL CONILL HI ACOSTA L’ORELLA. SENTS RES?'],
      ['TOC, TOC! QUI HI HA DINS?',null,[664,558,300,162]],
      ['DOS ULLS I UNA PUNTETA ROSA!',null,[664,613,300,176]],
      ['ERA NA PIPA!','TOCA EL CAPELL.',[664,625,300,174]],
      ['QUINES ORELLES MÉS CURTES!','TOCA EL CONILL.',[664,625,300,174]],
      ['ARA M’AMAG JO!','TOCA NA PIPA.',[670,640,274,154]]
    ]
  },
  pastis: {
    title:'EL PASTÍS IMPOSSIBLE',
    pages:[
      ['NA PIPA I EL CONILL FAN UN PASTÍS.'],
      ['MADUIXES I NATA ROSA!',null,[518,789,428,126]],
      ['AI, AI, AI… QUE CAU!',null,[519,791,428,126]],
      ['XOF! TOTS PLENS DE NATA!','TOCA LA CIRERA.',[507,803,361,112]],
      ['QUIN BIGOTI!','TOCA NA PIPA.',[515,791,430,132]],
      ['LA REINA DEL PASTÍS!','TOCA LA CORONA.',[536,801,423,124]]
    ]
  },
  drac: {
    title:'EL DRAC REFREDAT',
    pages:[
      ['EL DRAC VOL ENCENDRE L’ESPELMA.'],
      ['AGAFA MOLT D’AIRE…',null,[421,699,307,195]],
      ['NOMÉS UNA ESPURNA?',null,[421,699,307,195]],
      ['ATXIM! PAPALLONES!','TOCA’N UNA.',[421,699,307,195]],
      ['EM FA PESSIGOLLES!','TOCA EL NAS.',[421,699,307,195]],
      ['FINS I TOT UN ANEGUET!','TOCA’L.',[421,699,307,195]]
    ]
  },
  tren: {
    title:'EL TREN DE LES LLETRES',
    pages:[
      ['XU-XUUU! QUI VOL PUJAR AL TREN?'],
      ['JA HI HA UN ERIÇÓ!',null,[680,586,373,117]],
      ['QUAC, QUAC! JO TAMBÉ!',null,[425,492,174,70,3],[762,515,243,87,5]],
      ['EL TREN VOLA!','TOCA L’ARC DE SANT MARTÍ.',[520,436,198,74,6],[813,477,205,74,7]],
      ['HI CABRÉ?','TOCA LA GIRAFA.',[470,596,200,83],[805,592,221,86]],
      ['QUINA LLEPADA!','TOCA LA GORRA.',[397,602,238,93],[789,576,237,94,-5]]
    ]
  },
  pocio: {
    title:'LA POCIÓ TRAPELLA',
    pages:[
      ['EN ROSSET HA TROBAT UNA POCIÓ LILA.'],
      ['UN RAJOLÍ I PROU…',null,[520,829,448,180]],
      ['UNA BOMBOLLA AL NAS!',null,[520,829,448,180]],
      ['QUINS RÍNXOLS!','TOCA ELS CABELLS.',[520,829,448,180]],
      ['BEEEE!','TOCA UNA BANYA.',[520,829,448,180]],
      ['SOM UN POMPÓ!','TOCA EL PÈL.',[520,829,448,180]]
    ]
  },
  llavor: {
    title:'LA LLAVOR GEGANT',
    pages:[
      ['EL CONILL SEMBRA UNA LLAVOR D’OR.'],
      ['UNA FULLA TAN GROSSA COM JO!',null,[740,486,267,185,-20]],
      ['AMUNT, AMUNT! ADEU, MOLÍ!',null,[551,462,290,88,-28]],
      ['AQUEST NIGUL FA PESSIGOLLES!','TOCA’L.',[512,770,438,180]],
      ['ARA TENC BARBA!','TOCA LA BARBA.',[512,779,438,170]],
      ['UN NIU AL CAP!','TOCA L’OCELLET.',[512,797,438,160]]
    ]
  },
  sirena: {
    title:'EL TRESOR DE LA SIRENA',
    pages:[
      ['LA SIRENA HA TROBAT UN COFRE.'],
      ['QUINA LLUM MÉS DAURADA!',null,[681,636,328,174]],
      ['EL TRESOR EM MIRA!',null,[681,636,328,174]],
      ['EL REI DELS POPS!','TOCA LA CORONA.',[681,671,328,174]],
      ['NO HI VEIG GENS!','TOCA EL POP.',[681,671,328,174]],
      ['QUANTES PILOTES!','TOCA’N UNA.',[681,671,328,174]]
    ]
  },
  // Touch targets on pages 3, 4 and 5: centre, radii, angle and celebration.
  patins: {
    title:'L’OSSET PATINADOR',
    targets:[
      [691,148,151,145,0,'confetti'],
      [287,165,204,163,0,'feathers'],
      [517,166,253,161,0,'confetti']
    ],
    pages:[
      ['OH! UNS PATINS PER A MI?'],
      ['EM FERM ELS CORDONS.',null,[500,818,560,182]],
      ['UI, UI, UI… QUE CAIC!',null,[500,818,560,182]],
      ['MIRA COM VAIG!','TOCA EL GLOBUS VERMELL.',[500,818,560,182]],
      ['EI, COM PUC BAIXAR?','TOCA L’OCELL BLAU.',[500,818,560,182]],
      ['COT, COT! QUIN CAPELL!','TOCA LA GALLINA.',[500,818,560,182]]
    ]
  },
  pirata: {
    title:'EL PIRATA DEL BANY',
    targets:[
      [810,218,206,254,0,'bubbles'],
      [409,332,349,326,0,'bubbles'],
      [481,120,157,127,0,'notes']
    ],
    pages:[
      ['UN VAIXELL DINS LA BANYERA?'],
      ['TOTHOM A BORD!',null,[500,871,522,140]],
      ['TERRA A LA VISTA!',null,[500,871,522,140]],
      ['NI UNA ONA!','TOCA L’AIXETA.',[500,871,522,140]],
      ['UN PIRATA VOLADOR!','TOCA LA BOMBOLLA.',[500,871,522,140]],
      ['PLOF! QUIN BIGOTI!','TOCA L’ANEGUET GROC.',[500,871,522,140]]
    ]
  },
  lluna: {
    title:'LA LLUNA TÉ SON',
    targets:[
      [718,427,165,184,0,'notes'],
      [334,306,96,95,0,'feathers'],
      [548,232,158,155,0,'stars']
    ],
    pages:[
      ['QUINA SON QUE TENC!'],
      ['UN GORRET BEN CALENT!',null,[500,767,610,202]],
      ['TAPA’M UN POQUET MÉS…',null,[500,767,610,202]],
      ['XIT… LA LLUNA DORM.','TOCA EL RELLOTGE.',[500,767,610,202]],
      ['RING, RING! JA ESTIC DESPERTA!','TOCA EL NAS DE LA LLUNA.',[500,767,610,202]],
      ['AI, QUINES PESSIGOLLES!','TOCA L’ESTRELLA.',[500,767,610,202]]
    ]
  }
};
