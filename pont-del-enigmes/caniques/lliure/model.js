'use strict';
// Validació comuna del darrer llançament i de les còpies desades.
const switches=[
 'ram pont corda branca final','riu entrada pont volta canal mou valvula',
 'cel arc sota enllac impuls destins','telodesviament telofre carrodesviament carrofre politja',
 'fontana travessa aro embut forca gir','llum pont corda fi corretja ordre acte0 acte1'
];
function layout(n,r){
 const bit=x=>x===0||x===1;
 if(!r||!Number.isInteger(n)||n<1||n>24)return null;
 switch(n){
  case 1:return ['A','B'].includes(r.side)?{side:r.side}:null;
  case 2:return typeof r.fitted==='boolean'?{fitted:r.fitted}:null;
  case 3:return [670,920].includes(r.pos)?{pos:r.pos}:null;
  case 4:return bit(r.high)?{high:r.high}:null;
  case 5:{
   const places=r.places;
   return Array.isArray(places)&&places.length===4&&places.every(x=>x===null||bit(x))&&
    places.filter(x=>x===null).length===2&&places.includes(0)&&places.includes(1)?{places:[...places]}:null;
  }
  case 6:return Array.isArray(r.fitted)&&r.fitted.length===2&&r.fitted.every(x=>typeof x==='boolean')?{fitted:[...r.fitted]}:null;
 }
 const keys=n>18?[...'abcdefghijkl']:n>12?[...'abcdef']:switches[n-7].split(' ');
 if(!keys.every(k=>k.startsWith('acte')?Number.isInteger(r[k])&&r[k]>=0&&r[k]<=6:bit(r[k])))return null;
 return Object.fromEntries(keys.map(k=>[k,r[k]]));
}
