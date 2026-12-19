// El viatge de la llavor · Àudio de l'excursió. No necessita cap fitxer de so.
// El primer motiu recull la melodia de l'entrada al mirador, en sol major.
const [soFrame,soStop,soRabbit]=(()=>{
 let state=null,away=false,air=null;
 const rand=(a,b)=>a+(b-a)*Math.random();
 function stop(){
   const s=state;state=null;
   if(!s)return;
   for(const node of s.live){try{node.stop()}catch{}}
   s.live.clear();
   s.out.disconnect();s.reflections.disconnect();
   try{s.master.disconnect(s.room)}catch{}
 }
 window.addEventListener('blur',()=>{away=true;stop()});
 window.addEventListener('focus',()=>{away=false});
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',()=>{away=false});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else away=!document.hasFocus()});
 function gain(target,v){
   const g=ac.createGain();g.gain.value=v;g.connect(target);return g
 }
 function lp(target,hz){
   const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;
   f.Q.value=.4;f.connect(target);return f
 }
 function start(s,o,at,len=0,offset=0){
   s.live.add(o);o.onended=()=>s.live.delete(o);
   if(o.buffer)o.start(at,offset);else o.start(at);
   if(len)o.stop(at+len)
 }
 function noise(s,dest,freq,q,at,len=0,end=freq){
   const w=ac.createBufferSource(),bp=ac.createBiquadFilter();
   w.buffer=air;w.loop=true;bp.type='bandpass';bp.Q.value=q;
   bp.frequency.setValueAtTime(freq,at);
   if(len&&freq!==end)bp.frequency.exponentialRampToValueAtTime(end,at+len);
   w.connect(bp);bp.connect(dest);
   start(s,w,at,len,rand(0,air.duration))
 }
 function open(now){
   if(!air||air.sampleRate!==ac.sampleRate){
     air=ac.createBuffer(1,Math.floor(ac.sampleRate*3.13),ac.sampleRate);
     const z=air.getChannelData(0);for(let i=0;i<z.length;i++)z[i]=Math.random()*2-1;
   }
   const out=gain(master,1),room=ac.createGain();
   // La cova rep també el croac, la nota del bassiot i les bombolles.
   // Només s'envia el senyal sec a les reflexions.
   room.gain.value=0;master.connect(room);
   const reflections=gain(ac.destination,1),soft=lp(reflections,2450);
   for(const [delay,g] of [[.078,.18],[.153,.11],[.261,.057],[.338,.029]]){
     const n=ac.createDelay(.4);n.delayTime.value=delay;room.connect(n);n.connect(gain(soft,g))
   }
   const s={master,out,room,reflections,live:new Set(),music:gain(out,0),beds:[],
     nextBird:now+5.2,nextLap:0,nextDrop:0,nextHull:0,turn:port.turn,cut:-9,
     nextScore:now+.48,bar:0,index:0,last:now-1,on:musicOn,hearRabbit:-1,heard:-1};
   // L'arpa té una mica de ressonància de fusta, sense realimentació.
   const body=lp(out,1700);
   for(const [delay,g] of [[.096,.135],[.221,.067]]){
     const n=ac.createDelay(.3);n.delayTime.value=delay;s.music.connect(n);n.connect(gain(body,g))
   }
   for(const [f,q] of [[274,.85],[1050,1.3],[570,1.4],[2040,.91],[658,.77]]){
     const bed=gain(out,0);s.beds.push(bed);noise(s,bed,f,q,now)
   }
   return s
 }
 function swell(dest,start,dur,volume,rise){
   const g=gain(dest,0);g.gain.setValueAtTime(0,start);
   g.gain.linearRampToValueAtTime(volume,start+rise);
   g.gain.exponentialRampToValueAtTime(.00001,start+dur);
   return g
 }
 function tone(s,dest,at,hz,vol,len,rise,to=hz){
   const o=ac.createOscillator();o.frequency.setValueAtTime(hz,at);
   if(to!==hz)o.frequency.exponentialRampToValueAtTime(to,at+len);
   o.connect(swell(dest,at,len,vol,rise));start(s,o,at,len+.007)
 }
 function breath(s,at,lo,hi,dur,v,rise,q=.74){
   noise(s,swell(s.out,at,dur,v,rise),lo,q,at,dur,hi)
 }
 // El martellet decau molt abans que la làmina. Una segona corda lleugerament
 // desafinada sosté el so de l'arpa, amb una ressonància més curta als aguts.
 function pluck(s,at,midi,vel,lead){
   const f=440*2**((midi-69)/12),m=s.music;
   const d=lead?1.88:midi<54?2.36:1.55;
   tone(s,m,at,f,.057*vel,d,.012);
   tone(s,m,at+.013,f*1.0017,.024*vel,d*.96,.018);
   tone(s,m,at,f*2.002,.021*vel,d*.54,.008);
   tone(s,m,at,f*(lead?3.994:3.006),.008*vel,.32,.004);
   if(lead)tone(s,m,at+.004,f*2.991,.007*vel,.75,.007)
 }
 const songs=[
   // La primera frase del mirador i la resposta.
   [[0,67],[1,69],[2,71],[3,69],[4,66],[5,64],[6,62],
    [7,64],[8,67],[9,71],[10,69],[11.5,67],[12.5,64],[13.5,62],[14,64],[15,67]],
   // Una variació per damunt les fulles.
   [[0,72],[1,71],[2,67],[3.5,64],[4,66],[5,69],[6,74],
    [8,71],[9,67],[10,64],[11,67],[12.5,69],[13.5,66],[15,67]]
 ];
 const bass=[
   [[43,50,59],[38,45,57],[40,47,55],[48,55,64],[43,50,59]],
   [[48,55,64],[38,45,54],[40,47,55],[38,45,57],[43,50,59]]
 ];
 const sheets=songs.map((tune,i)=>{
   const score=tune.map(([beat,n])=>[beat,n,beat%2===0?1:.81,true]);
   bass[i].forEach((chord,b)=>{
     chord.forEach((n,j)=>score.push([b*4+(b===4?[0,.22,.46]:[0,.53,1.49])[j],n,[.58,.36,.33][j],false]));
     if(b<4)score.push([b*4+2.55,chord[1]+12,.27,false])
   });
   score.push([16.62,79,.36,true]);
   return score.sort((a,b)=>a[0]-b[0])
 });
 function score(s,now,shade){
   if(musicOn!==s.on){
     s.on=musicOn;s.index=0;s.nextScore=now+.2
   }
   s.music.gain.setTargetAtTime(s.on?1.32*shade:0,now,(shade<.16||!s.on) ? .024 : .26);
   if(!s.on)return;
   if(s.index===0&&shade<.29&&s.nextScore<now+.17){s.nextScore=now+.8;return}
   const part=sheets[s.bar],beat=.511;
   while(s.index<part.length){
     const [a,n,v,lead]=part[s.index],start=s.nextScore+a*beat;
     if(start>now+.15)return;
     // Si el navegador s'atura, no recuperam notes fora de temps.
     if(start>=now-.08)pluck(s,Math.max(now,start),n,v,lead);
     s.index++
   }
   s.bar=1-s.bar;s.index=0;s.nextScore=now+rand(14,22)
 }
 function lap(s,now,power,cave){
   const v=.013+.025*power;
   breath(s,now,540,1650,.51,.047+.078*power,.086,1.2);
   for(let j=0;j<3;j++){
     const a=now+j*.085+rand(.01,.06),f=rand(235,386)*(cave?1.24:1);
     tone(s,s.out,a,f,v*rand(.49,1),.124,.016,f*1.32)
   }
 }
 function wood(s,now){
   // La closca es vincla un poc quan canvia de sentit.
   for(let j=0;j<5;j++){
     const a=now+.025*j+.007*j*j,f=183+Math.sin(j*.92)*46;
     const v=j===4?.013:.024;
     tone(s,s.out,a,f,v,.123,.007,f*1.14);
     tone(s,s.out,a,f*2.08,v*.56,.075,.004,f*2.13);
     breath(s,a,666,489,.116,.061,.008,1.45)
   }
 }
 function frame(){
   if(!ac||!master||muted||away||document.hidden||mode==='map'||mode==='return'||ac.state!=='running'){
     if(state)stop();return
   }
   const now=ac.currentTime;
   if(!state||master!==state.master){stop();state=open(now)}
   const s=state;
   if(now-s.last<.036&&s.on===musicOn)return;
   s.last=now;
   const p=port,b=bay,h=sky,f=clamp(p.level,0,1);
   const above=h.trip?clamp((t-h.trip.from)/2.38,0,1):h.high?1:0;
   const top=(h.trip&&!h.trip.up?1-above:above)*(1-f);
   const garden=1-f-top,water=f*f;
   const u=b.travel?.q||0,pass=b.travel?.kind||'';
   const cross=pass==='in'||pass==='out',curtain=cross?Math.sin(Math.PI*u):0;
   const cave=water*(cross?ease(pass==='in'?u:1-u):pass==='up'?1-ease(u):b.place==='cove'?1:0);
   const lake=water*(cross?(pass==='in'?1-ease(u):ease(u)):pass==='slide'?ease(u):b.place==='lake'?1:0);
   const run=clamp((Math.abs(b.place==='cove'?b.vx:p.vx+p.waveForce)+Math.abs(b.place==='cove'?b.vy:p.vy)*.62)/475,0,1);
   const breeze=.8+.23*Math.sin(t*.92)+.14*Math.sin(t*1.73);
   const motion=clamp((Math.abs(h.dx)+Math.abs(h.dy))/680,0,1);
   const falls=lake*ease((p.x-1130)/694);
   const reply=h.answering||(h.tune.length>0&&t-h.collar<1.92)||t-h.lastLake<.87||t-b.shine<.86||t-p.whoosh<2.32||p.cascade?.length||t-p.waterNote<.77;
   const gains=[
     (.019*garden+.068*top+.007*water)*breeze+.099*motion*top,
     (.025*garden+.010*top+.003*water)*breeze,
     water*(.018+.046*run)+.043*falls,
     .055*falls+.104*curtain+.014*cave+water*(.006+.026*run),
     .018*cave+.089*curtain
   ];
   s.beds.forEach((v,i)=>v.gain.setTargetAtTime(gains[i]*(reply?.47:1),now,.16));
   s.room.gain.setTargetAtTime(cave*.82,now,.095);
   score(s,now,reply ? .015 : now<s.cut ? .11 : cross ? .17 : cave>.25 ? .32 : water>.57 ? .56 : .78);
   if(f>.9&&p.mode==='sail'&&!b.travel){
     if(p.turn!==s.turn&&now>s.nextHull&&b.place==='lake'){
       wood(s,now);s.nextHull=now+.83
     }
     if(now>s.nextLap&&b.place!=='pools'&&!reply){
       lap(s,now,run,cave>.25);s.nextLap=now+rand(1.7,3.8)/(1+run*2.85)
     }
     if(now>s.nextDrop&&cave>.66&&!reply){
       const freq=rand(660,949);
       tone(s,s.out,now,freq,.034,.284,.008,freq*1.58);
       tone(s,s.out,now+.03,freq*.55,.018,.294,.014,freq*.7);
       s.nextDrop=now+rand(1.75,4.35)
     }
   }
   s.turn=p.turn;
   if(now>s.nextBird&&garden>.6&&!reply&&now>s.cut){
     const f=rand(1790,2170);
     tone(s,s.out,now,f,.012,.22,.034,f*1.33);
     tone(s,s.out,now+.189,f*1.18,.010,.31,.05,f*.82);
     s.nextBird=now+rand(8,15)
   }
 }
 function rabbit(kind){
   const s=state;
   if(!s||muted||away||document.hidden||mode!=='flight')return;
   const at=ac.currentTime;
   if(s.heard===kind&&at-s.hearRabbit<(kind==='sneeze'?.55:.15))return;
   s.heard=kind;s.hearRabbit=at;s.cut=at+(kind==='sneeze'?1.5:.85);
   if(kind==='leaves'){
     for(let j=0;j<5;j++)breath(s,at+j*.117,rand(1400,2650),rand(480,1340),.43,rand(.061,.108),.079,1.13);
   }else if(kind==='sniff'){
     for(const a of [at,at+.253]){
       breath(s,a,471,1200,.23,.197,.133,.97);
       tone(s,s.out,a,206,.026,.203,.121,279)
     }
   }else if(kind==='tickle'){
     tone(s,s.out,at,338,.066,.176,.027,528);
     tone(s,s.out,at+.105,405,.043,.15,.035,611);
     breath(s,at,688,1260,.28,.128,.21);
   }else if(kind==='sneeze'){
     breath(s,at,910,1980,.27,.273,.058);
     breath(s,at+.048,1450,190,.98,.219,.083);
     breath(s,at+.114,519,343,1.14,.175,.125,.86);
     tone(s,s.out,at,388,.106,.47,.042,148);
     tone(s,s.out,at+.027,790,.036,.34,.029,316)
   }
 }
 return [frame,stop,rabbit]
})();
