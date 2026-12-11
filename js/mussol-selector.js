(function(){
'use strict';
// MUSSOL00E: núcleo puro aislado. No integra DOM ni escribe localStorage.
const targets={C:.50,S:.15,M:.10,H:.10,E:.05,K:.05,X:.05};
const opening={L:['L15','L09','L03','L01','L08','L19'],I:['I01','I07','I14','I09','I11','I03']};
const headers={C:'SABIES QUE...?',S:"NO T'HO CREURÀS!",M:'HI HA UNA COSA MOLT ESTRANYA...',H:'ET CONTARÉ UNA COSA BEN GRACIOSA!',E:'VOLS DESCOBRIR UNA COSA?',K:"AL CASTELL M'HAN CONTAT QUE...",X:'TENC UNA SORPRESA PER A TU!'};
const list=x=>Array.isArray(x)?[...new Set(x.filter(y=>typeof y==='string'&&/^[LI]\d+$/.test(y)))]:[];
function normalize(raw){let x=raw;if(typeof x==='string'){try{x=JSON.parse(x)}catch{x={}}}if(!x||typeof x!=='object')x={};const seen=list(x.seen);const s={version:1,seen,favorites:list(x.favorites).filter(i=>seen.includes(i)),world:{}};for(const w of ['L','I']){const a=x.world?.[w]||{};s.world[w]={last:typeof a.last==='string'&&a.last.startsWith(w)?a.last:null,topic:typeof a.topic==='string'?a.topic:null,repeated:list(a.repeated).filter(i=>i.startsWith(w)),counts:Object.fromEntries(Object.keys(targets).map(t=>[t,Number.isSafeInteger(a.counts?.[t])&&a.counts[t]>=0?a.counts[t]:0]))};}return s}
function present(f,castle){const kind=f.kind||'fact';const headline=kind==='riddle'?'UNA ENDEVINALLA!':kind==='imagination'?'IMAGINAM UNA HISTÒRIA?':f.type==='K'&&!castle?'TENC UN SECRET PER A TU!':headers[f.type];return {id:f.id,topic:f.topic,type:f.type,kind,headline,text:f.text,more:f.more,revealLabel:f.revealLabel||'EN VULL SABER MÉS!'}}
function next(catalog,raw,w,{allowCandidates=false,castle=false,random=Math.random}={}){if(!['L','I'].includes(w))throw new Error('world');const state=normalize(raw);const pool=catalog.filter(f=>f.id.startsWith(w)&&(f.status==='approved'||(allowCandidates&&f.status==='candidate')));if(!pool.length)return {card:null,state};const a=state.world[w];let eligible=pool.filter(f=>!state.seen.includes(f.id));const fresh=eligible.length>0;let pick;if(fresh){pick=opening[w].map(id=>eligible.find(f=>f.id===id)).find(Boolean)}else{eligible=pool.filter(f=>!a.repeated.includes(f.id));if(!eligible.length){a.repeated=[];eligible=pool.slice();}}
if(!pick){const notLast=eligible.filter(f=>f.id!==a.last);if(notLast.length)eligible=notLast;const other=eligible.filter(f=>f.topic!==a.topic);if(other.length)eligible=other;const total=Object.values(a.counts).reduce((n,x)=>n+x,0);const deficit=f=>targets[f.type]*(total+1)-a.counts[f.type];const best=Math.max(...eligible.map(deficit));const tied=eligible.filter(f=>Math.abs(deficit(f)-best)<1e-9);const r=Number(random());pick=tied[Math.min(tied.length-1,Math.max(0,Math.floor((Number.isFinite(r)?r:0)*tied.length)))];}
if(fresh)state.seen.push(pick.id);else a.repeated.push(pick.id);a.last=pick.id;a.topic=pick.topic;a.counts[pick.type]++;return {card:present(pick,castle),state,fresh}}
function favorite(raw,id,enabled){const s=normalize(raw);if(!s.seen.includes(id))return s;s.favorites=s.favorites.filter(x=>x!==id);if(enabled)s.favorites.push(id);return s}
window.MussolSelector={normalize,next,favorite,present};

})();
