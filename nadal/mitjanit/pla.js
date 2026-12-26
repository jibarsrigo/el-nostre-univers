'use strict';
// Cada parella té dues peces pintades dins el mateix escenari.
// Centre x, centre y i amplària en % de la il·lustració (8:5).
window.Pla = {
  llamp: {nom:'EN LLAMP', vol:'regal-violet', pista:'A MI M’AGRADEN ELS REGALS!', errada:'GALETES? JO VULL REGALS!', so:'llamp-crit'},
  bunyol:{nom:'EN BUNYOL',vol:'obj-cookies', pista:'JO VULL TOTES LES GALETES!', errada:'REGALS? JO VULL GALETES!', so:'bunyol-crit'},
  rooms:{
    escala:{nom:'LES ESCALES',fons:'rebedor-escales',xy:[73,43],opcions:['duckflight','foot']},
    cuina:{nom:'LA CUINA',fons:'cuina-recerca',xy:[81,71],opcions:['bubble','cake']},
    llit:{nom:'L’HABITACIÓ',fons:'habitacio',xy:[29,42],opcions:['pillows','hatspider']},
    dalt:{nom:'LES GOLFES',fons:'golfes',xy:[50,18],opcions:['ghost','noise']}
  },
  trucs:{
    cake:{
      a:['obj-cakeToy',21,46,16,'EL PASTÍS'], b:['obj-plate',78,63,18,'EL PLAT'],
      pista:'POSA EL PASTÍS DAMUNT EL PLAT.', so:'collect',nom:'PASTÍS VOLADOR',
      crit:['M’HA ENTRAT NATA FINS AL NAS!','MÉS PASTÍS, PER FAVOR!']
    },
    bubble:{
      a:['obj-bubbler',64,41,10,'EL POT'],b:['obj-soap',17,79,14,'EL SABÓ'],
      pista:'CERCA EL SABÓ PER FER BOMBOLLES.', so:'bubble',nom:'BOMBOLLA GEGANT',
      crit:['TENC ELS PEUS ENLAIRE!','NO EM FACEU PESSIGOLLES!']
    },
    pillows:{
      a:['trampa-pillows',52,48,17,'ELS COIXINS'],b:['obj-basket',77,76,15,'EL CISTELL'],
      pista:'FICA ELS COIXINS DINS EL CISTELL.',so:'collect',nom:'ALLAU DE COIXINS',
      crit:['ON ÉS EL MEU CAPELL?','CINC MINUTS MÉS…']
    },
    hatspider:{
      a:['obj-hat',83,55,14,'LA GORRA'],b:['trampa-aranya',30,37,11,'L’ARANYA'],
      pista:'CERCA L’ARANYA DE JUGUETA.',so:'hat',nom:'GORRA AMB ARANYA',
      crit:['L’ARANYA M’HA PENTINAT!','TENC VUIT CAMES DAMUNT EL CAP!']
    },
    ghost:{
      a:['trampa-ghost',80,48,17,'EL FANTASMA'],b:['obj-hat',33,60,12,'LA GORRA'],
      pista:'CERCA UNA GORRA PER AL FANTASMA.',so:'ghost',nom:'FANTASMA AMAGAT',
      crit:['NO M’HE ESPANTAT… GAIRE.','AI, MARE! UN FANTASMA!']
    },
    noise:{
      a:['trampa-noise',30,45,13,'EL COIXÍ DE PETS'],b:['trampa-pillows',83,76,16,'ELS COIXINS'],
      pista:'AMAGA EL COIXÍ DE PETS ENTRE ELS ALTRES.',so:'noise',nom:'COIXÍ DE PETS',
      crit:['JO NO HE ESTAT!','ERA LA MEVA PANXA!']
    },
    duckflight:{
      a:['obj-duck',44,43,12,'L’ÀNEC'],b:['obj-balloon',80,27,11,'EL GLOBUS'],
      pista:'CERCA EL GLOBUS PER FER VOLAR L’ÀNEC.',so:'duck',nom:'ÀNEC VOLADOR',
      crit:['DES DE QUAN VOLEN LES JUGUETES?','QUAC! AI, ARA HO FAIG JO!']
    },
    foot:{
      a:['trampa-foot',77,62,16,'LA BOTA'],b:['trampa-noise',31,54,13,'EL COIXÍ DE PETS'],
      pista:'CERCA EL COIXÍ DE PETS PER A LA BOTA.',so:'noise-a',nom:'BOTA SALTADORA',
      crit:['QUIN COP AL CUL!','AI! AQUESTA BOTA TÉ MALA LLET!']
    }
  }
};
