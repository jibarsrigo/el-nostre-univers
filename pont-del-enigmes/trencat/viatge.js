/* El camí i la càmera. Un sol historial per obra i per tram, amb postes de
   represa a les illes. L'edició no altera els records del taller lliure. */
let voyage=null;
function restoreRoad(z,i){
 try{
  let a=roadDoc(i);
  if(!z||!Array.isArray(z.span)||z.span.length!==a.span.length)return null;
  for(let [j,d] of z.span.entries()){
   const q=a.span[j];
   if(d.route!==i||d.part!==j||d.id!==ROAD||!valid(d)||![4,6,8].includes(d.lane)||['wind','fragile','wl','nuts'].some(k=>d[k]!==q[k]))return null
  }
  a.span=z.span;a.index=Number.isInteger(z.index)?clamp(z.index,0,a.span.length-1):0;
  a.done=Number.isInteger(z.done)?clamp(z.done,0,a.span.length):0;
  return a
 }catch{return null}
}
function drawMap(){
 $('cards').innerHTML=routes.map((r,i)=>'<button data-chapter="'+i+'" class="'+(db.won.includes(i)?'achieved':'')+'"><canvas width="564" height="320"></canvas><b>'+r.name+'</b>'+(db.won.includes(i)?icon('tick'):'')+'</button>').join('');
 for(let b of $('cards').children){
  const i=+b.dataset.chapter,r=routes[i],cv=b.querySelector('canvas'),g=cv.getContext('2d'),bg=A['pais'+(i+1)];
  const width=bg.height*1.53;g.drawImage(bg,(bg.width-width)*[0,.64,.98,.06,.24,.93,.35,1][i],0,width,bg.height*.86,0,0,564,320);
  const a=g.createLinearGradient(0,0,0,320);a.addColorStop(.24,'#1b100300');a.addColorStop(1,'#291436a1');g.fillStyle=a;g.fillRect(0,0,564,320);
  function paint(id,x,y,h,rot=0,flip=1){
   const t=A[id],w=t.width/t.height*h;
   g.save();g.translate(x,y);g.rotate(rot);g.scale(flip,1);g.shadowColor='#2109289b';g.shadowBlur=14;g.shadowOffsetY=9;g.drawImage(t,-w/2,-h/2,w,h);g.restore()
  }
  if(i===0){paint('moll',310,332,147);paint('passa2',206,151,226);paint('sac',320,160,91);paint('sac',374,148,106,.18);paint('carro',354,205,127)}
  if(i===1){paint('nenufar',395,265,87);paint('06-ales',181,198,134,-.16,-1);paint('06-petit',307,164,188)}
  if(i===2){paint('caixa',212,201,181,-.1);paint('poma',373,230,101,.17);paint('poma',373,106,82,-.5)}
  if(i===3){paint('barca',367,169,252,-.085);paint('bandera',156,220,122)}
  if(i===4){paint('globus',348,140,259,-.05);paint('globus',132,145,98,.12)}
  if(i===5){paint('cristall',281,170,235,-.05);paint('cristall',398,228,116,.24)}
  if(i===6){paint('fanal',172,139,220,.12);paint('fanal',376,202,163,-.17)}
  if(i===7){paint('tinet-meli-celebracio',244,193,210);paint('corona',270,58,72,-.09)}
  b.onclick=()=>openRoad(i)
 }
}
function bindRoad(){
 $('prevPart').onclick=()=>lookAt(m.part-1);
 $('nextPart').onclick=()=>lookAt(m.part+1);
 $('grain').onclick=()=>{
  if(!voyage||trial)return;
  const z=copy(m);z.friction=(z.friction+1)%3;
  roadCommit(z,['FUSTA LLISA. EL CARRETÓ CORRE MÉS.','FUSTA NORMAL.','FUSTA ASPRA. AJUDA A FRENAR.'][z.friction]);
  fx('fusta',.13)
 };
 $('fast').onclick=()=>{if(voyage&&trial?.playing){voyage.fast=!voyage.fast;$('fast').setAttribute('aria-pressed',String(voyage.fast))}}
}
function openRoad(i){
 if(voyage)leaveRoad();
 const doc=db.roads[i],def=routes[i];
 voyage={id:i,def,doc,hist:doc.span.map(()=>[]),cam:doc.index*STRIDE,pan:null,fast:false,guideN:0,sparks:[],tip:null};
 db.last=i;lesson=-1;awaitTool=false;free=false;demo=null;running=true;trial=drag=drop=null;lastTime=0;
 $('game').hidden=false;$('cover').hidden=true;$('map').hidden=true;
 $('game').className='journey';$('game').style.backgroundImage='none';flow.clearRect(0,0,W,H);
 for(let id of ['desk','pass','load','tutor','parade','changeWater'])$(id).hidden=true;
 $('routeStrip').hidden=false;$('steer').hidden=false;
 $('ribbon').querySelector('small').textContent='EL PONT TRENCAT';$('place').textContent=def.name;
 $('ribbon').classList.toggle('small',def.name.length>=22);
 $('routeStrip').innerHTML=doc.span.map((d,k)=>'<button data-part="'+k+'" aria-label="Tram '+(k+1)+'"><canvas width="160" height="82"></canvas>'+icon('tick')+'</button>').join('');
 for(const b of $('routeStrip').children)b.onclick=()=>lookAt(+b.dataset.part);
 roadEdit(doc.index);music();saveState();paintRoad();if(!frameRequest)frameRequest=requestAnimationFrame(loop)
}
function leaveRoad(){
 if(!voyage)return;
 saveState();voyage=null;running=false;trial=null;drag=null;glint=null;guide=null;rampStart=null;moving=0;pin=null;
 $('game').className='';$('game').classList.remove('one-action');
 for(let id of ['routeStrip','steer','fast','grain'])$(id).hidden=true;
 for(let b of $('routeStrip').children)b.disabled=false;
 $('pass').hidden=false;$('hint').disabled=false;$('hint').hidden=false;
 $('ribbon').querySelector('small').textContent='EL PONT TRENCAT';focusControl();quiet()
}
function drawStrip(){
 const {doc}=voyage;
 for(let b of $('routeStrip').children){
  let j=+b.dataset.part,d=doc.span[j],g=b.firstChild.getContext('2d');
  b.setAttribute('aria-current',j===m.part?'step':'false');b.classList.toggle('visited',j<doc.done);
  b.classList.toggle('fault',!!trial?.problem&&j===m.part);
  b.disabled=!!trial;
  g.clearRect(0,0,160,82);g.lineCap='round';
  let y=x=>40+(profile(d,X(x))-452)*.19;
  function line(a,b,f,t,col,w){g.beginPath();g.moveTo(a,b);g.lineTo(f,t);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
  const cream='#ffefb5';
  for(let i=0;i<=12;i++){
   let x=14+11*i;
   if(i===0||i===12||d.anchor[i]==='pilar')line(x,y(i),x,72,cream,6);
   if(isRope(d.anchor[i]))line(d.anchor[i]==='corda0'?14:146,11,x,y(i),'#ffd355',5);
   if(d.plank[i])line(x,y(i),x+11,y(i+1),'#fff4cf',8)
  }
  if(!cleared(d)){let gap=missing(d),x=14+11*(gap.i+gap.size/2);line(x-6,40,x+6,40,'#ffb54b',5);line(x,34,x,46,'#ffb54b',5)}
 }
}
function suggested(d){
 const s=sector(d),gap=missing(d);
 if(gap)return gap.size<4?'curt':'taula';
 if(s.boat&&laneBlock(d)?.type==='post')return 'pilar';
 if(s.form||s.gem||s.boat&&laneBlock(d))return 'falca';
 if(s.rings&&!reach(d).rocks.length)return 'corda';
 return reach(d).rocks.length?'pilar':'falca'
}
function roadUI(){
 const v=voyage,doc=v.doc,d=m,ch=reach(d);
 $('game').classList.toggle('trial',!!trial);$('game').classList.toggle('playing',!!trial?.playing);
 $('game').classList.toggle('one-action',!!trial&&!trial.playing);
 $('game').classList.toggle('fastened',!!v.fast);
 $('tray').hidden=!!trial;$('trials').hidden=!trial;$('again').hidden=true;$('fast').hidden=!trial?.playing;
 $('fast').setAttribute('aria-pressed',String(v.fast));
 $('change').querySelector('span').textContent=trial?.playing?'ATURA':'ARREGLA EL PONT';
 $('change').querySelector('use').setAttribute('href',trial?.playing?'#i-stop':'#i-edit');
 $('steer').hidden=!!trial;$('prevPart').disabled=d.part===0;$('nextPart').disabled=d.part===doc.span.length-1;
 $('hint').hidden=!!trial?.playing;
 $('undo').disabled=!v.hist[d.part].length;
 for(const b of $('materials').querySelectorAll('[data-tool]'))b.hidden=!ch.keys.includes(b.dataset.tool);
 $('grain').hidden=!v.def.surface;$('grain').lastChild.textContent=['LLISA','NORMAL','ASPRA'][d.friction];
 $('grain').dataset.surface=d.friction;
 drawStrip()
}
function roadEdit(j,msg,preferred){
 trial=null;drag=null;glint=null;guide=null;moving=0;rampStart=null;pin=null;focusControl();
 const v=voyage;m=v.doc.span[j];v.doc.index=j;v.guideN=0;v.sparks=[];v.tip=null;v.gear=v.lane=null;
 select(preferred||suggested(m),false);roadUI();message(msg||sector(m).task)
}
function panTo(end,seconds=.44){
 const v=voyage;v.pan=null;
 if(reduced.matches||Math.abs(v.cam-end)<2){v.cam=end;return}
 v.pan={begin:v.cam,end,t:0,seconds:seconds+Math.min(.4,Math.abs(v.cam-end)/STRIDE*.061)}
}
function lookAt(j){
 if(!voyage||trial||j<0||j>=voyage.doc.span.length||j===m.part)return;
 roadEdit(j);panTo(STRIDE*j);saveState()
}
function roadTool(t){
 voyage.guideN=0;
 if(t==='llapis')message('DIBUIXA EL CAMÍ DAMUNT LA FUSTA.');
 if(t==='falca')message('UNEIX DOS PUNTS DE FUSTA AMB EL DIT.');
 if(t==='pilar')message('TOCA UNA ROCA O MOU UN PILAR A UNA ALTRA ROCA.');
 if(t==='curt')message('TOCA UN BUIT PER POSAR-HI UN TAULÓ CURT.');
 if(t==='taula')message('TOCA UN BUIT GROS PER POSAR-HI UN TAULÓ LLARG.')
}
function roadEndPoint(){
 let x=X(snap(rampStart.x));
 cue({x,y:profile(m,x),kind:'mark'},'ARA TOCA ON VOLS QUE ACABI LA RAMPA.')
}
function roadTie(r){
 const x=ring(r).x;
 cue({x,y:241,kind:'mark'},'ARA TOCA LA FUSTA PER LLIGAR-HI LA CORDA.')
}
function roadCommit(z,msg,x,y,record=true){
 const v=voyage;
 if(!v||trial||!valid(z)||z.part!==m.part||JSON.stringify(m)===JSON.stringify(z))return false;
 const j=z.part,h=v.hist[j];
 if(record){h.push(copy(m));if(h.length>55)h.shift()}
 v.doc.done=Math.min(v.doc.done,j);v.doc.span[j]=z;
 roadEdit(j,msg,tool);
 if(Number.isFinite(x))burst(x,y);
 saveState();return true
}
function roadUndo(){
 if(trial)return;const h=voyage.hist[m.part];if(!h.length)return;
 roadCommit(h.pop(),'HEM DESFET EL DARRER CANVI.',null,null,false)
}
function clearPart(){
 if(trial)return;
 confirmBox('TORNAM A COMENÇAR AQUEST TRAM?','ELS ALTRES TRAMS QUEDARAN IGUAL.','SÍ',()=>{
  const j=m.part,z=roadModel(m.route,j);roadCommit(z,sector(z).task);roadEdit(j);saveState()
 })
}
function roadDown(e,t,p){
 const v=voyage;
 if(trial){if(trial.problem&&!t&&Math.hypot(p.x-trial.problem.x,p.y-trial.problem.y)<100)roadRepair();return true}
 if(v.pan){v.cam=m.part*STRIDE;v.pan=null}
 if(t)return false;
 const s=sector(m);
 if(s.lift&&Math.hypot(p.x-1435,p.y-profile(m,R)-91)<67){
  if(!cleared(m)){message('PRIMER COMPLETA LA FUSTA. DESPRÉS GIRA LA RODA.');return true}
  let z=copy(m);shapeLift(z);const from=copy(m);
  if(roadCommit(z,z.h[6]>m.h[6]?'LA RODA HA ALÇAT EL PONT.':'LA RODA HA ABAIXAT EL PONT.',1435,profile(m,R)+91)){v.gear={from,t:now};fx('fusta',.22)}
  return true
 }
 if(s.boat&&Math.abs(p.x-X(m.lane))<86&&Math.abs(p.y-305)<95&&(p.y<275||Math.abs(p.y-profile(m,p.x))>52)){
  let z=copy(m);z.lane=z.lane===8?4:z.lane+2;
  const from=m.lane;
  if(roadCommit(z,'NA MELI PROVARÀ DE PASSAR PER AQUÍ.',X(z.lane),310)){v.lane={from,t:now};fx('aigua-xof',.14)}
  return true
 }
 if(p.y<204||p.y<275&&(p.x<L-64||p.x>R+64)){
  e.currentTarget.setPointerCapture(e.pointerId);drag={...p,id:e.pointerId,skimming:true,raw:p,t:'skip',pts:[p],moved:false};return true
 }
 return false
}
function roadUp(g){
 if(g.skimming){if(Math.abs(g.x-g.raw.x)>86)lookAt(m.part+Math.sign(g.raw.x-g.x));return true}
 if(!g.fromTool&&!g.moved&&g.x<344&&g.y>=profile(m,L)-160&&g.y<=profile(m,L)+36){roadStart();return true}
 return false
}
function pickSpan(){
 const z=db.roads[db.last];
 dialog('QUIN TRAM VOLS COPIAR?',routes[db.last].name+' · L’ADAPTAREM A LES RIBES DEL TALLER.',
  '<div class="line">'+z.span.map((d,j)=>'<button class="saved segment" data-piece="'+j+'" aria-label="Tram '+(j+1)+'"><canvas width="360" height="180"></canvas></button>').join('')+'</div>');
 for(let b of box.querySelectorAll('[data-piece]')){
  let d=z.span[+b.dataset.piece];roadThumb(b.firstChild,d);
  b.onclick=()=>{closeBox();openCopy(workshopSpan(d))}
 }
}
/* La pista posa el focus en la causa. Només modifica el pont qui juga. */
const causes={
 hole:['FALTA FUSTA EN AQUEST BUIT.','HI CABEN DIVERSOS TAULONS. TRIA LA LLARGADA.'],
 bend:['EL PONT ES DOBLEGA SOTA EL PES.','QUÈ POT AGUANTAR LA FUSTA DES DE DALT O DES DE BAIX?'],
 sway:['LA CORDA ESTIRA MÉS D’UN COSTAT.','PROVA DE REPARTIR EL PES ENTRE LES DUES ANELLES.'],
 steep:['EL CARRETÓ NO POT PUJAR AQUESTA COSTA.','ALLARGA LA PUJADA O DIBUIXA UN CAMÍ MÉS SUAU.'],
 step:['AQUEST GRAÓ ÉS MASSA ALT PER ALS ANEGUETS.','RESSEGUEIX LA FUSTA I SUAVITZA AQUEST TROS.'],
 spill:['AI, LES POMES! BAIXAM MASSA DE PRESSA.','ALLARGA LA BAIXADA O PROVA UNA FUSTA QUE FRENI.'],
 post:['EL PILAR TAPA EL PAS DE LA BARCA.','POTS MOURE EL PILAR O TOCAR LA BARCA PER CANVIAR DE CANAL.'],
 mast:['LA VELA TOCA EL PONT.','NECESSITA MÉS ESPAI. PROVA UN ARC O UN ALTRE CANAL.'],
 high:['EL CARRETÓ PASSA MASSA ENFORA DE LA LLUM.','ACOSTA EL CAMÍ A LA LLUM. POTS FER UN ARC AMB EL DIT.']
};
function roadText(p,more=false){
 if(p.type==='high'&&voyage.id===5)return more?'FES PASSAR LA FUSTA PER LA RATLLA QUE BRILLA.':'EL CRISTALL QUEDA MASSA AMUNT.';
 if(p.type==='bend'&&more&&!reach(m).rings)return 'ON PODRÍEM POSAR UN PILAR? CERCA UNA ROCA.';
 if(p.type==='bend'&&more&&!reach(m).rocks.length)return 'NO HI HA ROQUES. DES D’ON POTS PENJAR EL PONT?';
 if(p.type==='hole'&&p.size===2&&more)return 'AQUÍ HI CAP UN TAULÓ CURT.';
 return causes[p.type]?.[more?1:0]||sector(m).task
}
function roadHint(){
 const v=voyage;
 if(trial?.playing)return;
 if(trial)roadRepair();
 if(rampStart){roadEndPoint();return}
 if(pin!==null){roadTie(pin);return}
 const p=roadReport(m);
 if(!p){
  guide=null;
  if(m.part+1<v.doc.span.length){
   message('AQUEST TRAM FA BONA CARA. PROVA’L O MIRA EL SEGÜENT.');focusControl($('nextPart'))
  }else{message('JA POTS PROVAR EL VIATGE!');focusControl($('play'))}
  return
 }
 const more=v.guideN++>0;
 cue({...p,warning:true},roadText(p,more))
}
function roadStart(){
 const v=voyage;if(!v||trial)return;
 const j=v.doc.done===v.doc.span.length?0:Math.min(m.part,v.doc.done);
 v.pan=null;v.cam=STRIDE*j;v.gear=v.lane=null;
 drag=guide=rampStart=glint=null;pin=null;moving=0;focusControl();
 trial={playing:true,metres:0,first:j,index:j,clock:0,acc:0,gifts:[],success:[],problem:null,phase:'run'};
 runPart(j,0);fx('fusta',.13)
}
function runPart(j,speed){
 const v=voyage,t=trial,r=v.def,d=v.doc.span[j],s=sector(d);
 m=d;v.doc.index=j;
 t.model=d;t.index=j;t.phase='run';t.take=0;t.boat=0;t.clock=0;
 t.exit=j===v.doc.span.length-1?cartEnd:cartStart+STRIDE;
 t.ride=r.ducks?null:runCart(d,speed,t.exit);
 t.x=cartStart;t.duckFault=r.ducks||r.party?duckBlock(d):null;
 t.block=s.boat?laneBlock(d):null;t.collected=false;
 let label=r.ducks?['ANAM A CERCAR LA MARE!','UN ANEGUET MÉS!','JA SOM QUATRE!','MARE, JA VENIM!'][j]:
  v.id===0?['EL PRIMER SAC!','ARA DUIM DOS SACS!','TRES SACS! AGUANTARÀ EL PONT?','CAP AL MOLÍ!'][j]:
  s.boat?'PER DAMUNT I PER DAVALL!':s.gem?(v.id===5?'A CERCAR EL CRISTALL!':'ENCENEM EL FANALET!'):
  r.sky?(s.wind<0?'EL VENT BUFA DE CARA!':s.wind>0?'EL VENT ENS EMPENY!':'EL CORREU JA ÉS EN CAMÍ!'):
  r.fragile||s.fragile?'A POC A POC, QUE DUIM POMES!':r.party?'TOTHOM CAP AL CASTELL!':r.goal;
 message(label);roadUI();saveState()
}
function roadCrash(p){
 const t=trial,v=voyage;t.playing=false;t.problem=p;t.phase='fail';t.clock=0;
 t.crashCam=v.cam;panTo(STRIDE*m.part,.25);v.doc.done=Math.min(v.doc.done,m.part);
 message(roadText(p));roadUI();
 if(p.type==='post'||p.type==='mast')fx('aigua-xof',.21);else if(p.type==='step'&&v.def.ducks)fx('anecs-quac',.11);else fx('base',.2);
 saveState()
}
function roadRepair(){
 if(!trial)return;
 const p=trial.problem,j=m.part,v=voyage;
 const t=p?({step:'falca',steep:'falca',spill:'falca',post:'pilar',mast:'llapis',high:'llapis',hole:p.size===2?'curt':'taula',sway:'corda',bend:reach(m).rocks.length?'pilar':'corda'})[p.type]:tool;
 roadEdit(j,p?roadText(p,true):null,t);panTo(STRIDE*j,.24);if(p)guide={...p,warning:true};
 saveState()
}
function roadStep(){
 const t=trial,v=voyage,d=m,r=v.def,s=sector(d),old=t.x;
 if(t.ride){t.ride.update();t.x=t.ride.x}
 else t.x=Math.min(t.exit,t.x+227*step);
 t.metres+=t.x-old;
 v.cam=clamp(STRIDE*d.part+t.x-CX,STRIDE*t.first,STRIDE*(v.doc.span.length-1));
 if(s.boat)t.boat=clamp((t.x-360)/860,0,1);
 const failure=roadFault(d,t.x,t.ride,t.duckFault,t.block);
 if(failure){roadCrash(failure);return}
 if(s.gem&&!t.collected){
  const k=s.gemAt||6;
  if(t.x>=X(k)-30){
   t.collected=true;t.gifts.push(d.part);t.take=now;
   shineWorld(X(k)+d.part*STRIDE,s.gem-84,1);fx('fibra',.17)
  }
 }
 if(t.x<t.exit-.001)return;
 const last=d.part===v.doc.span.length-1;
 const done=Math.max(v.doc.done,d.part+1),index=last?d.part:d.part+1;
 const roads=db.roads.slice(),won=last&&!db.won.includes(v.id)?[...db.won,v.id]:db.won;
 roads[v.id]={...v.doc,done,index};
 // El tram superat i el següent punt de represa formen un sol desament.
 saveProgress({roads,won},()=>{
  v.doc.done=done;v.doc.index=index;db.won=won;
  t.success.push(d.part);drawStrip();
  shineWorld(d.part*STRIDE+R+149,profile(d,R)-96,.85);
  if(!last){
   if(v.id===0&&d.part<2)fx('fusta',.17);
   runPart(index,t.ride?.v||0);return
  }
  t.phase='end';t.clock=0
 })
}
function roadWin(){
 const t=trial,v=voyage; t.playing=false;
 const last=v.id===routes.length-1;
 const art=['tinet-meli-regal-flor','06-mare','tinet-meli-abracada','barca','globus','cristall','fanal','tinet-meli-celebracio'][v.id];
 dialog('HO HEM ACONSEGUIT!',v.def.end,image(art,'people')+
 '<div class="line end"><button id="redo" class="purple">'+icon('retry')+'TORNA A JUGAR</button><button id="next" class="gold">'+(last?'AVENTURES':'SEGÜENT')+icon('arrow')+'</button></div>',true);
 $('redo').onclick=()=>{closeBox();db.roads[v.id]=roadDoc(v.id);openRoad(v.id)};
 $('next').onclick=()=>{closeBox();if(last)mapView();else openRoad(v.id+1)}
}
function roadFrame(dt){
 const v=voyage,t=trial;
 if(v.pan){
  const p=v.pan;p.t+=dt;
  v.cam=mix(p.begin,p.end,ease(p.t/p.seconds));
  if(p.t>=p.seconds){v.cam=p.end;v.pan=null}
 }
 if(t){
  if(t.phase==='run'){
   t.acc+=dt*(reduced.matches?12:v.fast?4:1.55);
   while(t.acc>=step&&t.phase==='run'&&!pendingSave){t.acc-=step;roadStep()}
  }else{
   t.clock+=dt*(reduced.matches?6:1);
   if(t.phase==='end'&&t.clock>(v.def.party?3.7:1.85)){roadWin();return}
  }
 }
 paintRoad()
}
