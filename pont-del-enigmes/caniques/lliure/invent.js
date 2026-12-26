'use strict';
(()=>{
const I=Invent,{W,H,X,Y,xy,box,kind,ports,key,initial}=I;
const fresh=copy=>({version:1,row:2,tiles:[],copy:copy||null});
let source;
try{source=structuredClone(parent.obreInvent)}catch{}
const entry=source?.last;
const lastCopy=layout(entry?.n,entry?.cfg)?entry:{n:1,cfg:{side:'A'}};
let model=fresh(),run,net,history=[],group=0,pick=null,gesture=null,focus=-1,removeMode=false;
let zoomed=false,busy=false,working=false,inside=false,auto=false,openCount=0;
let waiting=false;
let dirtyDraft=false,unsaved=false,savedBody=null,needsFrame=true,help=null,lastMiss=null;
const album=$('library'),machine=$('machine'),rack=$('rack'),drawer=[...$('drawers').children];
const baseLayer=document.createElement('canvas');
baseLayer.width=stage.width;baseLayer.height=stage.height;
function say(msg,warn=false){
 $('mission-text').textContent=msg;
 $('mission').classList.toggle('warn',warn);
}
function defaultText(){
 if(zoomed&&model.copy?.n>=13)return 'TRIA UN TRAM I CANVIA EL CAMÍ.';
 if(model.copy)return 'TOCA LA CANICA I ALLARGA EL CIRCUIT!';
 if(!model.tiles.length)return 'TRIA UNA PEÇA I TOCA LA LLUMETA.';
 return 'TOCA LA CANICA PER PROVAR-HO!';
}
function point(e){
 const q=stage.getBoundingClientRect();
 return [(e.clientX-q.left)*1280/q.width,(e.clientY-q.top)*720/q.height];
}
function slotAt(pt,m=model){
 return m.tiles.findIndex(p=>{
  const [x,y,w,h]=box(p);return pt[0]>=x&&pt[0]<x+w&&pt[1]>=y&&pt[1]<y+h;
 });
}
function frameBox(x,y,w,h,fill,edge,width=2){
 c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,15));c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function ground(m){
 c.drawImage(art['l-invent'],0,0,1280,720);
 // Els puntals comparteixen la base dels trams. Cap unió depèn dels píxels de la pintura.
 const post=new Map();
 for(const p of m.tiles){
  const [x,y,w,h]=box(p);
  const a=kind(p);
  const px=x+w/2;
  let py=y+h/2+17;
  if(p.k==='curve')py=y+h-37;
  if(p.k==='wheel')py=y+h/2;
  if(!post.has(px)||post.get(px)>py)post.set(px,py);
 }
 for(const [x,y] of post){
  if(y<467){alpha(.79,()=>pillar(x,y,485));pic('06-ones',x,487,75,13)}
 }
 for(const p of m.tiles)I.local(p,()=>I.drawTrack(p));
 const [x,y]=xy(...initial(m));
 if(m.copy){
  base(x-3,y+42,62);
  pic('06-barrera',x-11,y+10,46,16);
 }else{
  pillar(x,y+15,484);pic('06-ones',x,487,85,12);
 }
 cup(x,y,78);
}
function fixed(){
 c=baseLayer.getContext('2d');c.setTransform(S,0,0,S,0,0);
 ground(model);c=ctx;
}
function figures(m,r){
 for(const p of m.tiles){
  const fired=r?.active.get(p);
  I.local(p,()=>I.machineArt(p,fired===undefined?-1:r.time-fired,r?.progress.get(p)||0));
 }
}
function orb(x,y,spin=0,size=45){
 disc(x,y+4,size/2+1,'#29172980');
 pic('01-vein',x,y,size,size,spin);pic('01-shine',x,y,size);
}
function thumb(m,copyImg,blank=false){
 const t=document.createElement('canvas');t.width=320;t.height=180;
 const prev=c;c=t.getContext('2d');c.scale(.25,.25);
 // Ampliam el banc útil i conservam l'escena en les miniatures.
 try{
  ground(m);figures(m);
  if(copyImg)c.drawImage(copyImg,27,110,678,381);
  orb(...xy(...initial(m)));
  if(blank){
   c.fillStyle='#06363534';c.fillRect(0,0,1280,720);
   light(640,354,254,'#fff6b8');
   pic('ui-boto-circular-daurat',640,354,253);
   for(const w of [46,32]){
    path('M575 354H705M640 289V419',w===46?'#8f4210':'#fffee2',w);
   }
  }
 }finally{c=prev}
 return t.toDataURL('image/webp',.81);
}
function drawTarget(p,lively=false){
 const [x,y,w,h]=box(p);
 frameBox(x+4,y+3,w-8,h-6,'#fef59e39','#fff199',3);
 alpha(lively?.88:.51,()=>I.local(p,()=>{I.drawTrack(p);I.machineArt(p)}));
}
function pin(port,bright=true){
 const [x,y]=xy(...port);
 if(bright)glow(x,y,21+(reduced.matches?0:Math.sin(clock*4)*2));
 disc(x,y,bright?9:5,bright?'#fffbdc':'#ffe6a590','#a86924',1.8);
 if(bright)flecha(x+port[2]*24,y,port[2]<0?Math.PI:0,.68);
}
function matchesFor(tool,port,arm){
 const k=tool.k,a=I.kinds[k],d=port[2];
 return {k,x:port[0]-(d<0?a.w:0),y:port[1]-arm.from,d,v:tool.v||0};
}
function targets(tool){
 const arr=[],list=model.tiles.filter((_,i)=>i!==tool.from);
 const loose=I.network({...model,tiles:list}).loose;
 for(const z of loose){
  for(const arm of I.kinds[tool.k].paths){
   const p=matchesFor(tool,z,arm);
   if(I.fits(list,p,model.copy?7:0)&&!arr.some(a=>a.x===p.x&&a.y===p.y&&a.d===p.d))arr.push(p);
  }
 }
 return arr;
}
function renderBoard(){
 c=ctx;c.setTransform(S,0,0,S,0,0);
 c.drawImage(baseLayer,0,0,1280,720);
 // Les ranures només es veuen mentre la nina cerca on posar una peça.
 if(pick&&!inside){
  for(let i=model.copy?7:0;i<I.cols;i++)for(let j=0;j<I.rows;j++){
   const [x,y]=xy(i,j);
   if(slotAt([x+W/2,y])===-1){
    disc(x+W/2,y,4,'#ffe6a885','#7e431f88',1.3);
   }
  }
  for(const p of pick.targets)drawTarget(p);
 }
 if(focus>=0){
  const [x,y,w,h]=box(model.tiles[focus]);
  frameBox(x+3,y+3,w-6,h-6,'#ffe1902c','#fff290',3);
 }
 figures(model,run);
 if(run.phase==='ready'){
  for(const p of model.tiles){
   const connected=ports(p).some(q=>q.on&&net.ends.some(z=>key(z)===key(q.in)));
   if(!connected||p===model.tiles[focus]){
    const [x,y]=xy(...ports(p).find(q=>q.on).in);
    disc(x+p.d*22,y+10,13,'#713613','#ffd580',1.8);
    flecha(x+p.d*22,y+10,p.d<0?Math.PI:0,.65);
   }
  }
 }
 const [x,y]=xy(...initial(model));
 const b=run.b;
 if(run.phase==='ready'){
  if(!pick&&!inside){
   glow(x,y,32+(reduced.matches?0:Math.sin(clock*3)*2));
   for(const port of net.loose)if(key(port)!==key(initial(model)))pin(port);
   if(!model.tiles.length){
    const target=[x+W*.65,y];glow(...target,23);flecha(...target,0);
   }
  }
  orb(x,y,0,model.copy?41:46);
  cup(x,y,78,true);
 }else if(b.mode!=='fall'||b.y<=506){
  const piece=run.part?.p,phase=run.progress.get(piece);
  const carry=piece?.k==='wheel'&&b.mode==='run'&&phase!==undefined&&phase<1;
  if(carry){
   const [wx,wy,size]=I.wheelBall(piece,b,phase);
   orb(wx,wy,b.spin,size);I.wheelFront(piece,phase);
  }else{
   if(b.trail.length>2)path('M'+b.trail.join('L'),'#fffddf98',4);
   orb(b.x,b.y,b.spin,39);
  }
  if(piece?.k==='cup')cup(b.x,b.y,85,true);
 }else pic('06-ones',b.x,496,126,29);
 if(run.phase==='go'&&run.part?.p.k==='cross'&&run.part.i===0&&Math.abs(run.travel.x-98)<38)
  I.local(run.part.p,()=>track(kind(run.part.p).curves[1]));
 if(lastMiss&&!pick&&!inside&&run.phase!=='go'){
  const [mx,my]=lastMiss;
  path('M'+mx+' '+my+'v'+(492-my),'#ffdf95',4,[6,9]);glow(mx,my,25);
 }
 if(help){
  const [u,v]=help;glow(u,v,36);
  if(!reduced.matches)flecha(u,v-46+Math.sin(clock*5)*5,Math.PI/2,.84);
 }
 if(gesture?.moved&&gesture.ball){
  const [bx,by]=gesture.now;orb(bx,by);glow(bx,by,31);
 }else if(gesture?.moved&&gesture.tool){
  const z=gesture.candidate;
  if(z)drawTarget(z,true);
  else{
   const a=I.kinds[gesture.tool.k],q=gesture.now;
   alpha(.78,()=>{c.save();c.translate(q[0],q[1]-30);c.scale(.72,.72);c.translate(-a.w*W/2,-(a.h-1)*H/2);I.drawTrack(gesture.tool);I.machineArt(gesture.tool);c.restore()});
  }
 }
}
function sync(){
 $('frame').classList.toggle('trams',model.copy?.n>=13);
 $('frame').classList.toggle('sis-trams',model.copy?.n>=19);
 const blocked=inside||run?.phase==='go'||busy;
 $('undo').disabled=!history.length||busy;
 $('remove').disabled=blocked||!model.tiles.length;
 $('remove').setAttribute('aria-pressed',String(removeMode));
 $('flip').disabled=blocked||(!pick&&focus<0);
 $('flip').setAttribute('aria-pressed',String(pick?.d===-1));
 $('save').disabled=busy||!model.tiles.length&&!model.copy;
 $('retry').disabled=busy;
 $('hint').disabled=busy;
 $('book').disabled=busy;
 $('zoom').hidden=!model.copy||busy;
 for(const a of rack.children)a.setAttribute('aria-pressed',String(pick?.k===a.dataset.k&&pick?.from===-1));
 needsFrame=true;
}
function cleanChoice(){$('flip').classList.remove('showme');pick=null;focus=-1;removeMode=false;help=null}
function choose(k,from=-1){
 cleanChoice();
 const p=from>=0?model.tiles[from]:{k,d:1,v:0};
 focus=from;
 pick={...p,from};pick.targets=targets(pick);
 say(from>=0?'MOU LA PEÇA O TORNA-LA AL CALAIX.':pick.targets.length?'TOCA UNA LLUMETA O UN ESPAI LLIURE.':'TRIA UN ESPAI LLIURE.');
 sync();
}
function resetBall(){
 run=I.roller(model);net=I.network(model);lastMiss=null;help=null;last=0;acc=0;
}
function stop(clear=true){
 cancelHand();Pont.atura();inside=false;auto=false;
 if(clear)Maquina.reset();
 cleanChoice();resetBall();sync();
}
const writeFail='NO S’HA POGUT DESAR. EL CIRCUIT ENCARA ÉS AQUÍ.';
function storeDraft(){
 if(!dirtyDraft)return true;
 let ok=false;
 try{ok=Invents.write(model,thumb(model,Maquina.preview()),false)}catch{}
 unsaved=!ok;dirtyDraft=!ok;
 if(!ok)say(writeFail,true);else $('back').removeAttribute('data-warn');
 return ok;
}
async function settled(fn){
 if(waiting||closed)return;
 waiting=true;
 try{await Maquina.readyPicture()}catch{}finally{waiting=false}
 if(!closed)fn();
}
function update(next,undo=false,fromChild=false){
 if(JSON.stringify(next)===JSON.stringify(model))return false;
 if(!undo)history.push(structuredClone(model));
 const restore=next.copy&&!fromChild&&JSON.stringify(model.copy)!==JSON.stringify(next.copy);
 model=next;$('back').removeAttribute('data-warn');
 if(restore)Maquina.restore(model.copy.cfg)?.then(()=>{if(dirtyDraft)storeDraft()});
 stop(!fromChild&&!restore);fixed();say(defaultText());dirtyDraft=true;savedBody=null;
 storeDraft();sync();return true;
}
function edit(fn){
 const m=structuredClone(model);
 fn(m);
 if(!Invents.checked(m))return;
 if(update(m))Pont.so('snap');
}
function tip(){
 if(inside){if(model.copy?.n<13)Maquina.hint();return}
 if(zoomed){
  Maquina.hint();
  if(model.copy?.n>=13){
   const text=machine.querySelector('iframe')?.contentDocument?.getElementById('mission-text');
   if(text?.textContent)say(text.textContent);
  }
  return;
 }
 if(run.phase==='go')return;
 if(lastMiss&&!help){help=lastMiss;say('LA CANICA HA CAIGUT AQUÍ.');needsFrame=true;return}
 // Una sortida ocupada per una peça girada no és una unió.
 for(const z of net.loose){
  const [u,v]=xy(...z),i=slotAt([u+z[2]*W/2,v]);
  if(i<0)continue;
  const p=model.tiles[i],mirror={...p,d:-p.d};
  const turn=ports(mirror).some(arm=>arm.on&&key(arm.in)===key(z));
  choose(p.k,i);
  const [x,y,w,h]=box(p);help=[x+w/2,y+h/2];
  if(turn){
   $('flip').classList.add('showme');
   say('GIRA AQUESTA PEÇA AMB LES DUES FLETXES.');
  }else say('MOU AQUESTA PEÇA. NO HI ENCAIXA.');
  return;
 }
 if(pick?.targets.length){
  const [x,y,w,h]=box(pick.targets[0]);help=[x+w/2,y+h/2];say('AQUÍ HI ENCAIXA!');return;
 }
 if(model.copy&&!help){if(model.copy.n<13)Maquina.hint();help=xy(...initial(model));say('PROVA LA MÀQUINA. DESPRÉS SORTIRÀ LA CANICA!');return}
 for(const k of ['wood','curve','wheel','spring','cup']){
  const p=targets({k,from:-1})[0];
  if(p){
   showRack(I.kind(p).group);choose(k);
   const [x,y,w,h]=box(p);help=[x+w/2,y+h/2];
   say('HI POTS POSAR AQUESTA PEÇA.');return;
  }
 }
 help=xy(...initial(model));say('TOCA LA CANICA!');
}
function zoom(flag){
 zoomed=flag;$('frame').classList.toggle('large',flag);
 $('zoom').setAttribute('aria-label',flag?'Torna al circuit':'Amplia la màquina');
 if(model.copy?.n>=13){
  machine.querySelector('iframe')?.contentWindow?.netejaPista?.();help=null;
 }
 say(flag&&model.copy?.n<13?'CANVIA LES PECES I PROVA LA MÀQUINA.':defaultText());sync();
}
function shoot(){
 if(inside||run.phase==='go'||busy)return;
 stop(false);
 if(model.copy){auto=true;if(!Maquina.launch())auto=false;return}
 release();
}
function release(){
 if(zoomed)zoom(false);cleanChoice();resetBall();run.start();say('MIRA LA CANICA!');sync();
}
const copyEvents={
 start(){
  if(!working||busy)return;
  inside=true;cleanChoice();resetBall();Pont.atura();say('MIRA LA MÀQUINA!');sync();
 },
 next(){
  inside=false;
  if(auto)Maquina.launch();
  else{say('TOCA L’ALTRA CANICA!');sync()}
 },
 finish(ok){
  inside=false;auto=false;
  if(ok&&model.tiles.length)release();
  else if(ok){say('I SI ALLARGAM EL CIRCUIT?');sync()}
  else{say('PROVA DE CANVIAR UNA PEÇA.');sync()}
 },
 change(cfg){
  if(!working||busy||closed)return;
  const next=structuredClone(model);next.copy.cfg=cfg;
  if(Invents.checked(next))update(next,false,true);
 },
 preview(){
  if(!working||!model.copy||busy||savedBody||closed)return;
  dirtyDraft=true;storeDraft();
 }
};
function wrapUp(){
 if(run.phase==='fall'||run.phase==='stopped'){
  lastMiss=run.issue;
  say(run.phase==='fall'?'ON POSAM LA PEÇA SEGÜENT?':'LA CANICA S’HA ATURAT.');
 }else say('I SI CANVIAM EL CAMÍ?');
 sync();
}
function animate(t){
 if(closed||document.hidden)return;
 const elapsed=Math.min(.09,(t-(last||t))/1000);last=t;clock+=elapsed;
 if(working&&!busy&&album.hidden){
  if(run.phase!=='ready'){
   acc+=elapsed;
   while(acc>=dt){const before=run.phase;run.tick();acc-=dt;if(before!==run.phase)wrapUp()}
   if(run.phase==='go'&&run.b.mode==='run'){
    run.b.trail.push([run.b.x,run.b.y]);if(run.b.trail.length>7)run.b.trail.shift();
   }
   if(run.phase!=='go'&&run.time-run.end> (run.phase==='fall'?.78:2.55)){
    run=I.roller(model);needsFrame=true;
   }
  }
  if(needsFrame||run.phase!=='ready'||(!reduced.matches&&(!pick||help))){
   renderBoard();needsFrame=false;
  }
 }
 frame=requestAnimationFrame(animate);
}
function showRack(i){
 cleanChoice();group=i;
 drawer.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 rack.replaceChildren();
 for(const k of I.boxes[i]){
  const el=document.createElement('button'),pic=document.createElement('canvas');
  pic.width=168;pic.height=156;I.icon(pic,k);
  el.dataset.k=k;el.setAttribute('aria-label',I.kinds[k].label);
  el.append(pic);rack.append(el);
  el.onpointerdown=e=>begin(e,k);
  el.onclick=e=>{if(e.detail===0&&!busy&&!inside&&run.phase!=='go')choose(k)};
 }
 sync();
}
function cancelHand(){
 if(!gesture)return;
 const t=gesture;gesture=null;
 if(t.node.hasPointerCapture(t.id))t.node.releasePointerCapture(t.id);
 needsFrame=true;
}
function begin(e,k){
 if(!e.isPrimary||e.button!==0||gesture||busy||waiting||inside||!working||!album.hidden||zoomed||run.phase==='go')return;
 e.preventDefault();
 const pt=point(e),index=k?-1:slotAt(pt);
 const ball=!k&&dist(pt,xy(...initial(model)))<39;
 let tool=null;
 if(k)tool={from:-1,k,v:0,d:1};
 else if(!ball&&index>=0)tool={...model.tiles[index],from:index};
 else if(!ball&&pick)tool=pick;
 const node=e.currentTarget;
 gesture={node,id:e.pointerId,pt,now:pt,index,tool,k,ball,moved:false};
 node.setPointerCapture(e.pointerId);
}
function options(tool,pt){
 const [x,y]=pt;
 if(x<X-12||x>X+I.cols*W+12||y<Y-H/2||y>Y+3.5*H||model.copy&&x<X+7*W-10)return null;
 const a=I.kinds[tool.k],minCol=model.copy?7:0;
 const rest=model.tiles.filter((_,i)=>i!==tool.from);
 const hints=tool.targets||targets(tool);
 const scores=hints.map(p=>{
  const [u,v,w,h]=box(p);
  const dx=Math.abs(u+w/2-x),dy=Math.abs(v+h/2-y);
  return [p,Math.max(0,dx-w/2,dy-h/2),Math.hypot(dx,dy)];
 }).sort((a,b)=>a[1]-b[1]||a[2]-b[2]);
 if(scores.length&&scores[0][1]<11&&scores[0][0].d===(tool.manual?tool.d:scores[0][0].d))return scores[0][0];
 const p={k:tool.k,x:clamp(Math.round((x-X)/W-a.w/2),minCol,I.cols-a.w),
  y:clamp(Math.round((y-Y)/H-(a.h-1)/2),0,I.rows-a.h),d:tool.d,v:tool.v};
 return I.fits(rest,p,minCol)?p:null;
}
function moveHand(e){
 const g=gesture;
 if(!g||e.pointerId!==g.id)return;
 g.now=point(e);
 if(!g.moved&&dist(g.now,g.pt)>13){
  g.moved=true;
  if(g.tool){choose(g.tool.k,g.tool.from);g.tool=pick}
 }
 if(g.moved&&g.tool)g.candidate=options(g.tool,g.now);
 needsFrame=true;
}
function lay(tool,p){
 if(!p){say('AQUÍ NO HI CAP. PROVAM UN ALTRE LLOC?');sync();return}
 edit(m=>{
  if(tool.from>=0)m.tiles[tool.from]=p;
  else m.tiles.push(p);
 });
}
function removeAt(i){
 if(i<0)return;
 edit(m=>m.tiles.splice(i,1));
}
function endHand(e){
 if(!gesture||gesture.id!==e.pointerId)return;
 moveHand(e);
 const g=gesture;cancelHand();
 if(g.moved){
  if(g.ball&&!model.copy){
   const [x,y]=g.now;
   if(x<0||x>1280||y<99||y>507)return;
   edit(m=>m.row=clamp(Math.round((y-Y)/H),0,3));
  }else if(g.tool){
   if(g.candidate)lay(g.tool,g.candidate);
   else{cleanChoice();say(defaultText());sync()}
  }
  return;
 }
 if(g.k){if(pick?.k===g.k&&pick.from===-1){cleanChoice();say(defaultText());sync()}else choose(g.k);return}
 const i=g.index;
 if(g.ball){settled(shoot);return}
 if(removeMode){if(i>=0)removeAt(i);return}
 if(i>=0){
  const cur=model.tiles[i];
  if(cur.k==='fork'||cur.k==='lever'){
   edit(m=>m.tiles[i].v=1-cur.v);choose('fork',i);say(cur.k==='fork'?'ARA LA CANICA ANIRÀ PER L’ALTRE CAMÍ.':cur.v?'ARA ANIRÀ MÉS RÀPID!':'ARA ANIRÀ MÉS A POC A POC.');return;
  }
  if(focus===i){cleanChoice();say(defaultText());sync();return}
  choose(cur.k,i);return;
 }
 if(pick)lay(pick,options(pick,g.now));
 else say('TRIA UNA PEÇA DEL CALAIX.');
}
stage.onpointerdown=e=>begin(e,null);
$('frame').addEventListener('pointermove',moveHand);
$('frame').addEventListener('pointerup',endHand);
for(const ev of ['pointercancel','lostpointercapture'])$('frame').addEventListener(ev,e=>{if(gesture?.id===e.pointerId)cancelHand()});
for(const ev of ['blur','resize'])window.addEventListener(ev,cancelHand);
// Android pot suprimir el clic de compatibilitat tot just després d'un arrossegament.
drawer.forEach((b,i)=>{
 let pointer;
 function openDrawer(){
  if(!gesture&&!busy&&!inside&&run.phase!=='go'){
   showRack(i);say('TRIA UNA PEÇA I TOCA LA LLUMETA.');
  }
 }
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||gesture)return;
  pointer=e.pointerId;b.setPointerCapture(pointer);
 };
 b.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  pointer=null;
  const r=b.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)openDrawer();
 };
 b.onpointercancel=b.onlostpointercapture=()=>{pointer=null};
 b.onclick=e=>{if(e.detail===0)openDrawer()};
});
document.addEventListener('pointerdown',e=>{
 if(!$('back').contains(e.target))$('back').removeAttribute('data-warn');
},true);
$('flip').onclick=()=>{
 if(!pick||gesture)return;
 if(focus>=0)edit(m=>m.tiles[focus].d*=-1);
 else{pick.manual=true;pick.d*=-1;pick.targets=targets(pick).filter(p=>p.d===pick.d);say('TRIA ON VA AQUESTA PEÇA.');sync()}
};
$('remove').onclick=()=>{
 if(gesture)return;
 if(focus>=0){removeAt(focus);return}
 const on=!removeMode;cleanChoice();removeMode=on;
 say(on?'TOCA LA PEÇA QUE VOLS LLEVAR.':defaultText());sync();
};
$('undo').onclick=()=>{
 if(!history.length||busy)return;
 update(history.pop(),true);Pont.so('cam');
};
$('hint').onclick=()=>{if(!gesture){tip();needsFrame=true}};
$('retry').onclick=()=>settled(()=>{stop();say(defaultText())});
$('zoom').onclick=()=>{if(!gesture)zoom(!zoomed)};
$('save').onclick=async()=>{
 if(gesture||busy||!working)return;
 const rev=openCount;
 try{
  const image=await Maquina.readyPicture();
  if(rev!==openCount||!working||closed||busy)return;
  const body=JSON.stringify(model);
  if(savedBody!==body){
   if(!Invents.write(model,thumb(model,image),true))throw new Error();
   savedBody=body;dirtyDraft=unsaved=false;$('back').removeAttribute('data-warn');
  }
  say('DESAT! EL TROBARÀS AL LLIBRE.');Pont.so('bell');
 }catch{say(writeFail,true)}
};
let pageOf=0,all=[];
function displayShelf(){
 const row=all.slice(pageOf*6,pageOf*6+6);
 const cards=row.map(a=>{
  const el=document.createElement('button'),im=new Image();
  el.dataset.kind=a.kind;el.setAttribute('aria-label',a.title);im.alt='';im.src=a.img;
  el.append(im,document.createTextNode(a.title));el.onclick=()=>load(a);return el;
 });
 $('shelf').replaceChildren(...cards);
 $('prev').hidden=$('next').hidden=all.length<=6;
 $('prev').disabled=pageOf===0;$('next').disabled=pageOf*6+6>=all.length;
}
function library(){
 if(busy||gesture)return;
 if(working){
  if(unsaved&&!storeDraft())return;
  stop();if(zoomed)zoom(false);
 }
 const blank=fresh(),copy=fresh({...lastCopy,cfg:structuredClone(lastCopy.cfg)});
 const {cards,error}=Invents.list();
 all=[
  {kind:'blank',title:'COMENÇA DE ZERO',model:blank,img:thumb(blank,null,true)},
  {kind:'copy',title:lastCopy.n===1?'EL CAPELL MÀGIC':'LA DARRERA MÀQUINA',model:copy,img:'../art/menu-'+String(lastCopy.n).padStart(2,'0')+'.webp'},
  ...cards.map(a=>({...a,title:a.saved?'EL MEU CIRCUIT':'CONTINUA',kind:a.saved?'saved':'draft'}))
 ];
 $('notice').textContent=error;$('notice').hidden=!error;
 pageOf=0;displayShelf();album.hidden=false;
 for(const node of $('frame').children)if(node!==album)node.inert=true;
}
function dismiss(){
 album.hidden=true;
 for(const node of $('frame').children)node.inert=false;
 needsFrame=true;
}
async function load(card){
 if(busy)return;
 const item=Invents.checked(card.model);
 if(!item)return;
 const revision=++openCount;
 busy=true;cleanChoice();history=[];auto=inside=zoomed=false;
 $('frame').classList.remove('large');
 Maquina.close();machine.hidden=true;
 model=item;working=true;Invents.use(card);
 dirtyDraft=unsaved=false;savedBody=card.saved?JSON.stringify(model):null;
 dismiss();resetBall();fixed();showRack(0);renderBoard();
 say(model.copy?'PREPARAM LA MÀQUINA…':defaultText());
 if(model.copy){
  try{
   machine.hidden=false;
   await Maquina.open(machine,model.copy,copyEvents);
  }catch{
   if(closed||revision!==openCount)return;
   busy=working=false;machine.hidden=true;library();
   $('notice').textContent='NO S’HA POGUT OBRIR LA MÀQUINA. TORNA-HO A PROVAR.';$('notice').hidden=false;return;
  }
 }
 if(closed||revision!==openCount)return;
 busy=false;say(defaultText());sync();
}
function leave(){
 if(closed)return;
 if(working&&unsaved&&!storeDraft()){
  if(!$('back').hasAttribute('data-warn')){
   $('back').setAttribute('data-warn','1');
   say('NO S’HA DESAT. TOCA TORNAR UN ALTRE COP PER SORTIR.',true);return;
  }
 }
 closed=true;openCount++;Pont.atura();cancelHand();Maquina.close();cancelAnimationFrame(frame);
 Pont.sortir();
}
$('prev').onclick=()=>{pageOf--;displayShelf()};
$('next').onclick=()=>{pageOf++;displayShelf()};
$('book').onclick=()=>settled(library);
$('close').onclick=()=>{if(working)dismiss();else leave()};
$('back').onclick=()=>{if(zoomed){zoom(false);return}settled(leave)};
document.addEventListener('visibilitychange',()=>{
 cancelHand();last=0;acc=0;cancelAnimationFrame(frame);
 if(document.hidden){Pont.atura();storeDraft()}
 else if(!closed)frame=requestAnimationFrame(animate);
});
addEventListener('pagehide',()=>{cancelHand();cancelAnimationFrame(frame);Pont.atura();last=0;storeDraft()});
addEventListener('pageshow',e=>{if(e.persisted&&!closed){last=0;frame=requestAnimationFrame(animate)}});
window.report=()=>structuredClone({model,phase:inside?'machine':run?.phase,events:run?.events,ball:run?.b,
 history:history.length,album:!album.hidden,pick:pick?.k,loose:net.loose,hint:help,focus,group,busy,unsaved,working,zoomed});
async function open(){
 I.prepare();
 const plus=new Image();plus.src='../../assets/ui-boto-circular-daurat.webp';
 await Promise.all([loadPontArt(I.needed),plus.decode()]);
 art['ui-boto-circular-daurat']=plus;
 resetBall();fixed();renderBoard();
 $('app').classList.add('loaded');frame=requestAnimationFrame(animate);
 if(source?.theatre&&(lastCopy.n===12||lastCopy.n===18||lastCopy.n===24))await load({model:fresh(lastCopy)});
 else library();
}
open().catch(Pont.error);
})();
