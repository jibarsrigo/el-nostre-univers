'use strict';
const Circuit=(()=>{
 const params=new URLSearchParams(location.search);
 const id=Number(document.body.dataset.n);
 const copia=params.get('copia')==='1';
 if(copia)location.replace('copia.html'+location.search);
 const so=params.get('so')!=='0';
 let sortint=false,aturat=false,marcat=false;
 function avis(action,actiu){
  if(parent!==window)parent.postMessage({joc:'caniques',action,actiu},location.origin);
 }
 function soActiu(v){
  Sons.enable(v);
  const el=document.getElementById('sound');
  el.setAttribute('aria-pressed',String(v));
  el.setAttribute('aria-label',v?'LLEVA EL SO':'ACTIVA EL SO');
  if(v)Sons.open();
  avis('so',v)
 }
 function final(fet){
  document.getElementById('next').hidden=!fet;
  document.querySelector('footer').classList.toggle('final',fet);
  if(fet&&!marcat){marcat=true;avis('fet')}
 }
 function surt(next=false){
  if(sortint||aturat)return;
  sortint=true;Sons.pause(true);
  if(parent!==window){avis(next?'seguent':'menu');return}
  const desti=next&&id<24?'../'+(id+1)+'/index.html?v=caniquesv2':'../index.html?menu=1&pagina='+Math.ceil(id/6)+'&v=caniquesv2';
  location.replace(desti+'&so='+(document.getElementById('sound').getAttribute('aria-pressed')==='true'?'1':'0'));
 }
 function punt(){
  Sons.enable(so);
  const el=document.getElementById('sound');
  el.setAttribute('aria-pressed',String(so));el.setAttribute('aria-label',so?'LLEVA EL SO':'ACTIVA EL SO');
  document.getElementById('load').hidden=true;
  avis('a_punt');
 }
 function error(err){
  document.getElementById('load').textContent='TORNA A OBRIR EL JOC.';
  console.error(err);avis('error')
 }
 function taller(fet,atura){
  if(!document.getElementById('invent'))return;
  window.pausaTeatre=v=>{
   if(aturat===v||!fet())return false;
   aturat=v;atura(v);Sons.pause(v||document.hidden);return true
  }
 }
 if(!copia)addEventListener('pagehide',()=>globalThis.Sons?.pause(true));
 return {id,copia,so,soActiu,final,surt,punt,error,taller,get aturat(){return aturat||sortint}};
})();
