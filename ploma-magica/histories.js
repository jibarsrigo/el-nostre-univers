'use strict';
// Each page has a caption, optional play prompt and writing areas in the
// illustration's own space (0–1000): centre, width, height, optional angle.
// Targets for pages 3–5 use the same square: [cx,cy,rx,ry,degrees,effect].
// A list groups parts of a silhouette or multiple correct objects. After a
// miss, illuminate only the first one. All parts share its celebration.
const PLOMA_STORIES = {
  ou: {
    title:'L’OU MÀGIC', cover:'QUI S’AMAGA DINS L’OU?',
    targets:[
      [670,262,107,49,9,'stars'],
      [[282,414,118,110,0,'feathers'],[126,388,98,47,-15],[397,333,80,40,-4],
       [258,629,132,190,20],[120,724,83,78],[236,799,114,28],[380,506,46,74,22],
       [161,560,127,45,-17],[274,329,100,54]],
      [[333,589,104,101,0,'bubbles'],[207,555,130,103,-10],[387,511,113,60,54],
       [236,719,155,68,-19],[76,664,59,103,-24],[255,768,63,39,42],[361,741,67,30,44]]
    ],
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
    targets:[
      [[531,384,44,41,0,'confetti'],[562,323,45,13,-44]],
      [[795,465,126,108,0,'stars'],[704,389,126,72,-33],[880,379,137,69,41],
       [943,502,101,54,69],[728,610,127,66,8],[796,683,48,81,-13]],
      [[687,157,113,66,13,'confetti'],[703,93,42,61]]
    ],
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
    targets:[
      [[804,121,99,81,18,'feathers'],[516,137,42,35],[621,63,61,50],
       [661,143,32,28],[841,30,38,22,-24],[933,34,41,21,-24],[963,85,24,17],
       [956,144,36,29],[913,233,72,61],[672,246,73,55,14],[797,246,29,21],
       [812,337,59,45,13],[654,415,56,46,23],[952,384,29,23],[578,368,17,14],[719,331,18,14]],
      [437,270,68,46,-7,'stars'],
      [845,215,83,81,0,'bubbles']
    ],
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
    targets:[
      [[555,89,129,54,0,'stars'],[384,110,115,40,-14],[722,108,114,52,16],
       [859,169,112,48,29],[960,254,90,45,48]],
      [[630,182,117,131,12,'confetti'],[587,292,64,78,27],[494,143,76,43,20],
       [726,50,73,44,-58],[565,66,56,33,49],[804,118,139,80,-3],
       [928,219,75,151,-17],[941,383,83,143,17],[882,489,48,28,-30]],
      [[561,115,77,49,11,'stars'],[165,420,39,23,17]]
    ],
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
    targets:[
      [[278,354,151,145,0,'confetti'],[307,472,101,90],[391,247,99,70,-58],
       [510,128,100,102],[637,166,124,62,7],[750,244,99,75,44],
       [787,375,80,121,6],[216,203,62,101,33]],
      [[243,188,119,124,0,'notes'],[325,120,125,74,40],[408,212,51,83,25],
       [735,173,118,125],[657,109,122,73,-36],[559,179,73,47,-37]],
      [[256,377,145,155,0,'feathers'],[286,480,112,132,-20],[463,173,191,82,3],
       [807,359,78,146,-12],[705,423,65,68,22],[745,489,111,109],[442,420,80,48,-32],
       [498,138,130,84],[149,669,56,110,-22],[503,601,71,22]]
    ],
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
    targets:[
      [[673,236,132,77,0,'feathers'],[606,254,64,24,-9]],
      [[530,519,139,121,0,'feathers'],[398,397,136,51,-11],[308,441,85,101,28],
       [627,373,96,55,3],[696,434,62,83],[509,437,119,47]],
      [[468,84,66,49,-29,'notes'],[500,56,33,32]]
    ],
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
    targets:[
      [[729,155,158,87,14,'stars'],[775,96,46,74,-9],[854,201,48,94,23],[636,102,48,62,13]],
      [[722,378,128,116,0,'bubbles'],[543,337,119,39,44],[572,465,81,47,-18],
       [789,470,91,46,-7],[642,447,76,35,41]],
      [[369,190,59,55,0,'bubbles'],[484,121,58,56],[628,78,58,55],[796,144,57,56],
       [899,262,57,57],[862,407,58,55],[378,353,56,54]]
    ],
    pages:[
      ['LA SIRENA HA TROBAT UN COFRE.'],
      ['QUINA LLUM MÉS DAURADA!',null,[681,636,328,174]],
      ['EL TRESOR EM MIRA!',null,[681,636,328,174]],
      ['EL REI DELS POPS!','TOCA LA CORONA.',[681,671,328,174]],
      ['NO HI VEIG GENS!','TOCA EL POP.',[681,671,328,174]],
      ['QUANTES PILOTES!','TOCA’N UNA.',[681,671,328,174]]
    ]
  },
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
