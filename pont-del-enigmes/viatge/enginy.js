'use strict';
// Peces il·lustrades. Coordenades dels retalls dins les dues làmines RGBA.
const atlas={
 nit:[100,2,225,409],dia:[513,2,223,409],papallona:[834,57,412,307],
 moli:[41,419,338,407],aspes:[424,412,405,399],flor:[837,453,410,349],
 pes:[71,854,277,380],cistell:[425,894,397,315],fanal:[891,829,293,420],
 colze:[11,10,602,602],recte:[638,10,602,602],taula:[0,752,626,368],font:[644,630,607,607]
};
function painted(g,key,x,y,w,h){
 const box=atlas[key],sheet=['colze','recte','taula','font'].includes(key)?'canals':'festa';
 h=h||w*box[3]/box[2];
 const crop=svg(g,'svg',{x:x-w/2,y:y-h/2,width:w,height:h,viewBox:box.join(' '),overflow:'hidden',preserveAspectRatio:'none'});
 svg(crop,'image',{href:sheet+'.png',width:1254,height:1254});
 return crop;
}
function lampPost(g,x,y,on,h){
 const lamp=group(g,[x,y],'shadow');
 if(on)svg(lamp,'circle',{r:h*.68,cy:-h*.2,fill:'url(#shine)'});
 painted(lamp,on?'dia':'nit',0,0,h*.55,h);
 return lamp;
}
function touchPiece(g,key,title){
 g.id='toy-'+key;
 g.dataset.toy=key;g.classList.add('hot');
 g.setAttribute('role','button');g.setAttribute('tabindex','0');
 g.setAttribute('aria-label',title);
 g.addEventListener('keydown',e=>{
  if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();useToy(key)}
 });
}
function useToy(key){
 if(done||busy)return;
 clearHint();
 if(number===7)chooseWeight(+key);
 if(number===8)turnCanal(+key);
 if(number===12)sendLantern();
}
function highlightToy(key,text){
 clearHint();hint=$('toy-'+key);
 if(hint)hint.classList.add('hinted');
 say(text);
}
// J07. Cada pes té tantes estrelles com unitats de contrapès.
function totalWeight(){return [1,2,3].reduce((n,i)=>n+(flags['w'+i]?i:0),0)}
function goldStar(g,x,y){
 const pin=group(g,[x,y]);
 svg(pin,'path',{d:'M0 -8 2.4 -2.6 8 -2.2 4 1.7 5 7 0 4.5 -5 7 -4 1.7 -8 -2.2 -2.4 -2.6Z',fill:'#ffe34a',stroke:'#602707','stroke-width':1.4,'stroke-linejoin':'round'});
}
function weights(g){
 const table=group(g,[250,213],'','weights');
 painted(table,'taula',0,0,219,135);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*23;
  svg(table,'circle',{cx:x,cy:-34,r:9.4,stroke:'#eab655',fill:'#3c1c18'});
  if(i<totalWeight())goldStar(table,x,-34);
 }
 for(let i=1;i<=3;i++){
  const weight=group(table,[(i-2)*57,1]),size=24+5*i;
  touchPiece(weight,i,'Pes de '+i+(i===1?' estrella':' estrelles'));
  svg(weight,'rect',{x:-27,y:-31,width:54,height:80,fill:'transparent'});
  if(flags['w'+i]){
   svg(weight,'ellipse',{rx:25,ry:30,fill:'url(#shine)'});
   svg(weight,'path',{d:'M8 -19 l5 5 10 -12',class:'check'});
  }
  painted(weight,'pes',0,0,size);
  for(let n=0;n<i;n++){
   goldStar(weight,(n-(i-1)/2)*16,32);
  }
 }
}
function chooseWeight(i){
 if(flags.weight||!at('weight'))return;
 const k='w'+i;
 if(!flags[k]&&totalWeight()+i>4){
  say('PESA MASSA! TOCA UN PES PER LLEVAR-LO.');tone(247);return;
 }
 flags[k]=!flags[k];tone(330+totalWeight()*65);
 if(totalWeight()===4){
  flags.weight=true;tone(880,.16);refresh();
 }else{
  drawExtras();
  if(flags.w1&&flags.w2)say('JA HI HA DOS PESOS. CANVIA’N UN!');
  else if(totalWeight()===3)say('FALTA UNA ESTRELLA. QUIN PES HI POSARÀS?');
  else say('FALTEN '+(4-totalWeight())+' ESTRELLES. QUIN PES HI POSARÀS?');
 }
}
// J08. La font alimenta tres peces. Només s'omple la part ja connectada.
const canals=[[382,278,2],[382,334,0],[326,334,0]];
function canalAngle(i){return flags.channels?.[i]??[1,2,1][i]}
function firstDry(){return canals.findIndex((c,i)=>canalAngle(i)!==c[2])}
function water(g,d){
 for(const [color,w] of [['#105768',8],['#1497ac',6],['#60f5ea',3.3],['#f5ffff',1.45]]){
  svg(g,'path',{d,stroke:color,fill:'none','stroke-width':w,'stroke-linecap':'round',class:w===1.45?'current':''});
 }
}
function drawCanals(g){
 const pool=svg(g,'g',{class:'shadow',id:'channels'});
 painted(pool,'font',443,282,66);
 const dry=firstDry();
 for(let i=0;i<3;i++){
  const [x,y]=canals[i],tile=group(pool,[x,y]);
  if(!flags.sluice)touchPiece(tile,i,'Gira sa pedra '+(i+1));
  const stone=svg(tile,'g',{transform:'rotate('+90*canalAngle(i)+')'});
  painted(stone,i===2?'recte':'colze',0,0,57);
 }
 const flow=svg(pool,'g',{'pointer-events':'none'});
 water(flow,'M418 278 H409');
 if(dry!==0)water(flow,'M410 278 H391 Q382 278 382 287 V306');
 if(dry<0||dry>1)water(flow,'M382 306 V325 Q382 334 373 334 H354');
 if(dry<0)water(flow,'M354 334 H298 Q288 334 281 324');
 if(dry>=0&&at('sluice')){
  const [x,y]=canals[dry];star(flow,x+19,y-22);
 }
}
function turnCanal(i){
 if(flags.sluice)return;
 if(!at('sluice')){say('DU NA MELI A SA RODA DE S’AIGUA!');return}
 flags.channels??=[1,2,1];
 flags.channels[i]=(flags.channels[i]+1)%(i===2?2:4);
 drawExtras();tone(392+55*i);
 if(firstDry()<0){say('S’AIGUA FA GIRAR SA RODA!');mechanism('sluice')}
 else say('DEIXA PASSAR S’AIGUA FINS A SA RODA!');
}
function drawExtras(){
 const g=$('extras');g.replaceChildren();
 if(number===7&&!flags.weight&&at('weight'))weights(g);
 if(number===8)drawCanals(g);
 if(number===12)drawRelay(g);
}
// J11. La placa de l'altra riba allibera el rotor. Cal fer coincidir
// la campana de l'aspa amb el seu encaix daurat.
function millTarget(k){return k==='lc'?0:180}
function millStart(k){return k==='lc'?180:270}
function millAngle(k){return flags[k+'Turn']??millStart(k)}
function windmill(g,k,ready){
 const facing=k==='lc'?1:-1;
 painted(g,'moli',-5,13,63,76);
 const slot=group(g,[facing*51,0]);
 if(!flags[k]){
  svg(slot,'circle',{r:14.5,stroke:'#502703','stroke-width':4,fill:'#ffeab2'});
  svg(slot,'circle',{r:14.5,stroke:'#ffc755','stroke-width':2,fill:'none'});
  piece(slot,k==='lc'?6:7,0,0,14);
 }
 const rotor=svg(g,'g',{id:'turn-'+k});
 const blades=svg(rotor,'g',{transform:'rotate(45)'});
 painted(blades,'aspes',0,0,69,68);
 if(!flags[k]){
  const bell=svg(group(rotor,[31,0]),'g',{id:'bell-'+k,transform:'rotate('+(-millAngle(k))+')'});
  piece(bell,k==='lc'?6:7,0,0,22);
 }
 spin(rotor,millAngle(k));
 if(flags[k])rotor.classList.add('turning');
 if(ready)svg(g,'path',{class:'arrow',d:'M-16 -32 A36 36 0 0 1 17 -31 M10 -31 L18 -30 16 -38'});
}
function turnMill(k,angle){
 if(!available(k)||!at(k))return;
 const next=((Math.round((angle??millAngle(k)+90)/90)*90)%360+360)%360;
 flags[k+'Turn']=next;spin($('turn-'+k),next);spin($('bell-'+k),-next);
 if(next===millTarget(k)){say('ES MOLÍ JA RODA!');mechanism(k)}
 else{tone(330);say('APUNTA SA CAMPANA CAP A SA SEVA PARELLA!')}
}


// J10. La papallona mostra el recorregut. Cada encert obre un nenúfar.
// El dibuix de cada campana fa que també es pugui jugar sense so.
let concert=0;
function stopConcert(){
 cancelAnimationFrame(concert);concert=0;
 $('flight').replaceChildren();
 $('stage').classList.remove('listening');
 for(const el of stage.querySelectorAll('.singing'))el.classList.remove('singing');
}
function newSong(){
 if(number!==10)return;
 const patterns=[['leaf','star','moon','star'],['moon','leaf','star','leaf'],['star','moon','star','leaf']];
 const others=patterns.filter(a=>a[0]!==L.song[0]);
 L.song=others[Math.floor(Math.random()*others.length)];
}
function drawSong(){
 const el=$('notes');el.replaceChildren();
 if(!L.song||!flags.score||number===12&&flags.song)return;
 const [x,y]=L.staff,n=L.song.length;
 const g=group(el,[x,y],flags.song?'finished':'score');
 if(!flags.song){
  g.setAttribute('role','button');g.setAttribute('tabindex','0');
  g.setAttribute('aria-label','Torna a escoltar sa melodia');
  svg(g,'rect',{x:-79,y:-24,width:158,height:48,fill:'transparent'});
 }
 if(number===12){
  rope(g,-87,-16,87,-16);
  for(const side of [-1,1]){
   rope(g,87*side,-16,116*side,-36);
   star(g,87*side,-16);
  }
 }
 L.song.forEach((s,i)=>{
  const left=(i-(n-1)/2)*(number===10?38:36);
  const note=group(g,[left,0],'note');
  if(number===10){
   if(i<step)painted(note,'flor',0,0,38);
   else{
    painted(note,'flor',0,1,32).setAttribute('class','waiting');
    if(i===step)star(note,0,-1);
   }
  }else{
   if(i<step)svg(note,'circle',{r:30,fill:'url(#shine)'});
   const lantern=painted(note,'fanal',0,0,26,38);
   if(i>=step)lantern.setAttribute('class','unlit');
   if(i>=step){
    if(i===step)svg(note,'circle',{r:16,cy:-2,fill:'#fff2d6',stroke:'#ffc744','stroke-width':2});
    piece(note,bells[s],0,-2,i===step?20:14);
   }
  }
 });

}
function playSong(){
 if(!L.song||!flags.score||flags.song||busy||done)return;
 stopConcert();mute();
 const notes=$('notes').querySelectorAll('.note'),score=L.song;
 const speed=number===10?1120:800;
 const garden=number===10;
 const flight=$('flight'),wing=group(flight,L.staff,'shadow','butterfly');
 if(garden){painted(wing,'papallona',0,0,43);stage.classList.add('listening')}
 const start=performance.now();
 let last=-1,from=garden?object('score'):L.staff;
 const landings=score.map(k=>plus(object(k),0,-22));
 function tick(now){
  const pos=(now-start)/speed,i=Math.floor(pos),fraction=pos-i;
  if(i>=score.length){stopConcert();return}
  const dest=landings[i],k=score[i];
  const u=reduced.matches?1:Math.min(1,fraction/.53);
  if(garden){
   const a=between(i?landings[i-1]:from,dest,u);
   const p=plus(a,0,-Math.sin(Math.PI*u)*20);
   setXY(wing,p);
  }
  if(last!==i&&u===1){
   for(const node of stage.querySelectorAll('.singing'))node.classList.remove('singing');
   $('action-'+k).classList.add('singing');
   notes[i]?.classList.add('singing');
   tone(pitch[k]);last=i;
   const cue=$('cue');if(cue)cue.remove();
   if(garden){
    const symbol=group(flight,plus(L.staff,(i-1.5)*38,-6),'shadow','cue');
    piece(symbol,bells[k],0,0,25);
   }
  }
  concert=requestAnimationFrame(tick);
 }
 concert=requestAnimationFrame(tick);
}
// J12. Els dos ratolins s'han de col·locar a les voreres. Només llavors
// poden passar el fanalet per damunt el riu i donar llum a la manivela.
const sender=[351,117],receiver=[465,117];
function relayReady(){return flags.song&&!flags.sent&&at('west')&&at('east')}
function drawRelay(g){
 if(!flags.song)return;
 if(flags.sent){
  lampPost(g,324,144,true,60);lampPost(g,488,151,true,60);
  if(flags.crank){
   for(const [x,y,h] of [[91,100,30],[189,86,20],[338,82,24],[478,87,22],[626,109,26],[766,83,32]]){
    const light=group(g,[x,y],'sky-light');
    svg(light,'circle',{r:h,fill:'url(#shine)'});painted(light,'fanal',0,0,h*.69,h);
   }
  }
  return;
 }
 for(const key of ['west','east']){
  const ring=group(g,P[key],at(key)?'here':'');pad(ring,0,0);
 }
 if(!relayReady())return;
 const dest=group(g,receiver,'landing');
 svg(dest,'ellipse',{rx:20,ry:22,stroke:'#ffeca3',fill:'#fff9ad67','stroke-width':2,'stroke-dasharray':'4 3'});
 star(dest,0,0);
 const src=group(g,sender,'shadow');
 touchPiece(src,'light','Envia es fanalet a na Meli');
 svg(src,'circle',{r:28,fill:'url(#shine)'});
 painted(src,'fanal',0,0,32);
}
function sendLantern(){
 if(!relayReady()||busy||done)return;
 const light=$('toy-light');
 say('SA LLUM ARRIBA A NA MELI!');
 tone(523);tone(659,.22);tone(784,.44);
 animate(950,t=>setXY(light,plus(between(sender,receiver,t),0,-24*Math.sin(t*Math.PI))),()=>{flags.sent=true});
}
function otherHint(){
 if(number===7&&at('weight')&&!flags.weight){
  const key=flags.w2?2:flags.w1?3:1;
  highlightToy(key,flags.w2?'LLEVA ES PES DE DUES ESTRELLES.':'TOCA ES PES QUE BRILLA!');return true;
 }
 if(number===8&&at('sluice')&&!flags.sluice){
  highlightToy(firstDry(),'TOCA SA PEDRA QUE BRILLA PER GIRAR-LA!');return true;
 }
 if(number===12&&relayReady()){highlightToy('light','PASSA ES FANALET A NA MELI!');return true}
 return false;
}

