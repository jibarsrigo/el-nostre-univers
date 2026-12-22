'use strict';
// Cada tram té dues direccions. Les pistes i les col·lisions consulten el mateix graf.
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function roads(level,flags){
  const vertices=new Map(),edges=[];
  function vertex(v){
    const xy=typeof v==='string'?level.points[v]:v;
    if(!vertices.has(String(xy)))vertices.set(String(xy),{xy,links:[]});
    return vertices.get(String(xy));
  }
  for(const path of level.paths){
    let last=null;
    const lock=String(path.at(-1));
    if(lock.startsWith('?')&&!flags[lock.slice(1)])continue;
    for(const v of path){
      if(String(v).startsWith('?'))break;
      const node=vertex(v);
      if(last){
        last.links.push(node);node.links.push(last);
        edges.push([last,node]);
      }
      last=node;
    }
  }
  function snap(point,from,max=Infinity){
    let best=null,delta=Infinity;
    for(const [a,b] of edges){
      const [x,y]=a.xy,u=b.xy[0]-x,v=b.xy[1]-y;
      const t=((point[0]-x)*u+(point[1]-y)*v)/(u*u+v*v);
      const q=between(a.xy,b.xy,Math.max(0,Math.min(1,t)));
      const d=distance(point,q);
      if(d<delta&&(!from||distance(from,q)<=max)){
        delta=d;best={q,a,b,d};
      }
    }
    return best;
  }
  function pathTo(p,goal){
    const here=snap(p),end=vertices.get(String(goal));
    if(!here||!end||here.d>2)return [];
    const queue=[here.a,here.b],cost=new Map(queue.map(n=>[n,distance(p,n.xy)])),parent=new Map();
    while(queue.length){
      queue.sort((a,b)=>cost.get(a)-cost.get(b));
      const top=queue.shift();
      if(top===end){
        const path=[];
        for(let v=end;v;v=parent.get(v))path.unshift(v.xy);
        return [p,...path];
      }
      for(const next of top.links){
        const via=cost.get(top)+distance(top.xy,next.xy);
        if(via<(cost.get(next)??Infinity)){
          cost.set(next,via);parent.set(next,top);
          if(!queue.includes(next))queue.push(next);
        }
      }
    }
    return [];
  }
  // Seguir el dit amb marge lateral, sense saltar entre trams en un gest ràpid.
  function follow(start,target){
    let p=start;
    const n=Math.ceil(distance(start,target)/1.4);
    for(let i=1;i<=n;i++){
      const q=snap(between(start,target,i/n),p,4);
      if(!q||q.d>19)break;
      p=q.q;
    }
    return p;
  }
  return {follow,pathTo};
}
