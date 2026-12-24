'use strict';
// Cada fitxer és independent. DESA converteix el seu esborrany en una
// creació immutable amb una única escriptura. Les edicions en fan un de nou.
const Invents=(()=>{
 const prefix='nostre-caniques-invent-v1-';
 const fresh=()=>prefix+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 let active=null,before=null;
 function checked(v){
  if(v?.version!==1||!Number.isInteger(v.row)||v.row<0||v.row>=Invent.rows||!Array.isArray(v.tiles)||v.tiles.length>Invent.cols*Invent.rows)return null;
  let copy=null;
  if(v.copy!==null){
   const cfg=layout(v.copy?.n,v.copy?.cfg);
   if(!cfg||v.row!==2)return null;
   copy={n:v.copy.n,cfg};
  }
  const tiles=[];
  for(const a of v.tiles){
   if(!a||typeof a.k!=='string')return null;
   const {k,x,y,d,v}=a,p={k,x,y,d,v};
   if(!Invent.fits(tiles,p,copy?7:0))return null;
   tiles.push(p);
  }
  return {version:1,row:v.row,tiles,copy};
 }
 function decode(record){
  try{
   const a=JSON.parse(record);
   if(!Number.isFinite(a.time)||typeof a.saved!=='boolean'||typeof a.img!=='string'||!/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(a.img))return null;
   const model=checked(a.model);
   if(model)return {time:a.time,saved:a.saved,img:a.img,model};
  }catch{}
  return null;
 }
 function list(){
  const cards=[];let error='';
  try{
   for(let i=0;i<localStorage.length;i++){
    const id=localStorage.key(i);
    if(!id?.startsWith(prefix))continue;
    const raw=localStorage.getItem(id),a=decode(raw);
    if(a)cards.push({...a,id,raw});
    else error='HI HA UN INVENT QUE NO ES POT OBRIR.';
   }
  }catch{error='NO ES PODEN LLEGIR ELS INVENTS.'}
  return {cards:cards.sort((a,b)=>b.time-a.time),error};
 }
 function use(a){
  active=a&&!a.saved?a.id:null;
  before=active?a.raw:null;
 }
 function write(model,img,saved){
  try{
   if(!checked(model))return false;
   // No substituir el treball d'una altra pestanya o un fitxer malmès.
   let id=active;
   if(!id||localStorage.getItem(id)!==before){
    id=fresh();if(localStorage.getItem(id)!==null)return false;
   }
   const raw=JSON.stringify({time:Date.now(),model,img,saved});
   if(!decode(raw))return false;
   localStorage.setItem(id,raw);
   if(localStorage.getItem(id)!==raw)return false;
   active=saved?null:id;before=saved?null:raw;
   return true;
  }catch{return false}
 }
 return {checked,list,use,write};
})();
