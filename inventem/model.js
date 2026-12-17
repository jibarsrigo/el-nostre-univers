/* INVENTEM-01: immutable catalogue, validated data, no DOM or storage dependency. */
(function(root){'use strict';
const opt=(id,label)=>({id,label});
const colors=[['lila','#a18ace'],['coral','#df8d89'],['verd','#86ad86'],['blau','#79b6cc'],['mel','#e2b665'],['rosa','#dba4c6'],['crema','#e8d6ac'],['nit','#66718f'],['turquesa','#36b9bb'],['maduixa','#ee699d'],['cel','#62a8ed'],['raim','#a565dc']].map(([id,hex])=>({id,label:id.toUpperCase(),hex}));
const make=(...a)=>a.map(([id,label])=>opt(id,label));
const cats={
 body:make(['fur','PELUT'],['dragon','DRAC'],['octo','POP'],['robot','ROBOT'],['owl','MUSSOL'],['forest','BOSC']),
 eyes:make(['two','DOS ULLS'],['one','UN ULL'],['three','TRES ULLS'],['sleep','DORMILEGA'],['jade','MARAGDA'],['galaxy','GALÀXIA'],['mixed','DOS COLORS'],['wink','PICADA D’ULL']),
 mouth:make(['smile','SOMRIU'],['tooth','DENTETES'],['beak','BEC'],['round','OH!'],['muzzle','MORRET'],['tiny','SOMRIURE PETIT']),
 ears:make(['rabbit','ORELLES'],['horn','BANYES'],['antenna','ANTENES'],['leaf','FULLES'],['none','SENSE'],['fox','GUINEU'],['vine','BANYES DE BOSC']),
 wings:make(['butterfly','PAPALLONA'],['bat','DRAC'],['feather','PLOMES'],['leaf','FULLES'],['crystal','CRISTALL'],['gold','DAURADES'],['none','SENSE'],['fairy','FADA'],['prism','ARC DE COLORS']),
 feet:make(['paws','POTES'],['spring','MOLLES'],['wheels','RODES'],['fins','ALETES'],['claws','URPES'],['pad','COIXINETS']),
 tail:make(['curl','ENROSCADA'],['fluff','PELUDA'],['star','ESTRELLA'],['none','SENSE'],['plume','PLOMALL'],['vine','ENFILADISSA']),
 mark:make(['stars','ESTRELLES'],['spots','TAQUES'],['hearts','CORS'],['stripes','RETXES'],['none','SENSE'],['moon','LLUNA'],['flower','FLOR'],['gem','JOIA']),
 accessory:make(['bow','LLAÇ'],['hat','BARRET'],['glasses','ULLERES'],['scarf','PIN DE SOL'],['none','SENSE'],['crown','CORONA'],['garland','CORONA DE FLORS']),
 color:colors, accent:colors,
 nature:make(['curious','CURIOSA'],['silly','ENTREMALIADA'],['dance','BALLADORA'],['calm','TRANQUIL·LA']),
 power:make(['bubbles','BOMBOLLES'],['flowers','FLORS'],['light','LLUM'],['confetti','CONFETI'],['rainbow','ARC DE SANT MARTÍ'],['frost','GEL'],['wind','VENT'],['size','CREIX!'],['moon','LLUNA MÀGICA'],['heart','CORS MÀGICS']),
 base:make(['cart','CARRO'],['boat','BARCA'],['ship','NAU'],['wand','VARETA'],['gondola','CISTELLA'],['rocket','COET'],['bubble','BOMBOLLERA'],['lantern','FANAL']),
 drive:make(['spring','MOLLA'],['wheel','RODES'],['balloon','GLOBUS'],['propeller','HÈLIX'],['hover','LEVITA'],['tracks','ERUGUES'],['wood','RODES DE FUSTA']),
 attachment:make(['none','SENSE'],['sail','VELA'],['butterfly','PAPALLONA'],['bat','DRAC'],['feather','PLOMES'],['leaf','FULLES'],['crystal','CRISTALL'],['gold','DAURADES']),
 ornament:make(['none','SENSE'],['lantern','FANALET'],['crystal','CRISTALL'],['flag','BANDERÍ'],['moon','LLUNA']),
 effect:make(['bubbles','BOMBOLLES'],['flowers','FLORS'],['light','LLUM'],['confetti','CONFETI'],['rainbow','ARC DE SANT MARTÍ'],['frost','GEL'],['wind','VENT'],['size','CREIX!'])
};
const fields={creature:['body','eyes','mouth','ears','wings','feet','tail','mark','accessory','color','accent','nature','power'],object:['base','drive','effect','color','accent','attachment','ornament']};
const defaults={creature:{body:'fur',eyes:'two',mouth:'smile',ears:'rabbit',wings:'butterfly',feet:'paws',tail:'curl',mark:'stars',accessory:'none',color:'lila',accent:'mel',nature:'curious',power:'bubbles'},object:{base:'cart',drive:'spring',effect:'bubbles',color:'mel',accent:'lila',attachment:'none',ornament:'none'}};
const KEY='nostre-inventem-01-candidat-v1'; // isolated trial; do not write legacy data
const LEGACY='nostre-creacions-v3';
const copy=v=>JSON.parse(JSON.stringify(v));
const cleanName=(v,fallback='')=>String(v??'').replace(/[\x00-\x1f\x7f]/g,'').trim().replace(/\s+/g,' ').slice(0,22)||fallback;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>globalThis.crypto?.randomUUID?.()||'iv-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
const safeId=x=>typeof x==='string'&&/^[\w-]{1,80}$/.test(x);
const label=(f,v)=>cats[f]?.find(x=>x.id===v)?.label||'';
const hex=v=>colors.find(x=>x.id===v)?.hex||colors[0].hex;
function fresh(kind){return {kind,schema:1,name:'',...defaults[kind]};}
function validCreation(x,requireId=true){return x&&Object.hasOwn(fields,x.kind)&&x.schema===1&&(!requireId||safeId(x.id))&&typeof x.name==='string'&&x.name===cleanName(x.name)&&fields[x.kind].every(f=>cats[f].some(o=>o.id===x[f])||(x.kind==='object'&&['attachment','ornament'].includes(f)&&x[f]===undefined));}
const surprisePairs=[['lila','mel'],['verd','crema'],['blau','mel'],['coral','crema'],['nit','rosa'],['mel','lila'],['rosa','verd'],['crema','blau'],['blau','rosa'],['nit','mel'],['verd','coral'],['coral','blau'],['turquesa','maduixa'],['maduixa','mel'],['cel','raim'],['raim','crema'],['turquesa','mel']];
function randomize(x,r=Math.random){const pick=a=>a[Math.min(a.length-1,Math.max(0,Math.floor(r()*a.length)))],y={...x};for(const f of fields[x.kind])y[f]=pick(cats[f]).id;[y.color,y.accent]=pick(surprisePairs);if(x.kind==='creature'){y.body=pick(cats.body.filter(o=>o.id!==x.body)).id;/* Keep character-defining pieces, not a featureless combination. */if(y.ears==='none'&&y.wings==='none'&&y.tail==='none')y.ears=pick(cats.ears.filter(o=>o.id!=='none')).id;}else y.base=pick(cats.base.filter(o=>o.id!==x.base)).id;return y;}
function empty(){return {v:1,items:[],active:{creature:null,object:null},records:[]};}
function validPos(p){return p&&[p.x,p.y].every(Number.isFinite)&&p.x>=80&&p.x<=920&&p.y>=260&&p.y<=515;}
const PHOTO_LIMIT=96000;
function validPhoto(x){if(typeof x!=='string'||x.length>PHOTO_LIMIT||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(x))return false;const b64=x.slice(23);if(b64.length<16||b64.length%4!==0)return false;try{const h=atob(b64.slice(0,16)),size=(h.charCodeAt(4)|h.charCodeAt(5)<<8|h.charCodeAt(6)<<16|h.charCodeAt(7)<<24)>>>0,len=b64.length/4*3-(b64.endsWith('==')?2:b64.endsWith('=')?1:0);return h.slice(0,4)==='RIFF'&&h.slice(8,12)==='WEBP'&&size+8===len;}catch{return false;}}
const intRange=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
// JARDI03: optional session snapshot. No new storage key, no migration.
const JOC_ITEMS=['seed','parcel','shell','flag','drawing','pinwheel','cushion'];
const JOC_START={seed:{x:130,y:470},parcel:{x:330,y:495},shell:{x:860,y:300},flag:{x:690,y:485},drawing:{x:430,y:380},pinwheel:{x:570,y:385},cushion:{x:130,y:365}};
function freshJoc(){return {v:1,items:Object.fromEntries(JOC_ITEMS.map(k=>[k,{...JOC_START[k],shown:false}])),cargo:null,plants:[],night:false,ice:false,party:false,picnic:false,mud:false,dirty:false,large:false,trail:false,tool:false,starLow:false,fireflies:[0,1,2],balloons:[],friend:null,drawing:null};}
function validJoc(j){return !!j&&j.v===1&&j.items&&Object.keys(j.items).length===JOC_ITEMS.length&&JOC_ITEMS.every(k=>validPos(j.items[k])&&typeof j.items[k].shown==='boolean')&&(j.cargo===null||(j.cargo&&JOC_ITEMS.includes(j.cargo.id)&&['creature','object'].includes(j.cargo.actor)&&j.items[j.cargo.id].shown))&&Array.isArray(j.plants)&&j.plants.length<=6&&j.plants.every(p=>validPos(p)&&typeof p.watered==='boolean')&&['night','ice','party','picnic','mud','dirty','large','trail','tool'].every(k=>typeof j[k]==='boolean')&&(j.starLow===undefined||typeof j.starLow==='boolean')&&Array.isArray(j.fireflies)&&j.fireflies.length<=3&&new Set(j.fireflies).size===j.fireflies.length&&j.fireflies.every(x=>intRange(x,0,2))&&Array.isArray(j.balloons)&&j.balloons.length<=3&&new Set(j.balloons).size===j.balloons.length&&j.balloons.every(x=>intRange(x,0,2))&&(j.friend===null||(validCreation(j.friend)&&j.friend.kind==='creature'))&&(j.drawing===null||safeId(j.drawing))&&(j.friendPos===undefined||validPos(j.friendPos));}
const toolBase=o=>['wand','lantern','bubble'].includes(o.base);
const waterPoint=p=>((p.x-855)/130)**2+((p.y-302)/42)**2<1;
function canWater(k,c,o){return k==='creature'?c.body==='octo'||c.feet==='fins':o.base==='boat'||['balloon','propeller','hover'].includes(o.drive);}
function groundMotion(c,airborne=false){return airborne&&c.wings!=='none'?'fly':c.feet==='spring'?'bounce':c.feet==='wheels'?'roll':'walk';}
function gardenDestination(p,k,c,o,{airborne=false,ice=false}={}){let x=Math.min(900,Math.max(100,p.x)),y=Math.min(500,Math.max(270,p.y));const air=k==='creature'?airborne:['balloon','propeller','hover'].includes(o.drive);if(waterPoint({x,y})&&!ice&&!air&&!canWater(k,c,o)){x=710;y=350;}if(!air&&!waterPoint({x,y})){const floor=x<240?340:x>730?355:270;y=Math.max(y,floor);}return{x,y};}
function validGarden(g){return !!g&&g.v===1&&validPos(g.ball)&&[null,'creature','object'].includes(g.carry)&&intRange(g.butterfly,0,4)&&Array.isArray(g.bubbles)&&g.bubbles.length<=5&&new Set(g.bubbles).size===g.bubbles.length&&g.bubbles.every(x=>intRange(x,0,4))&&typeof g.lamp==='boolean'&&intRange(g.flowers,0,3)&&typeof g.airborne==='boolean'&&(g.joc===undefined||(validJoc(g.joc)&&!(g.carry&&g.joc.cargo)));}
function validate(d){if(!d||d.v!==1||!Array.isArray(d.items)||!Array.isArray(d.records)||!d.active||d.items.length>300||d.records.length>200||!d.items.every(x=>validCreation(x))||new Set(d.items.map(x=>x.id)).size!==d.items.length)return false;for(const k of ['creature','object'])if(d.active[k]!==null&&!d.items.some(x=>x.id===d.active[k]&&x.kind===k))return false;return d.records.every(r=>r&&safeId(r.id)&&typeof r.name==='string'&&r.name===cleanName(r.name)&&['garden','circuit'].includes(r.scene)&&Number.isFinite(r.at)&&r.creature?.kind==='creature'&&validCreation(r.creature)&&(!r.object||(r.object.kind==='object'&&validCreation(r.object)))&&validPos(r.pos)&&(!r.objectPos||validPos(r.objectPos))&&(r.sceneArt===undefined||['legacy','art02'].includes(r.sceneArt))&&(r.mounted===undefined||(typeof r.mounted==='boolean'&&(!r.mounted||!!r.object))))&&new Set(d.records.map(r=>r.id)).size===d.records.length&&d.records.every(r=>(r.garden===undefined||(r.scene==='garden'&&validGarden(r.garden)&&(!r.garden.carry||r.garden.carry==='creature'||!!r.object)))&&(r.photo===undefined||validPhoto(r.photo)));}
function read(storage){const raw=storage.getItem(KEY);if(raw===null)return empty();const d=JSON.parse(raw);if(!validate(d))throw Error('DADES NO VÀLIDES');return d;}
function write(storage,change){const current=read(storage),next=change(copy(current));if(!validate(next))throw Error('DADES NO VÀLIDES');storage.setItem(KEY,JSON.stringify(next));return next;}
function save(storage,draft,duplicate=false,activate=true){if(!validCreation(draft,false))throw Error('CREACIÓ NO VÀLIDA');const x={kind:draft.kind,schema:1,id:!duplicate&&safeId(draft.id)?draft.id:id(),name:cleanName(draft.name,draft.kind==='creature'?'SA MEVA CRIATURA':'ES MEU INVENT')};for(const f of fields[x.kind])x[f]=draft[f]??defaults[x.kind][f];return write(storage,d=>{const found=d.items.findIndex(i=>i.id===x.id);if(found>=0){if(d.items[found].kind!==x.kind)throw Error('ID NO VÀLID');d.items[found]=x;}else d.items.push(x);if(activate)d.active[x.kind]=x.id;return d;});}
function select(storage,k,key){if(!Object.hasOwn(fields,k))throw Error('TIPUS NO VÀLID');return write(storage,d=>{d.active[k]=key;return d;});}
function remove(storage,key,record=false){return write(storage,d=>{if(record)d.records=d.records.filter(r=>r.id!==key);else{d.items=d.items.filter(x=>x.id!==key);for(const k of Object.keys(d.active))if(d.active[k]===key)d.active[k]=null;}return d;});}
function remember(storage,c,o,scene,pos,objectPos={x:770,y:450},sceneArt='legacy',mounted=false,garden){return write(storage,d=>{d.records.push({id:id(),name:cleanName(c.name,'SA MEVA CRIATURA'),at:Date.now(),scene,creature:copy(c),object:o?copy(o):null,pos:{x:pos.x,y:pos.y},objectPos:{x:objectPos.x,y:objectPos.y},...(sceneArt==='art02'?{sceneArt}: {}),...(mounted?{mounted:true}:{}),...(garden!==undefined?{garden:copy(garden)}:{})});return d;});}
function attachPhoto(storage,key,photo){if(!validPhoto(photo))throw Error('IMATGE NO VÀLIDA');return write(storage,d=>{const r=d.records.find(x=>x.id===key);if(r&&r.photo===undefined)r.photo=photo;return d;});}
const active=(d,k)=>d.items.find(x=>x.id===d.active[k])||null;
function legacy(storage){
  try{
   const d=JSON.parse(storage.getItem(LEGACY)||'[]');
   const all=(Array.isArray(d)?d:[]).filter(x=>x&&['drawing','object','creature'].includes(x.kind));
   let disk;
   try{if(typeof window!=='undefined'&&storage===window.localStorage&&window.parent.location.origin===window.location.origin)disk=window.parent.UniversDibuixosView;}catch{}
   return disk?.active()?[...all.filter(x=>x.kind!=='drawing'),...disk.list()]:all;
  }catch{return [];}
 }
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
function merge(storage,imported){if(!validate(imported))throw Error('CÒPIA NO VÀLIDA');return write(storage,d=>{for(const k of ['items','records']){const ids=new Map(d[k].map(x=>[x.id,x]));for(const x of imported[k]){if(!ids.has(x.id)){d[k].push(copy(x));ids.set(x.id,x);}else if(canonical(ids.get(x.id))!==canonical(x))throw Error('HI HA DUES VERSIONS DE SA MATEIXA CREACIÓ');}}for(const k of ['creature','object'])if(!d.active[k]&&imported.active[k])d.active[k]=imported.active[k];return d;});}
const driveMotion=d=>({wheel:'roll',wood:'roll',tracks:'track',spring:'bounce',balloon:'fly',propeller:'propeller',hover:'hover'})[d]||'roll';
function motion(c){if(c.wings!=='none')return 'fly';if(c.feet==='spring')return 'bounce';if(c.feet==='wheels')return 'roll';if(c.body==='octo'||c.feet==='fins')return 'swim';return 'walk';}
function exportData(storage){return {format:'nostre-inventem-backup',version:1,data:copy(read(storage))};}
function importData(storage,envelope){if(!envelope||envelope.format!=='nostre-inventem-backup'||envelope.version!==1)throw Error('CÒPIA NO VÀLIDA');return merge(storage,envelope.data);}
const api={freshJoc,validJoc,toolBase,waterPoint,canWater,groundMotion,gardenDestination,validGarden,validPhoto,PHOTO_LIMIT,attachPhoto,exportData,importData,cats,fields,defaults,KEY,LEGACY,copy,cleanName,esc,id,hex,label,fresh,validCreation,randomize,empty,validate,read,write,save,select,remove,remember,active,legacy,merge,motion,driveMotion};if(typeof module!=='undefined')module.exports=api;else root.InventemModel=api;
})(globalThis);
