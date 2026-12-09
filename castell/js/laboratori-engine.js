/* Pure quantity and session logic — shared by game and Node checks. */
(function(root){
 'use strict';
 const data=typeof module==='object'&&module.exports?require('./laboratori-data.js'):root.CPData;
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const valid=a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=data.maxEach)&&sum(a)<=data.maxTotal;
 const adjust=(a,i,delta)=>{if(!valid(a)||!Number.isInteger(i)||i<0||i>3||![1,-1].includes(delta))return a;const b=a.slice();b[i]+=delta;return valid(b)?b:a;};
 const difference=(a,goal)=>goal.map((n,i)=>n-a[i]);
 const correct=(a,goal)=>valid(a)&&valid(goal)&&difference(a,goal).every(n=>n===0);
 const effects=a=>valid(a)?a.flatMap((n,i)=>n?[{id:data.ingredients[i].id,dose:n}]:[]):[];
 function cleanSaved(raw){try{const v=JSON.parse(raw||'null');if(v?.version===1&&Array.isArray(v.discovered))return [...new Set(v.discovered.filter(id=>data.recipes.some(r=>r.id===id)))];}catch{}return [];}
 function initial(recipe){return {recipe,phase:recipe?'story':'dose',amounts:recipe?recipe.seed.slice():[0,0,0,0],outcome:null};}
 function action(state,event){
  const {phase,recipe,amounts}=state;
  if(event.type==='start'&&phase==='story')return {...state,phase:'dose'};
  if(event.type==='adjust'&&phase==='dose'){const next=adjust(amounts,event.index,event.delta);return next===amounts?state:{...state,amounts:next,outcome:null};}
  if(event.type==='reset'&&phase==='dose')return {...state,amounts:[0,0,0,0],outcome:null};
  if(event.type==='mix'&&phase==='dose'&&sum(amounts)>0){return {...state,phase:'mixing',outcome:recipe?correct(amounts,recipe.goal)?'ready':'adjust':'free'};}
  if(event.type==='reveal'&&phase==='mixing')return {...state,phase:state.outcome==='ready'?'apply':state.outcome==='adjust'?'feedback':'result'};
  if(event.type==='adjustAgain'&&phase==='feedback')return {...state,phase:'dose',outcome:null};
  if(event.type==='apply'&&phase==='apply')return {...state,phase:'result'};
  if(event.type==='retry'&&phase==='result')return initial(recipe);
  return state;
 }
 const api=Object.freeze({sum,valid,adjust,difference,correct,effects,cleanSaved,initial,action});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.CPEngine=api;
})(typeof globalThis==='object'?globalThis:this);
