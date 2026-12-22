/* El Laboratori Màgic — content only, v1. All materials are imaginary. */
(function(root){
 'use strict';
 const ingredients=[
 {id:'ploma',name:'PLOMES DE NÚVOL',one:'PLOMA',many:'PLOMES',icon:'🪶',color:'#b8d5fa',effect:'VOLEN'},
 {id:'gota',name:'GOTES DE ROSADA',one:'GOTA',many:'GOTES',icon:'💧',color:'#67bfe0',effect:'BOMBOLLES'},
 {id:'bolet',name:'BOLETS DE LLUNA',one:'BOLET',many:'BOLETS',icon:'🍄',color:'#e4a0ce',effect:'BOTS'},
 {id:'estrella',name:'ESTRELLES DE LLUM',one:'ESTRELLA',many:'ESTRELLES',icon:'⭐',color:'#ffe098',effect:'LLUM'}
 ];
 const recipes=[
 {id:'nuvol',name:'EL NÚVOL JUGANER',icon:'☁️',goal:[2,1,0,0],seed:[0,0,0,0],story:'AQUEST NÚVOL NO SAP VOLAR!',ask:'PODEM AJUDAR-LO?',result:'MIRA COM VOLA EL NÚVOL!',effect:'float',target:'nuvol'},
 {id:'bolet',name:'EL BOLET BALLARÍ',icon:'🍄',goal:[0,0,3,1],seed:[0,0,0,0],story:'EL BOLET VOL BALLAR, PERÒ NO SAP COM!',ask:'PREPARAM UNA POCIÓ?',result:'MIRA QUINS BOTS FA!',effect:'bounce',target:'bolet'},
 {id:'tetera',name:'LA TETERA DE BOMBOLLES',icon:'🫖',goal:[0,4,0,0],seed:[0,2,0,0],story:'LA TETERA NOMÉS FA DUES BOMBOLLES!',ask:'LI FALTEN GOTES!',result:'QUANTES BOMBOLLES!',effect:'bubbles',target:'tetera'},
 {id:'paraigues',name:'EL PARAIGÜES CAPGIRAT',icon:'☂️',goal:[1,0,2,0],seed:[1,0,4,0],story:'OH! EL PARAIGÜES ESTÀ CAPGIRAT!',ask:'HI HA MASSA BOLETS A LA SAFATA!',result:'ARA JA VOL AIXÍ COM TOCA!',effect:'turn',target:'paraigues'},
 {id:'fanalet',name:'EL FANALET DE PAPER',icon:'🏮',goal:[0,0,0,5],seed:[0,0,0,2],story:'EL FANALET NO FA PROU LLUM!',ask:'LI FALTEN ESTRELLES!',result:'QUINA LLUM MÉS POLIDA!',effect:'glow',target:'fanalet'},
 {id:'peix',name:'EL PEIX DE NÚVOL',icon:'🐟',goal:[2,2,0,0],seed:[0,2,1,0],story:'EL PEIX VOL NEDAR PEL CEL!',ask:'AVUI NO NECESSITAM CAP BOLET!',result:'MIRA COM NEDA PER L’AIRE!',effect:'swim',target:'peix'}
 ];
 const freeze=x=>Object.freeze(x);
 const data=freeze({ingredients:freeze(ingredients.map(freeze)),recipes:freeze(recipes.map(r=>freeze({...r,goal:freeze(r.goal),seed:freeze(r.seed)}))),maxEach:5,maxTotal:8,key:'nostre-castell-pocions-v1'});
 if(typeof module==='object'&&module.exports)module.exports=data;else root.CPData=data;
})(typeof globalThis==='object'?globalThis:this);
