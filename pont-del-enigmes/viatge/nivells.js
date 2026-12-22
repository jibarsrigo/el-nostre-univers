'use strict';
// Coordenades de peus mesurades a la pintura (836 × 470). Els camins són dades,
// mai traços pintats sobre el fons. Cada tram condicionat s'obre al final del gest.
const aventures = {
  7: {
    title:'EL CAMÍ IMPOSSIBLE', hero:'tinet', friend:'home',
    intro:'CERCA ES CISTELL DAVALL S’ARBRE!',
    end:'HEM PUJAT FINS ALS NÚVOLS!',
    points:{start:[83,326],weight:[110,124],low:[410,341],high:[410,126],home:[744,138]},
    paths:[
      ['start',[94,288],[103,257],[73,218],[86,197],[144,176],[157,159],'weight'],
      ['start',[158,329],[226,352],[254,351],[302,334],'low'],
      ['high',[469,130],[543,146],[574,138],[588,105],[640,99],[663,127],[691,137],'home']
    ],
    // tipus, punt de peu, centre de la peça, text accessible
    pieces:{weight:['weight','weight',140,105,'Cistell des pesos'],lift:['lift','low',475,279,'Corda de s’ascensor']},
    lift:['low','high',65,-61]
  },
  8: {
    title:'LA COVA DE S’AIGUA',hero:'meli',friend:'home',
    intro:'DU UNA GLA A EN TINET. COM PASSARÀS ES RIU?',
    end:'UNA GLA PER COMPARTIR!',
    points:{start:[57,214],fork:[168,214],acorn:[251,94],sluice:[238,333],west:[379,211],east:[478,211],crank:[562,327],bend:[630,309],gate:[695,236],home:[734,142]},
    paths:[
      ['start','fork','west'],['fork',[192,158],[233,128],'acorn'],
      ['fork',[188,266],'sluice'],['west','east','?sluice'],
      ['east',[539,214],[586,245],[582,287],'crank'],[[582,287],'bend',[679,278],'gate'],
      ['gate',[756,198],[759,178],'home','?crank']
    ],
    pieces:{acorn:['acorn','acorn',264,82,'Gla'],sluice:['wheel','sluice',277,321,'Roda de s’aigua'],crank:['crank','crank',603,340,'Manivela de sa porta']},
    bridge:[427,212,87,42,'sluice'],gate:[713,224,'crank']
  },
  9: {
    title:'LES ILLES DEL VENT',hero:'tinet',friend:'home',
    intro:'HI HA BOIRA! VES A CERCAR ES FANALET DE S’ILLOT!',
    end:'ES FAR ENS HA MOSTRAT ES CAMÍ!',
    points:{start:[67,140],fork:[149,219],sun:[71,320],fog:[553,305],pier:[272,216],islet:[475,180],light:[460,116],bay:[484,306],beacon:[103,174],home:[742,244]},
    paths:[
      ['start',[80,162],'beacon',[137,197],'fork',[203,214],'pier'],
      ['fork',[108,258],[89,286],'sun'],['islet','light'],
      ['bay','fog'],['fog',[605,304],[674,284],[697,250],'home','?sea']
    ],
    pieces:{light:['flame','light',500,103,'Llum de s’illot'],beacon:['beacon','beacon',65,87,'Encén es far'],
      sun:['crystal','sun',112,310,'Gira es cristall daurat'],sea:['crystal','light',500,103,'Gira es cristall blau']},
    docks:['pier','islet','bay'],lantern:[620,269]
  },
  10: {
    title:'EL JARDÍ DE SES CAMPANES',hero:'meli',friend:'home',
    intro:'TROBA SA PAPALLONA DAMUNT ES PONT!',
    end:'SA MÚSICA HA OBERT ES JARDÍ!',
    points:{start:[63,210],left:[141,217],nw:[215,147],star:[186,91],ne:[590,143],moon:[626,89],right:[671,229],bottom:[425,337],leaf:[427,375],sw:[226,279],score:[418,184],home:[764,215]},
    paths:[
      ['start','left',[159,180],'nw',[213,111],'star'],
      ['nw',[265,143],[328,111],[400,98],[465,103],[520,115],'ne',[607,111],'moon'],
      ['ne',[648,171],'right'],['right','home','?song'],
      ['left',[166,263],'sw',[310,313],[367,310],'bottom','leaf'],
      ['bottom',[476,308],[559,311],[625,282],'right'],
      ['sw',[288,223],[335,217],[386,186],'score']
    ],
    pieces:{score:['score','score',449,174,'Escolta sa melodia'],star:['bell','star',151,90,'Estrella'],moon:['bell','moon',669,92,'Lluna'],leaf:['bell','leaf',475,374,'Fulla']},
    gate:[713,230,'song'],song:['leaf','star','moon','star'],staff:[414,243]
  },
  11: {
    title:'ELS DOS MOLINS',hero:'tinet',friend:'house',duo:true,
    intro:'DOS RATOLINS, DOS MOLINS. PROVA SES PLAQUES!',
    end:'HEM FET GIRAR TOTS DOS MOLINS!',
    points:{start:[85,215],left:[221,217],west:[338,217],lp:[216,326],lc:[217,119],house:[756,217],right:[607,215],east:[466,217],rp:[556,325],rc:[560,117],meeting:[402,217]},
    paths:[
      ['start','left','west'],['lc',[226,155],'left','lp'],
      ['house','right','east'],['rc',[563,164],'right',[580,247],'rp'],
      ['west','meeting','east','?both']
    ],
    pieces:{lp:['pad','lp',216,326,'Placa de sa lluna'],rc:['mill','rc',501,111,'Molí de sa lluna'],rp:['pad','rp',556,325,'Placa de s’estrella'],lc:['mill','lc',276,111,'Molí de s’estrella']},
    bridge:[402,217,102,46,'both']
  },
  12: {
    title:'LA FESTA DEL PONT',hero:'tinet',friend:'house',duo:true,
    intro:'AJUDAU-VOS PER PUJAR I TROBAR SA CANÇÓ!',
    end:'HEM ENCÈS SA FESTA DES PONT!',
    points:{start:[90,319],low:[272,313],high:[260,133],gate:[119,157],west:[354,178],east:[466,176],house:[757,185],junction:[576,186],fork:[696,207],pad:[543,311],star:[554,119],moon:[106,139],leaf:[721,283],crank:[520,176],meeting:[406,177]},
    paths:[
      ['start',[186,311],'low'],['start',[65,259],[84,234],[142,209],[146,192],'gate'],
      ['gate','moon',[145,139],[202,136],'high','?up'],
      ['high',[302,162],'west'],['west','meeting','east','?crank'],
      ['east','crank','junction',[569,145],'star'],
      ['junction',[597,219],[555,258],'pad'],[[597,219],[633,209],'fork','house'],
      ['fork',[696,232],'leaf']
    ],
    pieces:{pad:['pad','pad',543,311,'Contrapès de s’ascensor'],lift:['lift','low',327,249,'Corda de s’ascensor'],star:['bell','star',517,106,'Estrella'],moon:['bell','moon',71,135,'Lluna'],leaf:['bell','leaf',757,282,'Fulla'],crank:['crank','crank',516,211,'Manivela des pont']},
    gate:[125,160,'up'],lift:['low','high',58,-57],song:['moon','leaf','star','moon','star'],staff:[418,91],bridge:[407,177,93,42,'crank']
  }
};
