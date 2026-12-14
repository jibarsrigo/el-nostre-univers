/* PONT02E J02. Same continuous segment collision strategy as R5; polygons derived from actual art. */
(function(root){
const G=typeof module!=='undefined'?require('./geometria.json'):root.JardiGeometry;
const {W,H,P,paths,regions,holes}=G;
const xy=k=>({x:P[k][0],y:P[k][1]});const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const adj=new Map(Object.keys(P).map(k=>[k,[]]));
for(const path of paths)for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],w=dist(xy(a),xy(b));adj.get(a).push({to:b,w});adj.get(b).push({to:a,w})}
function inside(p,poly){let ok=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>p.y)!=(yj>p.y)&&p.x<(xj-xi)*(p.y-yi)/(yj-yi)+xi)ok=!ok}return ok}
function status(p){return Number.isFinite(p.x)&&Number.isFinite(p.y)&&Object.values(regions).some(poly=>inside(p,poly))&&!holes.some(poly=>inside(p,poly))?'ok':'blocked'}
function route(from,to){const costs=new Map([[from,0]]),prev=new Map([[from,null]]),todo=new Set(Object.keys(P));while(todo.size){let k=null,best=Infinity;for(const x of todo){const c=costs.get(x)??Infinity;if(c<best){best=c;k=x}}if(k===null)break;if(k===to){const list=[];for(let a=k;a!==null;a=prev.get(a))list.push(a);return list.reverse()}todo.delete(k);for(const {to,w} of adj.get(k)||[]){const d=best+w;if(d<(costs.get(to)??Infinity)){costs.set(to,d);prev.set(to,k)}}}return []}
function session(){return {p:xy('start'),trace:[xy('start')],dir:1,gift:false,done:false,blocked:''}}
const near=(s,k,r=26)=>dist(s.p,xy(k))<=r;
const flowerTarget={x:552,y:511};const nearFlower=s=>dist(s.p,flowerTarget)<=54;
function collect(s){if(s.done||s.gift||!nearFlower(s))return false;s.gift=true;return true}
function step(s,target){if(s.done||!Number.isFinite(target.x)||!Number.isFinite(target.y))return{blocked:'',done:s.done};const start={...s.p};const n=Math.max(1,Math.ceil(dist(start,target)/1.5));let blocked='';for(let i=1;i<=n;i++){const p={x:start.x+(target.x-start.x)*i/n,y:start.y+(target.y-start.y)*i/n};if(status(p)!=='ok'){blocked='edge';break}if(Math.abs(p.x-s.p.x)>.65)s.dir=p.x>s.p.x?1:-1;s.p=p;if(dist(p,s.trace[s.trace.length-1])>=2)s.trace.push(p);if(s.trace.length>2000)s.trace.splice(0,400);if(near(s,'goal',17)&&s.gift){s.done=true;break}}s.blocked=blocked;return{blocked,done:s.done}}
function clearSegment(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/1.5));for(let i=0;i<=n;i++)if(status({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n})!=='ok')return false;return true}
function hint(s){const c=Object.keys(P).map(k=>[k,xy(k)]).filter(([,p])=>dist(p,s.p)<230&&clearSegment(s.p,p)).sort((a,b)=>dist(a[1],s.p)-dist(b[1],s.p));for(const [k] of c){const r=route(k,s.gift?'goal':'acorn');if(r.length)return [s.p,...r.slice(0,5).map(xy)]}return []}
const api={W,H,P,paths,regions,holes,adj,xy,dist,status,route,session,step,near,nearFlower,flowerTarget,collect,clearSegment,hint};if(typeof module!=='undefined')module.exports=api;else root.Pont=api;
})(typeof window!=='undefined'?window:globalThis);
