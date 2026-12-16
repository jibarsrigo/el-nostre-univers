/* NADAL-10A: pure deterministic prototype rules. No storage or external dependencies. */
(function(root){
const ITEMS=[
 ['box','CAPSA','📦','sala',24,77],['ribbon','LLAÇ','🎀','sala',19,57],['rug','CATIFA','🟫','sala',49,85],['cushion','COIXÍ','🛋️','sala',79,58],['bell','CAMPANETA','🔔','sala',67,24],
 ['cookies','GALETES','🍪','cuina',65,60],['soap','SABÓ','🧴','cuina',25,48],['bubbler','JUGUETA DE BOMBOLLES','🫧','cuina',40,78,true],['balloon','GLOBUS','🎈','cuina',82,82,true],['basket','CISTELL','🧺','cuina',12,75],
 ['spider','ARANYA DE JUGUETA','🕷️','habitacio',22,76,true],['whoopee','COIXÍ DE PETS','💨','habitacio',76,75,true],['train','TREN','🚂','habitacio',36,78],['mouse','RATOLÍ DE JUGUETA','🐭','habitacio',86,53],['slipper','SABATILLA','🥿','habitacio',49,90],
 ['track','VIES DE JUGUETA','🛤️','golfes',24,75,true],['puppet','TITELLA','🧸','golfes',55,73],['curtain','TELÓ','🟪','golfes',85,44],['rubber','JUGUETA DE GOMA','🦔','golfes',12,55,true],['cakeToy','PASTÍS DE JUGUETA','🍰','golfes',76,84,true],
 ['duck','ÀNEC DE GOMA','🐤','sala',69,47],['plate','PLAT','🍽️','cuina',66,48],['hat','GORRA','🧢','habitacio',47,57],['snowman','NINOT DE NEU INFLABLE','⛄','golfes',65,40]
].map(([id,name,icon,room,x,y,hidden=false])=>({id,name,icon,room,x,y,hidden}));
const SLOTS=[
 ['front','JARDÍ DAVANT','exterior',23,84],['door','PORTA','exterior',50,70],['rear','JARDÍ DARRERE','rear',33,80],['window','FINESTRA','rear',26,48],['sala','SALA','sala',28,83],['cuina','CUINA','cuina',76,80],['stairs','ESCALES','map',50,48],['bedroom','HABITACIÓ','habitacio',48,83],['attic','GOLFES','golfes',55,80]
].map(([id,name,room,x,y])=>({id,name,room,x,y}));
// Strength is a gift-protection value; remaining is loot capacity, never a pursuit stop.
const RECIPES=[
 ['spook','CAPSA DE L’ENSURT','📦','box','spider',['door','window','sala','bedroom'],1,2,'spider','OH! UN REGALET!','AAAAH! UNA ARANYA!','NO ERA MÉS QUE UNA JUGUETA!','JA HO SABIA, NOMÉS FEIA BROMA!'],
 ['noise','CATIFA DE PETS','💨','rug','whoopee',['door','sala','cuina','stairs'],1,1,'noise','AQUESTA CATIFA PAREIX BEN TRANQUIL·LA!','PRRRRT!','BUNYOL! HAS ESTAT TU?','JO?! HA ESTAT LA CATIFA!'],
 ['bubble','BOMBOLLA GEGANT','🫧','soap','bubbler',['front','rear','sala','cuina','bedroom'],2,2,'bubble','QUÈ ÉS AIXÒ QUE BRILLA?','SOC DINS UNA BOMBOLLA!','BAIXA D’AQUÍ, BUNYOL!','EI! DES D’AQUÍ ES VEU TOT!'],
 ['pillows','ALLAU DE COIXINS','🛋️','basket','cushion',['door','window','stairs','bedroom','attic'],2,2,'pillows','QUANTS DE COIXINS!','PLOF! ON SOM?!','QUI HA APAGAT EL LLUM?','FA BONA OLOR DE MIGDIADA!'],
 ['train','TREN BOIG','🚂','train','track',['front','rear','sala','cuina','bedroom'],2,1,'train','MIRA, UN TREN!','ATURA AQUEST TREN!','NO TENC BITLLET!','PRÒXIMA ATURADA: LA CUINA!'],
 ['cookies','GALETES FUGITIVES','🍪','cookies','mouse',['rear','window','cuina','sala'],1,2,'cookies','MMMM, GALETES!','TORNA AQUÍ, GALLETA!','DEIXA DE FER EL RIDÍCUL!','NOMÉS EN VOLIA UNA!'],
 ['foot','EL PEU GEGANT','🦶','slipper','rubber',['door','window','sala','cuina','stairs'],2,1,'foot','QUÈ FA AQUESTA SABATILLA AQUÍ?','AI! QUINA BOTA MÉS GROSSA!','NO HI CABRÀS DINS LA SABATA!','ARA NECESSIT UNA SABATA GEGANT!'],
 ['ghost','EL FANTASMA RIDÍCUL','👻','curtain','puppet',['door','window','bedroom','attic'],1,2,'ghost','QUI S’AMAGA DARRERE EL TELÓ?','UN FANTASMA!','TÉ UN NAS DE PALLASSO!','PERÒ MIRA COM EM MIRA!'],
 ['hat','GORRA BALLARINA','🧢','ribbon','hat',['front','door','sala','stairs'],2,1,'hat','UNA GORRA? NO FA GENS DE FRED!','EI! NO VEIG RES!','AQUESTA GORRA TÉ VIDA PRÒPIA!','ARA SOM UN MAG DE NADAL!'],
 ['snowman','NINOT GEGANT','⛄','balloon','snowman',['rear','window','stairs','attic'],1,2,'snowman','QUIN NINOT MÉS PETITÓ!','UI! S’HA FET GEGANT!','QUÈ FA AQUEST NINOT AQUÍ?!','BON NADAL, SENYOR NINOT!'],
 ['duck','COR D’ÀNECS','🐤','bell','duck',['front','rear','window','cuina'],1,2,'duck','QUAC? QUI HI HA?','QUAC! QUAC! QUAC!','JO NO SOM EL DIRECTOR D’AQUEST COR!','HE TROBAT LA MEVA BANDA DE MÚSICA!'],
 ['cake','PASTÍS DE BROMA','🍰','cakeToy','plate',['door','sala','cuina','stairs','attic'],2,1,'cake','OH! UN PASTÍS!','PLOF! QUINA CARA!','ARA SEMBL UN PASTISSER!','NI TAN SOLS ÉS DE VERES!'],
 ['hatspider','GORRA AMB ARANYA','🕷️','hat','spider',['door','window','bedroom','attic'],1,2,'hatspider','UNA GORRA BEN ELEGANT!','HI HA UNA ARANYA DAMUNT EL MEU CAP!','MIRA QUE ETS RIDÍCULA, ARANYETA!','TREIS-ME AQUESTA VISITA DEL CAP!'],
 ['duckflight','ÀNEC VOLADOR','🐤','duck','balloon',['front','rear','sala','bedroom','stairs'],2,1,'duckflight','UN ÀNEC? NO SAP VOLAR!','QUAAAC! VA TOT SOL!','NO EM SEGUEIXIS, ÀNEC!','VOLDRIA SER EL SEU PILOT!']
].map(([id,name,icon,a,b,zones,llamp,bunyol,fx,before,react,ll,bu])=>({id,name,icon,parts:[a,b],zones,strength:{llamp,bunyol},fx,before,react,after:{llamp:ll,bunyol:bu}}));
const byId=(a,id)=>a.find(x=>x.id===id);
const routes={llamp:['front','door','sala'],bunyol:['rear','window','cuina']};
function routesFor(s){return s.routeVariant===1?{llamp:routes.bunyol,bunyol:routes.llamp}:routes}
function endingFor(s,draw){const late=s.log.some(h=>h.round===2);return draw<(late?.80:.25)?'snow':'flight'}
function fresh(routeVariant=0){return {routeVariant:routeVariant===1?1:0,found:[],crafted:[],placed:{},serial:0,actors:{llamp:{remaining:3,loot:0},bunyol:{remaining:3,loot:0}},spent:[],round:0,phase:'prep',log:[]}}
function available(s,id){return s.found.includes(id)&&!s.crafted.some(c=>byId(RECIPES,c.recipe).parts.includes(id))}
function collect(s,id){if(s.phase!=='prep'||!byId(ITEMS,id)||s.found.includes(id))return false;s.found.push(id);return true}
function match(a,b){return RECIPES.find(r=>a!==b&&r.parts.includes(a)&&r.parts.includes(b))}
function craft(s,a,b){const r=match(a,b);if(s.phase!=='prep'||!r||!available(s,a)||!available(s,b))return null;const c={id:'t'+(++s.serial),recipe:r.id};s.crafted.push(c);return c}
function place(s,id,slot){const c=byId(s.crafted,id),r=c&&byId(RECIPES,c.recipe);if(s.phase!=='prep'||!r||!r.zones.includes(slot)||s.placed[slot])return false;for(const k of Object.keys(s.placed))if(s.placed[k]===id)delete s.placed[k];s.placed[slot]=id;return true}
function remove(s,slot){if(s.phase!=='prep'||!s.placed[slot])return false;delete s.placed[slot];return true}
function dismantle(s,id){if(s.phase!=='prep'||!byId(s.crafted,id))return false;for(const k of Object.keys(s.placed))if(s.placed[k]===id)delete s.placed[k];s.crafted=s.crafted.filter(c=>c.id!==id);return true}
function trapAt(s,slot){const c=byId(s.crafted,s.placed[slot]);return c&&!s.spent.includes(c.id)?{...c,def:byId(RECIPES,c.recipe)}:null}
function begin(s){if(s.phase!=='prep')return false;s.phase='action';s.round=1;return true}
function resolve(s,actor,slot){const a=s.actors[actor];if(s.phase!=='action'||!a)return null;const t=trapAt(s,slot);if(!t)return null;s.spent.push(t.id);const loss=Math.min(s.round===2?a.loot:a.remaining,t.def.strength[actor]);a.remaining-=loss;if(s.round===2)a.loot=Math.max(0,a.loot-loss);const hit={actor,slot,recipe:t.recipe,loss,remaining:a.remaining,round:s.round};s.log.push(hit);return hit}
function steal(s,actor){if(s.phase!=='action'||s.round!==1)return 0;const a=s.actors[actor];a.loot=a.remaining;return a.loot}
function chase(s){if(s.phase!=='action'||s.round!==1)return [];s.round=2;return Object.keys(s.actors).sort((a,b)=>Number(s.actors[b].loot>0)-Number(s.actors[a].loot>0))}
function finish(s){s.phase='result';return result(s)}
function result(s){const stolen=Object.values(s.actors).reduce((sum,a)=>sum+a.loot,0);return {total:6,stolen,saved:6-stolen,hits:s.log.length}}
const api={ITEMS,SLOTS,RECIPES,routes,routesFor,endingFor,byId,fresh,available,collect,match,craft,place,remove,dismantle,trapAt,begin,resolve,steal,chase,finish,result};if(typeof module!=='undefined')module.exports=api;else root.Nadal=api;
})(typeof window==='undefined'?globalThis:window);
