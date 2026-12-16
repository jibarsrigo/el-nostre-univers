/* NADAL-10F: visual projection of the existing engine. Never mutates the game. */
(function(root){
 'use strict';
 const IDS=['ruby','violet','forest','crimson','ocean','plum'];
 const owner={llamp:IDS.slice(0,3),bunyol:IDS.slice(3)};
 function view(s){
   const carried={}, recovered={}, home=[];
   for(const [actor,ids] of Object.entries(owner)){
     const n=s.actors[actor].loot;
     const lost=s.log.filter(h=>h.actor===actor&&h.round===2).reduce((a,h)=>a+h.loss,0);
     carried[actor]=ids.slice(0,n);
     recovered[actor]=ids.slice(n,n+lost);
     home.push(...ids.slice(n+lost));
   }
   const stolen=[...carried.llamp,...carried.bunyol], rescued=[...recovered.llamp,...recovered.bunyol];
   return {home,carried,recovered,stolen,rescued,saved:IDS.filter(id=>!stolen.includes(id))};
 }
 function dropped(s,hit){return hit?.round===2?owner[hit.actor].slice(s.actors[hit.actor].loot,s.actors[hit.actor].loot+hit.loss):[]}
 const api={IDS,view,dropped};if(typeof module!=='undefined')module.exports=api;else root.NadalGifts=api;
})(typeof window==='undefined'?globalThis:window);
