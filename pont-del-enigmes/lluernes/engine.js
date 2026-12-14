(function(root){'use strict';const G=typeof module==='object'?require('./geometria.json'):root.CanviaGeometry;
const {W,H,pivot,ratio,arm,points,edges,regions}=G;const xy=k=>({x:points[k][0],y:points[k][1]});const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function inside(p,poly){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [x,y]=poly[i],[u,v]=poly[j];if((y>p.y)!=(v>p.y)&&p.x<(u-x)*(p.y-y)/(v-y)+x)ok=!ok}return ok}
function fixed(p){return Object.values(regions).some(poly=>inside(p,poly))}
const angle=o=>o==='north'?-Math.PI/2:0;
function onArm(p,o){const a=angle(o),dx=p.x-pivot[0],dy=(p.y-pivot[1])/ratio;const u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a);return u>=arm.inner&&u<=arm.outer&&Math.abs(v)<=arm.halfWidth}
function pass(p,o){return Number.isFinite(p.x)&&Number.isFinite(p.y)&&(fixed(p)||onArm(p,o))}
function clear(a,b,o){let n=Math.max(1,Math.ceil(dist(a,b)/1.5));for(let i=0;i<=n;i++)if(!pass({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n},o))return false;return true}
function session(){return{p:xy('start'),orientation:'north',moving:false,dir:1,gift:false,done:false,rotations:0}}
function canTurn(s){return !s.done&&!s.moving&&inside(s.p,regions.island)&&dist(s.p,xy('center'))<=86}
function beginTurn(s){if(!canTurn(s))return false;s.moving=true;return true}
function endTurn(s){if(!s.moving)return false;s.orientation=s.orientation==='north'?'east':'north';s.moving=false;s.rotations++;return true}
function collect(s){if(s.done||s.moving||s.gift||dist(s.p,xy('flower'))>48)return false;s.gift=true;return true}
function step(s,t){if(s.moving||s.done||!Number.isFinite(t.x)||!Number.isFinite(t.y))return{blocked:true,done:s.done};const a={...s.p};const n=Math.max(1,Math.ceil(dist(a,t)/1.5));let blocked=false;for(let i=1;i<=n;i++){const p={x:a.x+(t.x-a.x)*i/n,y:a.y+(t.y-a.y)*i/n};if(!pass(p,s.orientation)){blocked=true;break}if(Math.abs(p.x-s.p.x)>.6)s.dir=p.x>s.p.x?1:-1;s.p=p;if(dist(p,xy('goal'))<=22){s.done=true;break}}return{blocked,done:s.done}}
function route(from,to,o){const q=[[from]],seen=new Set([from]);while(q.length){const r=q.shift(),k=r.at(-1);if(k===to)return r;for(const [a,b,state] of edges){if(state&&state!==o)continue;const n=a===k?b:b===k?a:null;if(n&&!seen.has(n)){seen.add(n);q.push([...r,n])}}}return []}
function hint(s){let target=s.orientation==='east'?'goal':'center';const near=Object.keys(points).filter(k=>clear(s.p,xy(k),s.orientation)).sort((a,b)=>dist(s.p,xy(a))-dist(s.p,xy(b)));for(const k of near){const r=route(k,target,s.orientation);if(r.length)return[s.p,...r.slice(0,5).map(xy)]}return[]}
const api={G,xy,dist,inside,fixed,onArm,pass,clear,session,canTurn,beginTurn,endTurn,collect,step,route,hint};if(typeof module==='object')module.exports=api;else root.Canvia=api;})(typeof window==='undefined'?globalThis:window);
