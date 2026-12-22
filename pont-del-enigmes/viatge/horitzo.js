'use strict';
// Horitzons. Les plataformes pertanyen sempre a la pintura, les posicions són peus.
Object.assign(aventures,{
 13:{
  title:'ES SECRET DE SES ABELLES',hero:'meli',friend:'home',pieces:{},
  end:'UNA MEL AMB GUST DE FLORS!',
  points:{start:[67,242],left:[150,240],top:[267,141],centre:[395,233],jar:[410,117],bee:[394,361],bottom:[254,321],blue:[568,137],fork:[667,236],door:[701,236],home:[744,235]},
  paths:[['start',[111,243],'left',[160,191],[178,169],[214,150],'top',[303,146],[345,166],[375,199],'centre'],
    ['left',[171,288],[209,311],'bottom',[304,316],[349,293],'centre'],
    ['centre',[417,179],'jar'],['centre',[416,300],[413,330],'bee'],
    ['centre',[458,194],[514,154],'blue',[625,147],[651,171],'fork'],
    ['centre',[460,265],[516,310],[574,323],[618,314],[648,291],'fork','door'],['door','home','?honey']],
  gate:[716,237,'honey']
 },
 14:{
  title:'ES LLAC DE GEL',hero:'tinet',friend:'home',pieces:{},end:'QUINA PATINADA!',
  points:{start:[60,222],fork:[115,228],sled:[189,344],boot:[198,114],bank:[656,307],home:[735,154]},
  paths:[['start','fork',[135,191],[140,150],[157,130],'boot'],['fork',[137,264],[128,300],[143,325],'sled'],
    ['bank',[694,293],[718,269],[708,246],[673,211],[674,187],[694,170],'home']]
 },
 15:{
  title:'SA CASA DES ESTELS',hero:'meli',friend:'home',pieces:{},end:'UNA CASETA PER A TOTS DOS!',
  points:{start:[87,196],left:[135,212],scope:[179,167],stairs:[413,345],right:[700,208],door:[725,189],home:[760,184]},
  paths:[['start','left',[159,182],'scope'],['left',[151,264],[196,298],[267,325],[360,343],'stairs',[505,342],[606,318],[659,289],[692,249],'right',[662,176],[631,159]],['right','door','home','?sky']],
  gate:[722,200,'sky']
 },
 16:{
  title:'ES PALAU DE SES PERLES',hero:'tinet',friend:'home',pieces:{},end:'SA MAR TORNA A BRILLAR!',
  points:{start:[70,239],centre:[409,233],crab:[227,80],pony:[632,355],turn:[540,173],home:[737,169]},
  paths:[['start',[128,257],[167,289],[211,306],[254,310],[300,300],[344,276],'centre'],
    ['centre',[339,199],[314,178],[253,175],[214,158],[206,141],[228,102],'crab'],
    ['centre',[486,280],[514,295],[571,285],[602,292],[617,319],'pony'],
    ['centre',[482,225],[521,207],'turn'],['turn',[555,143],[594,127],[633,129],[686,163],'home','?seaOpen']],
  gate:[546,169,'seaOpen']
 },
 17:{
  title:'ES CORREU DES BOSC',hero:'tinet',friend:'house',duo:true,pieces:{},end:'UNA CARTA PLENA DE BESADES!',
  points:{start:[126,119],fork:[142,221],box1:[201,205],a:[95,365],b:[387,380],meeting:[431,242],c:[483,95],d:[681,364],house:[694,158],box2:[617,214]},
  paths:[['start',[159,128],[153,151],[112,175],[105,194],'fork','box1'],['fork',[153,250],[137,277],[93,307],[92,334],'a'],
   ['b',[378,357],[333,335],[325,313],[339,291],[400,268],'meeting',[416,217],[360,206],[345,184],[361,156],[404,142],[473,137],[497,121],'c'],
   ['house',[670,175],[630,186],'box2',[636,232],[703,250],[730,270],[731,296],[713,333],'d']]
 },
 18:{
  title:'ES VOL DES DOS AMICS',hero:'tinet',friend:'house',duo:true,pieces:{},end:'HEM VOLAT MÉS AMUNT QUE ES NÚVOLS!',
  points:{start:[82,186],a:[257,222],b:[356,106],c:[299,366],meeting:[483,252],d:[682,202],house:[748,158]},
  paths:[['start',[119,189],[166,155],[202,152],[226,198],'a'],['house',[710,177],'d']]
 }
});

// Pieces de les tres làmines. La retallada es fa a la vista i conserva les transparències originals.
const horitzo=(()=>{
 const artNames=['rosella','sol','blau','abella','flasco','mel','trineu','gel','neu',
  'telescopi','estel','mapa','closca','oberta','perla','cranc','bombolla','cavallet',
  'carta','bustia','mussol','portal','globus','bruixola','cor','lluna','fulla'];
 const tiles=[
 [8,2,399,407],[425,1,399,411],[845,0,405,412],[10,425,390,376],[450,420,350,409],[878,411,340,402],[0,890,415,291],[418,831,407,384],[840,816,414,425],
 [81,0,310,404],[440,23,368,343],[837,44,417,301],[18,433,390,362],[423,405,398,413],[858,434,360,367],[11,876,398,341],[429,842,390,379],[893,824,285,416],
 [32,97,352,231],[456,4,311,397],[825,43,421,335],[24,416,372,414],[468,406,316,418],[861,405,349,413],[9,862,400,365],[441,841,363,379],[898,839,327,398]];
 function sprite(g,name,x,y,w,h){
  const i=artNames.indexOf(name),r=tiles[i];h=h||w*r[3]/r[2];
  const clip=svg(g,'svg',{x:x-w/2,y:y-h/2,width:w,height:h,viewBox:r.join(' '),overflow:'hidden',preserveAspectRatio:'none'});
  svg(clip,'image',{href:['neu','mar','vent'][Math.floor(i/9)]+'.png',width:1254,height:1254});
  return clip;
 }
 const raised=(k,h=18)=>plus(P[k],0,-h);
 const line=(g,a,b,attrs={})=>svg(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#fff3ae','stroke-linecap':'round','stroke-width':3,...attrs});
 function glow(g,x=0,y=0,r=36){svg(g,'circle',{cx:x,cy:y,r,fill:'url(#shine)',class:'landing'})}
 function twinkle(g,x,y,w,s='estel'){const c=group(g,[x,y],'gem-light');glow(c,0,0,w);sprite(c,s,0,0,w);return c}
 function button(g,key,xy,title,r=23){
  const c=group(g,xy,'hot','do-'+key);
  c.dataset.task=key;
  c.setAttribute('role','button');c.setAttribute('aria-label',title);c.setAttribute('tabindex',0);
  svg(c,'circle',{r,fill:'transparent'});
  c.addEventListener('keydown',e=>{
   if(!e.repeat&&!done&&!busy&&['Enter',' '].includes(e.key)){
    e.preventDefault();clearHint();take(key);$(c.id)?.focus({preventScroll:true});
   }
  });
  return c;
 }
 function spot(g,key){
  const c=group(g,P[key],at(key)?'here':'','stop-'+key);
  pad(c,0,0,17,9);
 }
 function success(){tone(523);tone(659,.11);tone(784,.22);tone(1046,.36)}
 function showStep(key,words,act,who=actors[0],dest){
  return [key,words,act,who,dest];
 }
 const home=()=>showStep('home',L.hero==='meli'?'VES A CERCAR EN TINET!':'NA MELI T’ESPERA!');
 function help(){
  const [key,words,act,a,dest]=goal();
  const marker=act&&$('do-'+act);
  const pts=dest||(key&&!near(a.p,P[key],19)?graph.pathTo(a.p,P[key]):[]);
  if(pts.length>1)$('guide').setAttribute('points',pts.map(p=>p.join(',')).join(' '));
  hint=marker||a.el;hint.classList.add('hinted');
  say(words);
 }
 function ready(key,actor=actors[0]){return near(actor.p,P[key],21)}
 function choose(v){return v[Math.floor(Math.random()*v.length)]}
 function update(){refresh();finish()}
 function sparkle(xy){
  if(reduced.matches)return;
  for(let i=0;i<8;i++){
   const el=group($('flight'),xy);
   sprite(el,'estel',0,0,10+i%3*3);
   const dx=Math.cos(i*.7854)*48,dy=Math.sin(i*.7854)*42-12;
   el.animate([{translate:'0px 0px',opacity:1},{translate:dx+'px '+dy+'px',opacity:0}],{duration:540,fill:'forwards'}).onfinish=()=>el.remove();
  }
 }
 function hop(el,a,b,t,h=38){setXY(el,plus(between(a,b,t),0,-h*Math.sin(t*Math.PI)))}
 function caution(text){tone(293);say(text)}
 function pointAt(el){const v=el.transform.baseVal.consolidate().matrix;return [v.e,v.f]}
 function target(p,r=28){
  return [...$('extras').querySelectorAll('[data-task]')].map(e=>[e.dataset.task,distance(pointAt(e),p)]).filter(x=>x[1]<=r).sort((a,b)=>a[1]-b[1])[0]?.[0];
 }
 // J13. Sa cuina de mel. Sa primera collita se fa a peu. Després podem volar.
 const petals=['rosella','sol','blau'],flor=[[267,184],[253,278],[565,181]],hive=[450,100];
 function apiary(g){
  if(flags.honey){sprite(actors[0].pack,'mel',15,-11,19);return}
  if(!flags.fly)spot(g,'bee');
  else spot(g,'jar');
  const a=button(g,'hive',hive,'Omple es pot de mel');
  sprite(a,'mel',0,0,37);
  if(flags.fly&&flags.mix.length<3){
   sprite(g,'mapa',417,221,135,80);
   flags.recipe.forEach((v,i)=>{
    const x=383+i*34;
    sprite(g,petals[v],x,219,26);
    if(flags.mix.includes(v))svg(g,'path',{d:'M'+(x-7)+' 234 l5 5 10 -11',class:'check'});
   });
  }
  flor.forEach((p,i)=>{
   const c=button(g,'petal'+i,p,['Rosella','Gira-sol','Flor blava'][i]);
   if(flags.mix.includes(i))glow(c,0,0,46);
   sprite(c,petals[i],0,0,51);
  });
  const b=button(g,'bee',flags.bee,'Abella de sa mel',26);
  sprite(group(b,[0,0],'flutter'),'abella',0,0,45);
  if(flags.mix.length===3)twinkle(a,17,-15,18);
 }
 function nectar(k){
  if(flags.honey)return;
  if(!flags.fly){
   if(!at('bee')||k!=='bee')return caution('DU NA MELI FINS A S’ABELLA I TOCA-LA!');
   flags.fly=true;flags.bee=[462,319];tone(659);update();return;
  }
  if(k==='hive'){
   if(flags.mix.length!==3)return caution('ENCARA FALTEN FLORS!');
   if(!at('jar'))return caution('DU NA MELI DEVORA ES POT!');
   flags.honey=true;success();sparkle(hive);update();return;
  }
  if(!k.startsWith('petal')||flags.mix.length===3)return;
  const i=+k.at(-1),start=flags.bee,end=plus(flor[i],30,-20);
  if(flags.mix.includes(i))return;
  const ok=flags.recipe[flags.mix.length]===i;
  tone(ok?[523,659,784][flags.mix.length]:293);
  animate(500,t=>hop($('do-bee'),start,end,ok?t:Math.sin(Math.PI*t)), ()=>{
   if(!ok){flags.miss=true;return}
   flags.miss=false;flags.bee=end;flags.mix.push(i);sparkle(flor[i]);
  });
 }
 function nectarGoal(){
  if(flags.honey)return home();
  if(!flags.fly)return showStep('bee',at('bee')?'TOCA S’ABELLA!':'S’ABELLA NECESSITA NA MELI!',at('bee')?'bee':null);
  if(flags.mix.length<3){
   const next=flags.recipe[flags.mix.length];
   return showStep(null,flags.miss?'MIRA SA RECEPTA! QUINA FLOR TOCA?':'GUIA S’ABELLA DE FLOR EN FLOR SEGONS SA RECEPTA!','petal'+next,actors[0],[flags.bee,flor[next]]);
  }
  return showStep('jar',at('jar')?'TOCA ES POT PER RECOLLIR SA MEL!':'DU NA MELI A CERCAR ES POT DE MEL!',at('jar')?'hive':null);
 }

 // J14. El trineu no pot frenar al mig del gel. Cerca mínima per a la pista des de cada posició.
 let rocks,flakes,topStart=true;
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 const ice=n=>[239+60*(n%7),121+56*Math.floor(n/7)];
 function glide(n,bits,d){
  const [dx,dy]=dirs[d],track=[];
  for(;;){
   const i=n%7+dx,j=Math.floor(n/7)+dy,m=i+7*j;
   if(i<0||j<0||i>6||j>4||rocks.includes(m))break;
   n=m;track.push(n);
   if(flakes.includes(n))bits|=1<<flakes.indexOf(n);
  }
  return {n,bits,track};
 }
 function bestSlide(){
  const todo=[[flags.cell,flags.bits,null]],seen=new Set();
  for(const [n,bits,first] of todo){
   if(n===27&&bits===7)return first;
   const code=n*8+bits;if(seen.has(code))continue;seen.add(code);
   for(let d=0;d<4;d++){
    const step=glide(n,bits,d);
    if(step.n!==n)todo.push([step.n,step.bits,first??d]);
   }
  }
 }
 function winter(g){
  for(const i of rocks)sprite(g,'gel',...ice(i),49);
  for(let n=0;n<35;n++)if(!rocks.includes(n)){
   const [cx,cy]=ice(n);
   svg(g,'ellipse',{cx,cy,rx:4,ry:2.5,fill:'#e5ffffad'});
  }
  for(const [i,n] of flakes.entries())if(!(flags.bits&(1<<i))){
   const c=group(g,ice(n),'flake');
   svg(c,'circle',{r:20,fill:'#155c8ebf',stroke:'#c1ffff','stroke-width':1});
   sprite(c,'neu',0,0,38);
  };
  const c=button(g,'sled',ice(flags.cell),'Trineu de neu');
  sprite(c,'trineu',0,0,54);
  if(!flags.onIce&&!flags.landed)spot(g,flags.stop);
  if(flags.landed)return;
  pad(g,656,306);sprite(g,'neu',658,277,28);
  if(flags.onIce)for(const [d,[dx,dy]] of dirs.entries()){
   const m=glide(flags.cell,flags.bits,d);
   if(m.n===flags.cell)continue;
   const pos=plus(ice(flags.cell),dx*43+(dy<0?10:0),dy*(dy<0?59:39));
   const p=button(g,'slide'+d,pos,['Dreta','Avall','Esquerra','Amunt'][d],18);
   const r=svg(p,'g',{transform:'rotate('+(90*d)+')'});
   svg(r,'circle',{r:12,fill:'#1a5186b8',stroke:'white','stroke-width':1});
   svg(r,'path',{d:'M-4 -6 L5 0 -4 6',class:'arrow'});
  }
 }
 function skate(k){
  if(flags.landed)return;
  const a=actors[0];
  if(!flags.onIce){
   if(!at(flags.stop))return caution('ACOSTA EN TINET AS TRINEU!');
   const start=a.p;tone(523);
   animate(340,t=>move(a,between(start,plus(ice(flags.cell),0,-5),t)),()=>{flags.onIce=true});
   return;
  }
  if(!k.startsWith('slide'))return;
  const d=+k.at(-1),from=ice(flags.cell),{n,bits,track}=glide(flags.cell,flags.bits,d),to=ice(n);
  if(n===flags.cell)return caution('PER AQUÍ NO PASSAM. PROVA UN ALTRE COSTAT!');
  const win=bits===7&&n===27;
  const streaks=[-5,5].map(v=>line($('extras'),plus(from,0,v),plus(from,0,v),{'stroke-width':1.5,stroke:'#efffffcd'}));
  let last=0;
  tone(349);
  animate(235+track.length*105+(win?300:0),t=>{
   const f=Math.min(1,t/(win?.72:1)),xy=between(from,to,f);
   while(last<Math.round(f*track.length)){
    const pos=track[last++],i=flakes.indexOf(pos);
    if(i>=0&&!(flags.bits&(1<<i))){tone(880);sparkle(ice(pos))}
   }
   streaks.forEach((v,i)=>{v.setAttribute('x2',xy[0]);v.setAttribute('y2',xy[1]+(i?5:-5))});
   setXY($('do-sled'),xy);
   move(a,between(plus(xy,0,-5),P.bank,Math.max(0,(t-.72)/.28)*(win?1:0)));
  },()=>{
   flags.cell=n;flags.bits=bits;
   if(win){flags.onIce=false;flags.landed=true;success();move(a,P.bank)}
  });
 }
 function winterGoal(){
  if(flags.landed)return home();
  if(!flags.onIce)return showStep(flags.stop,at(flags.stop)?'TOCA ES TRINEU PER PUJAR-HI!':topStart?'PUJA A CERCAR ES TRINEU!':'BAIXA A CERCAR ES TRINEU!',at(flags.stop)?'sled':null);
  const d=bestSlide(),end=glide(flags.cell,flags.bits,d);
  return showStep(null,flags.bits===7?'ARA ARRIBA A SA VORERA DE SA DRETA!':'LLISCA FINS A ATURAR-TE. AGAFA ES TRES FLOQUETS!','slide'+d,actors[0],[ice(flags.cell),ice(end.n)]);
 }
 // J15. Sa casa d'un sol traç. Les estrelles recorden els trams fets.
 const skyPoints=[[308,252],[308,145],[418,92],[528,145],[528,252]];
 const beams=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3],[1,4],[0,3]];
 const edgeId=(a,b)=>a===b?-1:beams.findIndex(v=>v.includes(a)&&v.includes(b));
 function traced(path){return path.slice(1).map((b,i)=>edgeId(path[i],b))}
 function nextStar(path){
  if(path.length===9)return [];
  const used=traced(path);
  for(let n=0;n<5;n++){
   const j=edgeId(path.at(-1),n);
   if(j===-1||used.includes(j))continue;
   const route=nextStar([...path,n]);if(route)return [n,...route];
  }
 }
 function stars(g){
  if(!flags.scope)spot(g,'scope');
  const scope=button(g,'scope',[217,129],'Telescopi');
  sprite(scope,'telescopi',0,0,45);
  if(!flags.scope)return;
  const used=traced(flags.path);
  beams.forEach(([a,b],i)=>{
   const lit=used.includes(i);
   line(g,skyPoints[a],skyPoints[b],lit?{class:'starlit'}:{'stroke-dasharray':'3 6',stroke:'#c7ecff99','stroke-width':2});
  });
  skyPoints.forEach((p,i)=>{
   const c=button(g,'star'+i,p,'Estel '+(i+1));
   if(flags.path.at(-1)===i&&!flags.sky)svg(c,'circle',{r:23,class:'ring flash'});
   if(flags.path.includes(i))twinkle(c,0,0,33);
   else sprite(c,'estel',0,0,26).style.filter='saturate(.25) brightness(1.45)';
  });
  if(!flags.sky&&flags.path.length>1){
   const b=button(g,'undo',[620,213],'Desfés es darrer traç');
   svg(b,'circle',{r:20,fill:'#512663',stroke:'#f9cb75','stroke-width':2});
   art(b,'../assets/ui-icon-repetir.svg',0,0,24);
  }
  if(flags.sky)twinkle(g,418,174,34,'cor');
 }
 function trace(k){
  if(flags.sky)return;
  if(!flags.scope){
   if(!at('scope'))return caution('ACOSTA NA MELI AS TELESCOPI!');
   flags.scope=true;success();update();return;
  }
  const route=flags.path,from=route.at(-1),v=+k.at(-1);
  if(k==='undo'||k==='star'+route.at(-2)){
   if(route.length>1){route.pop();tone(392);update()}
   return;
  }
  if(!k.startsWith('star')||v===from)return;
  const j=edgeId(from,v);
  if(j===-1||traced(route).includes(j))return caution('AQUEST TRAÇ JA BRILLA! PROVA UN ALTRE CAMÍ.');
  route.push(v);tone([392,494,587,659,784][v]);sparkle(skyPoints[v]);
  if(route.length===9){flags.sky=true;success()}
  update();
 }
 function starGoal(){
  if(flags.sky)return home();
  if(!flags.scope)return showStep('scope',at('scope')?'MIRA PEL TELESCOPI!':'PUJA A MIRAR ES CEL AMB NA MELI!',at('scope')?'scope':null);
  const trail=nextStar(flags.path);
  if(!trail)return showStep(null,'DESFÉS ES DARRER TRAÇ I CERCA UN ALTRE CAMÍ!','undo');
  return showStep(null,'UNEIX TOTS ELS ESTELS SENSE REPETIR CAP RETXA!','star'+trail[0],actors[0],[skyPoints[flags.path.at(-1)],skyPoints[trail[0]]]);
 }

 // J16. Ses copinyes es mouen en grup. Cada pinçada inverteix també les veïnades.
 const shells=[[294,122],[350,101],[411,92],[471,101],[522,121]];
 const flip=[3,7,14,28,24];
 function plan(mask){
  const todo=[[mask,[]]],seen=new Set();
  for(const [v,steps] of todo){
   if(v===31)return steps;
   if(seen.has(v))continue;
   seen.add(v);flip.forEach((bits,i)=>todo.push([v^bits,[...steps,i]]));
  }
 }
 function sea(g){
  for(const a of [actors[0].el,$('friend')]){
   if(!a.querySelector('.air'))sprite(group(a,[0,-22],'air'),'bombolla',0,0,54);
  }
  for(const [key,name,p,label] of [['crab','cranc',[184,65],'Cranc'],['pony','cavallet',[686,326],'Cavallet de mar']]){
   const c=button(g,key,p,label);
   sprite(group(c,[0,0],key==='pony'?'flutter':''),name,0,0,key==='crab'?53:38);
   if(!flags[key])spot(g,key);
   else sprite(c,'perla',0,10,17);
  }
  for(const [x,y,size] of [[121,183,12],[146,154,8],[369,364,11],[398,339,15],[599,222,10],[670,241,16],[691,217,9]]){
   const b=group(g,[x,y],'sea-foam');
   b.style.animationDelay=-x%5+'s';sprite(b,'bombolla',0,0,size);
  }
  if(!flags.crab||!flags.pony)return;
  if(!flags.seaOpen)spot(g,'centre');
  shells.forEach((p,i)=>{
   const opened=flags.mask&(1<<i);
   const c=button(g,'shell'+i,p,'Copinya '+(i+1)+(opened?' oberta':' tancada'));
   sprite(c,opened?'oberta':'closca',0,0,53);
   if(opened)twinkle(c,0,5,21,'perla');
   if(!flags.seaOpen){
    for(const dir of [-1,1])if(shells[i+dir])svg(c,'path',{d:'M'+(dir*13)+' 29 l'+(dir*5)+' 3 '+(-dir*5)+' 3',class:'arrow'});
   }
  });
  if(flags.seaOpen){
   for(let i=0;i<5;i++)sprite(g,'perla',562+i*25,110-Math.sin(i*.78)*15,14);
  }
 }
 function pearl(k){
  if(flags.seaOpen)return;
  if(k==='crab'||k==='pony'){
   if(flags[k])return;
   if(!at(k))return caution('ACOSTA EN TINET AS SEU AMIC!');
   flags[k]=true;sparkle(P[k]);tone(784);update();return;
  }
  if(!k.startsWith('shell'))return;
  if(!at('centre'))return caution('TORNA AL CENTRE DE SA PLAÇA!');
  const i=+k.at(-1);
  flags.mask^=flip[i];
  for(let a=0;a<5;a++)if((flip[i]&flags.mask)&(1<<a))sparkle(shells[a]);
  flags.seaOpen=flags.mask===31;
  if(flags.seaOpen)success();else tone(392+i*85);
  update();
 }
 function pearlGoal(){
  if(flags.seaOpen)return home();
  if(!flags.crab||!flags.pony){
   const key=at('pony')&&!flags.pony||flags.crab?'pony':'crab';
   return showStep(key,at(key)?(key==='pony'?'TOCA ES CAVALLET DE MAR!':'TOCA ES CRANC!'):'CERCA ES CRANC I ES CAVALLET DE MAR!',at(key)?key:null);
  }
  if(!at('centre'))return showStep('centre','TORNA AL CENTRE PER OBRIR SES COPINYES!');
  return showStep('centre','OBRE-LES TOTES! CADA COPINYA MOU SES DES COSTAT.','shell'+plan(flags.mask)[0]);
 }
 // J17. Dos remitents. El segell que falta a la bústia de l'altre obre el portal.
 const seals=['cor','lluna','fulla'],places=[[232,179],[582,186]],owls=[[283,211],[563,251]];
 // Separar sa safata dels dos ratolins. Conservam la posició triada fins
 // que un ratolí hi arriba, també si es mou mentre triam es segell.
 function placeStamps(){
  if(flags.writer==null)return;
  const panel=$('stamp-tray');
  if(!panel)return;
  const clear=y=>actors.every(a=>Math.abs(a.p[0]-428)>129||Math.abs(a.p[1]-23-y)>68);
  const y=[flags.tray,226,144,294].find(v=>v!=null&&clear(v))??226;
  if(panel.dataset.row===String(y))return;
  flags.tray=y;panel.dataset.row=String(y);
  setXY(panel,[428,y]);
  flags.order.forEach((column,j)=>setXY($('do-stamp'+j),[373+55*column,y]));
 }
 function mailbox(g){
  for(const [i,slot] of ['a','d'].entries()){
   const key=i?'box2':'box1',end=i?'c':'b';
   const b=button(g,key,places[i],i?'Bústia de na Meli':'Bústia d’en Tinet');
   sprite(b,'bustia',0,0,42);
   if(!flags.post[i])spot(g,key);
   const other=1-i;
   const panel=group(g,plus(places[i],i?22:12,-48));
   sprite(panel,'mapa',0,0,108,58);
   for(let j=0;j<3;j++){
    if(flags.codes[i]===j&&!flags.post[other])svg(panel,'circle',{cx:(j-1)*24,r:9,class:'ring'});
    else sprite(panel,seals[j],(j-1)*24,0,20);
   }
   for(const port of [slot,end]){
    const p=plus(P[port],port==='a'||port==='b'?36:-35,-19);
    const c=button(g,'port'+port,p,'Portal de '+(i?'na Meli':'en Tinet'));
    sprite(c,'portal',0,0,50);
    if(!flags.post[i])c.style.filter='brightness(.63) saturate(.28)';
    else{twinkle(c,0,-12,17,seals[flags.codes[other]]);if(!flags.crossed[i])spot(g,port)}
   }
   if(flags.post[i]||flags.writer===i)continue;
   const bird=button(g,'owl'+i,owls[i],i?'Mussol de na Meli':'Mussol d’en Tinet',27);
   sprite(group(bird,[0,0],'flutter'),'mussol',0,0,52);
  }
  if(flags.writer!=null){
   const i=flags.writer;
   const post=button(g,'letter',owls[i],'Mussol amb sa carta',31);
   sprite(post,'mussol',0,-15,66);sprite(post,'carta',0,15,44);
   if(flags.stamp!=null)sprite(post,seals[flags.stamp],0,15,19);
   const tray=group(g,[428,226],'','stamp-tray');
   sprite(tray,'mapa',0,0,194,76);
   seals.forEach((s,j)=>{
    const b=button(g,'stamp'+j,[373+55*flags.order[j],226],'Segell de '+s);
    if(flags.stamp===j)glow(b);
    sprite(b,s,0,0,36);
    b.setAttribute('aria-pressed',String(flags.stamp===j));
   });
   placeStamps();
  }
  if(flags.crossed.some(Boolean)&&flags.writer==null)spot(g,'meeting');
 }
 function sendPost(i){
  if(flags.stamp==null)return caution('TRIA UN SEGELL PER A SA CARTA!');
  const dest=places[1-i],start=owls[i],ok=flags.stamp===flags.codes[1-i];
  tone(587);
  animate(ok?910:1130,t=>hop($('do-letter'),start,dest,ok?t:Math.sin(t*Math.PI),65),()=>{
   if(!ok){flags.stamp=null;flags.retry=true;return}
   flags.writer=null;flags.post[i]=true;flags.retry=false;
   sparkle(dest);success();
  });
 }
 function mail(k){
  if(k.startsWith('port')){
   const slot=k.at(-1),i='ad'.indexOf(slot);
   if(i<0||flags.crossed[i])return;
   if(!flags.post[i])return caution('ENVIA PRIMER SA CARTA!');
   const a=actors[i],dest=P[i?'c':'b'];
   if(!ready(slot,a))return caution('ACOSTA '+label(a)+' AS PORTAL!');
   const from=a.p;
   tone(330);tone(660,.25);
   animate(780,t=>{
    a.el.style.opacity=String(Math.abs(2*t-1));
    move(a,t<.5?between(from,pointAt($('do-'+k)),t*2):between(pointAt($('do-port'+(i?'c':'b'))),dest,2*t-1));
   },()=>{flags.crossed[i]=true;flags.both=flags.crossed.every(Boolean);a.el.style.opacity='';sparkle(dest)});
   return;
  }
  if(k.startsWith('owl')){
   const i=+k.at(-1),box=i?'box2':'box1',a=actors[i];
   if(flags.writer==null&&!ready(box,a)){
    const path=graph.pathTo(a.p,P[box]);
    $('guide').setAttribute('points',path.map(p=>p.join(',')).join(' '));
    hint=$('do-'+box);hint.classList.add('hinted');
    say('DU '+label(a)+' A SA BÚSTIA I TOCA ES MUSSOL!');
    tone(523);return;
   }
   k=box;
  }
  if(k.startsWith('box')){
   const i=k==='box1'?0:1;
   if(flags.writer===1-i)return sendPost(1-i);
   if(flags.writer===i)return;
   if(flags.post[i])return;
   if(!ready(k,actors[i]))return caution('DU '+label(actors[i])+' A SA SEVA BÚSTIA!');
   flags.writer=i;flags.tray=null;flags.stamp=null;flags.retry=false;update();tone(493);return;
  }
  if(flags.writer==null)return;
  if(k.startsWith('stamp')){
   flags.stamp=+k.at(-1);flags.retry=false;update();tone(660);
  }else if(k==='letter')sendPost(flags.writer);
 }
 function mailGoal(){
  if(flags.writer!=null){
   const i=flags.writer;
   if(flags.stamp==null)return showStep(null,flags.retry?'MIRA QUIN SEGELL FALTA A S’ALTRA BÚSTIA!':'QUIN SEGELL FALTA A S’ALTRA BÚSTIA?','stamp'+flags.codes[1-i]);
   return showStep(null,'TOCA ES MUSSOL O DU-LO A S’ALTRA BÚSTIA!','letter',actors[i],[owls[i],places[1-i]]);
  }
  for(const i of [0,1]){
   const a=actors[i],box=i?'box2':'box1',port=i?'d':'a';
   if(!flags.post[i])return showStep(box,ready(box,a)?'TOCA ES MUSSOL O SA BÚSTIA PER ESCRIURE!':'DU '+label(a)+' A SA BÚSTIA!',ready(box,a)?'owl'+i:null,a);
   if(!flags.crossed[i])return showStep(port,ready(port,a)?'TOCA ES PORTAL MÀGIC!':'DU '+label(a)+' AS PORTAL QUE BRILLA!',ready(port,a)?'port'+port:null,a);
  }
  return together();
 }

 // J18. Una sola cistella, dues gemmes. El vent canvia a cada illa.
 const lanes={a:['b','c'],b:['a','meeting'],c:['meeting','a'],meeting:['b','d','c'],d:['meeting']};
 const dockPos=k=>plus(P[k],{a:36,b:46,c:34,meeting:46,d:-38}[k],k==='b'?31:-13);
 function wanted(){
  if(flags.rider==null)return flags.here;
  if(flags.cargo)return 'meeting';
  
  return flags.gems.includes('b')?'c':'b';
 }
 const routes=()=>flags.cargo?['meeting']:lanes[flags.here];
 function skyRide(g){
  for(const k of ['b','c']){
   if(!flags.gems.includes(k)&&flags.cargo!==k){
    const c=button(g,'gem'+k,plus(P[k],-24,-20),'Joia de '+(k==='b'?'sa lluna':'sa fulla'));
    twinkle(c,0,0,35,k==='b'?'lluna':'fulla');
   }
  }
  for(const k of ['a','d'])if(!flags.arrived[k==='a'?0:1])spot(g,k);
  for(const [i,k] of ['b','c'].entries()){
   const x=457+i*48,y=210;
   if(flags.gems.includes(k))twinkle(g,x,y,23,k==='b'?'lluna':'fulla');
   else svg(g,'circle',{cx:x,cy:y,r:12,class:'ring'});
  }
  const p=dockPos(flags.here);
  const c=button(g,'balloon',p,'Cistella des globus',29);
  const balloon=group(c,[0,0],'float-air');
  balloon.id='canopy';if(flags.here==='b')balloon.setAttribute('transform','scale(.72)');
  sprite(balloon,'globus',0,-33,63);
  if(flags.cargo)sprite(c,flags.cargo==='b'?'lluna':'fulla',0,0,21);
  if(flags.pair){
   const here=button(g,'homeFlight',P.house,'Vola fins al castell',27);
   twinkle(here,0,0,32,'cor');
   return;
  }
  const controllable=canFly();
  if(!controllable)return;
  const next=routes()[flags.wind],q=P[next],v=plus(p,0,-15);
  const compass=button(g,'wind',[154,311],'Canvia es vent',36);
  const face=group(compass,[0,0]);spin(face,bearing(v,q)+90);
  sprite(face,'bruixola',0,0,59);
  for(const k of routes()){
   const to=P[k],bright=k===next;
   const mid=between(v,to,.53);
   const c=button(g,'to'+k,mid,'Vent cap a s’illa '+k,20);
   const arrow=group(c,[0,0]);spin(arrow,bearing(v,to));
   svg(arrow,'circle',{r:16,fill:bright?'#a8461b':'#35447ebd',stroke:bright?'#ffeb8a':'#fff9','stroke-width':2});
   svg(arrow,'path',{d:'M-8 0 H7 M1 -6 L8 0 1 6',class:'arrow'});
   if(bright)line(g,between(v,to,.64),between(v,to,.83),{class:'breeze'});
  }
 }
 function canFly(){
  if(flags.rider===null)return false;
  return !['b','c'].includes(flags.here)||!!flags.cargo||flags.gems.includes(flags.here);
 }
 function fly(k){
  const i=flags.rider,a=actors[i],from=dockPos(flags.here),to=dockPos(k),start=a?.p;
  const high=k==='b'||flags.here==='b';
  const dest=plus(P[k],k==='meeting'?(i===0?-12:12):0,0);
  tone(392);tone(587,.25);
  animate(1080,t=>{
   const c=$('do-balloon'),s=Math.sin(t*Math.PI);
   hop(c,from,to,t,high?13:30);
   if(high){
    const z=flags.here==='b'?.72+.28*t:1-.28*t;
    $('canopy').setAttribute('transform','scale('+z+')');
   }
   if(a){
    const rider=plus(between(from,to,t),0,-s*(high?13:30)+4);
    move(a,t<.17?between(start,rider,t/.17):t>.83?between(rider,dest,(t-.83)/.17):rider);
   }
  },()=>{
   flags.here=k;flags.wind=0;
   if(k==='meeting'&&flags.cargo){
    flags.gems.push(flags.cargo);flags.cargo=null;flags.arrived[i]=true;
    flags.rider=null;flags.pair=flags.gems.length===2;sparkle(dest);success();
   }
   if(k==='d'&&i===null)flags.rider=1;
  });
 }
 function finalFlight(){
  const target=P.house,origin=dockPos('meeting'),from=actors.map(a=>a.p);
  const c=$('do-balloon');
  tone(392);tone(494,.2);tone(587,.4);tone(784,.6);
  animate(2040,t=>{
   const xy=plus(between(origin,target,t),0,-Math.sin(Math.PI*t)*51);
   setXY(c,xy);
   for(const [i,a] of actors.entries()){
    const rider=plus(xy,i?11:-11,5);
    move(a,t<.18?between(from[i],rider,t/.18):rider);
   }
   if(!reduced.matches&&t<.96&&t>(flags.echo??0)){
    flags.echo=t+.145;sparkle(plus(xy,-14,22));
   }
  },()=>{flags.both=true;success()});
 }
 function skyAction(k){
  if(flags.pair){
   if(['balloon','homeFlight'].includes(k))finalFlight();
   return;
  }
  const loc=flags.here,i=flags.rider;
  if(i===null){
   if(loc==='meeting'&&!flags.both&&ready('d',actors[1]))return fly('d');
   if(loc!=='a'||!ready('a'))return caution(loc==='a'?'DU EN TINET AS GLOBUS!':'DU NA MELI A SA VORERA DE S’ILLA!');
   flags.rider=0;tone(523);update();return;
  }
  if(k.startsWith('gem')){
   if(loc!==k.at(-1))return caution('VOLA FINS A S’ILLA DE SA JOIA!');
   flags.cargo=loc;sparkle(P[loc]);success();update();return;
  }
  if(!canFly())return caution('AGAFA SA JOIA ABANS DE PARTIR!');
  if(k==='wind'){flags.wind=(flags.wind+1)%routes().length;update();tone(523);return}
  if(k==='balloon')return fly(routes()[flags.wind]);
  if(k.startsWith('to')&&routes().includes(k.slice(2)))return fly(k.slice(2));
 }
 function flightGoal(){
  const k=flags.here,i=flags.rider;
  if(flags.pair)return showStep(null,'ARA TOTS DOS! DU ES GLOBUS FINS AS CASTELL!','balloon',actors[0],[dockPos('meeting'),P.house]);
  if(i===null){
   const second=k==='meeting',a=actors[second?1:0],stop=second?'d':'a';
   if(!ready(stop,a))return showStep(stop,'DU '+label(a)+' A SA VORERA DE S’ILLA!',null,a);
   return showStep(stop,second?'TOCA ES GLOBUS PER FER-LO VENIR!':'TOCA ES GLOBUS PER PUJAR-HI!','balloon',a);
  }
  if(!canFly())return showStep(null,'AGAFA SA JOIA DE S’ILLA!','gem'+k);
  let next=wanted();
  if(!routes().includes(next))next=routes().includes('meeting')?'meeting':'a';
  return showStep(null,flags.cargo?'DU SA JOIA A S’ILLA DE S’ARBRE VERMELL!':'TRIA UN VENT PER ANAR A CERCAR UNA JOIA!','to'+next,actors[i],[dockPos(k),P[next]]);
 }
 function start(){
  switch(number){
   case 13:{
    const first=choose([0,1,2]),second=choose([0,1,2].filter(v=>v!==first));
    Object.assign(flags,{recipe:[first,second,3-first-second],mix:[],bee:[443,347]});break;
   }
   case 14:
    topStart=!topStart;
    rocks=topStart?[5,14,20,1,24,11]:[11,31,12,8,30,2];
    flakes=topStart?[33,29,3]:[5,26,17];
    Object.assign(flags,{bits:0,cell:topStart?0:28,stop:topStart?'boot':'sled'});break;
   case 15:flags.path=[choose([0,4])];break;
   case 16:flags.mask=choose([21,14,10]);break;
   case 17:{
    const a=choose([0,1,2]);
    Object.assign(flags,{post:[false,false],crossed:[false,false],writer:null,codes:[a,(a+choose([1,2]))%3],order:choose([[0,1,2],[1,2,0],[2,0,1]])});break;
   }
   case 18:Object.assign(flags,{here:'a',rider:null,gems:[],arrived:[false,false],wind:0});
  }
 }
 const stages=[
  [apiary,nectar,nectarGoal],[winter,skate,winterGoal],[stars,trace,starGoal],
  [sea,pearl,pearlGoal],[mailbox,mail,mailGoal],[skyRide,skyAction,flightGoal]
 ];
 function draw(){
  stages[number-13][0]($('extras'));
 }
 function goal(){return stages[number-13][2]()}
 function take(k){if(k&&!busy&&!done)stages[number-13][1](k)}
 function walking(a){
  if(number===14)return !flags.onIce;
  if(number===18)return (flags.rider!==actors.indexOf(a))&&!flags.arrived[actors.indexOf(a)];
  return true;
 }
 function down(e,p,a){
  let k=e.target.closest('[data-task]')?.dataset.task||target(p,22);
  if(number===14&&flags.onIce&&!k)k='sled';
  if(number===17&&k?.startsWith('stamp'))a=null;
  if(a&&walking(a)&&(!k||distance(plus(a.p,0,-18),p)<distance(pointAt($('do-'+k)),p)))return false;
  if(!k)return false;
  clearHint();
  drag={id:e.pointerId,p,task:k};
  if(k==='letter'||k==='bee'&&flags.fly||k==='balloon'&&(canFly()||flags.pair))drag.lifted=$('do-'+k);
  if(k.startsWith('star')&&flags.scope&&!flags.sky)drag.track=[+k.at(-1)];
  stage.setPointerCapture(e.pointerId);return true;
 }
 function slide(d,p){
  if(d.lifted)setXY(d.lifted,p);
  if(d.track){
   const i=skyPoints.findIndex(x=>near(x,p,22));
   if(i!==-1&&i!==d.track.at(-1)){
    d.track.push(i);
    const path=d.track.map(v=>skyPoints[v]);
    $('guide').setAttribute('points',path.map(q=>q.join(',')).join(' '));
   }
  }
 }
 function restore(d){
  if(d.track)clearHint();
  if(d.lifted)setXY(d.lifted,d.task==='bee'?flags.bee:d.task==='letter'?owls[flags.writer]:dockPos(flags.here));
 }
 function up(d,p){
  if(d.track&&d.track.length>1){
   for(const v of d.track){
    if(flags.sky)break;
    if(v!==flags.path.at(-1))trace('star'+v);
   }
   return;
  }
  if(near(d.p,p,15)){take(d.task);return}
  if(number===14&&flags.onIce){
   const x=p[0]-d.p[0],y=p[1]-d.p[1];
   skate('slide'+(Math.abs(x)>Math.abs(y)?(x>0?0:2):(y>0?1:3)));return;
  }
  if(d.lifted){
   if(d.task==='letter'&&near(p,places[1-flags.writer],52))take('letter');
   if(d.task==='bee'){
    const i=flor.findIndex(v=>near(v,p,45));if(i>=0)take('petal'+i);
   }
   if(d.task==='balloon'){
    if(flags.pair){if(near(p,P.house,72))take('homeFlight');return}
    const k=routes().find(k=>near(p,P[k],58)||near(p,dockPos(k),46));
    if(k)take('to'+k);
   }
  }
 }
 return {start,draw,goal,help,down,slide,restore,up,walking,placeStamps};
})();
