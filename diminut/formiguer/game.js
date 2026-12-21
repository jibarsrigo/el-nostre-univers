'use strict';
/* FORMIGUER-06. Small, gesture-gated sound stage. No network or storage. */
window.sons = (() => {
  let ac, bus, noise, decoded, muted = false, active = false, away = false;
  let current = null, streamBeds = [];
  let generation = 0, phrase = 0, musicTimer, lastDig = -1;
  const last = Object.create(null), voices = new Map(), ends = new WeakMap(), samples = {};
  const rand = (a,b) => a + Math.random()*(b-a);
  const ready = () => active && !muted && !away && !document.hidden && ac && ac.state !== 'closed';

  function stop() {
    generation++;
    clearTimeout(musicTimer);
    musicTimer = null;
    lastDig = -1;
    for (const k in last) delete last[k];
    if (!ac) return;
    const t = ac.currentTime;
    quietWater(t, .006);
    for (const [source, env] of voices) {
      env.cancelScheduledValues(t);
      env.setTargetAtTime(0,t,.006);
      try { source.stop(t+.035); } catch {}
    }
    voices.clear();
  }

  function unlock() {
    active = true;
    if (muted || away || document.hidden) return;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { return; }
      bus = ac.createGain(); bus.gain.value = .84; bus.connect(ac.destination);
      noise = ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0; i<data.length; ++i) data[i] = rand(-1,1);
      if (window.requestIdleCallback) {
        requestIdleCallback(() => {
          if (!streamBeds[0]) streamBeds[0]=riverBed(false);
          requestIdleCallback(() => { if (!streamBeds[1]) streamBeds[1]=riverBed(true); });
        });
      }
      decoded = Promise.all(['rails','bell','xuu'].map(async name => {
        try {
          const u=await (await fetch(window.ASSETS[name])).arrayBuffer();
          samples[name]=await ac.decodeAudioData(u);
        } catch { /* Missing optional samples never interrupt the game. */ }
      }));
    }
    if (ac.state !== 'running') ac.resume().catch(()=>{});
    if (musicTimer == null) musicTimer = setTimeout(music,2900);
  }

  function voice(src,out,t,d,vol,attack,tail,offset) {
    const g = ac.createGain(), a = g.gain;
    out.connect(g).connect(bus);
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(vol,t+attack);
    if (tail) {
      a.setValueAtTime(vol,t+d-tail);
      a.linearRampToValueAtTime(0,t+d);
    } else {
      a.exponentialRampToValueAtTime(.00003,t+d);
    }
    voices.set(src,a); ends.set(src,t+d+.006);
    src.onended = () => { voices.delete(src); src.disconnect(); g.disconnect(); };
    if (offset !== undefined) src.start(t,offset); else src.start(t);
    src.stop(t+d+.006);
  }
  function tone(h,d,v,delay=0,end=h) {
    const t = ac.currentTime+delay, src = ac.createOscillator();
    src.frequency.setValueAtTime(h,t);
    if (end!==h) src.frequency.exponentialRampToValueAtTime(end,t+d*.8);
    voice(src,src,t,d,v,Math.min(.014,d*.16));
  }
  function sand(h,d,v,delay=0) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter();
    src.buffer = noise; f.type = 'bandpass'; f.frequency.value = h; f.Q.value = .87;
    src.connect(f); voice(src,f,ac.currentTime+delay,d,v,.008,0,rand(0,1-d));
  }
  function pluck(h,v,delay=0,d=.72) {
    tone(h,d,v,delay);
    tone(h*2.002,d*.55,v*.26,delay);
    tone(h*3.008,d*.22,v*.09,delay);
  }
  // D major pentatonic. Cache a whole strike, including the little echoes
  // off the cave walls, so a finger sliding across the gems costs one voice
  // per note. The same envelope that silences a strike also silences its tail.
  const gems = [];
  function crystal(key,volume,delay=0) {
    if (!gems[key]) {
      const rate=24000, hz=[587.33,659.26,739.99,880,987.77,1174.66][key];
      const buffer=ac.createBuffer(1,rate*2,rate), x=buffer.getChannelData(0);
      for (const [ratio,amp,decay] of [[1,.8,4.7],[2.003,.24,7.2],[2.72,.1,18],[3.016,.093,10],[4.12,.033,29]]) {
        const w=2*Math.PI*hz*ratio/rate, coeff=2*Math.cos(w);
        const damp=Math.exp(-decay/rate);
        let a=-Math.sin(w),b=0,level=amp;
        for(let i=0;i<rate*1.6&&level>.00001;i++){
          x[i]+=b*level*Math.min(1,i/160);
          const next=coeff*b-a;
          a=b;b=next;level*=damp;
        }
      }
      // Iterate backwards so these are isolated reflections, not feedback.
      for(let i=x.length-1;i>=1512;i--){
        x[i]+=x[i-1512]*.115+(i>=3744?x[i-3744]*.085:0)+(i>=7008?x[i-7008]*.047:0);
      }
      gems[key]=buffer;
    }
    const src=ac.createBufferSource();
    src.buffer=gems[key];
    voice(src,src,ac.currentTime+delay,2,.099*volume,.002,.2);
  }
  function music() {
    musicTimer = null;
    if (!ready()) return;
    const notes = [[293.66,440,587.33,659.26,739.99], [246.94,369.99,493.88,739.99,659.26],
                   [196,293.66,440,493.88,587.33], [220,329.63,493.88,440,293.66]][phrase++%4];
    notes.forEach((h,i) => pluck(h,i<2 ? .030 : .021,[0,.24,.89,1.31,2.1][i],i<2 ? 3.5 : 2.1));
    musicTimer = setTimeout(music,rand(10500,16300));
  }
  function trainSample(name,delay,d,v,rate,loop,attack,fade) {
    if (!samples[name] || d<=0) return;
    const src = ac.createBufferSource();
    src.buffer = samples[name]; src.loop = loop; src.playbackRate.value = rate;
    d = loop ? d : Math.min(d,src.buffer.duration/rate);
    voice(src,src,ac.currentTime+delay,d,v,Math.min(attack,d*.43),Math.min(fade,d*.45));
  }
  function recorded(name,d) {
    const g = generation, t = ac.currentTime;
    decoded.then(()=>{
      if (!ready() || g!==generation) return;
      if (name==='bell') return trainSample('bell',0,2,.49,1.04,false,.007,.16);
      d = Math.max(.2,d-(ac.currentTime-t));
      const delay = Math.min(.85,d*.13);
      trainSample('rails',0,d,.40,.91,true,d*.41,d*.44);
      trainSample('xuu',delay,d*.88,.63,1,false,.07,.63);
    });
  }

  // Two independent beds of tiny air pockets: low murmurs over stones,
  // and a brighter, softer spray for falls. Build once, at half rate.
  function riverBed(spray) {
    const rate = 16000, n = Math.round(rate*(spray ? 4.93 : 6.71));
    const buf = ac.createBuffer(1,n,rate), x = buf.getChannelData(0);
    let mid=0, body=0, drift=0, wind=0;
    const upper=spray ? .56 : .29, lower=spray ? .18 : .059;
    for (let i=0; i<n; i++) {
      if (!(i%313)) wind = rand(-.36,.36);
      drift += .0013*(wind-drift);
      mid += upper*(2*Math.random()-1-mid);
      body += lower*(mid-body);
      x[i] = (mid-body)*(.3+drift*.32);
    }
    // Let each pocket ring for milliseconds, rising as it breaks.
    // Wrap decays at the loop boundary and vary size and pitch independently.
    const events = (spray?186:75)*n/rate;
    for(let i=0; i<events; i++){
      const start = Math.floor(rand(0,n)), h = (spray?590:225)*Math.pow(4.4,Math.random());
      const len = Math.floor(rate*rand(.038,.107)*Math.sqrt(510/h));
      const amp = rand(.03,.25)*Math.pow(490/h,.43);
      const omega = 2*Math.PI*h/rate;
      let a=2*Math.cos(omega), inc=(2*Math.cos(omega*rand(1.04,1.31))-a)/len;
      let older=-Math.sin(omega), prev=0, k=start;
      for(let j=0;j<len;j++){
        const p=1-j/len, next=a*prev-older;
        x[k] += amp*Math.min(1,j/21)*p*p*p*next;
        older=prev;prev=next;a+=inc;
        if (++k===n) k=0;
      }
    }
    let sum=0;
    for(let i=0; i<n; i++)sum+=x[i]*x[i];
    const scale=.12/Math.sqrt(sum/n);
    for(let i=0; i<n; i++)x[i]*=scale*Math.min(1,i/50,(n-i-1)/50);
    return buf;
  }
  function quietWater(t,tau=.022){
    if (!current) return;
    for (const {s,g} of current){
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0,t,tau);
      s.stop(t+7*tau);
    }
    current=null;
  }
  const unit = a => Math.max(0, Math.min(1, Number(a)||0));
  function water(strength=0,fall=0,ride=0) {
    if (!ready()) return;
    const now=ac.currentTime, flow=unit(strength);
    if (!flow) return quietWater(now);
    if (!current) {
      if (!streamBeds[0]) streamBeds[0]=riverBed(false);
      if (!streamBeds[1]) streamBeds[1]=riverBed(true);
      current = streamBeds.map(buffer => {
        const s=ac.createBufferSource(),g=ac.createGain();
        s.buffer=buffer; s.loop=true; g.gain.value=0;
        s.connect(g).connect(bus);
        s.onended=()=>{s.disconnect();g.disconnect()};
        s.start(now,rand(0,buffer.duration));
        return {s,g,level:-1};
      });
    }
    const jump=unit(ride), drop=unit(fall), mix=Math.sqrt(flow);
    for(let i=0;i<2;++i){
      const level=mix*(i ? .014+.067*drop+.049*jump : .070+.017*drop+.024*jump);
      const channel=current[i];
      if (Math.abs(level-channel.level)<.0015) continue;
      channel.g.gain.setTargetAtTime(level,now,i ? .095 : .14);
      channel.level=level;
    }
  }

  function dig(rate=1) {
    if (!ready() || ac.currentTime-lastDig<.057) return;
    lastDig=ac.currentTime;
    const a = .40+.60*Math.max(0,Math.min(1,rate));
    sand(rand(340,780),rand(.12,.19),.17*a);
    sand(rand(1200,2550),rand(.055,.105),.047*a,rand(.01,.045));
    if (Math.random()<.48) tone(rand(155,245),.091,.082*a,.021,88);
  }
  // The watering can borrows a different patch of spray on each pour.
  // One short voice per shower, independent of the continuous river mix.
  function wateringCan(v) {
    if (!streamBeds[1]) streamBeds[1]=riverBed(true);
    const src=ac.createBufferSource();
    src.buffer=streamBeds[1];
    src.playbackRate.value=rand(.91,1.05);
    voice(src,src,ac.currentTime,.89,.158*v,.109,.34,rand(0,src.buffer.duration-1));
    for (const delay of [.064,.328,.677,.806]) {
      const h=rand(425,990);
      tone(h,.093,.027*v,delay+rand(0,.026),h*1.52);
    }
  }
  // A tiny visitor crosses the flower, slows to hover and flies away.
  let wings;
  function flyBy(v) {
    const rate=16000, n=rate*.76;
    if (!wings) {
      wings=ac.createBuffer(1,n,rate);
      const x=wings.getChannelData(0), tau=Math.PI*2;
      let phase=0;
      for (let i=0;i<n;++i) {
        const u=i/n, beat=Math.sin(tau*4*u);
        phase+=tau*(193+38*Math.cos(tau*u)+6*beat+2*Math.sin(tau*19*u))/rate;
        x[i]=(.84+.16*beat)*(.55*Math.sin(phase)+.28*Math.sin(2*phase)+.13*Math.sin(3*phase)+.04*Math.sin(5*phase));
      }
    }
    const src=ac.createBufferSource();
    src.buffer=wings;
    voice(src,src,ac.currentTime,.76,.045*v,.27,.39);
  }
  function play(name,amount=1) {
    if (!ready()) return;
    const t = ac.currentTime;
    const gap = ({tick:.08,seed:.085,splash:.19,train:1,bell:.21,fox:.36,yay:.52,spring:.35,bubble:.12,slide:.3,
      ratchet:.19,rope:.28,ding:.54,mill:.43,flour:.31,brake:.31,
      cave:.55,glow:.24,paddle:.16,newt:.44,fungus:.12,three:.84,
      sow:.12,pour:.51,sprout:.27,leaf:.23,pollinate:.61,pea:.068,fruit:.21,orchard:1.04})[name] || .055;
    // During offline capture onended isn't delivered until rendering finishes.
    if (voices.size>60) for(const src of voices.keys()) if (ends.get(src)<=t) voices.delete(src);
    if (t-(last[name]??-10)<gap || voices.size>60) return;
    last[name]=t;
    const v=Math.max(.08,Math.min(1.25,amount));
    switch(name) {
      case 'sow':
        sand(683,.19,.143*v);
        tone(rand(250,281),.119,.082*v,.028,128);
        sand(1640,.14,.069*v,.073);
        sand(545,.21,.128*v,.132);
        break;
      case 'pour': wateringCan(v); break;
      case 'sprout':
        sand(595,.24,.14*v);
        sand(1094,.143,.083*v,.083);
        tone(263,.24,.062*v,.035,439);
        pluck(587.33,.047*v,.168,.52);
        break;
      case 'leaf':
        sand(rand(1150,1590),.32,.11*v);
        sand(2300,.212,.049*v,.084);
        sand(932,.39,.09*v,.148);
        crystal(2,.31*v,.205);
        break;
      case 'pollinate':
        flyBy(v);
        crystal(4,.25*v,.34);
        break;
      case 'pea': {
        const h=rand(365,640);
        sand(h*2.7,.084,.052*v);
        tone(h,.118,.074*v,0,h*1.97);
        tone(h*.71,.067,.041*v,.054,h*.48);
        break;
      }
      case 'fruit':
        sand(1420,.19,.098*v);
        tone(493,.108,.061*v,.024,244);
        tone(221,.23,.09*v,.112,113);
        pluck(739.99,.042*v,.172,.51);
        break;
      case 'orchard':
        pluck(293.66,.061*v,0,1.15);
        pluck(440,.047*v,.27,.89);
        [0,2,3,2,5].forEach((n,j)=>crystal(n,[.6,.59,.65,.47,.81][j]*v,[0,.134,.26,.409,.55][j]));
        break;
      case 'gem0': case 'gem1': case 'gem2': case 'gem3': case 'gem4':
        crystal(+name.slice(-1),v);
        break;
      case 'three':
        crystal(0,.83*v); crystal(3,.84*v,.16); crystal(5,.9*v,.34);
        break;
      case 'cave':
        sand(430,.86,.084*v);
        pluck(440,.052*v,0,1.1); pluck(369.99,.049*v,.145,1.1);
        pluck(293.66,.067*v,.31,1.6);
        crystal(0,.28*v,.61);
        break;
      case 'fungus': {
        // A soft compression, spring upwards and settle on a lower note.
        const h=rand(184,216), src=ac.createOscillator(), f=src.frequency;
        f.setValueAtTime(h*1.38,t);
        f.exponentialRampToValueAtTime(h*.73,t+.042);
        f.exponentialRampToValueAtTime(h*2.85,t+.156);
        f.exponentialRampToValueAtTime(h*1.53,t+.29);
        f.exponentialRampToValueAtTime(h*1.86,t+.4);
        voice(src,src,t,.52,.085*v,.037);
        sand(545,.114,.068*v);
        tone(h*3.8,.21,.023*v,.132,h*2.16);
        break;
      }
      case 'glow':
        tone(987.77,.62,.034*v,0,991);
        tone(1174.66,.66,.03*v,.069);
        tone(1479.98,.83,.021*v,.14);
        break;
      case 'paddle': {
        const h=rand(370,472);
        sand(h*1.8,.38,.123*v); sand(h*3.3,.33,.079*v,.074);
        tone(h,.128,.03*v,.031,h*1.49);
        tone(h*1.38,.086,.02*v,.139,h*1.84);
        break;
      }
      case 'newt': {
        const h=rand(440,474);
        tone(h,.113,.065*v,0,h*1.55);
        tone(h*1.08,.148,.066*v,.125,h*1.97);
        tone(h*1.83,.237,.046*v,.221,h*1.38);
        sand(h*2,.124,.045*v,.117);
        break;
      }
      case 'ratchet': {
        // A paddle catches and its wooden pin seats a moment later.
        const h=rand(495,552), a=v*rand(.79,1);
        sand(1730,.044,.058*a);
        tone(h,.078,.035*a,0,h*.95);
        tone(h*2.35,.032,.011*a);
        if (Math.random()<.36) tone(h*.67,.061,.014*a,.039);
        break;
      }
      case 'rope':
        // Slightly rising, uneven fibre creaks as the cable takes the weight.
        for(let i=0;i<4;i++){
          const d=[0,.072,.126,.168][i], h=rand(296,325)+i*47;
          sand(h*2.1,.135,.099*v,d);
          tone(h,.102,.034*v,d,h*1.12);
        }
        break;
      case 'ding':
        // A little brass bell tuned to the garden's D major theme.
        tone(880,1.18,.071*v);
        tone(881.7,.76,.019*v);
        tone(1768,.47,.026*v);
        tone(2351,.31,.012*v);
        sand(3020,.046,.039*v);
        break;
      case 'mill':
        sand(348,.48,.17*v);
        tone(192,.26,.061*v,0,133);
        for(let i=0;i<4;i++){
          const d=[.03,.185,.31,.405][i];
          sand(rand(610,894),.247,.099*v,d);
          sand(rand(1380,1770),.117,.05*v,d+.021);
        }
        break;
      case 'flour':
        tone(222,.175,.057*v,0,107);
        sand(571,.36,.19*v);
        sand(1590,.38,.142*v,.025);
        sand(3180,.43,.075*v,.069);
        break;
      case 'brake':
        sand(812,.24,.093*v);
        tone(390,.211,.041*v,0,235);
        sand(482,.158,.09*v,.152);
        tone(229,.177,.045*v,.157,149);
        break;
      case 'spring':
        sand(1070,.26,.092*v);
        tone(rand(306,338),.095,.079*v,0,485);
        tone(598,.104,.052*v,.072,778);
        pluck(987.77,.028*v,.126,.42);
        break;
      case 'bubble': {
        const h=rand(390,684);
        tone(h,.092,.063*v,0,h*1.76);
        if(Math.random()<.54)tone(h*.86,.062,.032*v,.066,h*1.36);
        break;
      }
      case 'slide':
        sand(2000,.21,.057*v);sand(1045,.34,.094*v,.049);
        sand(585,.27,.11*v,.117);
        for(let i=0;i<5;i++){
          const h=rand(328,656);
          tone(h,.088,.034*v,.044*i,h*1.27);
        }
        break;
      case "knock": sand(480,.12,.17*v); tone(290,.14,.13*v,0,117); break;
      case "boing": tone(197,.19,.09*v,0,612); tone(632,.32,.052*v,.135,248);break;
      case "pop": tone(353,.135,.112*v,0,895);pluck(987.77,.029*v,.094,.36);break;
      case "roll": for(let i=0;i<8;i++){sand(525+i*98,.11,.08*v,i*.074);tone(254-i*11,.09,.033*v,i*.074,133)}break;
      case "happy": [587.33,739.99,880].forEach((n,j)=>pluck(n,.063*v,j*.093,.64));break;
      case "bell0": case "bell1": case "bell2":case "bell3":case "bell4":pluck([523.25,659.26,784,880,1046.5][+name.slice(-1)],.108*v,0,1.3);break;
      case "sleep":tone(213,.71,.036*v,0,270);tone(276,.53,.024*v,.54,146);break;
      case 'train': recorded(name,arguments.length>1 ? Math.max(.45,Math.min(60,amount)) : 7); break;
      case 'bell': recorded(name); break;
      case 'tap': tone(560,.125,.076*v,0,320); pluck(739.99,.034*v,.016,.27); break;
      case 'tick': tone(rand(390,480),.072,.071*v,0,210); break;
      case 'seed': tone(rand(285,390),.124,.113*v,0,135); sand(1310,.077,.055*v); break;
      case 'burrow': sand(460,.34,.23*v); tone(215,.22,.11*v,0,98); sand(890,.25,.081*v,.081); break;
      case 'fill': sand(360,.26,.23*v); sand(625,.16,.13*v,.048); tone(141,.14,.103*v,.064,89); break;
      case 'yay': [440,587.33,739.99,880].forEach((h,i)=>pluck(h,.084*v,i*.105,.86)); break;
      case 'fox': tone(410,.24,.066*v,0,764); tone(650,.19,.07*v,.14,396); break;
      case 'jump': tone(262,.185,.084*v,0,656); break;
      case 'splash':
        sand(1170,.47,.136*v); sand(2960,.32,.052*v,.074);
        for(let i=0;i<5;i++){ const h=rand(255,510); tone(h,.126,.055*v,.058*i,h*1.72); }
        break;
      case 'chime': pluck(739.99,.068*v); pluck(1108.73,.048*v,.134,1.1); break;
    }
  }

  function mute(value) {
    muted=!!value;
    if (muted) stop(); else if (active) unlock();
  }
  function clear(){ active=false; stop(); }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stop(); else if (active) unlock();
  });
  window.addEventListener('pagehide',()=>{ away=true; stop(); });
  window.addEventListener('pageshow',()=>{ away=false; if (active) unlock(); });
  return {unlock,mute,play,dig,clear,water};
})();

/* One occupancy field is shared by the brush, navigation, fill, seed collisions and the saved drawing. */
const W=1536,H=864,D=6,N=W/D,M=H/D,L=N*M;
const hypot=Math.hypot,sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,abs=Math.abs,
 min=Math.min,max=Math.max,cl=(x,a,b)=>min(b,max(a,x)),rand=(lo,hi)=>lo+Math.random()*(hi-lo),
 idx=(x,y)=>cl(Math.floor(y/D),0,M-1)*N+cl(Math.floor(x/D),0,N-1),
 px=k=>(k%N+.5)*D,py=k=>(Math.floor(k/N)+.5)*D,
 point=k=>({x:px(k),y:py(k)}),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
function makeGround(fixed,allowed) {
 const base=new Uint8Array(L),mask=new Uint8Array(L),diggable=new Uint8Array(L),depth=new Float32Array(L)
 const ids=new Uint16Array(L),queue=new Int32Array(L),neigh=[1,-1,N,-N,N+1,N-1,1-N,-1-N]
 let revision=0,changed=false
 for(let k=0;k<L;k++){
   let x=px(k),y=py(k)
   if(!((k%N)>1&&k%N<N-2&&y>12&&y<H-12))continue
   if(fixed(x,y))mask[k]=base[k]=1
   else if(allowed(x,y))diggable[k]=1
 }
 function stamp(x,y,r,fill=false){
   let count=0,x0=cl(Math.floor((x-r)/D),0,N-1),x1=cl(Math.floor((x+r)/D),0,N-1)
   for(let j=cl(Math.floor((y-r)/D),0,M-1);j<=min(M-1,(y+r)/D);j++){
     const dy=(j+.5)*D-y,y2=dy*dy
     for(let i=x0;i<=x1;i++){
       let k=j*N+i,dx=(i+.5)*D-x
       if(diggable[k]&&mask[k]===+fill&&dx*dx+y2<=r*r){count++;mask[k]=fill?0:1}
     }
   }
   if(count)changed=true
   return count
 }
 function update(){
   if(!changed&&revision)return
   depth.fill(0);ids.fill(0)
   for(let k=N;k<L-N;k++)if(mask[k])depth[k]=min(depth[k-N]+1,depth[k-1]+1,depth[k-N-1]+1.414,depth[k-N+1]+1.414)
   for(let k=L-1-N;k>=N;k--)if(mask[k])depth[k]=min(depth[k],depth[k+N]+1,depth[k+1]+1,depth[k+N+1]+1.414,depth[k+N-1]+1.414)
   let group=0
   for(let s=N;s<L-N;s++)if(depth[s]>=2&&!ids[s]){
     let read=0,end=0
     queue[end++]=s;ids[s]=++group
     while(read<end){
       let k=queue[read++]
       for(let q=0;q<4;q++){
         let v=k+neigh[q]
         if(depth[v]>=2&&!ids[v]){ids[v]=group;queue[end++]=v}
       }
     }
   }
   revision++;changed=false
 }
 // Snap to the closest adequately wide open spot on this side of any wall.
 function near(x,y,group=0,reach=1900,rad=4){
   let best=-1,score=reach*reach
   const c=idx(x,y)
   if(depth[c]>=rad&&(!group||ids[c]===group))return c
   for(let j=max(1,Math.floor((y-reach)/D));j<min(M-1,1+(y+reach)/D);j++){
     const yy=((j+.5)*D-y)**2
     if(yy>score)continue
     for(let i=max(1,Math.floor((x-reach)/D));i<min(N-1,1+(x+reach)/D);i++){
       let k=j*N+i
       if(!ids[k]||group&&ids[k]!==group)continue
       const d=yy+((i+.5)*D-x)**2+max(0,rad-depth[k])**2*125
       if(d<=score){best=k;score=d}
     }
   }
   return best
 }
 const prev=new Int32Array(L),cost=new Float32Array(L),heap=new Int32Array(L+1),rank=new Float32Array(L),pos=new Int32Array(L)
 let len=0
 function put(k,f){
   rank[k]=f;let i=pos[k]||++len
   while(i>1&&rank[heap[i>>1]]>f){heap[i]=heap[i>>1];pos[heap[i]]=i;i>>=1}
   pos[k]=i;heap[i]=k
 }
 function take(){
   const top=heap[1],last=heap[len--];pos[top]=-1
   if(len){
     let i=1
     while(i*2<=len){
       let j=i*2;if(j<len&&rank[heap[j+1]]<rank[heap[j]])j++
       if(rank[heap[j]]>=rank[last])break
       heap[i]=heap[j];pos[heap[i]]=i;i=j
     }
     pos[last]=i;heap[i]=last
   }
   return top
 }
 function clearLine(a,b,r=2) {
   const ax=px(a),ay=py(a),dx=px(b)-ax,dy=py(b)-ay,n=Math.ceil(hypot(dx,dy)/3)
   for(let j=1;j<n;j++){let v=idx(ax+dx*j/n,ay+dy*j/n);if(depth[v]<r||ids[v]!==ids[a])return false}
   return true
 }
 function route(a,b,r=4){
   if(a<0||b<0||!ids[a]||ids[a]!==ids[b])return null
   if(a===b||clearLine(a,b,r))return [b]
   len=0;pos.fill(0);cost.fill(Infinity);cost[a]=0;put(a,0)
   let bx=b%N,by=Math.floor(b/N)
   while(len){
     const u=take()
     if(u===b){
       let seq=[b],path=[],p=b
       while(p!==a){p=prev[p];seq.push(p)}
       for(let i=seq.length-1;i>0;){
         let j=max(0,i-12)
         while(j<i-1&&!clearLine(seq[i],seq[j],min(r,depth[seq[i]],depth[seq[j]])))j++
         path.push(seq[j]);i=j
       }
       return path
     }
     for(let i=0;i<8;i++){
       let v=u+neigh[i]
       if(pos[v]<0||ids[v]!==ids[a])continue
       if(i>=4&&(depth[u+(neigh[i]>0?N:-N)]<2||depth[u+((neigh[i]+N+1)%N===0?-1:1)]<2))continue
       const g=cost[u]+(i<4?1:1.415)*(1+max(0,r+.65-depth[v])**2*.72)
       if(g>=cost[v])continue
       cost[v]=g;prev[v]=u
       const x=abs(bx-v%N),y=abs(by-Math.floor(v/N))
       put(v,g+max(x,y)+.414*min(x,y))
     }
   }
   return null
 }
 function snapshot(){return mask.slice()}
 function restore(bytes){
   if(bytes?.length!==L)return false
   for(let k=0;k<L;k++)mask[k]=base[k]||+(diggable[k]&&bytes[k]===1)
   changed=true;update();return true
 }
 function pack(){let code='';for(let j=0;j<L;j+=8){let v=0;for(let i=0;i<8;i++)v|=mask[j+i]<<i;code+=String.fromCharCode(v)}return btoa(code)}
 function unpack(s){let raw=atob(s);if(raw.length!==L/8)return false
   return restore(Uint8Array.from({length:L},(_,k)=>(raw.charCodeAt(k>>3)>>(k%8))&1))}
 update()
 return {mask,depth,base,diggable,ids,stamp,near,update,route,clearLine,snapshot,restore,pack,unpack,
  get changed(){return changed}, get rev(){return revision}}
}

const el=id=>document.getElementById(id),canvas=el('game'),g=canvas.getContext('2d',{alpha:false})
const images={},links={left:{x:343,y:469},right:{x:1210,y:585},pool:{x:792,y:760}}
const left=links.left,right=links.right,pool=links.pool
function oval(x,y,cx,cy,a,b){return ((x-cx)/a)**2+((y-cy)/b)**2<1}
function chamber(x,y){
 if(oval(x,y,246,403,221,136))return 1
 if(oval(x,y,1283,525,213,122))return 2
 if(oval(x,y,802,770,194,61))return 3
 return 0
}
function wood(x,y){
 if(x<1120||y>397||y<162)return false
 return (x>1180&&abs(y-(254-(x-1235)*.24))<21+((x-1180)*.05))
 ||(x>1122&&x<1195&&y>250&&y<379&&abs(x-1150-(322-y)*.34)<17)
 ||oval(x,y,1158,371,31,20)||oval(x,y,1477,229,50,118)
}
function allowed(x,y){
 return y>195&&!wood(x,y)&&!(y>716&&(x<422||x>1198))
}
const field=makeGround(chamber,allowed)
function layer(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const dirt=layer(),dg=dirt.getContext('2d',{willReadFrequently:true}), baseArt=layer()
const antBoxes=[[68,21,380,460],[549,22,392,462],[1056,3,452,482],[58,612,378,358],[538,524,451,490],[1065,564,424,426]]
const castBoxes=[[91,7,239,401],[452,15,331,388],[885,15,313,389],[82,450,280,374],[461,420,307,365],[910,423,287,408],[52,878,279,345],[422,905,382,274],[843,906,382,280]]
let moliArt,fornArt,aquaArt,nouPic,antCrew,antPic,castPic,basePixels,groundPixels,sides=new Float32Array(L),uncut=new Float32Array(L)
function spriteSheet(img,boxes,cap){
 return boxes.map(([x,y,w,h])=>{
   const ratio=img===images.colonia?1:img===images.aigua||img===images.forn?img.width/1774:img.width/(img===images.amics?1254:1536); x*=ratio;y*=ratio;w*=ratio;h*=ratio
   const f=min(1,cap/max(w,h)),p=layer(Math.round(w*f),Math.round(h*f)),ctx=p.getContext('2d')
   ctx.imageSmoothingQuality='high';ctx.drawImage(img,x,y,w,h,0,0,p.width,p.height);return p
 })
}
async function loadArt(){
 await Promise.all(['jardi','amics','formigues','tren','mirador','viu','colonia','aigua','moli','forn','galeries','coses','orgue','bolets','estany','hort','plantes','estris'].map(async name=>{
   const a=images[name]=new Image();a.src=window.ASSETS[name];await a.decode()
 }))
 el('map').style.backgroundImage='url("'+images.mirador.src+'")'
 antPic=spriteSheet(images.formigues,antBoxes,208);castPic=spriteSheet(images.amics,castBoxes,224)
 nouPic=spriteSheet(images.viu,[[12,51,364,240],[441,36,273,274],[795,20,317,299],[1147,15,381,304],[0,354,374,297],[448,344,260,307],[786,366,342,281],[1160,337,357,321],[9,686,351,326],[386,673,352,332],[759,668,366,340],[1133,678,398,328]],212)
 aquaArt=spriteSheet(images.aigua,[[25,128,419,217],[477,140,377,197],[905,126,383,214],[1301,95,460,260],[21,436,416,387],[460,438,409,397],[873,520,437,290],[1308,484,451,338]],248)
 moliArt=spriteSheet(images.moli,[[19,9,493,494],[525,11,490,490],[1040,109,490,370],[7,632,505,264],[531,514,470,470],[1030,521,462,466]],338)
 fornArt=spriteSheet(images.forn,[[10,205,460,519],[471,251,423,430],[898,241,439,470],[1359,135,406,587]],190)
 antCrew=spriteSheet(images.colonia,[[33,6,212,257],[300,6,211,256],[560,2,258,263],[35,281,200,260],[300,282,209,254],[576,283,217,261]],158)
 const b=baseArt.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(images.jardi,0,0,W,H)
 basePixels=b.getImageData(0,0,W,H).data;groundPixels=dg.createImageData(W,H)
 for(let [key,id] of [['spade',4],['grainicon',3]]){
    let h=el(key).getContext('2d'),img=antPic[id],f=144/max(img.width,img.height)
    h.drawImage(img,75-img.width*f/2,75-img.height*f/2,img.width*f,img.height*f)
 }
}
// Draw the soil lip and the recessed passage with the exact same field used for movement.
// Only repaint the swath under the finger. Use the original illustration's grain in the walls.
let damage=null
function dirty(x,y,r=126){
 if(x==null){damage=[0,0,W,H];return}
 if(!damage)damage=[W,H,0,0]
 damage[0]=min(damage[0],x-r);damage[1]=min(damage[1],y-r)
 damage[2]=max(damage[2],x+r);damage[3]=max(damage[3],y+r)
}
function redraw(){
 if(!damage)return
 let [a,b,c,e]=damage;damage=null
 a=max(0,Math.floor(a));b=max(0,Math.floor(b));c=min(W,Math.ceil(c));e=min(H,Math.ceil(e))
 let d=field.depth,v=field.mask,raw=groundPixels.data,B=basePixels
 for(let k=0;k<L;k++){
   let u=field.base[k]?0:v[k]
   uncut[k]=u?min(7.5,d[k]-.45):field.base[k]?-1.6:-.70
 }
 for(let k=N+1;k<L-N-1;k++){
   sides[k]=(uncut[k]*5+uncut[k-1]+uncut[k+1]+uncut[k-N]+uncut[k+N])/9
 }
 for(let y=b;y<e;y++){
   let gy=y/D-.5,i=Math.floor(gy),fy=gy-i,off=i*N
   for(let x=a,k=(y*W+a)*4;x<c;x++,k+=4){
     raw[k+3]=0
     if(y<182||x<4||x>=W-4||y>=H-4)continue
     const gx=x/D-.5,j=Math.floor(gx),fx=gx-j,q=off+j
     let nw=sides[q],ne=sides[q+1],sw=sides[q+N],se=sides[q+N+1]
     if(nw<0&&ne<0&&sw<0&&se<0)continue
     let above=nw*(1-fx)+ne*fx,below=sw*(1-fx)+se*fx,h=above*(1-fy)+below*fy
     let jitter=(B[k]-115)*.0026
     h+=jitter
     if(h<-.17)continue
     let n=cl((above-below)*.97,-1,1),t=cl((h+.17)*3.95,0,1)
     let grain=(B[k]*.56+B[k+1]*.4-74)
     let floor=max(0,n),inset=max(0,-n)
     let rim=cl(1-abs(h-.16)*1.85,0,1)
     let bright=1/(1+(h-1.05)**2*.67)
     let light=floor*(125*bright+41*rim)+rim*50+cl(h-1,0,5)*4-inset*bright*14
     const shade=grain*(h<1?.85:.29)+light+max(0,floor)*bright*23
     raw[k]=55+shade;raw[k+1]=20+shade*.61;raw[k+2]=13+shade*.22
     raw[k+3]=t*255
   }
 }
 dg.putImageData(groundPixels,0,0,a,b,c-a,e-b)
}
function spot(x,y,r,color,f=1){
 const s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,color);s.addColorStop(1,'rgba(255,178,38,0)')
 g.save();g.globalAlpha*=f;g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function shadow(x,y,r){
 g.fillStyle='rgba(35,10,2,.34)';g.beginPath();g.ellipse(x,y,r,r*.18,0,0,TAU);g.fill()
}
function pic(a,x,y,h,angle=0,facing=1){
 let w=h*a.width/a.height;g.save();g.translate(x,y);if(angle)g.rotate(angle);if(facing<0)g.scale(-1,1)
 g.drawImage(a,-w/2,-h/2,w,h);g.restore()
}
function sparkle(x,y,r,col='#fff9c0'){
 g.fillStyle=col;g.beginPath();g.moveTo(x,y-r)
 for(let [a,b,c,d] of [[.11,-.11,.75,0],[.11,.11,0,1],[-.11,.11,-.75,0],[-.11,-.11,0,-1]])g.quadraticCurveTo(x+a*r,y+b*r,x+c*r,y+d*r)
 g.fill()
}
let motes=[],ripples=[],waterAt=-10,rootAt=-10,dripAt=-10,lightL=true,lightR=true
function burst(x,y,n=9,kind='gold'){
 for(let i=0;i<n;i++){
 let chip=kind==='dirt'||kind==='fill'
 motes.push({x,y,vx:rand(-1,1)*(chip?114:90),vy:rand(-210,-30),life:0,max:rand(.35,.76),size:chip?rand(2,7):rand(3,10),kind,chip,
   color:chip?['#894015','#e79544','#693416','#ffd594'][i%4]:kind==='water'?'#9dfbff':'#fff4ae'})
 }
 if(motes.length>140)motes.splice(0,motes.length-140)
}
function splash(x=804,y=787){
 waterAt=t;ripples.push({x:cl(x,700,888),y:cl(y,771,805),at:t})
 burst(x,y,14,'water');sons.play('splash')
}
function wet(x,y){return oval(x,y,800,788,134,32)}
function effects(dt){
 for(let m of motes){
   m.life+=dt;let f=m.life/m.max;m.vy+=dt*(m.chip||m.kind==='water'?496:125)
   m.x+=dt*m.vx;m.y+=dt*m.vy;g.globalAlpha=max(0,1-f*f)
   if(m.chip||m.kind==='water'){
    let r=m.size*(1-f*.63);g.fillStyle=m.color;g.beginPath();g.ellipse(m.x,m.y,r,r*.77,m.life*6,0,TAU);g.fill()
   }else sparkle(m.x,m.y,m.size*(1-f*.64),m.color)
 }
 g.globalAlpha=1;motes=motes.filter(m=>m.life<m.max)
}
// Small warm fireflies settle along clear passages without marking a required route.
let lights=[],lastLit=-1
function lanterns(){
 if(field.rev!==lastLit&&!pointer){
   lights=[];lastLit=field.rev
   for(let x=112;x<W-20;x+=202){
    for(let y=214;y<808;y+=6){
      const k=idx(x,y)
      if(!field.base[k]&&field.depth[k]>2&&field.mask[k-2]&&field.mask[k+2]&&field.depth[k-2*N]<1.6&&field.depth[k+5*N]>=4&&
         !chamber(x+42,y)&&!chamber(x-42,y)&&!chamber(x,y+47)){
         lights.push([x,y]);y+=134
      }
    }
   }
 }
 for(const [x,y] of lights){
    if(!field.mask[idx(x,y)])continue
    let f=.67+.32*sin(t*2.7+x+y),X=x+6*cos(t+x),Y=y+sin(t*2+x)*4
    spot(X,Y,57,'#ffb52e',f*.36);spot(X,Y,14,'#ffc725',f*.88)
    sparkle(X,Y,4+f*2,'#ffffb3')
    sparkle(X+9,Y+6,3*f)
 }
}
function ambient(){
 lanterns()
 for(const [x,y,on] of [[311,326,lightL],[1268,469,lightR]]){
   if(on)spot(x,y,105,'#ffd144',.22+.07*sin(t*4.8))
   else {let a=g.createRadialGradient(x,y,12,x,y,140);a.addColorStop(0,'#2c1030df');a.addColorStop(1,'#180b2100');g.fillStyle=a;g.fillRect(x-142,y-142,284,284)}
 }
 for(let i=0;i<32;i++){
   let x=(i*441+18*sin(i+t*.53))%W,y=(i*123%122)+12+sin(i+t)*10
   let f=sin(t*1.6+i*7);if(f>0)sparkle(x,y,1+f*3.4,'#ffffce')
 }
 for(let i=0;i<8;i++){
   let x=724+(i*1223)%159,y=775+(i*32)%35
   sparkle(x,y,3.8+3.1*sin(t*3+i*8),'#daffff')
 }
 for(let r of ripples){
   let a=t-r.at;g.globalAlpha=max(0,1-a*.97);g.strokeStyle='#e2ffff';g.lineWidth=2.6
   g.beginPath();g.ellipse(r.x,r.y,5+a*50,2+a*13,0,0,TAU);g.stroke()
 }
 g.globalAlpha=1;ripples=ripples.filter(r=>t-r.at<1)

}
let trainAt=-99,nextTrain=20,smoke=[],whistleUntil=-1,trainCount=0
const passTime=7.6
function callTrain(manual=false){
 if(t-trainAt<passTime){if(manual){sons.play('bell');whistleUntil=t+.85}return}
 trainCount++;trainAt=t;nextTrain=t+36;whistleUntil=t+1.6
 sons.play('train',passTime)
 if(manual)sons.play('bell',.56)
}
function trainX(){return -315+(t-trainAt)/passTime*(W+670)}
function drawTrain(dt){
 if(t>=nextTrain)callTrain()
 let u=t-trainAt,x=trainX(),s=.189
 if(u>=0&&u<passTime){
  let y=149
  g.save();g.beginPath();g.rect(0,0,W,158);g.clip()
  g.translate(x,y);g.scale(s,s)
  shadow(680,0,760)
  const R=[[125,92],[389,92],[705,142],[1043,142],[1305,98]]
  for(let [cx,r] of R){
    g.save();g.translate(cx,-r);g.rotate(x/(s*r));g.drawImage(images.tren,702,673,267,267,-r,-r,r*2,r*2);g.restore()
  }
  if(parent.obra09?.img('tren')){
   g.lineWidth=14;g.strokeStyle='#6c3407';g.beginPath();g.moveTo(50,-326);g.lineTo(50,-666);g.stroke()
   parent.obra09.draw(g,'tren',-87,-566,277,164,.05*sin(6*t))
  }
  g.drawImage(images.tren,100,0,1470,645,0,-754+2*sin(t*18),1470,645)
  const a=x/(s*142),ox=cos(a)*55,oy=sin(a)*55
  g.lineCap='round'
  for(let [w,color] of [[39,'#742611'],[26,'#ffde82']]){
   g.lineWidth=w;g.strokeStyle=color;g.beginPath();g.moveTo(705+ox,-142+oy);g.lineTo(1043+ox,-142+oy);g.stroke()
  }
  g.restore()
  spot(x+268,y-87,34,'#fff6b8',.8)
  if(Math.random()<dt*22)smoke.push({x:x+239,y:y-132,r:rand(5,11),life:0})
  if(Math.random()<dt*8)burst(x+rand(10,260),194,1,'dirt')
 }
 for(let m of smoke){m.x-=dt*59;m.y-=dt*20;m.life+=dt;m.r+=dt*13;g.fillStyle='rgba(255,255,242,'+max(0,.66-m.life*.79)+')'
  g.beginPath();g.arc(m.x,m.y,m.r,0,TAU);g.fill()}
 smoke=smoke.filter(m=>m.life<.84)
}
let mark=null
function signal(x,y,type='yes'){mark={x,y,at:t,type};if(type==='no')orienta.miss()}
function hintPath(){
 let start=501,end=1042
 let u=(t*.42)%1,f=cl(u*1.35,0,1)
 const sample=v=>[start+(end-start)*v,436+122*v-46*sin(v*TAU)]
 g.save();g.globalAlpha=.68
 for(let i=0;i<21;i++){
  const [x,y]=sample(i/20)
  g.fillStyle='#ffeab0';g.beginPath();g.arc(x,y,i%2?3:4,0,TAU);g.fill()
 }
 const [x,y]=sample(f);spot(x,y,39,'#ffd245',.75)
 g.globalAlpha=cl((1-u)*7,0,1);g.beginPath();g.arc(x,y,14,0,TAU);g.fillStyle='#fffbea';g.fill();g.lineWidth=4;g.strokeStyle='#431f3b';g.stroke()
 g.beginPath();g.arc(x,y,21+2*sin(t*7),0,TAU);g.lineWidth=1.9;g.strokeStyle='#fffabc';g.stroke()
 g.restore()
}
function drawMark(){
 if(!mark||t-mark.at>1.3)return
 let {x,y,type}=mark,p=(t-mark.at)/1.3
 g.globalAlpha=min(1,(1-p)*2.5);g.strokeStyle=type==='no'?'#ffd397':'#fff2a1';g.lineWidth=3.5
 g.beginPath();g.arc(x,y,14+21*p,0,TAU);g.stroke()
 if(type==='no'){g.lineCap='round';g.beginPath();g.moveTo(x-6,y+6);g.lineTo(x+6,y-6);g.stroke()}else sparkle(x,y,11)
 g.globalAlpha=1
}

const actors=[],seeds=[]
function actor(x,y,kind,pace){
 const a={x,y,kind,pace,face:x<700?1:-1,rev:0,path:[],dest:-1,at:0,walk:0,angle:0,hop:-100,wait:0,motion:0,dir:0,lastSplash:-50,lead:0,mode:''}
 actors.push(a);return a
}
const fox=actor(285,466,-1,236),
 ants=[actor(424,445,0,157),actor(364,479,1,111),actor(1152,592,2,122),actor(1387,594,3,90),actor(1193,544,4,162),actor(292,438,5,148)]
const girl=Object.assign(actor(175,484,-2,244),{joy:-6,bend:-6})
let celebrate=-6,guideAt=-5,bridge=false,shore=false,looseSeedAt=0
let stray=null,followAt=-5,traffic=0,guidePoint=null
function cell(a){return idx(a.x,a.y)}
function idle(a){a.dest=-1;a.path=[];a.motion=0;a.at=0}
function moveTo(a,k,why='',force=false){
 if(k===-1)return false
 if(!force&&a.dest===k&&a.rev===field.rev)return true
 let s=cell(a)
 if(!field.ids[s]||field.ids[s]!==field.ids[k])return false
 let p=field.route(s,k,a===fox?5.8:5.1)
 if(!p)return false
 a.rev=field.rev;a.path=p;a.at=0;a.dest=k;a.mode=why;a.wait=0;return true
}
function jump(a){a.hop=t}
function rehome(a){
 let k=cell(a)
 if(!field.ids[k]||field.depth[k]<(a===fox?3:2)){
   let from=field.ids[k],v=field.near(a.x,a.y,from,95,a===fox?4:3)
   if(v<0)v=field.near(a.x,a.y,0,1900,4)
   a.x=px(v);a.y=py(v);jump(a);k=v
 }
 if(a.dest!==-1){
   if(field.ids[a.dest]!==field.ids[k]||!moveTo(a,a.dest,a.mode,true)){
     idle(a);a.wait=.25
   }
 }
}
function changedMap(final=false,silent=false){
 field.update()
 for(let a of actors)rehome(a)
 if(final&&!silent) examineEarth()
 for(let s of seeds)if(field.depth[cell(s)]<2){
   let v=field.near(s.x,s.y,0,65,3);if(v<0)s.lost=true
   else{s.x=px(v);s.y=py(v);s.vx=0;s.vy=0}
 }
 const x=field.ids[cell(left)],con=x===field.ids[cell(right)],lake=x===field.ids[cell(pool)]||field.ids[cell(pool)]===field.ids[cell(right)]
 if(!silent&&((!bridge&&con)||(!shore&&lake))){
  celebrate=t;girl.joy=t;sons.play('yay');jump(fox)
  let r=con&&!bridge?right:pool
  burst(r.x,r.y-15,21);burst(left.x,left.y,11)
  ants.forEach((a,i)=>{a.lead=0;a.wait=.12*i;idle(a);a.ready=true})
 }
 bridge=con;shore=lake
 if(final)redraw()
}
function target(x,y,person=fox,manual=false){
 const k=field.near(x,y,0,68,person===fox?5:3)
 if(k<0)return false
 const group=field.ids[cell(person)]
 if(!group||field.ids[k]!==group){
  if(manual){
    const edge=field.near(x,y,group,1900,5)
    moveTo(person,edge,'wait');notify('UNEIX ELS TÚNELS',3);signal(x,y,'no')
    if(edge>=0)guidePoint={x:px(edge),y:py(edge),endX:x,endY:y,expires:t+3}
    sons.play('tick')
  }
  return false
 }
 if(manual){signal(x,y);sons.play('fox',.58);guidePoint=null}
 return moveTo(person,k,'visit')
}
function guideTo(x,y,final=false){
 if(!final&&t-guideAt<.115)return
 guideAt=t
 const dest=field.near(x,y,0,64,5)
 if(dest<0)return
 let group=field.ids[dest]
 let scout=field.ids[cell(ants[0])]===group?ants[0]:ants.find(a=>field.ids[cell(a)]===group)
 if(scout&&!scout.job&&moveTo(scout,dest,'scout'))scout.lead=t+1.6
 if(field.ids[cell(fox)]===group){
   const spot=field.near(x,y,group,86,5)
   if(spot>=0)moveTo(fox,spot,'follow')
 }else{
   const edge=field.near(x,y,field.ids[cell(fox)],1900,5)
   if(edge>=0)moveTo(fox,edge,'wait')
 }
 if(final){girl.bend=t;followAt=t}
}
// On a new crossing the fox may be waiting at either end. A stroke that ends
// at his feet is an invitation to travel away from them, even on a curved ramp.
function invite(p){
 const x=p.px,y=p.py
 const group=field.ids[cell(fox)]
 let a=field.near(p.x,p.y,0,81,5),b=field.near(x,y,0,81,5)
 const linked=k=>k>=0&&field.ids[k]===group
 let aim=b
 if(linked(a)&&(!linked(b)||(hypot(x-p.originFox,y-p.originY)<210&&hypot(p.x-p.originFox,p.y-p.originY)>hypot(x-p.originFox,y-p.originY)+135)))aim=a
 if(!p.bridged&&bridge&&group===field.ids[cell(left)]){
   if(p.originFox<742&&x<837)aim=field.near(right.x,right.y,group,84,5)
   else if(fox.x>742&&x>837&&p.originFox>790)aim=field.near(left.x,left.y,group,84,5)
 }
 if(!p.shore&&shore&&field.ids[cell(pool)]===group&&dist(pool,fox)>260&&dist(pool,{x:p.x,y:p.y})<177)aim=cell(pool)
 if(linked(aim)){
   guideTo(px(aim),py(aim),true)
 }else if(b>=0){
   const part=field.ids[b]
   if(!actors.some(a=>field.ids[cell(a)]===part)){
     if(!stray)stray=actor(px(b),py(b),4,141)
     Object.assign(stray,{x:px(b),y:py(b),foot:null,has:false,angle:0})
     idle(stray);jump(stray);burst(px(b),py(b),8,'dirt')
     if(a>=0&&field.ids[a]===part)moveTo(stray,a,'trail')
   }
   const edge=field.near(x,y,group,1900,5)
   if(edge>=0){
     moveTo(fox,edge,'wait')
     let end=field.near(px(edge),py(edge),part,1900,4)
     if(end>=0)guidePoint={x:px(edge),y:py(edge),endX:px(end),endY:py(end),expires:t+3}
   }
 }
}
function patrol(a){
 let id=field.ids[cell(a)],options=[left,right,pool].filter(q=>id===field.ids[cell(q)]&&dist(q,a)>125)
 if(options.length&&(a.ready||Math.random()<.78)){
   a.ready=false
   const goal=options[(Math.random()*options.length)|0]
   const dest=field.near(goal.x+rand(-43,41),goal.y+rand(-8,8),id,95,4)
   if(moveTo(a,dest,'haul')){a.has=a.kind===1||a.kind===3;return}
 }
 let goal=null
 if(id===field.ids[cell(left)]&&dist(a,left)<270)goal={x:rand(306,424),y:rand(443,485)}
 else if(id===field.ids[cell(right)]&&dist(a,right)<300)goal={x:rand(1150,1408),y:rand(574,605)}
 else if(id===field.ids[cell(pool)]&&dist(a,pool)<238)goal={x:rand(699,885),y:764}
 if(goal&&(dist(a,goal)>150||Math.random()<.73)){moveTo(a,field.near(goal.x,goal.y,id,100,3),'wander');return}
 let pick=-1,far=0
 for(let i=0;i<130;i++){
   let k=Math.floor(Math.random()*L)
   if(field.ids[k]===id&&!field.base[k]&&field.depth[k]>=4){
     let d=hypot(px(k)-a.x,py(k)-a.y)
     if(d>far){far=d;pick=k}
   }
 }
 if(pick>=0)moveTo(a,pick,'trail')
 else a.wait=rand(.3,1)
}
function stepActor(a,dt){
 const isFox=a===fox
 if(a.rev!==field.rev&&a.dest!==-1)rehome(a)
 if(a.dest===-1){
   a.motion=0;a.wait-=dt;a.angle*=Math.exp(-dt*12)
   if(!isFox&&a!==girl&&a.wait<=0&&t>a.lead&&!antWork(a))patrol(a)
   return
 }
 const tiny=!isFox&&a!==girl, slope=a.path[a.at]===undefined?0:py(a.path[a.at])-a.y
 let pair=1
 if(tiny&&field.depth[cell(a)]<10.5&&!field.base[cell(a)]){
   for(const b of ants)if(a!==b&&b.face===a.face&&b.motion&&abs(b.y-a.y)<41&&abs(b.x-a.x)<60&&(b.x-a.x)*a.face>0){
     pair=.62;break
   }
 }
 const speed=pair*a.pace*(a.mode==='wander'?.6:1)*(a===girl&&slope>8?1.32:1)*(tiny&&a.job?1.3:1),stride=speed*dt
 let budget=stride
 a.motion=1
 while(budget>0&&a.at<a.path.length){
   const k=a.path[a.at],dx=px(k)-a.x,dy=py(k)-a.y,d=hypot(dx,dy)
   if(d<.001){a.at++;continue}
   const z=min(d,budget),nx=a.x+dx/d*z,ny=a.y+dy/d*z
   if(!field.ids[idx(nx,ny)]||field.ids[idx(nx,ny)]!==field.ids[cell(a)]){
     idle(a);a.wait=.1;return
   }
   if(abs(dx)>.12*d)a.face=dx>0?1:-1
   const tilt=Math.atan2(dy,abs(dx))*a.face
   a.angle+=(tilt-a.angle)*min(1,z*.067)
   a.x=nx;a.y=ny;a.walk+=z;budget-=z
   if(d<=z+.001)a.at++
 }
 if(wet(a.x,a.y+18)&&t-a.lastSplash>2){
   a.lastSplash=t;if(isFox)splash(a.x,a.y+18)
   else ripples.push({x:a.x,y:782,at:t})
 }
 if(a.at>=a.path.length){
   let why=a.mode
   idle(a);a.wait=rand(.55,2.4)
   arrive(a,why)
   if(why==='haul'&&a.has){
     a.has=false;burst(a.x,a.y-18,5);traffic++
     if(wet(a.x,a.y+24))ripples.push({x:a.x,y:785,at:t})
   }
   if(isFox&&why==='visit'){jump(a);burst(a.x,a.y,5)}
 }
}
function showCharacters(dt){
 for(let a of actors)if(!riders.hidden(a)&&!mill.hidden(a))stepActor(a,dt)
 if(!riders.hidden(girl))drawGirl()
 for(let a of (stray?[...ants,stray,fox]:[...ants,fox])){
   let k=cell(a),r=field.depth[k],v=chamber(a.x,a.y)
   if(riders.hidden(a)||mill.hidden(a)||specialPose(a))continue
   const f=a===fox,step=a.walk/(f?9:4.7),phase=sin(step),moving=a.motion
   const leap=t-a.hop,bump=leap<.68?sin(PI*leap/.68):0
   let ceiling=0
   while(ceiling<29&&field.mask[k-ceiling*N])ceiling++
   let bottom=0
   while(bottom<26&&field.mask[k+bottom*N])bottom++
   let factor=cl((r+1.5)/(f?6.4:4.4),.64,1)
   const isWater=wet(a.x,a.y+18)
   let h=f?(moving?64:78):(a.kind===2?64:a.kind===5?44:57)
   let tilt=a.angle*(f?.69:.92)
   if(v===1&&a.y>=422||v===2&&a.y>=548){h*=f?1.27:1.26;tilt*=.4}
   h*=factor
   let extra=f?12:5
   let base=min(bottom*D-2,h*(moving?.50:.54)+extra)
   if(v===1&&a.y>=422&&a.x>88&&a.x<423)base=min(510-a.y,bottom*D-4)
   if(v===2&&a.y>=548&&a.x>1122&&a.x<1423)base=min(622-a.y,bottom*D-4)
   if(isWater)base=798-a.y+sin(t*5)*3
   // Keep feet close to the visible floor on ordinary passages. Four nearby
   // supports smooth out the six-pixel cells, but never lower a runner down a shaft.
   if(!v&&bottom<=21&&abs(tilt)<.84){
     let sum=0,cnt=0
     for(let q=-2;q<=2;q++){
       let j=0;while(j<22&&field.mask[k+q+N*j])j++
       if(j<22){sum+=(Math.floor(a.y/D)+j)*D;cnt++}
     }
     if(cnt>2)base=cl(sum/cnt-a.y-1,0,min(102,bottom*D))
   }
   let climb=abs(tilt)>.84&&!v
   if(climb&&moving&&Math.random()<dt*4)burst(a.x-20*a.face,a.y+12,1,'dirt')
   let intended=a.y+base
   if(moving&&a.foot&&abs(intended-a.foot)<60)intended=a.foot+(intended-a.foot)*min(1,dt*22)
   if(!moving&&a.foot&&abs(intended-a.foot)<60)intended=a.foot+(intended-a.foot)*min(1,dt*16)
   a.foot=intended;base=intended-a.y
   const cy=a.y+base-h*.49-abs(phase)*(moving?3.5:0)-bump*min(f?41:24,max(4,ceiling*D-h*.5))-(!moving?sin(t*3+a.kind)*1.3:0)
   a.sx=a.x;a.sy=cy
   if(!field.base[k])spot(a.x,a.y,55,'#ffb326',.22)
   if(!isWater&&abs(tilt)<.94)shadow(a.x,a.y+base,h*(f?.43:.34))
   if(f){
     const n=moving?(phase<0?7:8):6
     const look=!moving&&orienta.target()
     const face=look?(look.x>a.x?1:-1):a.face
     const nod=look?cl((look.y-cy)/(abs(look.x-a.x)+120),-.16,.16)*face:0
     const lift=look&&v&&!isWater&&bump<.05?orienta.point():0
     if(lift>.06){
       // Crouch, reach with the painted front paw and settle back on the same spot.
       const cx=a.x+face*h*.125*lift,yy=cy+h*(.12-.21*lift)
       pic(castPic[lift>.55?7:8],cx,yy,h*.73,nod-.18*lift*face,face)
       sparkle(cx+face*h*.45,yy+h*(.2+nod*face*.35-.09*lift),9*lift,'#fff3a6')
     }else pic(castPic[n],a.x,cy,h,tilt+.026*sin(t*4)+nod,face)
     foxExtras(a,h)
     if(isWater) {g.fillStyle='rgba(54,211,217,.5)';g.beginPath();g.ellipse(a.x,798,h*.42,4,0,0,TAU);g.fill()}
   }else{
     let look=antCrew[a.kind]||antPic[0]
     pic(look,a.x,cy,h,tilt+phase*.10,a.face)
     if(a.has&&!a.job)pic(antPic[3],a.x+a.face*h*.48,cy+.04*h,h*.4,.26)
     accessories(a,h)
   }
 }
}
function spawnSeed(x,y,button=false){
 let k=field.near(x,y,0,80,3.8)
 if(k<0)return null
 if(seeds.length>=25){let i=seeds.findIndex(s=>!s.button);seeds.splice(max(0,i),1)}
 const s={x:px(k),y:py(k),r:button?21:15,button,vx:0,vy:0,angle:0,wet:false,lost:false,still:0}
 seeds.push(s);return s
}
function placeSeed(x,y){
 let s=spawnSeed(x,y)
 if(s){
   s.vx=0;s.vy=-12;burst(s.x,s.y,4);sons.play('seed');signal(s.x,s.y)
 }else{notify('TOCA DINS UN TÚNEL',3);signal(x,y,'no')}
 return s
}
function seedBy(x,y){
 let k=seeds.length
 while(k--){if(hypot(x-seeds[k].x,y-seeds[k].y)<seeds[k].r+16)return seeds[k]}
}
const probes=Array.from({length:18},(_,i)=>[cos(TAU*i/18),sin(TAU*i/18)])
function floorAt(x,y){
 let k=idx(x,y),n=-1
 // Start a little above a rolling seed to average the irregular soft floor.
 for(let i=0;i<17&&k<L;i++,k+=N){
   if(field.mask[k])n=k
   else if(n>=0)return Math.floor(k/N)*D
 }
 return null
}
function physics(s,step){
 const gravity=738
 if(s===held)return
 if(s.wet&&(s.y<740||abs(s.x-800)>171))s.wet=false
 if(s.wet||(s.vy>=0&&s.y>=751&&s.y<809&&abs(s.x-800)<141)){
   if(!s.wet){splash(s.x,s.y);s.wet=true;s.vy*=.28;s.vx*=.37}
   let bob=776+3*sin(t*3+s.x*.02)
   s.vy+=((bob-s.y)*50-s.vy*7)*step;s.vx+=((cl(s.x,715,885)-s.x)*12-s.vx*2.9)*step
 }else s.vy=min(554,s.vy+gravity*step)
 s.x+=s.vx*step;s.y+=s.vy*step
 for(let j=0;j<3;j++){
   let sx=0,sy=0,n=0
   if(field.depth[cell(s)]*D>s.r+9)break
   for(let [vx,vy] of probes){
     if(!field.mask[idx(s.x+vx*s.r,s.y+vy*s.r)]){sx-=vx;sy-=vy;n++}
   }
   if(!n)break
   let d=hypot(sx,sy)
   if(d<.001){
     let k=field.near(s.x,s.y,0,62,3.2)
     if(k<0){s.lost=true;return}
     s.x=px(k);s.y=py(k);s.vx=0;s.vy=0;break
   }
   sx/=d;sy/=d
   if(sy<-.49&&!s.wet){
     const u=floorAt(s.x-27,s.y-26),v=floorAt(s.x+27,s.y-26)
     if(u!==null&&v!==null&&abs(u-v)<=60&&min(u,v)>s.y-26){
       const grade=(v-u)/54
       if(abs(grade)>.04){sy=-1/hypot(grade,1);sx=-grade*sy}
     }
   }
   const push=1.5+min(4,n*.49)
   s.x+=sx*push;s.y+=sy*push
   let dot=s.vx*sx+s.vy*sy
   if(dot<0){
     if(dot< -192&&!s.wet){sons.play('tick',.43);burst(s.x,s.y,2)}
     let impact=dot< -75?1.31:1
     s.vx-=sx*dot*impact;s.vy-=sy*dot*impact
     s.vx*=.989
     if(abs(s.vx)<3)s.vx=0
     if(abs(s.vx)<33&&sy<-.70&&!s.wet){
       const left=floorAt(s.x-40,s.y-18),right=floorAt(s.x+40,s.y-18)
       if(left!==null&&right!==null&&abs(right-left)>=6&&abs(right-left)<85)
         s.vx+=Math.sign(right-left)*4.6
     }
   }
 }
 let v=hypot(s.vx,s.vy)
 s.angle+=s.vx*step/s.r
 if(v<43&&!s.wet)s.still+=step;else s.still=0
 if(s.still>.35){
   let k=cell(s),a=field.depth
   let diff=a[k+N+2]-a[k+N-2]+a[k+2]-a[k-2]
   const floorL=floorAt(s.x-40,s.y-18),floorR=floorAt(s.x+40,s.y-18)
   if(floorL!==null&&floorR!==null&&abs(floorR-floorL)>=6)diff=(floorR-floorL)*.5
   if(abs(diff)>1.65&&field.depth[k]>=2){s.vx+=Math.sign(diff)*63;s.still=0}
 }
}
function grains(dt){
 const n=Math.ceil(dt/.009)
 for(let k=0;k<n;k++){
   for(let s of seeds)if(!water.floatSeed(s,dt/n))physics(s,dt/n)
   for(let i=0;i<seeds.length;i++)for(let j=i+1;j<seeds.length;j++){
    const a=seeds[i],b=seeds[j],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy),over=a.r+b.r-d
    if(over<=0||a===held||b===held)continue
    let x=d?dx/d:1,y=d?dy/d:0
    if(field.mask[idx(a.x-x*over*.5,a.y-y*over*.5)]&&field.mask[idx(b.x+x*over*.5,b.y+y*over*.5)]){
      a.x-=x*over*.5;a.y-=y*over*.5;b.x+=x*over*.5;b.y+=y*over*.5
    }
    const imp=max(0,(a.vx-b.vx)*x+(a.vy-b.vy)*y)*.62
    a.vx-=imp*x;a.vy-=imp*y;b.vx+=imp*x;b.vy+=imp*y
   }
 }
 for(let i=seeds.length-1;i>=0;i--){
  const s=seeds[i];if(s.lost){seeds.splice(i,1);continue}
  if(s===held)spot(s.x,s.y,49,'#fff380',.75)
  shadow(s.x,s.y+s.r*.85,s.r*.95)
  pic(antPic[s.button?5:3],s.x,s.y,s.r*2.08,s.angle)
 }
}

/* A woodlouse uses the same collision field as the seeds. It curls on the way
   down and walks back on the connected soil map, even after the player edits it. */
const bola=(()=>{
 const origin={x:610,y:400}
 let slide=null,b,home,phase,since,rev,armed,carry,anticipated,path,footsteps,wiggle,rolls,guest,booped,trail,lastRun
 function reset(){
   slide=null;b={...origin,r:22,vx:0,vy:0,angle:0,wet:false,lost:false,still:0,face:1}
   home={...origin};phase='stone';since=0;rev=-1;armed=0;carry=null
   anticipated=0;path=[];footsteps=0;wiggle=-10;rolls=0;guest=false;booped=false;trail=[]
 }
 reset()
 function save(){
   return {awake:phase!=='stone',x:b.x,y:b.y,hx:home.x,hy:home.y,rolls,phase}
 }
 function restore(v){
   reset()
   if(!v?.awake||!Number.isFinite(v.hx+v.hy+v.x+v.y))return
   rolls=cl(Number(v.rolls)||0,0,1e6)
   const k=room(v.hx,v.hy,44),p=room(v.x,v.y,44)
   if(k<0&&p<0){phase='peek';return}
   home=point(k<0?p:k);Object.assign(b,home)
   if(k>=0&&p>=0&&field.ids[k]===field.ids[p])Object.assign(b,point(p))
   phase='ready';rev=field.rev
   if(dist(b,home)>30)walkBack()
 }
 function room(x,y,r=50,group=0){
   const k=field.near(x,y,group,r,4.7)
   return k>=0&&field.depth[k]>=4?k:-1
 }
 function enter(next){
   since=0;phase=next;trail.length=0
   b.lost=false;b.vy=0;b.vx=0;b.still=0;b.wet=false
 }
 function reveal(k){
   enter(k<0?'peek':'ready')
   if(k>=0){home=point(k);Object.assign(b,home);armed=1.05;orienta.cheer('hill')}
   wiggle=t;burst(b.x,b.y,10,'dirt');burst(b.x,b.y-10,9);tune('pop');later()
 }
 function visualY(){
   if(phase==='ride'||phase==='leaf')return b.y+sin(t*12)
   let y=b.y
   if(phase==='ready'||phase==='rest'){
     const floor=floorAt(b.x,b.y)
     if(floor)y+=min(floor-y-19,35)
     if(wet(b.x,b.y+12))y=777+sin(t*4)*4
   }
   if(phase==='stone')return y
   return y-(phase==='return'?abs(sin(footsteps/6))*4:cl(1-(t-wiggle)/.65,0,1)*9*abs(sin(t*13)))
 }
 function tap(x,y){
   if(carry||hypot(b.x-x,visualY()-y)>49)return false
   if(phase==='stone'){reveal(room(b.x,b.y));return true}
   if(phase==='peek'){orienta.miss();wiggle=t;burst(b.x,b.y+12,7,'dirt');tune('knock');return true}
   if(phase==='leaf'){since=min(1,since+.15);tune('boing');return true}
   if(phase==='ride'){b.vy=min(-140,b.vy);b.vx+=68*b.face;tune('boing');return true}
   if(phase==='return'||phase==='rest'){walkBack();wiggle=t;tune('pop');return true}
   launch()
   return true
 }
 function hit(x,y){return phase!=='stone'&&phase!=='peek'&&hypot(b.x-x,visualY()-y)<44}
 function drag(x,y){
   if(!carry){carry={};tune('pop')}
   carry.x=x;carry.y=y;carry.k=room(x,y,70)
 }
 function release(){
   const c=carry;carry=null
   if(!c)return
   if(c.k<0){tune('knock');return}
   slide=null;home=point(c.k);Object.assign(b,home);launch()
 }
 function train(){
   wiggle=t
   if(phase==='ready'&&field.depth[cell(b)]>=4)burst(b.x,b.y-13,4,'dirt')
 }
 function go(x,y,r){
   slide=r||null
   const k=room(x,y,84)
   if(k<0)return false
   if(phase==='stone'||phase==='peek'){reveal(k);return true}
   const previous=cell(b)
   if(!field.ids[previous]||field.ids[previous]!==field.ids[k]){
     burst(b.x,b.y,8,'dirt');reveal(k);return true
   }
   home=point(k);armed=.85
   if(dist(home,b)<36)launch()
   else walkBack(true)
   return true
 }
 // The route suggests a direction to push off. Gravity and contacts with the
 // actual floor, rather than a precomputed orbit, govern the descent.
 function aim(){
   const a=cell(b),id=field.ids[a];if(!id)return null
   let high=0,target=-1
   for(let k=a+N*4;k<L;k++){
     if(field.ids[k]!==id||field.depth[k]<4.5)continue
     const gain=py(k)-b.y-abs(px(k)-b.x)*.18+min(8,field.depth[k])*1.9
     if(gain>high){target=k;high=gain}
   }
   if(target<0)return null
   let route=field.route(a,target,5)
   if(!route)return null
   const first=route.find(v=>hypot(px(v)-b.x,py(v)-b.y)>28)??target
   return {face:px(first)>=b.x?1:-1,drop:py(target)-b.y}
 }
 function launch(){
   if(room(b.x,b.y,28)<0)return
   const dir=aim()
   let leaf=slide&&slide.type==='slide'&&slide.built&&!slide.gone&&dist(b,slide)<98
   enter(leaf?'leaf':'ride');armed=0;anticipated=0
   b.face=dir?dir.face:b.face
   b.vx=b.face*(dir?94:137);b.vy=-55
   guest=rolls%2===1;rolls++;booped=false;lastRun={x:b.x,y:b.y,at:0}
   if(rolls===1)orienta.cheer('rolly')
   tune('roll');burst(b.x,b.y+13,7,'dirt');later()
 }
 function walkBack(slide=false){
   const here=cell(b)
   const k=room(home.x,home.y,50,field.ids[here])
   let route=k>=0&&field.route(here,k,4.4)
   if(!route){home={x:b.x,y:b.y};enter('ready');armed=0;return}
   enter('return');path=route;anticipated=slide?1:0
 }
 function sync(){
   rev=field.rev
   if(phase==='stone'||phase==='peek'){
     let k=room(b.x,b.y,48)
     if(k>=0)reveal(k)
     return
   }
   let p=room(b.x,b.y,80)
   if(p<0){
     p=room(home.x,home.y,66)
     if(p<0){Object.assign(b,origin);enter('peek');home={...origin};return}
   }
   if(field.depth[cell(b)]<4)Object.assign(b,point(p))
   let h=room(home.x,home.y,59,field.ids[p])
   home=point(h<0?p:h)
   if(phase==='return')walkBack(anticipated)
   if(phase==='ready')armed=.76
 }
 function step(dt){
   if(carry)return
   if(field.rev!==rev)sync()
   since+=dt
   if(phase==='ready'&&armed>0&&!pointer){
     armed-=dt
     if(armed<=0){
       let q=aim()
       if(slide&&!slide.gone&&slide.built&&slide.type==='slide'||q&&q.drop>85)launch()
     }
   }else if(phase==='leaf'){
     if(!slide||slide.gone||slide.type!=='slide'||!slide.built){slide=null;enter('ride');lastRun={x:b.x,y:b.y,at:0};return}
     const v=cl(since/1.05,0,1),u=v*v*(1.9-.9*v)
     const x=slide.x-39+86*u,y=slide.y-40+65*(.5-.5*cos(u*PI))
     if(field.depth[idx(x,y)]>=3.9){b.x=x;b.y=y}
     b.face=1;b.angle=5.1*u
     if(v===1){
       enter('ride');b.vx=185;b.vy=-137;lastRun={x:b.x,y:b.y,at:0}
       burst(b.x,b.y,6);tune('boing');slide=null
     }
   }else if(phase==='ride'){
     let before=cell(b),n=Math.ceil(dt/.006),oldX=b.x,oldY=b.y
     for(let i=0;i<n&&!b.wet&&!b.lost;i++)physics(b,dt/n)
     if(!field.ids[cell(b)]||field.ids[cell(b)]!==field.ids[before]||b.lost){
       b.x=oldX;b.y=oldY;b.lost=false
       enter('rest');return
     }
     if(Math.sign(b.vx)&&abs(b.vx)>26)b.face=Math.sign(b.vx)
     if(!booped&&dist(fox,b)<70&&since>.14){
       booped=true;jump(fox);tune('boing');burst(fox.x,fox.y-16,9)
     }
     if(trail.length===0||dist(b,trail[trail.length-1])>9){
       trail.push({x:b.x,y:b.y});if(trail.length>9)trail.shift()
     }
     if(dist(lastRun,b)>16)lastRun={x:b.x,y:b.y,at:since}
     if(b.wet||b.still>.63||since-lastRun.at>.65||since>5.6){
       if(b.wet){b.y=771;burst(b.x,b.y,13,'water')}
       else burst(b.x,b.y,6)
       enter('rest')
       tune('pop')
     }
   }else if(phase==='rest'){
     if(since>1.22)walkBack()
   }else if(phase==='return'){
     let budget=dt*153
     while(path.length&&budget>0){
       const k=path[0],x=px(k)-b.x,y=py(k)-b.y,d=hypot(x,y)
       let v=min(d,budget)
       if(abs(x)>1)b.face=Math.sign(x)
       b.angle=Math.atan2(y,abs(x))*b.face
       b.x+=x*v/(d||1);b.y+=y*v/(d||1);budget-=v;footsteps+=v
       if(v>=d-.001)path.shift()
     }
     if(!path.length){
       enter('ready');wiggle=t;guest=false;later()
       armed=anticipated?.65:0;anticipated=0
     }
   }
 }
 function draw(){
   let x=b.x,y=visualY()
   const shake=cl(1-(t-wiggle)/.65,0,1)
   if(phase==='stone'){
     if(!visited&&t<1.6)return
     const z=.5+.5*sin(t*3.1)
     x+=shake*3*sin(t*39)
     spot(x,y,53,'#79d7ff',.18+z*.13)
     g.save();g.beginPath();g.ellipse(x,y+3,31,20,-.26,0,TAU);g.clip()
     pic(nouPic[1],x,y+11,61,.19*sin(t*2));g.restore()
     for(let j=0;j<7;j++){
       g.fillStyle=j%2?'#783312':'#9d5328';g.beginPath()
       g.ellipse(x-23+8*j,y+13-j+sin(j*3),5.6,4,.32*j,0,TAU);g.fill()
     }
     sparkle(x+14,y-11,4+z*6,'#a5eaff')
     if(visited&&mode==='dig'&&!pointer)whiteDot(x-22,y-12,9)
     return
   }
   if(carry){
     const valid=carry.k>=0
     if(valid){
       spot(px(carry.k),py(carry.k),58,'#b4ff99',.7)
       shadow(px(carry.k),py(carry.k)+17,26)
     }
     g.save();g.globalAlpha=valid?1:.6
     pic(nouPic[1],carry.x,carry.y-43,58,t*4);g.restore();return
   }
   const rolling=phase==='ride'||phase==='leaf',walk=phase==='return'
   const body=cl(field.depth[cell(b)]/5,.70,1)
   if(rolling){
     for(let i=0;i<trail.length;i+=2){
       const c=trail[i]
       sparkle(c.x,c.y,1+i*.52,'#93deff')
     }
     shadow(x,y+23,23)
     pic(nouPic[1],x,y,47*body,b.angle)
     if(guest){
       let jump=since<.36?sin(since*PI/.36)*13:0
       pic(antPic[1],x-b.face*3,y-(34+jump)*body,35*body,-.06*b.face,b.face)
     }
     return
   }
   let scale=phase==='peek'?1:body
   spot(x,y,60,'#76e0ff',.36)
   shadow(x,y+19*scale,32*scale)
   let tilt=walk?b.angle*.66+.1*sin(footsteps/6):.05*sin(t*3.4)
   pic(nouPic[0],x+shake*3*sin(t*31),y,42*scale+1.6*sin(t*5),tilt,b.face)
   if(guest&&(walk||phase==='rest')){
     const bob=walk?sin(footsteps/6)*2:since<.6?13*sin(since*PI/.6):0
     pic(antPic[walk?0:1],x-6*b.face,y-(26+bob)*scale,32*scale,tilt,b.face)
   }
   if(phase==='peek'){
     pic(antPic[4],x-40,y-35+sin(t*5)*4,34,-.53)
   }else if(phase==='ready'&&!pointer&&mode==='dig'&&since>1.15)whiteDot(x-22,y-22,9)
 }
 return {reset,save,restore,step,draw,tap,hit,drag,release,train,go,y:visualY}
})()

/* El veí que pica a la paret. Only a deliberate tap can change the earth. */
const cuc=(()=>{
 const home={x:985,y:300}
 let w,showAt,shiver,knocks,echo,rev,open,phase,animation,other,tickle,turn,startDig
 function reset(){
   w={...home,met:false,game:0}
   showAt=shiver=t-10;knocks=t+3.1;echo=Infinity;rev=-1;open=false
   phase='';animation=-10;other=startDig=null;tickle=t-8;turn=-1
 }
 function save(){return {...w}}
 function restore(s){
   reset()
   if(s&&Number.isFinite(s.x+s.y)&&s.x>660&&s.x<1130&&s.y>207&&s.y<660){
     w={x:s.x,y:s.y,met:!!s.met,game:(s.game|0)&1}
   }
 }
 const hole=()=>idx(w.x,w.y)
 function check(){
   rev=field.rev
   const k=hole(),id=field.ids[k]
   open=!!id&&[left,right,pool].some(p=>field.ids[idx(p.x,p.y)]===id)
   if(!w.met&&field.depth[k]>2){
     meet()
   }
   if(phase&&(!id||!other||!field.clearLine(k,idx(other.x,other.y),2)||field.ids[idx(other.x,other.y)]!==id)){
     phase='';other=null
   }
 }
 function meet(){
   w.met=true;showAt=t;echo=Infinity
   burst(w.x,w.y,10,'dirt');tune('pop')
   if(typeof later==='function')later()
 }
 function nearest(){
   const id=field.ids[hole()]
   let best=Infinity,dest=right
   // Ignore our own unfinished shaft so successive taps continue the excavation.
   for(let j=35;j<107;j+=2)for(let i=118;i<187;i+=2){
     const k=j*N+i
     if(!field.ids[k]||field.ids[k]===id||field.depth[k]<4)continue
     const dx=px(k)-w.x,dy=py(k)-w.y
     const cost=dx*dx+dy*dy
     if(cost<best){best=cost;dest=point(k)}
   }
   return dest
 }
 function dig(){
   let a=nearest(),d=dist(w,a)||1,n=Math.ceil(min(d,88)/10),len=min(d,88)
   const start={x:w.x,y:w.y}
   for(let i=0;i<=n;i++){
     let u=i/n*len/d
     w.x=cl(start.x+u*(a.x-start.x),704,1114)
     w.y=cl(start.y+u*(a.y-start.y),235,633)
     field.stamp(w.x,w.y,43);dirty(w.x,w.y)
   }
   turn=w.x>=start.x?1:-1
   changedMap(true)
   if(!w.met)meet()
   else tune('knock')
   check();burst(w.x,w.y,13,'dirt');showAt=t
   phase='';shiver=t;startDig=start
   if(open)tune('happy')
 }
 // Her next hiding place is a hole near a real passage, not a random
 // destination beyond closed walls. Keep clear of the rooms and the pond.
 function endPoint(){
   const k=hole(),id=field.ids[k]
   let pick=null,score=-Infinity
   for(let j=39;j<105;j+=2)for(let i=118;i<186;i+=2){
     const v=j*N+i
     if(!id||field.ids[v]!==id||field.depth[v]<4||field.base[v])continue
     const dx=px(v)-w.x,dy=py(v)-w.y,d=hypot(dx,dy)
     if(d<48||d>157||!field.clearLine(k,v,2))continue
     let s=d-abs(dy)*.38+rand(-9,9)
     if(typeof rooms!=='undefined'&&rooms.some(r=>hypot(r.x-px(v),r.y-py(v))<83))s-=200
     if(s>score){pick=point(v);score=s}
   }
   return pick
 }
 function greet(){
   if(t-tickle<2.1)return
   tickle=t;jump(fox);sons.play('fox',.48)
   burst(fox.x,fox.y-16,9)
 }
 function play(){
   other=endPoint()
   if(!other){showAt=t;shiver=t;tune('boing');return}
   animation=t;startDig=null;phase=w.game?'hide':'bridge'
   turn=other.x<w.x?1:-1
   w.game^=1
   if(phase==='hide'){
     const p=other
     other={x:w.x,y:w.y};w.x=p.x;w.y=p.y
     turn*=-1;rev=-1
   }
   burst(other.x,other.y+20,7,'dirt')
   tune(phase==='hide'?'pop':'boing')
 }
 function tap(x,y){
   const main=hypot(x-w.x,y-w.y)<58
   const far=phase&&other&&hypot(x-other.x,y-other.y)<43
   if(!main&&!far)return false
   if(rev!==field.rev)check()
   if(!open)dig()
   else play()
   if(dist(w,fox)<104)greet()
   return true
 }
 function train(){
   shiver=t
   if(!w.met)knocks=t+.2
   else burst(w.x,w.y+18,5,'dirt')
 }
 function step(dt){
   if(rev!==field.rev)check()
   if(!w.met){
     if(t>=knocks){
       shiver=t;echo=t+.24;knocks=t+8
       if(visited)tune('knock')
     }
     if(t>=echo){echo=Infinity;shiver=t;if(visited)tune('knock')}
     return
   }
   if(phase&&t-animation>(phase==='hide'?2.4:3.3))phase=''
   if(dist(fox,w)<81&&t-tickle>9&&field.ids[hole()]===field.ids[idx(fox.x,fox.y)])greet()
 }
 function pit(x,y,r){
   const soil=g.createRadialGradient(x,y,0,x,y,r)
   soil.addColorStop(0,'#1d0e08');soil.addColorStop(.72,'#38150a')
   soil.addColorStop(.9,'#57240f');soil.addColorStop(1,'#a35228')
   g.save();g.translate(x,y);g.scale(1,.35);g.translate(-x,-y)
   g.fillStyle=soil;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()
 }
 // The head and the tail come from the same painted worm. Between them
 // a segmented, springy arch rises slowly under the passing ant.
 function arch(progress){
   let u=cl(min(progress*5,(1-progress)*5),0,1)
   let dx=(other.x-w.x)*u,dy=(other.y-w.y)*u
   const bounce=cl((progress-.22)/.56,0,1)
   const pos=f=>[w.x+dx*f,w.y+19+dy*f-4*f*(1-f)*u*(30+3*sin(t*9)-7*sin(PI*bounce))]
   const [tx,ty]=pos(1)
   pit(tx,ty,21)
   const length=hypot(dx,dy)
   for(let i=Math.ceil(length/8);i>0;i--){
     const f=i*8/length,[x,y]=pos(min(1,f))
     const r=12-3*f
     const grad=g.createRadialGradient(x-3,y-5,1,x,y,r)
     grad.addColorStop(0,'#ffe7ba');grad.addColorStop(.29,'#ffa17b')
     grad.addColorStop(.72,'#f97560');grad.addColorStop(1,'#993925')
     g.beginPath();g.fillStyle=grad;g.arc(x,y,r,0,TAU);g.fill()
   }
   if(progress>.14&&progress<.86){
     const [x,y]=pos(1-bounce)
     g.save();g.globalAlpha*=cl(min(progress-.14,.86-progress)*13,0,1)
     pic(antPic[1],x,y-28-abs(sin(t*13))*3,40,.07*sin(t*15),dx<0?1:-1)
     g.restore()
   }
 }
 function draw(){
   const age=t-showAt,a=t-animation
   const frolic=t-tickle<.92?sin((t-tickle)*PI/.92):0
   const jig=t-shiver<.4?sin(54*(t-shiver))*3:0
   let x=w.x+jig,y=w.y+sin(t*3)*1.6
   if(startDig&&age<.39){
     const rest=(1-cl(age/.39,0,1))**2
     x+=(startDig.x-w.x)*rest;y+=(startDig.y-w.y)*rest
   }
   if(!w.met){
     // Just the eyes peep out; a light tap is enough to invite the neighbour.
     const lift=cl(1-(t-shiver)*1.5,0,1)
     spot(x,y+3,47,'#ffa352',.28+lift*.35)
     pit(x,y+10,29+lift*3)
     g.save();g.beginPath();g.rect(x-31,y-32,62,46);g.clip()
     pic(nouPic[2],x+13,y+25-8*lift,70,-.06,-1);g.restore()
     whiteDot(w.x+32,w.y-24,10)
     return
   }
   if(phase==='bridge')arch(a/3.3)
   if(phase==='hide'&&a<2){
     const p=other
     pit(p.x,p.y+20,24)
     g.save();g.beginPath();g.rect(p.x-21,p.y-17,41,40);g.clip()
     pic(nouPic[2],p.x+33,p.y-11+15*cl((a-1.42)*2,0,1),78,.17*sin(t*14))
     g.restore()
   }
   const rise=phase==='hide'?cl((a-.34)*2.8,0,1):cl(age*3.9+(startDig ? .39 : 0),0,1)
   const h=(open?73:67)+8*sin(PI*rise)
   spot(x,y,63,'#ffb643',.24)
   pit(x,y+26,32)
   g.save();g.beginPath();g.rect(x-69,y-89,138,121);g.clip()
   const lean=turn*(.064*sin(t*4)+.24*frolic*sin(t*26))
   pic(nouPic[2],x+turn*4,y-8+(1-rise)*67-10*frolic,h,lean,turn)
   g.restore()
   if(!phase&&t-shiver>.2)whiteDot(w.x-turn*33,w.y-30,9)
 }
 return {reset,save,restore,step,draw,tap,train}
})()

/* A little field kitchen. The first squeeze uses the actual tunnel width.
   After the pinch point two tiny porters can turn the slice on its edge. */
const maduixa=(()=>{
 const home={x:383,y:420}, fruit={x:229,y:75}
 let s,path=[],guide=null,rev=-1,clock=0,shake=0,push=0,brake=0,lastX=0,lastY=0,visible=false
 function fresh(){return {phase:'tree',x:229,y:75,turn:0,round:0,kind:'',speed:130,hit:false,jam:false}}
 function reset(){s=fresh();path=[];guide=null;clock=shake=push=brake=0;rev=-1;visible=false}
 function save(){return {...s,clock}}
 function restore(data){
   reset()
   if(!data||!['tree','pick','gate','roll','picnic'].includes(data.phase)||!Number.isFinite(data.x+data.y))return
   Object.assign(s,data);clock=data.clock||0
   if(s.phase==='gate')measure()
   if(s.phase==='roll')plan()
 }
 function phase(name){s.phase=name;clock=0;later()}
 function pick(){
   s.x=fruit.x;s.y=fruit.y;s.turn=0;s.hit=false;s.speed=135;s.kind='';visible=false
   push=brake=0;guide=null;path=[];rev=-1
   phase('pick');tune('pop');burst(227,95,9)
 }
 function eligible(group){
   const dest=[]
   for(const r of rooms){
     if(!r.built||field.ids[cell(r)]!==group||dist(r,home)<125)continue
     dest.push({x:r.x,y:r.y,kind:r.type})
   }
   if(field.ids[cell(pool)]===group)dest.push({...pool,kind:'lake'})
   if(field.ids[cell(right)]===group)dest.push({...right,kind:'pantry'})
   return dest
 }
 function destination(source){
   const group=field.ids[cell(source)]
   if(!group)return null
   const dest=eligible(group)
   if(dest.length){
     const same=dest.find(d=>d.kind===s.kind&&hypot(d.x-s.tx,d.y-s.ty)<50)
     return same||dest[s.round%dest.length]
   }
   // Even a single blind tunnel is a valid picnic site.
   let best=0,end=null
   for(let k=0;k<L;k+=2){
     if(field.ids[k]!==group||field.base[k]||field.depth[k]<5.5)continue
     const x=px(k),y=py(k),away=hypot(x-246,y-403)
     if(away<264&&x<490&&y>235&&y<560)continue
     const score=away+.55*(y-418)+min(9,field.depth[k])*5
     if(score>best){best=score;end={x,y,kind:'stop'}}
   }
   return end||{x:491,y:441,kind:'stop'}
 }
 function measure(){
   rev=field.rev
   const d=destination(home),trace=field.route(cell(home),cell(d),7)||[]
   // Look for the first narrow spot just outside the original chamber.
   let a=home,gate={x:493,y:441},edge=null,wide=false
   outer:for(const k of trace){
     const b=point(k),len=dist(a,b)
     for(let j=0;j<=len;j+=5){
       const f=j/max(1,len),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f
       if(chamber(x,y)===1)continue
       if(!edge)edge={x,y}
       if(dist(edge,{x,y})>38){gate={x,y};break outer}
     }
     a=b
   }
   let cue=null,score=Infinity,group=field.ids[cell(home)]
   for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){
     let x=gate.x+i*D,y=gate.y+j*D,k=idx(x,y),r=hypot(i,j)*D
     if(r>78||field.base[k])continue
     const away=((x-246)/221)**2+((y-403)/136)**2
     if(away<1.17)continue
     if(field.ids[k]===group&&field.depth[k]>=11.2&&field.clearLine(cell(gate),k,2))wide=true
     if(!field.mask[k]&&field.diggable[k]){
       let cost=abs(57-r)+abs(x-gate.x)*.5+(y<gate.y?20:0)
       if(cost<score){score=cost;cue={x,y}}
     }
   }
   guide={...gate,cue:cue||gate,wide}
 }
 function plan(){
   rev=field.rev
   const k=field.near(s.x,s.y,0,96,4.5)
   if(k<0){phase('tree');return}
   if(!field.ids[cell(s)]){s.x=px(k);s.y=py(k)}
   const d=destination(s)
   if(!d){phase('tree');return}
   const finish=field.near(d.x,d.y,field.ids[cell(s)],60,5)
   path=field.route(cell(s),finish,6.6)||[]
   if(path.length){s.tx=d.x;s.ty=d.y;s.kind=d.kind}
   else{s.kind='stop';s.tx=s.x;s.ty=s.y}
 }
 function startRun(){
   if(['FES MÉS AMPLE EL TÚNEL','TOCA LA PALA'].includes(el('toast').textContent))el('toast').hidden=true
   s.kind='';s.hit=false;s.speed=150;guide=null
   phase('roll');plan()
   if(!path.length)return
   burst(s.x,s.y,9);tune('roll')
   // Rosset runs ahead to put the brakes on if he is free.
   if((fox.dest<0||fox.mode==='wander')&&field.ids[cell(fox)]===field.ids[cell(s)]){
     let k=path[Math.floor(path.length*.56)]
     moveTo(fox,k,'berry')
   }
 }
 function feast(){
   phase('picnic');s.round++;burst(s.x,s.y,18);girl.joy=t
   if(s.kind==='lake'||wet(s.x,s.y+19)){s.kind='lake';splash(s.x,780)}
   if(s.kind==='pantry'||s.kind==='kitchen')s.jam=true
   const r=rooms.find(r=>r.built&&r.type===s.kind&&dist(s,r)<86)
   if(r)useRoom(r)
   for(const ant of ants)if(dist(s,ant)<200)jump(ant)
   tune('happy')
 }
 function ride(dt){
   if(rev!==field.rev){plan();if(s.phase!=='roll')return}
   if(brake>0)return
   const goal=path[0]
   if(!goal){feast();return}
   let dx=px(goal)-s.x,dy=py(goal)-s.y,len=hypot(dx,dy)
   // Acceleration on slopes, a helping hand on climbs.
   s.speed=cl(s.speed+(730*dy/max(len,1)+(206-s.speed)*1.6)*dt,116,430)
   const step=min(len,dt*(s.speed+(push>0?140:0))),f=step/max(.001,len)
   s.x+=dx*f;s.y+=dy*f;s.turn+=Math.sign(dx||1)*step/42
   if(len<=step+.01)path.shift()
   if(!s.hit&&dist(fox,s)<75&&clock>.34){
     s.hit=true;brake=.48
     fox.face=fox.x>s.x?1:-1;jump(fox);burst(fox.x,fox.y,14);tune('boing')
   }
 }
 function step(dt){
   clock+=dt;shake=max(0,shake-dt);push=max(0,push-dt);brake=max(0,brake-dt)
   if(s.phase==='pick'){
     const d=cl((clock-.51)/.63,0,1),p=cl((clock-1.14)/.84,0,1)
     s.x=fruit.x+43*d+(home.x-fruit.x-43)*p
     s.y=fruit.y+345*d*d-10*sin(PI*p)
     s.turn=d*TAU
     if(clock>=1.98){
       phase('gate');s.x=home.x;s.y=home.y;s.turn=0;measure();tune('knock')
       if(!guide.wide)notify('TOCA LA PALA',12)
     }
   }else if(s.phase==='gate'){
     if(rev!==field.rev)measure()
     if(guide.wide&&clock>.37&&!pointer)startRun()
   }else if(s.phase==='roll')ride(dt)
   else if(s.phase==='picnic'){
     if(!field.ids[cell(s)]||clock>4.5)phase('tree')
   }
 }
 function tap(x,y){
   const surface=oval(x,y,fruit.x,fruit.y,66,72)
   if(s.phase==='gate'&&guide&&!guide.wide&&dist({x,y},guide.cue)<46){
     // A tap on the shovel is also a child-sized way to widen this entrance.
     const gx=cl(guide.x,84,W-84),gy=cl(guide.y,264,guide.x<422?648:H-85)
     field.stamp(gx,gy,72);dirty(gx,gy);visited=true;changedMap(true)
     burst(x,y,12,'dirt');sons.play('burrow');measure();return true
   }
   if(!surface&&(!visible||s.phase==='tree'||hypot(x-lastX,y-lastY)>62))return false
   if(s.phase==='tree'||s.phase==='picnic')pick()
   else if(s.phase==='pick'){clock=min(1.95,clock+.33);tune('pop')}
   else if(s.phase==='gate'){
     shake=.68;tune('knock')
     if(guide&&!guide.wide){burst(guide.cue.x,guide.cue.y,8);notify('TOCA LA PALA',5)}
   }else{push=.82;tune('boing');burst(s.x,s.y,5)}
   return true
 }
 function train(){shake=.68;if(s.phase==='roll')push=.78}
 function porters(x,y,h,near){
   for(let sign of [-1,1]){
     const w=sign*h*.54,cy=y+h*.27+3*sin(t*16+sign*2)
     if(near&&!field.mask[idx(x+w,cy)])continue
     pic(antPic[sign===1?0:1],x+w,cy,near?min(39,h*.58):45,sin(t*13+sign)*.14,-sign)
   }
 }
 function draw(){
   visible=false
   if(s.jam){
     // Strawberry preserve in a little glass jar that stays on the pantry shelf.
     g.save();g.translate(1332,466);spot(0,0,54,'#ffb934',.45)
     shadow(0,21,24)
     const jam=g.createLinearGradient(-18,0,18,0)
     for(const [u,c] of [[0,'#6d0f0b'],[.18,'#d32112'],[.29,'#ff9271'],[.46,'#e1251e'],[1,'#750d28']])jam.addColorStop(u,c)
     g.fillStyle=jam;g.strokeStyle='#ffe790';g.lineWidth=1.5
     g.beginPath();g.roundRect(-18,-18,36,39,9);g.fill();g.stroke()
     g.fillStyle='#ffe49b'
     g.beginPath();g.roundRect(-18,-22,36,7,3);g.fill()
     for(let i=-16;i<=16;i+=8){g.beginPath();g.arc(i,-15,4.4,0,TAU);g.fill()}
     g.beginPath();g.arc(0,3,11,0,TAU);g.fill()
     pic(nouPic[3],0,3,15);sparkle(-14,-8,5);g.restore()
   }
   if(s.phase==='tree'||s.phase==='picnic')whiteDot(241,86,10)
   if(s.phase==='tree')return
   const shakeY=shake*8*sin(t*27)
   let x=s.x,y=s.y+shakeY,h=100,angle=s.turn,team=false
   if(s.phase==='pick'){
     if(clock<.53){
       pic(antPic[0],304-32*clock/.53,131-65*clock/.53,46,.6,-1)
       spot(243,73,59,'#ffad38',.42);return
     }
     h=cl(50+(clock-.53)*80,50,100);team=clock>=1.14
   }else if(s.phase==='gate'){
     x+=11*sin(t*5);y+=3*sin(t*10);angle=.08*sin(t*5);team=true
     if(guide&&!guide.wide){
       const a=guide.cue
       spot(a.x,a.y,53,'#ffca28',.65)
       g.save();g.lineWidth=2.5;g.strokeStyle='#fff0aa';g.setLineDash([6,7])
       g.beginPath();g.arc(a.x,a.y,33,0,TAU);g.stroke();g.restore()
       pic(antPic[4],a.x,a.y-4+5*sin(t*6),50,.15*sin(t*6))
       whiteDot(a.x+20,a.y+11,8)
     }
   }else if(s.phase==='roll'){
     h=cl(field.depth[cell(s)]*D*1.35,28,96);team=s.speed<190||clock<.69
     if(brake>0){y-=26*sin(brake/.48*PI);x-=11*sin(brake/.48*PI)}
   }else{
     h=cl(field.depth[cell(s)]*D*1.17,29,71);angle=sin(t*3)*.10
     if(s.kind==='lake')y=775-14+sin(t*5)*5
     if(s.kind==='pantry'||s.kind==='kitchen')h*=max(0,1-clock/1.4)
     if(s.kind==='bed')y-=30*abs(sin(clock*6))
     if(s.kind==='stop')team=true
     g.save();g.globalAlpha=cl((4.5-clock)/.65,0,1)
   }
   lastX=x;lastY=y
   if(h>1){
     visible=true
     spot(x,y,h*.93,'#ffae43',.34)
     shadow(x,y+h*.45,h*.44)
     pic(nouPic[3],x,y,h,angle)
     if(team)porters(x,y,h,s.phase!=='pick')
   }
   if(s.phase==='picnic')g.restore()
 }
 return {reset,save,restore,step,draw,tap,train,pista:()=>s.phase==='gate'&&guide&&!guide.wide?guide.cue:null}
})()

/* Each room has a durable anchor in the player's actual drawing. Only broad
   cavities can grow furniture. Furniture never changes a single cell of soil. */
let rooms=[], activeRoom=null, lastPass=-2, foxFun=-10, foxFree=12, nextIdea=0, nextCrew=0, roomCounter=1, friends=false
let smallHearts=[],lifeFlash=-5,tipsUntil=0,returnVisit=false
const roomTypes=['bed','kitchen','bath','lift','crystal','view','party','slide']
const antNames=['ESPURNA','PIPA','BRUNA','BADALL','XISPA','NINA']
const starts=[[285,466],[424,445],[364,479],[1152,592],[1387,594],[1260,537],[292,438],[175,484]]
function tune(name){sons.play(name,.78)}
function whiteDot(x,y,r=10){
 if(mode!=='dig'||pointer||locked)return
 g.save()
 const pulse=sin(4*t+x)*.5+.5
 spot(x,y,r*3.3,'#ffb22f',.6)
 for(let [d,c,w] of [[r+4+pulse*5,'#fff8d8a8',1.8],[r+2,'#fff6c1',2.2],[r,'#321a32',3.65]]){
  g.beginPath();g.arc(x,y,d,0,TAU);g.lineWidth=w;g.strokeStyle=c
  if(d===r){g.fillStyle='white';g.fill()}
  g.stroke()
 }
 g.restore()
}
function glint(x,y,color='#ffa6a3'){
 smallHearts.push({x,y,at:t,color})
}
function moments(){
 smallHearts=smallHearts.filter(h=>t-h.at<1.6)
 for(let h of smallHearts){
  const u=(t-h.at)/1.6
  g.save();g.translate(h.x+9*sin(6*u),h.y-40*u);g.scale(.6+.42*sin(u*PI),.6+.42*sin(u*PI))
  g.globalAlpha=cl((1-u)*3,0,1);g.fillStyle=h.color;g.lineWidth=1.5;g.strokeStyle='#ffedbd'
  g.beginPath();g.moveTo(0,12);g.bezierCurveTo(-31,-7,-9,-18,0,-6);g.bezierCurveTo(9,-18,31,-7,0,12)
  g.fill();g.stroke();g.restore()
 }
}
function roomArt(r){return nouPic[4+roomTypes.indexOf(r.type)]}
function makeRoom(x,y,type,built=false){
 return {x,y,id:roomCounter++,type,built,born:t,job:null,start:-5,used:-20,visits:0,sound:-4,step:0,busy:0,stamp:built?t-5:-5,supplies:0}
}
function kindFor(x,y,radius){
 let vert=0,horiz=0
 for(let d=-130;d<131;d+=12){
   if(field.mask[idx(x,y+d)])vert++
   if(field.mask[idx(x+d,y)])horiz++
 }
 const wish=[y<330?'view':'', x>975?'kitchen':'',y>608?'bath':'',vert>horiz+4?'lift':'',radius>19?'party':'',
   x>842&&y>500?'crystal':'','bed','kitchen','slide','party','crystal','bath','view','lift']
 return wish.find(key=>key&&!rooms.some(r=>r.type===key))||'party'
}
function clearJob(a){
 if(a.job){a.job.job=null;a.job=null;idle(a);a.wait=.25}
 a.guest=null
}
function examineEarth(){
 for(let r of rooms){
   const k=cell(r)
   if(field.depth[k]<9.7){
     if(r.job)clearJob(r.job)
     r.gone=true
   }
 }
 rooms=rooms.filter(r=>!r.gone)
 if(mode==='fill'||rooms.length>=8)return
 const w=cuc.save(),b=bola.save()
 let best=-1,value=-1
 const bank=water.reserve()
 // Never put a bed inside the two existing illustrated chambers, or over a hidden friend.
 for(let j=44;j<128;j+=2){
  for(let i=12;i<N-11;i+=2){
   let k=j*N+i, depth=field.depth[k]
   if(depth<11.95||field.base[k])continue
   let x=px(k),y=py(k)
   if(chamber(x-70,y)||chamber(x+70,y)||chamber(x,y+64)||chamber(x,y-64)||y>656&&(x<474||x>1156))continue
   if(mill.reserved(x,y)||bank(x,y)||hypot(x-w.x,y-w.y)<105||hypot(x-b.hx,y-b.hy)<100)continue
   if(rooms.some(r=>hypot(x-r.x,(y-r.y)*1.13)<203))continue
   let v=depth-.003*abs(y-460)
   if(v>value){best=k;value=v}
  }
 }
 if(best<0)return
 let x=px(best),y=py(best)
 orienta.cheer('room')
 const r=makeRoom(x,y,kindFor(x,y,field.depth[best]))
 rooms.push(r);burst(x,y,13);tune('pop');nextCrew=t+.12
}
function touchRoom(r){
 if(!r.built){burst(r.x,r.y,7);tune('knock');if(r.job)jump(r.job);return}
 activeRoom=r;r.used=t;r.visits++;tipsUntil=t+8;r.busy=t+2.7
 const near=[...ants].sort((a,b)=>dist(r,a)-dist(r,b)).filter(a=>!a.job&&field.ids[cell(a)]===field.ids[cell(r)])
 let host=near.find(a=>a.kind===({bed:3,kitchen:1,bath:5,view:0,crystal:0,party:4,slide:4,lift:2})[r.type])||near[0]
 if(host)visitRoom(host,r)
 if(r.supplies>0&&['kitchen','party'].includes(r.type)){
   r.supplies--;glint(r.x,r.y-30);later()
 }
 if(r.type==='bed'){
   tune('sleep')
   if(field.ids[cell(fox)]===field.ids[cell(r)]){fox.toRoom=r;moveTo(fox,cell(r),'visitBed');foxFree=t+7}
 }else if(r.type==='kitchen'){
   tune('happy');for(let i=0;i<5;i++)burst(r.x+rand(-23,23),r.y-35,3)
 }else if(r.type==='bath'){splash(r.x,r.y-4)}
 else if(r.type==='slide'){bola.go(r.x-38,r.y-40,r);tune('roll')}
 else if(r.type==='view'){callTrain(true)}
 else if(r.type==='crystal'){tune('bell'+(r.visits%5));r.sound=t;burst(r.x,r.y,9)}
 else if(r.type==='lift'){tune('boing');if(host)jump(host)}
 else {
   tune('happy');girl.joy=t
   near.slice(0,3).forEach((a,i)=>{jump(a);glint(a.x,a.y-40);if(i)visitRoom(a,r)})
 }
 if(!['slide','bed'].includes(r.type)&&field.ids[cell(fox)]===field.ids[cell(r)]&&dist(fox,r)<205)jump(fox)
 later()
}
function useRoom(r){if(r&&r.built&&!r.gone)touchRoom(r)}
function switchRoom(r,key){
 if(r.job)clearJob(r.job)
 for(const a of actors)if(a.guest===r){a.guest=null;a.sleep=0}
 Object.assign(r,makeRoom(r.x,r.y,key))
 burst(r.x,r.y,9,'dirt');tune('pop')
 nextCrew=t+.1;activeRoom=r;tipsUntil=t+10
 later()
}
function swapPos(r){return {x:r.x+71,y:r.y-46}}
function hitRoom(x,y,swapOnly=false){
 let p={x,y}
 if(activeRoom&&rooms.includes(activeRoom)&&t<tipsUntil&&dist(p,swapPos(activeRoom))<36){
   orienta.cheer('swap')
   switchRoom(activeRoom,roomTypes[(roomTypes.indexOf(activeRoom.type)+1)%roomTypes.length])
   return true
 }
 if(swapOnly)return false
 let r=rooms.find(r=>hypot(x-r.x,y-r.y)<66||hypot(x-r.x+41,y-r.y+27)<30)
 if(!r)return false
 touchRoom(r);return true
}
function workSpot(a,r){
 if(!['kitchen','party','crystal','view'].includes(r.type))return cell(r)
 const dx=(a.x<r.x?-1:1)*(r.type==='party'?73:60)
 return field.near(r.x+dx,r.y+17,field.ids[cell(r)],60,4)
}
function visitRoom(a,r){
 if(!a.job&&r?.built&&moveTo(a,workSpot(a,r),'stay',true)){a.guest=r;a.lead=0;a.has=false;return true}
 return false
}
function buildStep(dt){
 if(t<nextCrew||pointer)return
 nextCrew=t+.16
 for(const r of rooms){
   if(r.built)continue
   if(r.start>0){
     if(t-r.start>1.3){
       r.built=true;r.stamp=t;r.start=-5
       if(r.job){let a=r.job;clearJob(a);jump(a);a.wait=.73}
       burst(r.x,r.y,15);tune('happy');later()
       const guest=ants[[3,1,5,4,0,0,4,4][roomTypes.indexOf(r.type)]]
       if(guest&&!guest.job&&field.ids[cell(guest)]===field.ids[cell(r)])visitRoom(guest,r)
     }
     continue
   }
   if(r.job){
     let a=r.job
     if(dist(a,r)<26){
        r.start=t;idle(a);a.wait=2;burst(r.x,r.y+12,8,'dirt');tune('knock')
     }else if(a.mode!=='build'||a.dest<0){clearJob(a)}
     continue
   }
   let id=field.ids[cell(r)]
   let avail=[...ants,...(stray?[stray]:[])].filter(a=>!a.job&&field.ids[cell(a)]===id)
   if(avail.length){
     const score=a=>dist(a,r)+(a.kind===2?-440:a.kind===0?215:0)
     let a=avail.sort((p,q)=>score(p)-score(q))[0]
     if(moveTo(a,cell(r),'build',true)){
       a.lead=0;a.sleep=0;a.guest=null;a.carry14=null;a.has=false;a.job=r;r.job=a
     }
   }else if(t-r.born>1.15&&!actors.some(a=>field.ids[cell(a)]===id)){
     // A local helper in a newly carved isolated pocket.
     r.start=t
   }
 }
}
function drawRooms(){
 for(let r of rooms){
   const k=cell(r);if(field.depth[k]<9.4)continue
   const x=r.x,y=r.y+(t-lifeFlash<.85?2*sin(44*t):0),age=t-r.used,u=t-r.start,sw=roomArt(r)
   let h=cl((field.depth[k]*D)*1.25,79,119)
   h*=min(1,1.19/(sw.width/sw.height))
   const f=r.built?1:cl(r.start<0?0:u/1.26,0,1)
   const pul=r.built?sin(PI*cl((t-r.stamp)/.5,0,1)):0
   spot(x,y,120,r.type==='crystal'?'#53e4ef':'#ffb53b',.33+.14*sin(2*t+x))
   let d=field.depth[k]*D
   let floor=min(57,d*.68)
   if(f>.18)platform(x,y+floor,cl(h*sw.width/sw.height+21,93,158)*(.35+.65*f),r.built)
   shadow(x,y+floor-4,47)
   if(!r.built){
     g.save();g.globalAlpha=.26;pic(sw,x,y+floor-h*.5,h);g.restore()
     for(let i=0;i<4;i++){let a=t*3+i*PI*.5;sparkle(x+42*cos(a),y+27*sin(a),6+2*sin(a*2))}
     if(r.start>0){
       if(!r.job)pic(antCrew[2],x-34,y-5,56)
       pic(antPic[4],x+34,y-10-12*abs(sin(t*11)),52,.4*sin(t*16))
     }
   }
   if(returnVisit&&r.built&&r===rooms[0]){
    for(let i=0;i<5;i++){
      let a=i*TAU/5
      g.fillStyle='#ffc1c8';g.beginPath();g.ellipse(x+58+10*cos(a),y+floor-8+10*sin(a),8,5,a,0,TAU);g.fill()
    }
    g.fillStyle='#ffda47';g.beginPath();g.arc(x+58,y+floor-8,6,0,TAU);g.fill()
   }
   if(f<=0)continue
   const lively=age<3,hot=r.type==='kitchen'
   let tilt=(lively&&r.type==='bed'?.14*sin(age*12)*(1-age/3):0)
   let fly=0
   let H=h*(.24+.76*f)*(1+.12*pul)
   let Y=y+floor-H*.49-fly
   g.save();g.globalAlpha=f;pic(sw,x,Y,H,tilt);g.restore()
   if(!r.built)continue
   if(r.supplies&&['kitchen','party'].includes(r.type)){
     for(let j=0;j<r.supplies;j++)pic(antPic[3],x-35+j*18,y+floor-11,19,.14*(j-1))
   }
   if(r.type==='bed'&&lively)spot(x,y+5,57,'#ffdf45',.19)
   if(hot||r.type==='bath'){
     const cooking=hot&&lively
     for(let i=0;i<(lively?10:3);i++){
       let v=(t*(lively?.88:.51)+i*.315)%1,X=x+sin(t*3+i*13)*23,B=Y-h*.31-v*(lively?74:37)
       if(!hot){
        g.fillStyle='#abfbff45';g.strokeStyle='#ddffffac';g.lineWidth=1.25
        g.beginPath();g.arc(X,B,3+(i%3)*1.8+v*1.6,0,TAU);g.fill();g.stroke()
        sparkle(X-2,B-2,2)
       }else{
        g.fillStyle='rgba(255,244,227,'+((1-v)*.28)+')'
        g.beginPath();g.arc(X,B,4+v*5,0,TAU);g.fill()
       }
     }
     if(cooking)pic(nouPic[3],x+2,Y-h*.6-abs(sin(age*6))*16,26,.36*sin(age*5))
   }
   if(r.type==='crystal'&&t-r.sound<1){spot(x,y,86,'#75faff',.63*(1-t+r.sound));sparkle(x,y-39,15)}
   if(lively&&r.type==='party'){
     for(let i=0;i<12;i++){
      let q=(i*.397+age*.74)%1
      sparkle(x+65*sin(i*7+q*.5),y-79+q*109,5+sin(i+10*t)*2,['#ffff65','#ff91ba','#c9fb99'][i%3])
     }
   }
   if(lively&&r.type==='lift'){
     let b=sin(PI*age/3)
     pic(antPic[3],x,y+21-b*65,31,.6)
   }
   if(!pointer&&mode==='dig'&&age>3.5)whiteDot(x-35,y-24,10)
 }
}
function roomControl(){
 if(!activeRoom||!rooms.includes(activeRoom)||t>=tipsUntil||mode!=='dig'||pointer)return
 const {x,y}=swapPos(activeRoom)
 g.save();spot(x,y,42,'#eaae45',.62)
 g.fillStyle='#6b3976';g.strokeStyle='#ffeba8';g.lineWidth=2.3
 g.beginPath();g.arc(x,y,24,0,TAU);g.fill();g.stroke()
 g.lineWidth=3.7;g.strokeStyle='#fff5cf';g.lineCap='round'
 for(let i of [0,1]){
  g.save();g.translate(x,y);g.rotate(i*PI)
  g.beginPath();g.moveTo(-12,-5);g.lineTo(10,-5);g.lineTo(4,-11);g.stroke();g.restore()
 }
 g.restore()
}
function antWork(a){
 if(!a.job&&a.sleep<=t&&a.dest===-1&&a.carry14){
   // A sealed tunnel or changed room invalidates the order.
   a.carry14=null;a.has=false
 }

 if(a.job||a.sleep>t)return true
 if(a===stray)return false
 let built=rooms.filter(r=>r.built&&field.ids[cell(a)]===field.ids[cell(r)])
 let awake=t-(a.routine||0)
 if(awake<0)return false
 a.routine=t+rand(3,8)
 if(a.kind===5&&field.ids[cell(fox)]===field.ids[cell(a)]&&dist(fox,a)>115){
   return moveTo(a,cell(fox),'pal')
 }
 if(a.kind===0){
   let r=built.find(z=>t-z.stamp<11)
   if(r)return visitRoom(a,r)
   if(visited&&Math.random()<.56){
    let k=field.near(cuc.save().x,cuc.save().y,field.ids[cell(a)],330,5)
    if(k>=0&&hypot(px(k)-a.x,py(k)-a.y)>125)return moveTo(a,k,'explore')
   }
 }
 if((a.kind===1||a.kind===2)&&built.length){
   // First fetch a seed from the existing pantry, then deliver it to a
   // connected kitchen or party room. No cargo or guest is teleported.
   const r=built.filter(r=>['kitchen','party'].includes(r.type)&&r.supplies<3)
       .sort((p,q)=>p.supplies-q.supplies||dist(a,p)-dist(a,q))[0]
   const pantry=cell(right)
   if(r&&field.ids[pantry]===field.ids[cell(a)]&&dist(a,right)>75&&moveTo(a,pantry,'fetch14')){
     a.carry14=r;a.has=false;a.guest=null;return true
   }
   if(r&&field.ids[pantry]===field.ids[cell(a)]&&dist(a,right)<=75&&moveTo(a,workSpot(a,r),'deliver14')){
     a.carry14=r;a.has=true;a.guest=null;return true
   }
 }
 if(a.kind===1){
   let r=built.find(z=>z.type==='kitchen'||z.type==='party')
   if(r&&dist(a,r)>74&&moveTo(a,workSpot(a,r),'bake')){a.has=true;a.guest=r;return true}
   if(field.ids[cell(a)]===field.ids[cell(right)]&&dist(a,right)>230)return moveTo(a,cell(right),'snack')
 }
 if(a.kind===3){
   let r=built.find(z=>z.type==='bed')
   if(r&&visitRoom(a,r))return true
   if(Math.random()<.68){a.sleep=t+rand(3,6);a.wait=2;return true}
 }
 if(a.kind===4&&shore&&field.ids[cell(a)]===field.ids[cell(pool)]&&dist(a,pool)>187){
   return moveTo(a,cell(pool),'splash')
 }
 if(built.length&&Math.random()<.57){
   let r=built[Math.floor(rand(0,built.length))]
   if(dist(a,r)>100)return visitRoom(a,r)
 }
 return false
}
function arrive(a,why){
 if(a===girl){a.joy=t;return}
 if(a===fox){
  if(why==='visitBed'&&a.toRoom?.built&&dist(a,a.toRoom)<35){
   fox.guest=a.toRoom;fox.sleep=t+2.6;fox.guest.used=t;foxFree=t+8;tune('boing')
  }
  if(why==='curious'){foxFun=t;jump(a);glint(a.x,a.y-39)}
  return
 }
 if(why==='fetch14'){
   const r=a.carry14
   if(r&&rooms.includes(r)&&r.built&&moveTo(a,workSpot(a,r),'deliver14')){
      a.has=true;glint(a.x,a.y-23);return
   }
   a.carry14=null;a.has=false;return
 }
 if(why==='deliver14'){
   const r=a.carry14;a.carry14=null;a.has=false
   if(r&&rooms.includes(r)&&r.built&&dist(a,r)<130){
      r.supplies=min(3,r.supplies+1);r.used=t;r.visits++;burst(a.x,a.y-17,6);jump(a);later()
   }
   return
 }
 if(why==='snack'){jump(a);a.has=true;a.wait=1.65}
 if(why==='pal'){a.face=fox.face;jump(a);glint(a.x,a.y-26)}
 if(why==='splash'){splash(a.x,777);jump(a)}
 if(why==='build'&&a.job){a.wait=2}
 if(why==='stay'||why==='bake'){
  const r=a.guest
  if(!r||r.gone)return
  a.wait=rand(1.7,3.8);a.has=false
  if(r.type==='bed'&&a.kind!==0){a.sleep=t+4.4;a.wait=4.5}
  else if(r.type==='bath'){burst(a.x,a.y,6,'water');a.bathing=t+2.9;a.wait=3}
  else if(r.type==='party'){jump(a);glint(a.x,a.y-44)}
  else if(r.type==='view'){a.face=1;a.wait=2.3}
  else if(r.type==='kitchen'){r.used=t;jump(a)}
  else if(r.type==='lift'){r.used=t;a.lifting=t+3;a.wait=3.1}
  else if(r.type==='slide'){jump(a);a.sliding=t+1.15;a.wait=1.25}
 }
}
function drawGirl(){
 const a=girl,moving=a.motion,day=t-a.joy,happy=day<.94?sin(day/.94*PI):0,bend=t-a.bend<.62&&!happy&&!moving
 const atBase=chamber(a.x,a.y)===1&&a.y>421
 let h=(atBase?(moving?121:145):chamber(a.x,a.y)===2?105:78)*cl(field.depth[cell(a)]/6,.66,1)
 if(bend)h*=.7
 const f=floorAt(a.x,a.y)
 let desired=atBase?504:wet(a.x,a.y+18)?798:f!==null?min(a.y+68,f-2):a.y+h*.47
 if(!a.foot||abs(a.foot-desired)>120)a.foot=desired
 a.foot+=(desired-a.foot)*.36
 let stride=sin(a.walk/16)
 let cy=a.foot-h*.49-happy*(atBase?36:14)-(moving?3*abs(stride):1.6*sin(t*3))
 let im=happy>0?4:bend?3:moving?(stride<0?1:2):0
 a.sx=a.x;a.sy=cy;shadow(a.x,a.foot,h*.29)
 pic(castPic[im],a.x,cy,h,moving?cl(a.angle*.54,-.74,.74):.018*sin(t*4),a.face)
 if(bend)pic(antPic[4],a.x+42*a.face,a.foot-21,38,-.13+sin(t*19)*.3,a.face)
 if(!friends&&atBase&&visited&&t>4&&!moving&&t%17<8)whiteDot(a.x-26,cy-38,8.5)
 if(friends&&!moving&&t-a.joy<1.6)sparkle(a.x+27,cy-h*.48,9)
}
function specialPose(a){
 if(a.dest>=0||a.motion){a.sleep=a.lifting=a.bathing=a.sliding=0;return false}
 let r=a.guest
 let attached=r&&r.built&&!r.gone&&dist(a,r)<40
 if(a.sleep>t){
   let f=a===fox
   if(attached&&!f&&((fox.sleep>t&&fox.guest===r)||a!==ants[3]&&ants[3].sleep>t&&ants[3].guest===r)){
    a.sleep=0;a.guest=null
    const side=field.near(r.x-83,r.y+28,field.ids[cell(a)],106,4)
    if(side>=0)moveTo(a,side,'aside')
    return false
   }
   if(f&&!attached){a.sleep=0;return false}
   let x=attached?r.x:a.x
   let y=attached?r.y+7:min(floorAt(a.x,a.y)||a.y+24,a.y+31)-18
   let swing=attached?sin((t-r.used)*12)*.095:0
   let bump=attached&&t-r.used<2?abs(sin((t-r.used)*7))*21:0
   a.sx=x;a.sy=y-bump-9
   pic(f?castPic[6]:antCrew[a.kind],x,a.sy,(f?62:46)+sin(3*t)*1.6,swing+(f?-.23:-.79)*a.face,a.face)
   if(f&&a.sleep-t<1.55){
     g.save();g.translate(x,a.sy-29);g.rotate(-.16*sin(t*9))
     g.drawImage(nouPic[4],nouPic[4].width*.23,nouPic[4].height*.54,nouPic[4].width*.49,nouPic[4].height*.35,-28,-16,56,28)
     g.restore()
   }
   for(let i=0;i<2;i++){
    let p=(t*.64+i*.47)%1
    g.save();g.globalAlpha=sin(p*PI);g.fillStyle='#ffefb5';g.font='bold '+(12+9*p)+'px sans-serif';g.fillText('Z',x+16+13*p,a.sy-19-33*p);g.restore()
   }
   return true
 }
 if(attached&&(a.lifting>t||a.bathing>t||a.sliding>t)){
   let u=a.sliding>t?1-(a.sliding-t)/1.15:0
   let x=r.x+(a.sliding>t?76*u-37:0),y=r.y-(a.lifting>t?sin((a.lifting-t)*PI/3)*40+5:a.bathing>t?14+sin(t*4)*4:24-55*u)
   a.sx=x;a.sy=y
   pic(antCrew[a.kind],x,y,46,a.sliding>t?.7:.09*sin(t*5))
   if(a.bathing>t){
     let img=roomArt(r)
     g.drawImage(img,0,img.height*.52,img.width,img.height*.48,x-49,r.y+4,98,40)
   }
   return true
 }
 return false
}
function accessories(a,h){
 if(a.job&&a.job.start<0){
   const image=roomArt(a.job)
   pic(image,a.x+a.face*h*.47,a.sy-h*.31,29,.06*sin(a.walk/6))
 }
 if(a.kind===0)spot(a.x+9*a.face,a.sy-13,46,'#ffec7e',.27)
 if(a.label>t){
   let x=cl(a.x,67,W-67),y=a.sy-h*.6-23
   g.save();g.font='900 19px sans-serif';g.textAlign='center';g.fillStyle='#fff0c1'
   g.beginPath();g.roundRect(x-55,y-18,110,31,15);g.fill();g.lineWidth=2;g.strokeStyle='#d5912c';g.stroke()
   g.fillStyle='#482209';g.fillText(antNames[a.kind],x,y+5);g.restore()
 }
}
function foxExtras(a,h){
 if(t-foxFun<1.7){
   if(t-foxFun<.88)pic(antPic[1],a.x,a.sy-h*.49-10,32,.08*sin(t*11),a.face)
   else sparkle(a.x+22*a.face,a.sy-h*.41,8+4*sin(t*8))
 }
}
function greetAnt(a){
 a.sleep=0;a.label=t+3.1;jump(a);tune('pop')
 if(a.kind===3)tune('sleep')
 if(a.kind===1&&!a.job){a.has=true;glint(a.x,a.y-30)}
 if(a.kind===5&&field.ids[cell(a)]===field.ids[cell(fox)]&&dist(a,fox)<165){jump(fox);glint(a.x,a.y-45)}
 burst(a.x,a.y,4)
}
function visitGirl(){
 friends=!friends;girl.joy=t;jump(fox);glint(girl.x,girl.y-77)
 tune('happy');foxFree=t+7;later()
 if(friends){
   if(field.ids[cell(girl)]!==field.ids[cell(fox)])target(girl.x,girl.y,fox,true);else together(true)
   notify('ANAM JUNTS!',4)
 }else{
   if(field.ids[cell(girl)]===field.ids[cell(left)])moveTo(girl,idx(175,484),'home')
   else idle(girl)
 }
}
function lifeStep(dt){
 buildStep(dt);if(!riders.ballBusy())bola.step(dt);cuc.step(dt);maduixa.step(dt)
 if(t-trainAt>2.9&&t-trainAt<passTime&&lastPass!==trainAt){
   lastPass=trainAt;lifeFlash=t;bola.train();cuc.train();maduixa.train()
   for(let r of rooms){
     if(r.type==='crystal'){r.sound=t;tune('bell2')}
     if(r.type==='view')burst(r.x,r.y-35,12)
   }
   for(let a of ants)if(!a.sleep||a.sleep<=t)jump(a)
   if(fox.dest<0)jump(fox)
 }
 if(!mill.hidden(fox)&&!pointer&&visited&&t>foxFree&&t>followAt+9&&fox.dest===-1&&t>fox.sleep){
   foxFree=t+rand(10,16)
   let choices=[...rooms.filter(r=>r.built),...ants].filter(p=>field.ids[cell(p)]===field.ids[cell(fox)]&&dist(p,fox)>108)
   if(choices.length){
    let p=choices[Math.floor(Math.random()*choices.length)]
    moveTo(fox,cell(p),'curious')
   }else{foxFun=t;jump(fox)}
 }
 if(t<nextIdea)return
 nextIdea=t+.25
 together()
 for(let a of ants){
  if(!a.job&&a.mode==='stay'&&a.guest?.gone){a.guest=null;idle(a)}
  for(const r of rooms)if(r.built&&r.type==='crystal'&&dist(a,r)<52&&t-r.sound>1.2&&a.motion){
    tune('bell'+(a.kind%5));r.sound=t
  }
  if(t>(a.hello||0)&&a.motion){
    let b=ants.find(b=>b!==a&&a.face!==b.face&&b.motion&&t>(b.hello||0)&&dist(a,b)<58&&field.ids[cell(a)]===field.ids[cell(b)]&&field.clearLine(cell(a),cell(b),2))
    if(b){a.hello=b.hello=t+6.6;jump(a);jump(b);glint((a.x+b.x)/2,min(a.y,b.y)-26,'#ffdf67')}
  }
 }

}
function lifeSave(){
 return {friends,g:[girl.x,girl.y,girl.face],a:ants.map(a=>[a.x,a.y,a.face]),b:bola.save(),c:cuc.save(),m:maduixa.save(),
   rooms:rooms.map(({x,y,type,built,visits,supplies})=>({x,y,type,built,visits,supplies})),night:new Date().toDateString(),flower:returnVisit}
}
function lifeRestore(s){
 friends=!!s?.friends;activeRoom=null;smallIsland=null;tipsUntil=0;foxFree=t+12;rooms=[];nextIdea=nextCrew=t;smallHearts=[];lifeFlash=-5;foxFun=t-5
 for(let [i,a] of actors.entries()){
   let p=a===girl?s?.g:a===fox?null:s?.a?.[a.kind]
   if(p&&Number.isFinite(p[0]+p[1])&&field.ids[idx(...p)]){
     a.x=p[0];a.y=p[1];a.face=p[2]===-1?-1:1
   }else if(a!==fox&&starts[i]){[a.x,a.y]=starts[i];a.face=a.x<700?1:-1}
   idle(a);a.wait=.25+i*.16;a.job=a.guest=a.toRoom=a.carry14=null
   a.lifting=a.sliding=a.bathing=a.sleep=a.label=a.lead=a.hello=0;a.foot=null;a.has=false;a.routine=t+i*.45;a.hop=-20
   a.walk=a.angle=0;a.sx=a.x;a.sy=a.y
 }
 girl.joy=girl.bend=-30
 if(Array.isArray(s?.rooms)){
   for(let r of s.rooms.slice(0,8))if(roomTypes.includes(r.type)&&Number.isFinite(r.x+r.y)&&field.depth[cell(r)]>9.6){
    let q=makeRoom(r.x,r.y,r.type,!!r.built);q.visits=r.visits||0;q.supplies=cl(r.supplies|0,0,3);rooms.push(q)
   }
 }
 bola.restore(s?.b);cuc.restore(s?.c);maduixa.restore(s?.m)
 returnVisit=!!s?.flower||!!s?.night&&s.night!==new Date().toDateString()
 if(returnVisit&&rooms.length){burst(rooms[0].x,rooms[0].y,16);girl.joy=t}
}
/* A companion stops one stride away. A clear line test keeps her next to
   the fox on a switchback, rather than snapping across the earthen island. */
function companionPlace(){
 const p=fox.dest<0?fox:point(fox.dest),k=cell(p)
 let score=-Infinity,dest=-1
 for(let len of [108,84,66,54])for(let i=0;i<16;i++){
   let x=p.x+cos(i*PI/8)*len,y=p.y+sin(i*PI/8)*len,q=idx(x,y)
   if(field.ids[q]!==field.ids[k]||field.depth[q]<4||!field.clearLine(k,q,2))continue
   let s=-abs(len-89)-.45*abs(y-p.y)+min(10,field.depth[q])*.7-.25*dist(girl,{x,y})
   if(abs(x-p.x)<58)s-=65
   if(rooms.some(r=>hypot(r.x-x,r.y-y)<65))s-=95
   if(s>score){score=s;dest=q}
 }
 return dest
}
function together(force=false){
 if(mill.hidden(fox)||riders.hidden(girl)||riders.hidden(fox)||!friends||field.ids[cell(girl)]!==field.ids[cell(fox)])return
 let q=fox.dest<0?fox:point(fox.dest),d=dist(q,girl)
 if(!force&&d>=63&&d<121&&girl.dest===-1)return
 if(girl.dest>=0&&dist(point(girl.dest),q)>57&&dist(point(girl.dest),q)<129)return
 let k=companionPlace()
 if(k>=0&&hypot(px(k)-girl.x,py(k)-girl.y)>18)moveTo(girl,k,'together')
 else if(girl.dest!==-1)idle(girl)
}
function platform(x,y,width,glow){
 g.save();g.translate(x,y)
 const wood=g.createLinearGradient(0,-6,0,13)
 for(const [a,b] of [[0,'#ffd989'],[.2,'#be6e30'],[.45,'#83411a'],[.65,'#a25b27'],[1,'#371906']])wood.addColorStop(a,b)
 let half=width*.5
 for(let i of [-1,1]){
    let ax=half*.68*i,ay=0
    while(ay<98&&field.mask[idx(x+ax,y+ay)])ay+=3
    if(ay>95)ay=22
    g.fillStyle='#622e0d';g.strokeStyle='#3d1a09';g.lineWidth=2.5
    g.beginPath();g.roundRect(ax-6,4,12,ay+2,4);g.fill();g.stroke()
    g.strokeStyle='#dca054';g.lineWidth=1.6
    g.beginPath();g.moveTo(ax-3,6);g.lineTo(ax-3,ay+1);g.stroke()
 }
 g.fillStyle=wood;g.strokeStyle='#401d0b';g.lineWidth=2
 g.beginPath();g.roundRect(-half,-7,width,17,7);g.fill();g.stroke()
 g.fillStyle='#ffcb6e';g.beginPath();g.ellipse(0,-4,half-2,4,0,0,TAU);g.fill()
 for(let i of [-1,1]){
   for(let j=0;j<4;j++){
    g.fillStyle=j%2?'#96be27':'#739118'
    g.beginPath();g.ellipse((half-j*4)*i,-6-j*.9,8,3.8,(.4+j*.48)*i,0,TAU);g.fill()
   }
   g.fillStyle='#f9b851';g.beginPath();g.arc(i*(half-12),2,2.4,0,TAU);g.fill()
 }
 if(glow)sparkle(half-9,-14,5+1.5*sin(t*4))
 g.restore()
}
let smallIsland=null
function lookForIsland(p){
 smallIsland=null
 if(!p||water.springNear(p.x,p.y)||mode!=='dig'||!p.touched||rooms.length>=8||p.maxX-p.minX>332||p.maxY-p.minY>332)return
 const x=(p.minX+p.maxX)/2,y=(p.minY+p.maxY)/2
 if(p.maxX-p.minX<87||p.maxY-p.minY<87||field.mask[idx(x,y)]||!field.diggable[idx(x,y)]||rooms.some(r=>hypot(x-r.x,y-r.y)<142))return
 const q=idx(x,y),group=new Set([q]),queue=[q]
 while(queue.length){
   const u=queue.pop()
   if(group.size>405||hypot(px(u)-x,py(u)-y)>73||!field.diggable[u])return
   for(const v of [u-1,u+1,u-N,u+N])if(!group.has(v)&&!field.mask[v]){group.add(v);queue.push(v)}
 }
 smallIsland={x,y,rev:field.rev,until:t+12}
}
function onIsland(x,y){
 if(!smallIsland||smallIsland.rev!==field.rev||t>smallIsland.until||dist({x,y},smallIsland)>53)return false
 const p=smallIsland;smallIsland=null
 field.stamp(p.x,p.y,77);dirty(p.x,p.y,154);changedMap(true)
 burst(p.x,p.y,15,'dirt');sons.play('burrow');return true
}
function islandSuggestion(){
 if(!smallIsland||smallIsland.rev!==field.rev||t>smallIsland.until||mode!=='dig'||pointer)return
 const {x,y}=smallIsland
 spot(x,y,52,'#ffb438',.63);pic(antPic[4],x,y-8+4*sin(5*t),51,.08*sin(t*4))
 whiteDot(x+18,y+11,9)
}
/* Una sola pista alhora. El traç, el dit i les potes comparteixen el mateix
   espai que el terreny. Cap pista no toca el mapa ni mou els personatges. */
const guantPista=new Path2D('M-3 28V4C-3 -3 7 -3 7 4L7 19Q13 15 16 21Q22 18 25 24Q34 22 33 32L31 44Q30 49 25 54L24 58H2L0 52L-15 33C-19 25 -11 22 -6 28L-3 31Z')
function ditPista(x,y,press=0,dir=1,c=g){
 c.save();c.translate(x,y)
 c.beginPath();c.arc(0,0,22-press*5,0,TAU)
 c.lineWidth=7;c.strokeStyle='#4b2140';c.stroke();c.lineWidth=3.5;c.strokeStyle='#fff6b8';c.stroke()
 c.rotate(-.27*dir);c.scale((1.22-press*.2)*dir,1.22-press*.2)
 c.fillStyle='#fffbdf';c.strokeStyle='#563446';c.lineJoin='round';c.lineWidth=3.3;c.fill(guantPista);c.stroke(guantPista)
 c.strokeStyle='#ce9947';c.lineWidth=3;c.beginPath();c.moveTo(2,52);c.lineTo(24,52);c.stroke()
 c.restore()
}
// The starter passages are open at first sight. Only the child's new cuts
// are suitable for a demonstration of TAPA (also after undo and reload).
let startingFloor,recentCut=-1
function coverSpot(area,base,recent,body){
 let best=-1,score=Infinity
 for(let k=0;k<L;k++){
   if(base[k]||!area.mask[k]||py(k)>715&&(px(k)<443||px(k)>1110))continue
   const gap=recent>=0?hypot(px(recent)-px(k),py(recent)-py(k)):0
   // Rosset often follows the finger to the very end. Keep the tap beside him.
   const nearFox=body?max(0,89-hypot(px(k)-body[0],py(k)-body[1])):0
   const cost=gap+max(0,7-area.depth[k])*10+nearFox*2
   if(cost<score){score=cost;best=k}
 }
 return best
}
const orienta=(()=>{
 const text=el('rossetTip'),pad=el('pistaUI'),brush=pad.getContext('2d')
 let age=0,cue=null,asking=false,turn='',missed=0,lastMiss=-12,digs=0,atGate=false,returnGarden=false,returnCave=false,gardenFirst=false
 function explore(){returnGarden=returnCave=false}
 const resuming=()=>returnGarden||returnCave
 function resume(){
   const a=hort.save(),r=parent.enllac.state().rosset
   returnCave=!!coves.pending()
   returnGarden=!!(a.taskPlot>=0||a.pendingSeed>=0||a.plots?.some(p=>p&&!p.picked)||r?.grans?.length)
   gardenFirst=r?.fil==='hort'
   if(resuming())age=2.3
 }
 const visitedHere=new Set()
 const lerp=(a,b,u)=>a+(b-a)*u
 function clear(){
   age=0;asking=false;cue=null;text.hidden=pad.hidden=true
 }
 function touch(e){
   lastTouch14=t
   if(e.target.closest?.('#help'))return
   // Keep only enough context for a second tap on the real Rosset.
   turn=asking&&cue?cue.id:''
   clear();atGate=false
 }
 function miss(){
   const now=performance.now()/1000
   missed=now-lastMiss<6?missed+1:1;lastMiss=now
   if(missed>=2){age=7;missed=0;el('toast').hidden=true}
 }
 function cheer(key){
   visitedHere.add(key);missed=0
   if(!coves.on()&&!mill.hidden(fox)&&!riders.hidden(fox)&&fox.sleep<=t){
     jump(fox);glint(fox.x,fox.sy-42,'#ffb478')
   }
   if(cue?.id===key)clear()
 }
 function help(fromFox=false){
   if(hort.on()){hort.help();return}
   turn=asking?cue?.id||'':fromFox?turn:''
   clear();age=7;asking=true;lastTouch14=t
   el('toast').hidden=true
 }
 function point(){return sin(PI*cl(((asking?age-7:age-4)-.16)/1.06,0,1))}
 function roomPath(){
   // An open patch adjoining the colony, clear of the wheel and the water.
   const candidates=[249,159,327,111]
   const x=candidates.find(a=>!water.wet(a,627,90)&&field.depth[idx(a,627)]<11.95)
   if(!x)return
   const path=[]
   for(let i=0;i<8;i++)path.push([x,490+12*i])
   for(let i=0;i<=26;i++)path.push([x+44*sin(i*TAU/26),627-44*cos(i*TAU/26)])
   path.push([x,605],[x,627])
   return path
 }
 function surface(){
   const list=[],add=(id,label,x,y,path,button)=>list.push({id,label,x,y,path,button})
   const st=mill.state(),w=water.save(),b=bola.save(),fruit=maduixa.pista(),ride=riders.save()
   const trace=()=>Array.from({length:19},(_,i)=>[1153-204*i/18-25*sin(i*PI/18),377+156*i/18-17*sin(i*PI/18)])
   if(mode==='grain'){
     if(st.visible&&st.batch==='empty')add('grainMill','TOCA EL MOLÍ',674,548)
     add('seed','TOCA DINS UN TÚNEL',388,448)
     return list
   }
   if(mode==='fill'){
     const p=coverSpot(field,startingFloor,recentCut,!mill.hidden(fox)&&!riders.hidden(fox)&&[fox.sx,fox.sy])
     if(p>=0)add('fill','TAPA AQUÍ',px(p),py(p))
     else add('dig','TOCA CAVA',0,0,null,'dig')
     return list
   }
   if(returnCave)add('resume','ENTRA A LA COVA',1060,730)
   if(returnGarden)add('garden','TOCA HORT',0,0,null,'orchard')
   if(returnCave&&returnGarden&&gardenFirst)list.reverse()
   if(guidePoint&&guidePoint.endY>185){
     const {x,y,endX,endY}=guidePoint
     add('link','UNEIX ELS TÚNELS',x,y,[[x,y],[endX,endY]])
     return list
   }
   if(fruit){add('strawberry','TOCA LA PALA',fruit.x,fruit.y);return list}
   if(smallIsland&&smallIsland.rev===field.rev&&t<=smallIsland.until){
     add('island','TOCA EL CENTRE',smallIsland.x,smallIsland.y);return list
   }
   if(activeRoom&&rooms.includes(activeRoom)&&t<tipsUntil&&!visitedHere.has('swap')){
     const {x,y}=swapPos(activeRoom);add('swap','TOCA LES FLETXES',x,y)
   }
   if(atGate&&!returnCave)add('cave','ENTRA A LA COVA',1060,730)
   const readyRoom=rooms.find(r=>r.built&&!r.visits)
   if(readyRoom)add('use','TOCA LA CAMBRA',readyRoom.x-35,readyRoom.y-24)
   if(b.phase==='peek')add('hill','CAVA CAP AVALL',635,365,[[635,365],[610,392],[555,401],[492,436],[422,459]])
   if(st.visible){
     if(st.biscuit)add('cookie','TOCA LA GALETA',568,265)
     else if(!st.bake){
       if(!st.water&&(!st.engaged||st.direction||st.batch==='grain')){
         if(w.seen&&!w.open)add('drop','TOCA LA GOTA',1153,377)
         else add('wheel','CAVA FINS A LA RODA',1153,377,trace())
       }else if(st.hold||st.progress===1&&!st.direction)add('lift','TOCA LA GLA',467,st.cabin)
       else if(st.batch==='sack'&&!st.direction)add('sack','TOCA EL SAC',680,550)
       else if(st.batch==='empty'&&!st.cargo&&!st.direction&&!st.served)add('mill','TOCA EL MOLÍ',660,547)
     }
   }else if(!w.seen||w.open&&water.length()<73){
     add('water','CAVA FINS AL LLAC',1153,377,[[1153,377],[1083,498],[974,552],[888,674],[802,750]])
   }
   if(!el('passengers').hidden&&!ride.trips)add('boat','TRIA QUI BAIXA',0,0,null,'fox')

   if(b.phase==='ready'&&!riders.ballBusy())add('rolly','TOCA LA SOMERETA',b.x,bola.y())
   if(!rooms.length){
     const path=roomPath()
     if(path){
       add('room','FES UN CERCLE',...path[0],path)
       if(digs>=2&&!resuming()&&!atGate&&!st.direction&&!st.biscuit&&st.batch!=='sack'&&b.phase!=='peek')list.unshift(list.pop())
     }
   }
   if(b.phase==='stone'&&visited)add('hill','CAVA CAP AVALL',635,365,[[635,365],[610,392],[555,401],[492,436],[422,459]])
   if(w.open&&!water.arrival()&&water.length()>=73){
     const a=water.paths()[0]?.at(-1)
     if(a&&a.y<670)add('pool','ALLARGA EL CANAL',a.x,a.y,[[a.x,a.y],[(a.x+802)/2,(a.y+760)/2],[802,760]])
   }
   if(!el('passengers').hidden&&!ride.races)add('race','TOCA LA BANDERA',0,0,null,'race')
   if(!returnCave&&!atGate&&(coves.pending()||!coves.state().lights.every(Boolean)))add('cave',coves.state().opened?'ENTRA A LA COVA':'TOCA EL CRISTALL',1060,730)
   if(maduixa.save().phase==='tree')add('fruit','TOCA LA MADUIXA',235,76)
   const worm=cuc.save()
   if(!worm.met)add('worm','TOCA ELS ULLS',worm.x,worm.y)
   if(!returnGarden)add('garden','TOCA HORT',0,0,null,'orchard')
   if(st.visible&&st.served&&!st.direction&&!st.bake&&!st.biscuit)add('mill','TOCA EL MOLÍ',660,547)
   if(!st.visible)add('millButton','TOCA LA RODA',0,0,null,'mill')
   add('bell','TOCA LA CAMPANA',0,0,null,'ring')
   return list
 }
 function choose(){
   const list=coves.on()?coves.pistes(asking):surface()
   if(!list.length)return
   const more=asking&&turn
   const i=more?list.findIndex(a=>a.id===turn):-1
   const a=more?list[(i+1)%list.length]:list.find(q=>!visitedHere.has(q.id))||list[0]
   if(a.button){
     const b=el(a.button).getBoundingClientRect(),r=canvas.getBoundingClientRect()
     if(!b.width)return
     a.x=W*(b.left+b.width/2-r.left)/r.width;a.y=H*(b.top+b.height/2-r.top)/r.height
   }
   return a
 }
 function position(path,u){
   const f=cl(u,0,1)*(path.length-1),i=min(path.length-2,Math.floor(f))
   return path[i].map((v,a)=>lerp(v,path[i+1][a],f-i))
 }
 function draw(dt){
   if(pointer||locked||coves.busy())return
   age+=dt
   if(age<4||!asking&&!el('toast').hidden&&!coves.on())return
   if(cue?.id==='swap'&&activeRoom&&rooms.includes(activeRoom))tipsUntil=max(tipsUntil,t+1)
   if(cue?.id==='island'&&smallIsland)smallIsland.until=max(smallIsland.until,t+1)
   // Pause the next suggestion while the player's own trip or baking runs.
   if(!coves.on()&&!asking&&(riders.active()||mill.working())){clear();return}
   if(cue?.id==='wheel'&&mill.wet()){clear();return}
   if(!cue){
     cue=choose()
     if(!cue){clear();return}
     if(cue.button){
       pad.style.left=cue.x/W*100+'%';pad.style.top=cue.y/H*100+'%'
     }
   }
   if(cue.id==='meet')Object.assign(cue,coves.newt())
   const {x,y,path,label,id,button,fly}=cue
   if(button&&el(button).closest('[hidden]')||id==='swap'&&t>=tipsUntil||id==='island'&&!smallIsland||id==='rolly'&&bola.save().phase!=='ready'){clear();return}
   const age0=asking?age-7:age-4
   const origin=coves.on()?coves.fox():!mill.hidden(fox)&&!riders.hidden(fox)&&fox.sleep<=t?{x:fox.sx,y:fox.sy-12}:null
   if(asking&&origin&&age0<.76)sparkle(origin.x,origin.y-26,15*sin(PI*age0/.76),'#fff6b8')
   if(!fly&&origin&&Number.isFinite(origin.x+origin.y)&&age0<2.8){
     const u=cl((age0-.5)/1.85,0,1)
     const face=x>=origin.x?1:-1
     if(!coves.on()&&u<.55){origin.x+=face*36;origin.y+=21}
     if(u>0&&u<1)for(let j=0;j<7;j++){
       const k=max(0,u-j*.023)
       const [ax,ay]=cue.route?position(cue.route,k):[lerp(origin.x,x,k),lerp(origin.y,y,k)-min(76,abs(x-origin.x)*.1)*sin(PI*k)]
       spot(ax,ay,23-j,'#ffd250',.68);sparkle(ax,ay,10-j)
     }
   }
   const phase=age0*4.4
   g.save()
   spot(x,y,61+7*sin(phase),'#ffdf67',.56)
   if(fly)coves.lucia(x,button?y+66:y-48,age0,id==='back')
   if(button){
     pad.hidden=false;brush.clearRect(0,0,204,204)
     brush.strokeStyle='#fff9ab';brush.lineWidth=5
     brush.beginPath();brush.arc(102,102,49+5*sin(phase),0,TAU);brush.stroke()
   }
   if(path&&age>=5.4)for(let i=0;i<=23;i++){
     const [a,b]=position(path,i/23)
     g.fillStyle='#492135';g.beginPath();g.arc(a,b,5.5,0,TAU);g.fill()
     g.fillStyle='#fff5ab';g.beginPath();g.arc(a,b,3.8,0,TAU);g.fill()
   }
   // Demonstrate once. Leave the marker and short label until the next gesture.
   const u=age-7
   if(!cue.quiet&&u>=0&&u<2.7){
     const f=cl((u-.22)/2.1,0,1)
     const [dx,dy]=path?position(path,f):[x,y]
     const c=button?brush:g
     c.save();c.globalAlpha=cl(min(12*u,(2.7-u)*6),0,1)
     if(id==='room')pic(antPic[4],dx-32,dy-33,49,.09*sin(8*u))
     if(id==='hill')sparkle(dx-19,dy-22,10+4*sin(8*u),'#8eefff')
     const up=dy>H-76
     c.translate(button?102:dx,button?102:dy)
     if(up)c.rotate(PI)
     ditPista(0,0,path?.95:sin(PI*2*f)**2,dx>W-145?-1:1,c)
     c.restore()
   }
   g.restore()
   if(!cue.quiet&&(asking||age>=10.5)&&text.hidden){
     const where=coves.on()?coves.state().room:'surface'
     text.textContent=label;text.style.top=where==='galeries'||where==='bolets'?'94%':'17%'
     text.hidden=false
   }
 }
 return {draw,help,clear,touch,cheer,miss,point,resume,resuming,explore,target:()=>cue,
   dug(){digs++},gate(){atGate=true},reset(){visitedHere.clear();missed=digs=0;atGate=false;explore();clear()}}
})()

/* El secret de l'aigua. Shallow streams on a cross-section of the soil.
   Water occupies the painted passages alone. A downhill spill search finds
   open outlets and their paths. Independent fronts advance along the beds;
   grooves with no lower outlet retain a shallow, level pool. */
const water=(()=>{
 const source={x:1128,y:412}
 const S=new Int32Array(L),prev=new Int32Array(L),cost=new Float32Array(L),from=new Float32Array(L)
 const priority=new Float32Array(L),ix=new Int32Array(L),floor=new Uint8Array(L),flow=new Uint8Array(L),apart=new Float32Array(L)
 const moves=[N,N+1,N-1,1,-1,1-N,-1-N,-N]
 let size=0,seen=false,open=false,rev=0,fieldRev=-1,key=-1,lines=[],full=[],bowls=[],wetPools=[],clip=null,anyLake=false
 let age=0,glintAt=0,flash=-4,silentAt=0,hintDue=0,learned=false,lastLength=0,caches=[],reach=0
 const valid=k=>k>=0&&k<L&&!!flow[k]
 function insert(k,p){
  priority[k]=p
  let i=ix[k]||++size
  while(i>1&&priority[S[i>>1]]>p){S[i]=S[i>>1];ix[S[i]]=i;i>>=1}
  S[i]=k;ix[k]=i
 }
 function take(){
  const v=S[1],tail=S[size--];ix[v]=-1
  if(size){
   let i=1
   while(i*2<=size){
    let j=i*2;if(j<size&&priority[S[j+1]]<priority[S[j]])j++
    if(priority[S[j]]>=priority[tail])break
    S[i]=S[j];ix[S[i]]=i;i=j
   }
   S[i]=tail;ix[tail]=i
  }
  return v
 }
 function prepare(){
   clip=new Path2D();let best=1e9;key=-1
   const mask=field.mask,depth=field.depth
   flow.fill(0);floor.fill(0)
   for(let j=140;j>32;j--){
     let a=-1
     for(let i=1,k=N*j+1;i<N-1;i++,k++){
       const x=px(k),y=py(k),v=mask[k]&&(!field.base[k]||chamber(x,y)===3)
       if(!v&&a!==-1){clip.rect(a*D,j*D-.28,(i-a)*D,D+.56);a=-1}
       if(!v)continue
       if(a<0)a=i
       floor[k]=1+floor[k+N]
       if(depth[k]<2.35||y<source.y-24)continue
       flow[k]=1
       if(x<1061||x>1199||y>476)continue
       const d=(x-source.x)**2+(y-source.y)**2+max(0,4.2-depth[k])**2*88
       if(d<best&&d<44*44){best=d;key=k}
     }
     if(a!==-1)clip.rect(a*D,j*D-.25,(N-1-a)*D,D+.5)
   }
 }
 // The cost to climb a bank is high and the surface cannot rise above the
 // spring. A small standing head allows the flow to spill over a low sill.
 function search(avoid=false){
  ix.fill(0);cost.fill(Infinity);prev.fill(-1);from.fill(0);size=0
  cost[key]=0;insert(key,0)
  let goal=-1,score=-Infinity,outlet=-1,lowest=Infinity
  while(size){
    const u=take(),x=px(u),y=py(u)
    if(y>=757&&y<=778&&x>673&&x<928&&chamber(x,y)===3){
      const s=cost[u]+abs(x-802)*.032+abs(y-762)*.23
      if(s<lowest){lowest=s;outlet=u}
      continue
    }
    const value=(y-source.y)*1.01+min(790,abs(x-source.x))*.345-cost[u]*.24-min(15,abs(floor[u]-4))*2
    if(!field.base[u]&&value>score&&y>source.y+8){goal=u;score=value}
    for(let i=0;i<8;i++){
      const delta=moves[i],v=u+delta
      if(!valid(v)||ix[v]<0)continue
      const horiz=i===3||i===4,diag=!horiz&&i!==0&&i!==7,up=i>=5
      if(diag&&(!valid(u+(up?-N:N))||!valid(u+delta+(up?N:-N))))continue
      let rise=up?from[u]+D:horiz?from[u]:max(0,from[u]-D)
      if(rise>61)continue
      const d=field.depth[v]
      const shallow=cl((floor[v]-4.2)*.1,-.4,1.3)
      const lip=cl(4.5-d,0,4)
      let w=1+.8*shallow*shallow+.48*lip*lip
      if(up)w+=5+rise/22
      if(diag)w*=1.412
      if(avoid)w+=max(0,1-apart[v]/65)*14
      const c=cost[u]+w
      if(c+.0001>=cost[v])continue
      prev[v]=u;from[v]=rise;cost[v]=c;insert(v,c)
    }
  }
  return outlet>=0?outlet:goal
 }
 function trace(k){
   if(k<0)return null
   const lake=!!field.base[k],track=[]
   for(let u=k;u>=0;u=prev[u])track.push(point(u))
   if(track.length<3)return null
   track.reverse()
   // Sub-cell bends stay inside the same opening, including just after TAPA.
   let smooth=track
   for(let n=0;n<3;n++)smooth=smooth.map((p,i,v)=>{
     if(!i||i===v.length-1)return p
     const a=v[i-1],b=v[i+1],x=.23*a.x+.54*p.x+.23*b.x,y=.23*a.y+.54*p.y+.23*b.y
     return valid(idx(x,y))?{x,y}:p
   })
   const pts=[smooth[0]];let d=0;pts[0].s=0
   for(let i=1;i<smooth.length;i++){
     let p=smooth[i],ds=dist(p,pts[pts.length-1])
     if(ds<7&&i<smooth.length-1)continue
     d+=ds;p.s=d;pts.push(p)
   }
   if(d<7)return null
   return {pts,lake,length:d,head:0,depth:0}
 }
 function cover(path){
   for(let p of path.pts){
     const x=Math.floor(p.x/D),y=Math.floor(p.y/D)
     for(let j=max(1,y-22);j<=min(M-2,y+22);j++)for(let i=max(1,x-22);i<=min(N-2,x+22);i++){
       const k=i+j*N,dy=j-y,dx=i-x,d=dy*dy+dx*dx
       if(apart[k]*apart[k]>d*D*D)apart[k]=Math.sqrt(d)*D
     }
   }
 }
 function getRoutes(){
   let res=[]
   if(key<0)return res
   const p=trace(search())
   if(!p)return res
   res.push(p);apart.fill(250);cover(p)
   let primaryPrev=prev.slice(),primaryCost=cost.slice()
   if(p.lake&&res.length<4){
      // A fork can meet again at the pond. Penalise the first bed, then
      // retain only a genuinely separate passage with a soil divider.
      const q=trace(search(true))
      if(q?.lake){
        let spread=0
        for(let v of q.pts){
          if(apart[idx(v.x,v.y)]<88||v.y>735)continue
          let close=p.pts[0],ds=1e6
          for(let a of p.pts){let d=dist(a,v);if(d<ds){ds=d;close=a}}
          if(!field.clearLine(idx(v.x,v.y),idx(close.x,close.y),1))spread++
        }
        if(spread>=4){res.push(q);cover(q)}
      }
   }
   cost.set(primaryCost);prev.set(primaryPrev)
   // Real dead ends can coexist with a route to the lake.
   for(let m=0;m<3&&res.length<4;m++){
      let k=-1,high=0
      for(let j=N*69;j<L-N*3;j+=2){
        if(!isFinite(cost[j])||field.base[j]||apart[j]<117||floor[j]<3||floor[j]>7||field.depth[j]<3.2)continue
        if(p.lake&&py(j)>680&&abs(px(j)-800)<230)continue
        if(apart[j-3]>apart[j]+3&&valid(j-3)||apart[j+3]>apart[j]+3&&valid(j+3))continue
        const score=apart[j]+(py(j)-source.y)*.71-.24*cost[j]-abs(floor[j]-4)*3
        if(score>high){k=j;high=score}
      }
      const q=trace(k)
      if(!q||q.length<130)break
      if(res.some(r=>r.lake&&q.pts.some(a=>chamber(a.x,a.y)===3)))break
      res.push(q);cover(q)
   }
   return res
 }
 // Level surfaces at the low end of a gallery. A low spillway caps a
 // pool. The scan is local, so a pool cannot fill a separate sealed room.
 function basin(p,i,q){
   if(q.y>730&&abs(q.x-800)<176)return
   if(bowls.some(b=>dist(b,q)<100))return
   let k=idx(q.x,q.y),col=k%N
   const bottom=(Math.floor(k/N)+floor[k])*D-1
   if(bottom<464||bottom>844)return
   let depth=min(52,max(26,field.depth[k]*D+8))
   let surface=bottom-depth,ends=[col,col]
   for(let off=0;off<2;off++){
     let dir=off?1:-1
     for(let c=col;c>=1&&c<N-1&&abs(c-col)<22;c+=dir){
       let y=surface+4
       while(y<bottom-5&&!flow[idx(c*D+3,y)])y+=D
       if(y>=bottom-5)break
       ends[off]=c
     }
   }
   let a=ends[0]*D+1,b=(ends[1]+1)*D-1
   if(b-a<48)return
   bowls.push({x:(a+b)*.5,y:surface,width:b-a,depth,s:q.s,i,bottom,readyAt:null})
 }
 function recompute(){
   const was=full
   prepare();fieldRev=field.rev;rev++
   full=open?getRoutes():[];bowls=[];lines=[];wetPools=[];caches=[]
   for(let [i,p] of full.entries()){
     let same=0
     for(let v of p.pts){
       if(!was.some(o=>o.pts.some(z=>z.s<=o.head+6&&dist(v,z)<26)))break
       same=v.s
     }
     p.head=same
     if(!p.lake&&p.length>66)basin(p,i,p.pts.at(-1))
     for(let j=4;j<p.pts.length-4;j++){
       const q=p.pts[j]
       if(q.y-p.pts[j-4].y>=7&&q.y-p.pts[j+4].y>10)basin(p,i,q)
     }
   }
 }
 function reset(){
   seen=false;open=false;fieldRev=-1;key=-1;lines=[];full=[];bowls=[];wetPools=[];clip=null;anyLake=false;rev++
   age=0;glintAt=t;flash=-4;silentAt=t;hintDue=0;learned=false;lastLength=0;caches=[];reach=0
 }
 function save(){return {seen,open,learned}}
 function restore(d){
   reset()
   if(!d)return
   seen=!!d.seen;open=seen&&!!d.open;learned=!!d.learned
   if(open){recompute();for(const p of full)p.head=p.length;for(let b of bowls)b.readyAt=t-3}
 }
 function springNear(x,y){return hypot(x-1153,y-377)<44}
 function discover(hint=true){
   const fresh=!seen;seen=true;open=true;flash=t;fieldRev=-1;glintAt=t
   burst(1140,402,16,'water');sons.play('spring')
   if(fresh&&hint)hintDue=t+1.6
   if(hint&&ready)orienta.cheer('drop')
   later()
 }
 function scan(){
   if(seen)return
   let k=field.near(source.x,source.y,0,38,4)
   if(k>=0&&!field.base[k])discover()
 }
 function toggle(){
   visited=true;age=0
   if(!open){
     if(!field.mask[cell(source)]){
       field.stamp(source.x,source.y,49);dirty(source.x,source.y);changedMap(true)
     }
     discover()
   }else{
     open=false;fieldRev=-1;hintDue=0;flash=t;silentAt=t
     sons.play('bubble');burst(1156,385,6,'water');later()
   }
 }
 // Keep the banks of a new channel free of furniture, even before the
 // advancing water reaches the fork. Existing furniture remains untouched.
 function reserve(){
   scan()
   if(!open)return ()=>false
   if(fieldRev!==field.rev)recompute()
   return (x,y)=>full.some(p=>p.pts.some(z=>(z.x-x)**2+(z.y-y)**2<88*88))
 }
 function wetHere(x,y,r=24){
   for(const path of lines)for(const p of path)if((p.x-x)**2+(p.y-y)**2<r*r)return true
   return wetPools.some(b=>abs(x-b.x)<b.width*.5+r*.4&&y>b.y-r&&y<b.y+b.depth+r)
 }
 function floatSeed(s,dt){
   if(s===held||!open||s.wet||s.y>752&&abs(s.x-800)<155||s.r>21)return false
   let next=null,best=33,here=null
   for(let path of lines){
     for(let i=0;i<path.length;i++){
       let v=path[i],d=hypot(v.x-s.x,v.y-s.y-7)
       if(d>=best||!field.clearLine(cell(s),cell(v),1))continue
       best=d;here=v;next=path[min(path.length-1,i+2)]
     }
   }
   if(!here)return false
   let x=next.x,y=next.y-9
   for(let b of wetPools)if(abs(b.x-s.x)<b.width*.5&&s.y>b.y-15&&s.y<b.y+b.depth+6){x=b.x+12*sin(t*2);y=b.y-6+sin(t*3)*2}
   if(!field.mask[idx(x,y)])return false
   let f=1-Math.exp(-dt*6.6)
   s.vx=(x-s.x)*6.6;s.vy=(y-s.y)*6.6;s.angle+=s.vx*dt/s.r
   s.x+=(x-s.x)*f;s.y+=(y-s.y)*f;s.still=0
   if(wet(here.x,here.y+10)&&here.y>754&&s.y>744){s.vy=111;s.wet=true;splash(s.x,780)}
   return true
 }
 function step(dt){
   age+=dt
   if(!seen&&fieldRev!==field.rev){fieldRev=field.rev;scan()}
   if(seen&&(fieldRev!==field.rev||!clip))recompute()
   if(!open){lines=[];wetPools=[];anyLake=false;sons.water(0,0,0);return}
   lines=[];wetPools=[];let fall=0,pond=false
   for(let p of full){
     p.head=min(p.length,p.head+dt*313)
     let line=[]
     for(let a of p.pts){
      if(a.s>p.head)break
      let b=line.at(-1)
      if(b)fall+=max(0,a.y-b.y-abs(a.x-b.x)*1.7)
      line.push(a)
     }
     if(line.length>1)lines.push(line)
     if(p.lake&&p.head===p.length)pond=true
   }
   if(pond&&!anyLake){
     const inlet=full.find(p=>p.lake&&p.head===p.length)
     splash(inlet.pts.at(-1).x,776);tune('happy')
   }
   anyLake=pond
   for(let b of bowls){
     if(full[b.i].head<b.s-6)continue
     if(b.readyAt===null)b.readyAt=t
     let d=b.depth*(.19+.81*cl((t-b.readyAt)/1.32,0,1))
     wetPools.push({x:b.x,y:b.bottom-d,depth:d,width:b.width,bottom:b.bottom})
   }
   reach=full[0]?.head||0
   if(!learned&&reach>139&&!pointer){learned=true;glintAt=t;later()}
   if(reach>200&&hintDue)hintDue=0
   sons.water(cl(reach/580+.09,0,1),cl(fall/170,0,1),riders.active()?1:0)
 }
 function makePath(pts,drift){
   let p=new Path2D()
   for(let i=0;i<pts.length;i++){
     let a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],v=pts[i],d=max(1,dist(a,b))
     let off=drift*(sin(v.s*.071-t*3.35)*.24+.84)
     const x=v.x-(b.y-a.y)/d*off,y=v.y+(b.x-a.x)/d*off
     if(i===0)p.moveTo(x,y);else p.lineTo(x,y)
   }
   return p
 }
 function jet(line,small){
   let p=makePath(line,0),w=small?20:27
   g.lineCap='round';g.lineJoin='round'
   for(let [color,width] of [['#0634489e',w+5],['#005a70',w+1],['#038ba1',w-2],['#0abcc8',w-7],['#43d9db',w-13]]){
      g.strokeStyle=color;g.lineWidth=width;g.stroke(p)
   }
   for(let i of [-1,1]){
     let edge=makePath(line,i*(w*.39))
     g.lineWidth=2.15;g.strokeStyle='#adfff6d0';g.stroke(edge)
     g.setLineDash([12,32,5,4,19,58]);g.lineDashOffset=-t*(i>0?105:140)
     g.lineWidth=2.7;g.strokeStyle='#fbfff5';g.stroke(edge)
     g.setLineDash([])
   }
   for(let i=0;i<3;i++){
    let h=makePath(line,(i-1)*5)
    g.lineWidth=i===2?2:1.55;g.strokeStyle=['#c9ffffb8','#f7fff0cf','#007e93ac'][i]
    g.setLineDash([9,23+7*i,17,6,3,33+i*9,8,14]);g.lineDashOffset=-t*(i===1?202:166)+i*38;g.stroke(h)
   }
   g.setLineDash([]);g.lineDashOffset=0
   for(let i=1;i<line.length;i++){
     const a=line[i-1],v=line[i],delta=v.y-a.y
     let u=(v.s*.061-t*7.9+50)%TAU
     if(cos(u)>.91){
       const x=v.x+sin(2.4*i)*4,y=v.y+cos(i*13.8)*4
       sparkle(x,y,2.4+sin(i*51+t*8)*1.8,'#ffffef')
     }
     if(delta>5&&line[i+2]&&line[i+2].y-v.y<6){
       for(let j=0;j<5;j++){
         g.fillStyle=j%2?'#ffffffaf':'#bafff9c9'
         g.beginPath();g.arc(v.x+sin(7*j+5*t)*12,v.y+cos(j*8+t*4)*6,2.6+sin(j+t*8),0,TAU);g.fill()
       }
     }
   }
   const end=line.at(-1)
   if(!wet(end.x,end.y+11)){
     spot(end.x,end.y,29,'#38e8f4',.45)
     for(let i=0;i<8;i++){
       let a=t*3+i*2.7
       g.beginPath();g.arc(end.x+cos(a)*11,end.y+sin(a)*6,1.9+1.23*sin(i+t*7),0,TAU)
       g.fillStyle='#ddfffd';g.fill()
     }
   }
 }
 function basinArt(b){
   const {x,y,width,depth}=b,half=width*.5
   let gr=g.createLinearGradient(0,y-3,0,y+depth+2)
   gr.addColorStop(0,'#83fff8');gr.addColorStop(.15,'#1ad4db');gr.addColorStop(.64,'#008994');gr.addColorStop(1,'#005f72')
   let surface=new Path2D()
   for(let i=-half;i<=half+2;i+=3){
     let dy=2.1*sin(i*.092+t*3)+.86*sin(t*5-i*.18)
     if(i===-half)surface.moveTo(x+i,y+dy)
     else surface.lineTo(x+i,y+dy)
   }
   let shape=new Path2D(surface);shape.lineTo(x+half,y+depth+3);shape.lineTo(x-half,y+depth+3);shape.closePath()
   g.fillStyle=gr;g.fill(shape)
   g.lineWidth=2.6;g.strokeStyle='#d3ffff';g.stroke(surface)
   g.save();g.clip(shape)
   for(let k=0;k<16;k++){
      const X=x+sin(k*49.81+t*.39)*half*.96,Y=y+depth*(.51+.48*sin(k*21.31))
      g.fillStyle='#c2ffffa3';g.beginPath();g.ellipse(X,Y,3.8+2.6*sin(k+t*3),.95,0,0,TAU);g.fill()
      if(k%3===0)sparkle(X,Y,3+1.8*sin(t*5+k))
   }
   g.restore()
 }
 function paint(){
   if(!open||!clip)return
   g.save();g.clip(clip)
   for(let i=lines.length-1;i>=0;i--)jet(lines[i],i>0)
   for(let b of wetPools)basinArt(b)
   if(full.length===0&&key>=0){
     let v=point(key)
     g.fillStyle='#039bb9';g.strokeStyle='#aff9f2';g.lineWidth=2
     g.beginPath();g.ellipse(v.x,v.y+17,28,8+sin(t*4)*2,0,0,TAU);g.fill();g.stroke()
   }
   g.restore()
   if(anyLake)for(const track of lines){
    const p=track.at(-1)
    if(!p||p.y<754||chamber(p.x,p.y)!==3)continue
    for(let i=0;i<3;i++){
     const u=(t*1.12+i/3)%1
     g.strokeStyle='rgba(195,255,255,'+(.82-u*.8)+')';g.lineWidth=2.7-1.6*u
     g.beginPath();g.ellipse(p.x,770,11+u*46,3+u*10,0,0,TAU);g.stroke()
    }
   }
 }
 function dropArt(g){
   let gr=g.createRadialGradient(-6,-4,2,1,1,27)
   gr.addColorStop(0,'#e0fffc');gr.addColorStop(.36,'#45e3ee');gr.addColorStop(.78,'#018bae');gr.addColorStop(1,'#005c85')
   g.fillStyle=gr;g.strokeStyle='#dbfcff';g.lineWidth=2.3
   g.beginPath();g.moveTo(0,-29);g.bezierCurveTo(5,-16,23,-7,19,7);g.bezierCurveTo(15,30,-21,25,-20,4);g.quadraticCurveTo(-20,-8,0,-29);g.fill();g.stroke()
 }
 function spring(){
   let x=1155,y=378
   g.save()
   if(open&&key>=0){
     let a=point(key),h=lines[0]?.[0]||{x:a.x,y:a.y+17}
     g.lineCap='round'
     for(let [c,w] of [['#035970',20],['#15cada',16],['#8dfcf6',7],['#effff8',2.45]]){
       g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y+5);g.quadraticCurveTo(x-3+sin(t*4)*2,y+26,h.x,h.y);g.stroke()
     }
     for(let j=0;j<5;j++){
       const u=(t*1.9+j/5)%1
       sparkle(x-10*u+(h.x-x+10)*u*u+(j%2?7:-5),y+(h.y-y)*u,2+1.72*sin(u*PI))
     }
   }
   const bump=1+.07*sin(t*2.6)+.25*sin(PI*cl((t-flash)/.45,0,1))
   g.translate(x,y);g.scale(bump,bump)
   spot(0,0,68,'#44e9fe',.38)
   dropArt(g)
   sparkle(-8,-4,7)
   if(!open&&seen){g.strokeStyle='#fff7d9';g.lineWidth=4;g.beginPath();g.moveTo(-9,6);g.lineTo(9,6);g.stroke()}
   g.restore()
   if(!pointer&&mode==='dig')whiteDot(x+23,y-21,seen?8:11)
 }
 function hint(){
   if(orienta.target()||orienta.resuming()||pointer||mode!=='dig'||riders.active()||seen&&!open||learned||visited&&!seen||!el('toast').hidden)return
   const start={x:1118,y:413}
   let q=(t*.36)%1
   const pos=u=>({x:start.x-315*u-41*sin(TAU*u),y:start.y+346*u-23*sin(PI*u)})
   g.save()
   for(let j=0;j<16;j++){
     let a=pos((j+1)/17)
     if(field.mask[cell(a)]&&j<7)continue
     g.fillStyle='#bff8f7cf';g.beginPath();g.arc(a.x,a.y,3.8,0,TAU);g.fill()
   }
   let p=pos(q);spot(p.x,p.y,33,'#58f4ff',.78)
   g.fillStyle='#e2ffff';g.strokeStyle='#055572';g.lineWidth=2.2
   g.beginPath();g.arc(p.x,p.y,9,0,TAU);g.fill();g.stroke()
   g.restore()
 }
 function touch(x,y){
   if(!open||!wetHere(x,y,21))return false
   burst(x,y,11,'water');sons.play('bubble')
   if(field.ids[cell(fox)]===field.ids[idx(x,y)]&&!riders.hidden(fox))target(x,y,fox,true)
   return true
 }
 return {step,paint,dropArt,spring,hint,toggle,reset,save,restore,scan,reserve,floatSeed,touch,springNear,
  on:()=>open,wet:wetHere,paths:()=>lines,pools:()=>wetPools,revision:()=>rev,
  length:()=>reach,active:()=>seen,arrival:()=>anyLake}
})()

/* La vida de la riba. All locations are derived from currently wetted
   passages. The colony never changes the map or the player's water source. */
const ribera=(()=>{
 const kinds=['pool','dock','shower','bridge','wheel']
 let sites=[],keeps=[],checkAt=0,revision=-1,lastMap=-1,guide=null,lastPlan=-1
 const ease=x=>{x=cl(x,0,1);return x*x*(3-2*x)}
 const clear=(x,y)=>x>6&&y>191&&x<W-6&&y<H-7&&field.mask[idx(x,y)]
 function fits(x,y,w,h){
   for(let j=0;j<=2;j++)for(let i=-1;i<=1;i++)
     if(!clear(x+i*w*.45,y-j*h*.5))return false
   return true
 }
 function reset(){sites=[];keeps=[];checkAt=0;revision=lastMap=lastPlan=-1;guide=null}
 function save(){return keeps.map(({kind,x,y})=>({kind,x,y}))}
 function restore(value){
   reset()
   if(Array.isArray(value))keeps=value.filter(p=>p&&kinds.includes(p.kind)&&Number.isFinite(p.x+p.y)).slice(-12)
 }
 function remembered(p){return keeps.some(v=>v.kind===p.kind&&dist(v,p)<82)}
 function blocked(x,y){
   return mill.reserved(x,y)||(y>674&&(x<468||x>1156))||hypot(x-1128,y-412)<101||
     rooms.some(r=>hypot(r.x-x,r.y-y+17)<123)
 }
 function plan(){
   const plans=[],paths=water.paths(),pools=water.pools()
   const worm=cuc.save(),bug=bola.save()
   const offer=(kind,x,y,priority,dir=1)=>{
     if(blocked(x,y)||hypot(worm.x-x,worm.y-y+18)<83||hypot(bug.hx-x,bug.hy-y+18)<70)return
     if(kind!=='dock'&&chamber(x,y))return
     let prior=sites.find(v=>v.kind===kind&&hypot(x-v.x,y-v.y)<66)
     // Keep a structure in place when the river extends beyond it.
     if(prior)priority+=max(0,34-hypot(x-prior.x,y-prior.y))
     plans.push({kind,x,y,dir,priority})
   }
   for(const p of pools){
     if(p.width>=58&&p.depth>=11&&fits(p.x,p.y-2,45,38))offer('pool',p.x,p.y,162+min(9,p.depth/6))
   }
   for(const line of paths){
     if(!line?.length)continue
     const end=line[line.length-1]
     if(line.some(p=>chamber(p.x,p.y)===3&&p.y>715)){
       // Leave the middle of the lake free for landings.
       const sign=end.x>800?-1:1
       offer('dock',800+sign*104,772,114,-sign)
       offer('dock',800-sign*104,772,112,sign)
     }
     let total=0
     for(let i=1;i<line.length;i++)total+=dist(line[i-1],line[i])
     if(total<128)continue
     for(let i=3;i<line.length-2;i++){
       let p=line[i],a=line[max(0,i-4)],b=line[min(line.length-1,i+4)]
       let x=p.x,y=p.y,dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)
       if(d<26||!clear(x,y)||chamber(x,y)||blocked(x,y))continue
       const dir=dx>=0?1:-1,grade=dy/d,mid=1-abs(2*i/line.length-1)
       // A little shower sits at the foot of a drop, never midway up a shaft.
       if(grade>.71&&p.y-a.y>=17&&fits(x,y-2,42,45)){
         let floor=y
         while(floor<y+43&&clear(x,floor+5))floor+=5
         if(floor-y<40||dist(p,end)<44){
           let foot=min(floor,y+16)
           if(fits(x,foot-1,36,55))offer('shower',x,foot,75+grade*16+mid*8,dir)
         }
       }
       if(abs(grade)<.66&&fits(x,y-2,86,48)){
         // An actual dry lateral corridor, or a second stream at a fork.
         let crossing=abs(grade)<.41&&clear(x-65,y-32)&&clear(x+65,y-32)&&
            ((clear(x-25,y-116)&&clear(x+25,y-116)&&clear(x,y-75))||
             (clear(x-25,y+110)&&clear(x+25,y+110)&&clear(x,y+67)))
         const fork=paths.some(track=>track!==line&&track.some(q=>dist(p,q)<30)&&
            track.some(q=>dist(p,q)<78&&abs((q.x-x)*dy-(q.y-y)*dx)>d*43))
         if(crossing||fork)offer('bridge',x,y,101+mid*12-abs(grade)*11,dir)
       }
       if(!mill.visible()&&total>265&&abs(grade)<.8&&fits(x,y,46,54))
         offer('wheel',x,y,50+mid*16-abs(grade)*9,dir)
     }
   }
   const next=[]
   for(const p of plans.sort((a,b)=>b.priority-a.priority)){
     if(next.length===3)break
     if(next.some(n=>n.kind===p.kind||dist(n,p)<190))continue
     const old=sites.find(n=>n.kind===p.kind&&dist(n,p)<67)
     if(old){
       Object.assign(old,p);next.push(old)
     }else{
       const seen=remembered(p)
       next.push({...p,born:t+(seen?-.95:.12+next.length*.31),used:-50,seen,angle:0})
     }
   }
   sites=next
 }
 function step(dt){
   if(!water.on()){if(sites.length)sites=[];guide=null;checkAt=0;return}
   const rev=water.revision()
   if(field.rev!==lastMap||revision!==rev){
     revision=rev;lastMap=field.rev;checkAt=0
     sites=sites.filter(v=>clear(v.x,v.y)&&!blocked(v.x,v.y))
   }
   if(!pointer&&t>=checkAt&&t-lastPlan>=.16){plan();lastPlan=t;checkAt=t+.42}
   for(const s of sites){
     if(s.kind==='wheel')s.angle+=dt*s.dir*(1.07+max(0,1-(t-s.used)/2.7)*7.4)
   }
 }
 function hit(v,x,y){
   if(t-v.born<.42||!clear(v.x,v.y)||blocked(v.x,v.y))return false
   return oval(x,y,v.x,v.y-22,v.kind==='bridge'?58:44,42)
 }
 function tap(x,y){
   if(mode!=='dig'||!water.on())return false
   const v=sites.find(s=>hit(s,x,y))
   if(!v)return false
   if(!v.seen){
     keeps.push({kind:v.kind,x:v.x,y:v.y})
     if(keeps.length>12)keeps.shift()
     v.seen=true;later()
   }
   v.used=t
   if(v.kind==='shower'||v.kind==='pool')sons.play('splash',.64)
   else tune(v.kind==='wheel'?'roll':v.kind==='dock'?'happy':'boing')
   burst(v.x,v.y-8,8,v.kind==='bridge'?'gold':'water')
   return true
 }
 // Sprite size is bounded by the available space for both deep and flat banks.
 function icon(i,x,y,width,height,angle=0,dir=1){
   const img=aquaArt[i]
   pic(img,x,y,min(width*img.height/img.width,height),angle,dir)
 }
 function drops(x,y,u,r){
   for(let i=0;i<7;i++){
     let f=(u+i*.286)%1
     g.globalAlpha*=1-f*.62
     g.fillStyle=i%2?'#bcffff':'#7deaff'
     g.beginPath();g.ellipse(x+r*f*(i/3-1),y-(r-abs(i-3)*2)*4*f*(1-f),1.8,3.3,(i-3)*.22,0,TAU);g.fill()
     g.globalAlpha/=1-f*.62
   }
 }
 function story(v){
   const {x,y,kind,dir}=v,age=t-v.born,u=t-v.used,play=u<2.8
   const p=play?cl(u/2.8,0,1):0,hop=play?abs(sin(p*PI*3))*sin(PI*p):0
   const bob=sin(t*3.1+x)*2.1
   const visitor=(X,Y,h,angle,look,smile=true)=>pic(antPic[smile?1:0],X,Y,h,angle,look)
   if(kind==='dock'){
     icon(4,x,y-19,97,62,0,dir)
     const glow=.32+.1*sin(t*4)
     spot(x-dir*24,y-37,49,'#ffb242',glow)
     if(play){
       const trip=sin(p*PI),X=x+dir*trip*91,Y=y+9*trip-4+bob
       visitor(X,Y-15-6*hop,33,.08*sin(t*9),p<.5?dir:-dir)
       icon(0,X,Y,56,23,.09*sin(t*5),p<.5?dir:-dir)
       if(hop>.74)sparkle(X-15,Y-36,6)
     }else{
       visitor(x+dir*11,y-22+bob*.37,35,.02*sin(t*3),dir,sin(t*1.6)>.1)
       if(v.seen)icon(7,x+dir*47,y+7+bob,31,21)
     }
   }else if(kind==='pool'){
     const Y=y+bob-16*hop
     visitor(x,Y-16,38,.14*sin(t*2.7)+TAU*ease(p*2-.25),1)
     icon(2,x,Y,53,26,.1*sin(t*4)+.25*hop)
     if(play)drops(x,y,p*3,26)
     else if(v.seen)icon(7,x+24,y+4,20,19)
   }else if(kind==='bridge'){
     icon(3,x,y-15,100,47)
     const q=play?ease(p):(.5+.5*sin(age*.94))
     const X=x+(q-.5)*79,Y=y-29-sin(q*PI)*11
     visitor(X,Y-13*hop,34,sin(age*11)*.08,play||cos(age*.94)>0?1:-1,play)
     if(play){
       visitor(2*x-X,Y-5-26*hop,29,-.19*hop,-1)
       if(abs(q-.5)<.2)sparkle(x,y-67,8,'#ffffa8')
     }
   }else if(kind==='wheel'){
     spot(x,y-27,46,'#ffcb71',.27)
     icon(5,x,y-27,62,62,v.angle)
     sparkle(x,y-27,4+sin(t*6))
     if(play){
       const X=x+cos(v.angle)*19,Y=y-27+sin(v.angle)*19
       visitor(X,Y-12,31,.18*sin(t*7),dir)
       drops(x,y,p*4,24)
     }
   }else if(kind==='shower'){
     // In a steep gallery the pistachio shell supports her under the spray.
     const Y=y-6+bob
     visitor(x,Y-17-11*hop,39,.17*sin(age*4),-dir,play||sin(t*1.7)>-.5)
     icon(1,x,Y,47,19,.05*sin(age*4))
     if(play){
       icon(6,x+16*dir,Y-52,34,32,-dir*.61*hop,dir)
       drops(x,Y-16,p*4,18)
     }else if(sin(t*2)>.15)sparkle(x-13,Y-26,3.7,'#befdff')
   }
 }
 function drawBack(){
   guide=null
   if(!water.on())return
   for(const v of sites){
     const age=t-v.born
     if(age<0||!clear(v.x,v.y)||blocked(v.x,v.y))continue
     const busy=typeof riders!=='undefined'&&riders.active()
     g.save()
     const reveal=ease((age-.14)/1.01)
     const scale=.68+.32*reveal
     g.translate(v.x,v.y);g.scale(scale,scale);g.translate(-v.x,-v.y)
     g.globalAlpha*=reveal*(busy?.48:1)
     story(v)
     g.restore()
     if(age<1.38&&!busy){
       const progress=cl(age/1.38,0,1),x=v.x+v.dir*(38-32*progress),y=v.y-12-5*abs(sin(age*12))
       g.save();g.globalAlpha*=ease(age*7)*(1-ease((progress-.7)*3.34))
       pic(antPic[2],x,y-8,47,.09*sin(t*14),-v.dir)
       g.restore()
       if(progress>.5)sparkle(x-v.dir*20,y-12,6*sin(PI*progress))
     }else if(!busy&&!guide&&!v.seen&&age>1.45&&t-v.used>3){
       guide=v
     }
   }
 }
 function drawFront(){
   if(!guide||pointer||mode!=='dig')return
   const x=guide.x-25,y=guide.y-41
   if(actors.some(a=>hypot(x-a.sx,y-a.sy)<49))return
   whiteDot(x,y,8)
 }
 return {step,drawBack,drawFront,tap,reset,save,restore}
})()

/* El secret de l'aigua: passengers follow the actual, still-wet part of a channel.
   There is no separate racetrack. Geometry is measured in world pixels, not vertices. */
const riders=(()=>{
 const kinds=['fox','ant','girl','ball'],boats=[],foam=[]
 let queue='',awaiting=0,refreshAt=0,rev=-1,racing=false,winner='',memory
 function reset(){
   boats.length=foam.length=0;queue=winner='';rev=-1;racing=false;awaiting=refreshAt=0
   memory={trips:0,fox:0,ant:0,girl:0,ball:0,races:0,champ:''}
 }
 reset()
 function save(){return {...memory}}
 function restore(s){
   reset()
   if(!s)return
   for(const k of ['trips','races',...kinds])memory[k]=cl(s[k]|0,0,10000000)
   if(['ant','fox'].includes(s.champ))memory.champ=s.champ
 }
 const hidden=a=>boats.some(b=>b.actor===a&&a!=null)
 const ballBusy=()=>boats.some(b=>b.kind==='ball')
 function route(row){
   const path=[]
   let length=0,prev
   for(const p of row){
     if(!Number.isFinite(p.x+p.y))continue
     const d=prev?dist(prev,p):0
     if(prev&&d<.1)continue
     length+=d
     prev={x:p.x,y:p.y,s:length};path.push(prev)
   }
   return {path,length}
 }
 function courses(){return water.on()?water.paths().map(route).filter(c=>c.length>12):[]}
 function pointAt(c,s){
   const p=c.path
   if(s<=0)return p[0]
   if(s>=c.length)return p[p.length-1]
   let l=0,h=p.length-1
   while(h>l+1){const m=(l+h)>>1;if(p[m].s<=s)l=m;else h=m}
   const a=p[l],b=p[h],u=(s-a.s)/(b.s-a.s)
   return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
 }
 function side(c){
   const p=c.path[0],q=pointAt(c,min(79,c.length))
   return q.x>p.x?1:-1
 }
 function rider(kind,c,lane,lag){
   let a=kind==='girl'?girl:kind==='fox'?fox:null
   const first=c.path[0]
   let b={kind,c,lane,lag,actor:a,x:first.x,y:first.y,sx:first.x,sy:first.y,s:0,
     phase:'board',age:0,boost:0,v:65,angle:0,spin:0,hop:-4,face:side(c),stall:0,
     spray:0,stop:false,won:false,}
   if(a){
     idle(a);a.sleep=0;a.guest=null;a.toRoom=null
     burst(a.x,a.y-18,9,'water')
   }
   if(kind==='ball'){
     let p=bola.save();burst(p.x,p.y-5,6,'water')
   }
   boats.push(b)
 }
 function depart(who,list){
   const allowed=list.filter(c=>c.length>=70)
   if(!allowed.length)return false
   if((who==='fox'||who==='race')&&mill.hidden(fox))mill.passToSlide()
   rev=water.revision();refreshAt=t+.105;racing=who==='race';winner=''
   foxFree=t+9
   if(racing){
     // The first team to finish wins. The second may catch up on steeper ground.
     const separate=allowed.length>1
     const a=memory.races%2?'fox':'ant',other=a==='ant'?'fox':'ant'
     rider(a,allowed[0],0,0)
     rider(other,allowed[separate?1:0],separate?1:0,.51)
   }else{
     let lane=memory[who]%allowed.length
     rider(who,allowed[lane],lane,0)
   }
   tune('pop');return true
 }
 function start(who){
   if(!kinds.includes(who)&&who!=='race')return false
   if(boats.length){
     let b=boats.find(v=>v.kind===who&&v.phase==='ride')
     if(b){hop(b);return true}
     queue=who;tune('pop');return true
   }
   if(!water.on()){notify('TOCA LA GOTA',4);return false}
   if(depart(who,courses())){queue='';return true}
   queue=who;awaiting=t+2.2;tune('knock');return true
 }
 function spray(b,intensity=1){
   for(let i=0;i<intensity&&foam.length<110;i++){
      const side=intensity>2?(i%2?1:-1):-b.face
      foam.push({x:b.x+side*rand(6,23),y:b.y-2,vx:side*rand(19,113),vy:-rand(30,intensity>2?157:79),
        life:0,ttl:rand(.16,intensity>2?.58:.35),r:rand(1.7,4.7)})
   }
 }
 function hop(b){
   if(b.phase!=='ride'||t-b.hop<.42)return
   b.hop=t;b.boost=1.15;b.v=min(308,b.v+48)
   spray(b,6);tune('boing')
 }
 function tap(x,y){
   let best=66,choice=null
   for(let b of boats){
     const d=min(hypot(b.x-x,b.y-y),hypot(b.sx-x,b.sy-y))
     if(d<best){best=d;choice=b}
   }
   if(!choice)return false
   if(choice.phase==='ride')hop(choice)
   else {spray(choice,6);tune('pop')}
   return true
 }
 function finish(b,stop=false){
   if(b.phase==='splash')return
   b.phase='splash';b.stop=stop;b.age=0;b.hop=-5
   b.lake=wet(b.x,b.y+12)||chamber(b.x,b.y)===3
   if(stop){
     // When a finger closes the very spot occupied by the boat, step onto the
     // nearest open bank. Never resume on a disconnected branch.
     const bank=field.near(b.x,b.y,0,91,4)
     if(bank>=0&&!field.ids[cell(b)]){b.x=px(bank);b.y=py(bank)}
   }else{
     memory.trips++;memory[b.kind]++
     if(racing&&!winner){winner=memory.champ=b.kind;b.won=true;memory.races++}
     if(!racing||b.won){tune('happy');burst(b.x,b.y-26,15)}
     later()
   }
   spray(b,stop?6:23)
   if(b.lake)splash(b.x,b.y)
   else if(!stop){burst(b.x,b.y,10,'water');sons.play('splash',.52)}
 }
 function land(b){
   // Put the actor on THIS bank, keeping the avatar single and visible to all
   // of the normal game logic. The woodlouse then walks back along its slide.
   const group=field.ids[cell(b)]
   let k=field.near(b.x,b.y-12,group,78,4.5)
   if(k<0)k=field.near(b.x,b.y,0,1900,4)
   if(k<0)return
   if(b.actor){
     const a=b.actor
     idle(a);a.x=px(k);a.y=py(k);a.face=b.face;a.wait=.82;a.angle=0;a.foot=null
     a.sx=a.x;a.sy=a.y-20;a.lastSplash=t;a.hop=-7;a.sleep=0;a.guest=null
     if(a===girl){a.bend=-8;a.joy=-8}
     else{foxFree=t+6;foxFun=-8}
   }else if(b.kind==='ball'){
     const spring=b.c.path[0],origin=field.ids[cell(spring)]===field.ids[k]?spring:point(k)
     bola.restore({...bola.save(),awake:true,x:px(k),y:py(k),hx:origin.x,hy:origin.y})
   }
   later()
 }
 function remap(b,list,changed){
   if(b.phase==='splash')return
   if(!list.length){finish(b,true);return}
   // Compare a nearby sample of the old route, not just its ordinal. Adding
   // a longer branch upstream can reorder water.paths() during a race.
   let selected=null,score=Infinity
   const ahead=pointAt(b.c,b.s+62),here=cell(b)
   for(let i=0;i<list.length;i++){
     let c=list[i],nearest=null,ds=Infinity
     for(let q of c.path){
       const d=dist(q,b)
       if(d>=ds||d>(changed?32:22))continue
       if(changed&&d>8&&(!field.ids[here]||!field.clearLine(here,cell(q),1)))continue
       ds=d;nearest=q
     }
     if(!nearest)continue
     const s=nearest.s
     const cost=ds+.18*dist(ahead,pointAt(c,s+62))+(i===b.lane?0:4)+.04*abs(s-b.s)
     if(cost<score){score=cost;selected={c,i,s}}
   }
   if(!selected){finish(b,true);return}
   const {c,i,s}=selected
   // A growing front retains the arclength already travelled. Rounding down
   // to the nearest vertex every refresh would stall short, shallow channels.
   const old=pointAt(c,b.s)
   if(dist(b,old)>4.5)b.s=s
   b.c=c;b.lane=i;b.s=min(b.s,c.length)
 }
 function advance(b,dt){
   if(b.lag>0){b.lag-=dt;return}
   b.age+=dt
   if(b.phase==='board'){
     if(b.age>=.42){b.phase='ride';b.age=0;spray(b,5)}
     return
   }
   if(b.phase==='splash')return
   let c=b.c
   const p=pointAt(c,b.s-14),q=pointAt(c,b.s+26)
   const dx=q.x-p.x,dy=q.y-p.y,d=max(1,hypot(dx,dy)),grade=dy/d
   if(abs(dx)>max(4,d*.16))b.face=dx>0?1:-1
   let tangent=cl(Math.atan2(dy,abs(dx))*b.face,-.79,.79)
   b.angle+=(tangent-b.angle)*(1-Math.exp(-dt*9))
   const drag=b.kind==='ant'?1.09:b.kind==='ball'?1.17:1
   const cruise=cl(91+grade*98,63,208)*drag+(racing&&b.kind==='fox'?11:0)
   b.v=cl(b.v+(cruise+103*b.boost-b.v)*(1-Math.exp(-dt*3.1)),55,315)
   b.boost=max(0,b.boost-dt*1.95)
   const ds=min(c.length-b.s,b.v*dt)
   b.s+=ds;b.spin+=ds/21*b.face
   const next=pointAt(c,b.s)
   b.x=next.x;b.y=next.y
   if(b.actor){b.actor.sx=b.x;b.actor.sy=b.y-23}
   b.spray+=ds
   if(b.spray>8){spray(b,b.v>157?2:1);b.spray=0}
   if(b.s>=c.length-.1){
     b.stall+=dt
     if(b.stall>.29||wet(b.x,b.y+12))finish(b)
   }else b.stall=0
 }
 function step(dt){
   for(let i=foam.length-1;i>=0;i--){
      const m=foam[i];m.life+=dt;m.vy+=dt*418;m.x+=m.vx*dt;m.y+=m.vy*dt
      if(m.life>=m.ttl)foam.splice(i,1)
   }
   if(!boats.length){
     if(queue){
       if(!water.on()){queue='';return}
       if(depart(queue,courses()))queue=''
       else if(t>awaiting){queue='';notify('ALLARGA EL CANAL',5)}
     }
     return
   }
   const changed=rev!==water.revision()
   if(changed||t>=refreshAt||!water.on()){
     rev=water.revision();refreshAt=t+.105
     const rows=courses()
     for(const b of boats)remap(b,rows,changed)
   }
   for(let i=0;i<boats.length;){
     const b=boats[i];advance(b,dt)
     if(b.phase==='splash'&&b.age>(b.stop?.5:1.47)){
       land(b);boats.splice(i,1)
     }else i++
   }
   if(!boats.length&&queue)awaiting=t+1.6
 }
 function drawBoat(b){
   if(b.lag>0)return
   const on=b.phase==='ride',landed=b.phase==='splash',boarding=b.phase==='board'
   const ant=b.kind==='ant',kid=b.kind==='girl',foxie=b.kind==='fox',ball=b.kind==='ball'
   const face=b.face,swell=sin(t*8.15+b.s*.029),f=boarding?cl(b.age/.42,0,1):1
   const swing=landed?cl(b.age/(b.stop?.35:.86),0,1):0
   const arc=sin(PI*swing),hopping=cl((t-b.hop)/.45,0,1)
   let clearance=0
   while(clearance<24&&field.mask[idx(b.x,b.y-6*clearance)])clearance++
   let space=clearance*6
   const size=cl(space/(ant?65:76),.82,1.12)
   const hopY=min(42,max(9,space-67))*sin(PI*hopping)
   const settle=landed&&b.actor?cl((swing-.51)/.49,0,1):0
   let height=ant?47:foxie?64:kid?67:47
   height+=(78*cl(field.depth[cell(b)]/6,.66,1)/size-height)*settle
   const hull=ball?null:aquaArt[ant?1:kid?2:0]
   const hullW=ant?63:kid?69:87
   const hullH=hull?cl(hullW*hull.height/hull.width,17,45):0
   let lift=hopY+sin(PI*f)*13
   if(ant&&racing&&boats.some(a=>a!==b&&dist(a,b)<68&&a.lag<=0))lift+=18
   let tilt=on?b.angle*.82:.02
   tilt+=swell*.058
   let y=b.y-4+2.4*swell-lift
   if(settle){
     const floor=wet(b.x,b.y+12)?798:min(b.y+48,(floorAt(b.x,b.y)??b.y+29)-2)
     y+=(floor-y)*settle
   }
   b.sx=b.x;b.sy=y-height*.54*size
   g.save()
   g.globalAlpha*=f
   spot(b.x,b.sy,64,'#47efff',.27)
   g.strokeStyle='rgba(228,255,255,.82)';g.lineWidth=2.3
   g.beginPath();g.ellipse(b.x,b.y+4,(ball?20:33)*size,5,tilt,0,TAU);g.stroke()
   g.translate(b.x,y);g.rotate(tilt);g.scale(face*size*(.6+.4*f),size*(.6+.4*f))
   const flips=landed&&foxie&&!b.stop
   const fall=flips?arc*min(31,max(11,space-57)):0
   let bob=on?1.7*sin(t*11+b.s*.05):0
   let frame=ant?antPic[1]:foxie?castPic[flips&&arc>.28?8:6]:kid?castPic[settle>.7?0:landed||hopY>7?4:3]:nouPic[on?1:0]
   if(hull){
      g.save();g.globalAlpha*=1-swing
      pic(hull,0,-hullH*.21,hullH)
      g.restore()
   }
   let spin=flips?-TAU*swing:ball&&on?b.spin*face:ant&&on?.11*sin(t*10):0
   const center=-height*.47-hullH*(foxie?.1:.22)*(1-swing)-fall+bob
   g.save()
   if(ant&&landed)g.globalAlpha*=cl((1.45-b.age)*3.3,0,1)
   pic(frame,0,center,height,spin)
   g.restore()
   if(hull&&swing<1){
     // The painted front lip overlaps the passenger's feet.
     g.save();g.globalAlpha*=1-swing
     g.beginPath();g.rect(-64,-hullH*.25,128,hullH);g.clip()
     pic(hull,0,-hullH*.21,hullH);g.restore()
   }
   g.restore()
   if(b.won&&b.age<1.37){
     sparkle(b.x,b.sy-46-10*abs(sin(t*4)),17,'#ffe05c')
     sparkle(b.x,b.sy-46-10*abs(sin(t*4)),8,'#fffdf2')
     for(let j=0;j<5;j++)sparkle(b.x+28*cos(t*3+j*TAU/5),b.sy-35+16*sin(t*3+j*TAU/5),4)
   }
 }
 function draw(){
   for(let b of boats)drawBoat(b)
   if(foam.length){
    g.save()
    for(let m of foam){
      g.globalAlpha=.94*(1-(m.life/m.ttl)**2)
      g.fillStyle='#78ecff';g.beginPath();g.ellipse(m.x,m.y,m.r*.79,m.r,.4,0,TAU);g.fill()
      g.fillStyle='#fbffff';g.beginPath();g.arc(m.x-1,m.y-1,m.r*.46,0,TAU);g.fill()
    }
    g.restore()
   }
 }
 function tryFox14(){
   if(boats.length||queue||!water.on()||mill.hidden(fox)||fox.dest>=0)return false
   const c=courses().find(c=>c.length>=70&&dist(c.path[0],fox)<42&&field.ids[cell(fox)]===field.ids[cell(c.path[0])]&&field.clearLine(cell(fox),cell(c.path[0]),2))
   return !!c&&depart('fox',[c])
 }
 return {tryFox14,start,step,draw,tap,hidden,ballBusy,reset,active:()=>!!boats.length||!!queue,save,restore,
   state:()=>boats.map(b=>({kind:b.kind,x:b.x,y:b.y,phase:b.phase,speed:b.v,lane:b.lane}))}
})()

/* The passengers only appear after the first navigable channel. */
const dock=(()=>{
 const menu=el('passengers'),buttons=[...menu.children],keys=['fox','ant','girl','ball','race']
 let displayed=false,crown='',wave=0
 function paint(c,a,x,y,h,s=1){
    const w=a.width/a.height*h
    c.save();c.translate(x,y);c.scale(s,1);c.drawImage(a,-w/2,-h/2,w,h);c.restore()
 }
 function setup(){
   buttons.forEach((b,i)=>{
     const c=b.querySelector('canvas').getContext('2d')
     c.imageSmoothingQuality='high'
     if(i===4){
        c.save();c.translate(70,80);c.rotate(-.29)
        c.lineCap='round';c.lineWidth=11;c.strokeStyle='#764128'
        c.beginPath();c.moveTo(-29,55);c.lineTo(-29,-58);c.stroke()
        c.strokeStyle='#fac54c';c.lineWidth=6;c.stroke()
        for(let a=0;a<5;a++)for(let d=0;d<4;d++){
          c.fillStyle=(a+d)%2?'#fffbd9':'#34213f'
          const y=-52+d*17,x=-29+a*18
          c.beginPath();c.moveTo(x,y+sin(a*1.25)*6);c.lineTo(x+18,y+sin((a+1)*1.25)*6);c.lineTo(x+18,y+17+sin((a+1)*1.25)*6);c.lineTo(x,y+17+sin(a*1.25)*6);c.fill()
        }
        c.restore()
     }else{
       const who=[castPic[6],antCrew[4],castPic[3],nouPic[0]][i]
       const boat=aquaArt[i]
       if(i!==3)paint(c,boat,80,113,[62,53,60][i])
       paint(c,who,80,i===3?83:71,[103,103,109,77][i])
       if(i!==3){
         c.save();c.beginPath();c.rect(0,111,160,50);c.clip();paint(c,boat,80,113,[62,53,60][i]);c.restore()
       }
     }
     button(b.id,()=>{
       setTool('dig')
       if(riders.start(keys[i])){sons.play('slide',.64);wave=t}
       b.animate?.([{transform:'scale(.96)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:280})
     })
   })
 }
 function show(){
   let ok=water.on()&&(water.length()>=73||riders.active())
   if(ok!==displayed){
     displayed=ok;menu.hidden=!ok
     if(ok&&!riders.save().trips&&water.length()<180)menu.classList.add('first')
   }
   if(!ok)return
   const boats=riders.state(),race=boats.length===2,champ=riders.save().champ
   if(boats.length)menu.classList.remove('first')
   for(let [i,b] of buttons.entries()){
     const active=i===4?race:boats.some(a=>a.kind===keys[i])
     b.classList.toggle('sliding',active)
     b.classList.toggle('champion',!boats.length&&champ===keys[i])
   }
   const double=water.paths().filter(v=>v.length>11).length>1
   buttons[4].classList.toggle('parallel',double)
 }
 return {setup,show}
})()

/* La força de l'aigua. The wheel samples the advancing wet fronts, never
   the mouse position or the intended route. Mechanical work is measured in
   wheel angle, not elapsed time. The ratchet holds cargo when the water stops. */
const mill=(()=>{
 const X=860,Y=569,R=102,A=467,TOP=338,FLOOR=598,TRAVEL=FLOOR-TOP
 const oven={x:633,y:266},hatch={x:678,y:555},plate={x:571,y:271}
 const smooth=a=>{a=cl(a,0,1);return a*a*(3-2*a)}
 const mix=(a,b,u)=>a+(b-a)*u
 let st,velocity=0,jet=null,load=0,at=0,cabin=FLOOR,notice=-7,flash=-7,noise=-6,smile=0,whoosh=-7
 let origin={x:311,y:445},landed=-10,flourDust=[],fling=null,flourHop=-5,wobble=-5
 function setup(){
   let h=el('wheelmini').getContext('2d')
   h.drawImage(moliArt[1],1,1,158,158)
 }
 function reset(){
   st={visible:true,engaged:false,angle:0,turns:0,progress:0,direction:0,hold:false,occupant:'',bags:0,batch:'grain',work:0,
       cargo:false,bake:0,biscuit:false,baked:0,served:0,up:0,rides:0,known:false}
   cabin=FLOOR;velocity=0;jet=null;at=0;load=0;notice=-7;flash=noise=whoosh=flourHop=wobble=landed=-10
   smile=0;flourDust=[];fling=null
   el('mill').setAttribute('aria-pressed','true')
 }
 function restore(v){
   reset()
   if(!v)return
   for(const k of ['visible','engaged','hold','cargo','biscuit','known'])if(typeof v[k]==='boolean')st[k]=v[k]
   for(const k of ['turns','bags','baked','served','up','rides'])st[k]=cl(v[k]|0,0,1e6)
   for(const [k,m] of [['angle',TAU],['progress',1],['work',1],['bake',3.3]])st[k]=Number.isFinite(v[k])?cl(v[k],0,m):0
   if(['grain','sack','empty'].includes(v.batch))st.batch=v.batch
   if(['fox','ant'].includes(v.occupant))st.occupant=v.occupant
   st.direction=Math.sign(v.direction|0);cabin=mix(FLOOR,TOP,st.progress)
   if(st.occupant==='fox'){idle(fox);origin={x:fox.x,y:fox.y-20}}
   if(!st.visible)st.occupant=''
   el('mill').setAttribute('aria-pressed',String(st.visible))
 }
 function toggle(){
   if(st.visible&&st.occupant==='fox')passToSlide()
   st.visible=!st.visible;jet=null;velocity=0;load=0
   el('mill').setAttribute('aria-pressed',String(st.visible))
   if(st.visible&&st.direction&&!st.occupant)st.occupant='ant'
   sons.play('rope',.58);burst(X,Y,7)
   later()
 }
 function hidden(a){return st.visible&&a===fox&&st.occupant==='fox'}
 function passToSlide(){
   if(st.occupant==='fox'){
     st.occupant=st.direction?'ant':''
     foxFree=t+4;idle(fox);jump(fox);later()
   }
 }
 function reserved(x,y){
   return st?.visible&&(oval(x,y,X,Y,153,148)||oval(x,y,659,545,168,158)||oval(x,y,470,452,94,260)||oval(x,y,634,263,140,95))
 }
 function contact(){
   if(!water.on())return null
   const streams=water.paths()
   let best=null,branches=0
   for(let path of streams){
     if(path.length<4)continue
     let found=null
     for(let i=2;i<path.length;i++){
       let v=path[i],dx=v.x-X,dy=v.y-Y,d=hypot(dx,dy)
       if(d>R+20||d<33)continue
       const a=path[max(0,i-4)],b=path[min(path.length-1,i+4)],ds=max(1,dist(a,b))
       const fall=cl((b.y-a.y)/ds,0,1),torque=abs(dx*(b.y-a.y)-dy*(b.x-a.x))/(d*ds)
       // A broad descending chute pushes harder than an almost level trickle.
       const force=(.48+.38*fall+.14*torque)*cl(1-(d-R-9)*.026,.65,1)
       const score=force-.008*abs(d-R+7)-.0007*(v.y-Y)
       if(!found||score>found.score)found={x:v.x,y:v.y,score,force,angle:Math.atan2(dy,dx)}
     }
     if(found&&(!best||found.score>best.score))best=found
     if(path.length>11)branches++
   }
   if(best)best.force*=branches>=2?.75:1
   return best
 }
 function puff(x,y,n=18){
   for(let j=0;j<n;j++)flourDust.push({x,y,vx:rand(-68,68),vy:rand(-100,-23),age:0,ttl:rand(.46,1.15),r:rand(3,14)})
 }
 function needWater(){
   notice=t;sons.play('knock',.62)
   notify(water.active()&&!water.on()?'TOCA LA GOTA':'CAVA FINS A LA RODA',5);orienta.miss()
 }
 function loadSack(){
   if(st.batch!=='sack'||st.cargo||st.progress>.001||st.direction<0||st.bake||st.biscuit)return false
   st.cargo=true;st.batch='empty';flourHop=t;sons.play('pop');later();return true
 }
 function feedAt(x,y){return st.visible&&(oval(x,y,656,524,117,129)||oval(x,y,X,Y,98,98))}
 function offer(){
   if(st.batch==='sack')loadSack()
   if(st.batch!=='empty'){
      flash=t;tune('tap');if(!jet)needWater()
      return false
   }
   st.batch='grain';st.work=0;flash=t;st.known=true
   sons.play('seed');if(!jet)needWater();later();return true
 }
 function activateMill(){
   if(st.batch==='empty'){offer();return}
   if(st.batch==='sack'){
     if(loadSack()){orienta.cheer('sack');if(!st.direction)callCar();return}
     if(st.biscuit){share();return}
     if(st.progress===1&&!st.direction&&!st.bake){callCar();return}
     if(st.hold)callCar()
     if(!jet)needWater()
     else{flash=t;burst(A,cabin,7);sons.play('pop')}
     return
   }
   if(!jet){needWater();return}
   flash=t;tune('roll');puff(hatch.x,hatch.y,6)
 }
 function callCar(){
   st.known=true
   if(st.direction){
     st.hold=!!jet&&!st.hold
     sons.play(st.hold?'brake':'rope',.72);wobble=t
     if(!jet)needWater()
     later();return
   }
   const up=st.progress<.99
   if(up)loadSack()
   st.direction=up?1:-1;st.hold=false
   if(!st.occupant){
     const foxFreeToGo=!riders.hidden(fox)&&(st.rides%2===0||!up)
     st.occupant=foxFreeToGo?'fox':'ant'
     if(foxFreeToGo){
       idle(fox);fox.guest=fox.toRoom=null;fox.sleep=0;foxFree=t+10
       origin={x:fox.sx??fox.x,y:fox.sy??fox.y-24}
       if(hypot(origin.x-A,origin.y-cabin)>320){burst(origin.x,origin.y,8);origin={x:A-62,y:cabin-55}}
     }
     whoosh=t
   }
   wobble=t;sons.play('rope')
   if(!jet)needWater()
   later()
 }
 function arriveAtStop(){
   let high=st.direction>0
   st.direction=0;st.hold=false;st.progress=high?1:0;cabin=high?TOP:FLOOR
   landed=t;wobble=t;sons.play('ding',.78);burst(A,cabin-42,9)
   if(high){
     st.up++
     if(st.cargo){st.cargo=false;st.bake=3.25}
     else if(st.biscuit)share()
   }else{
     st.rides++
     if(st.occupant==='fox'){idle(fox);foxFree=t+5;fox.sleep=0;foxFun=t;jump(fox);burst(fox.x,fox.y,6)}
     st.occupant=''
   }
   later()
 }
 function share(){
   if(!st.biscuit||fling)return
   orienta.cheer('cookie')
   const dest=hidden(fox)?'cab':!riders.hidden(fox)?'fox':'girl'
   fling={start:t,dest};st.biscuit=false;st.served++
   sons.play('boing');later()
 }
 function tap(x,y){
   if(!st.visible)return false
   if(rooms.some(r=>hypot(x-r.x,y-r.y)<66))return false
   if(abs(x-A)<72&&y>=cabin-91&&y<cabin+67){callCar();return true}
   if(oval(x,y,620,258,113,66)&&y>193){
     if(st.biscuit){share();return true}
     if(st.bake){puff(oven.x,oven.y,4);sons.play('bubble');return true}
     if(st.cargo||st.batch==='sack'){if(!st.direction||st.hold)callCar();else {burst(A,cabin,6);if(!jet)needWater()}}
     else{flash=t;burst(hatch.x,hatch.y,6);if(st.batch==='empty')offer();else if(!jet)needWater()}
     return true
   }
   if(feedAt(x,y)||oval(x,y,689,558,64,69)){activateMill();return true}
   if(oval(x,y,A,221,68,46)||oval(x,y,544,631,33,40)){callCar();return true}
   return false
 }
 function step(dt){
   if(!st.visible)return
   const wetBefore=!!jet
   jet=contact()
   let speed=jet?jet.force*(st.direction&&!st.hold?1.87:2.1):0
   velocity+=(speed-velocity)*(1-Math.exp(-dt*(jet?3.7:9)))
   if(velocity<.015)velocity=0
   let delta=velocity*dt
   st.angle+=delta
   if(st.angle>=TAU){st.angle-=TAU;st.turns++}
   if(jet&&!wetBefore){
     if(!st.engaged){orienta.cheer('wheel');burst(X,Y,14);st.engaged=true;sons.play('happy',.7);later()}
     else sons.play('rope',.4)
     el('toast').hidden=true
   }
   if(!jet&&wetBefore&&t-noise>.35){sons.play('brake',.9);noise=t}
   load+=delta
   if(load>TAU/7){load%=TAU/7;sons.play('ratchet',.66)}
   if(jet&&st.batch==='grain'){
     if(st.work===0)sons.play('mill')
     st.work+=delta/4.2
     if(st.work>=1){
       st.batch='sack';st.work=0;st.bags++
       puff(675,553);burst(684,567,8);flash=t;sons.play('flour');later()
     }
   }
   if(st.bake>0){
     st.bake=max(0,st.bake-dt)
     if(!st.bake){
       st.biscuit=true;st.baked++;burst(plate.x,plate.y,13);puff(oven.x,oven.y,8)
       sons.play('ding');later()
     }
   }
   if(st.direction&&jet&&!st.hold&&t-whoosh>.61&&t-flourHop>.68){
     const rise=delta/(st.direction>0?6.28:5.27)
     st.progress=cl(st.progress+st.direction*rise,0,1)
     cabin=mix(FLOOR,TOP,st.progress)
     if(st.direction===1&&st.progress===1||st.direction===-1&&st.progress===0)arriveAtStop()
   }
   if((st.direction&&!st.hold&&jet)||st.bake||st.batch==='grain'&&jet){
     if(t-at>1){at=t;later()}
   }
   if(fling&&t-fling.start>=1.13){
     let p=cookieDest();fling=null
     glint(p.x,p.y-6);burst(p.x,p.y,11);tune('happy')
     if(!riders.hidden(fox)){jump(fox);foxFun=t}
     smile=t+1.5;girl.joy=t
   }
   for(let k=flourDust.length-1;k>=0;k--){
     let q=flourDust[k];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=65*dt;q.age+=dt
     if(q.age>q.ttl)flourDust.splice(k,1)
   }
 }
 function cookieDest(){
   if(hidden(fox))return {x:A+17,y:cabin-55}
   let a=riders.hidden(fox)?girl:fox
   return {x:a.sx??a.x,y:(a.sy??a.y)-10}
 }
 function cable(x,y,b,c,phase=0,width=6){
   g.save();g.lineCap='round'
   g.beginPath();g.moveTo(x,y);g.lineTo(b,c)
   for(let [w,color] of [[width+3,'#351306'],[width,'#ac5b19'],[width*.63,'#e99835']]){
     g.strokeStyle=color;g.lineWidth=w;g.stroke()
   }
   g.setLineDash([1,6]);g.lineDashOffset=-phase
   g.strokeStyle='#ffdc7e';g.lineWidth=width*.61;g.stroke()
   g.restore()
 }
 function gear(x,y,h,angle){
   g.save();g.globalAlpha*=.38;g.fillStyle='#160901'
   g.beginPath();g.arc(x+1.6,y+3,h*.46,0,TAU);g.fill();g.restore()
   pic(moliArt[4],x,y,h,angle)
 }
 function strip(x,y,w,h,ang=0){
   g.save();g.translate(x,y);g.rotate(ang)
   const gr=g.createLinearGradient(0,-h/2,0,h/2)
   for(let [at,c] of [[0,'#5e2a0a'],[.11,'#ffd77f'],[.31,'#af5a1a'],[.68,'#7c310b'],[1,'#340f04']])gr.addColorStop(at,c)
   g.fillStyle=gr;g.beginPath();g.roundRect(-w*.5,-h*.5,w,h,6);g.fill()
   g.strokeStyle='#452008';g.lineWidth=2;g.stroke()
   for(let j=0;j<4;j++){
     g.lineWidth=1;g.strokeStyle=j%2?'#ffcd784d':'#5320009d'
     g.beginPath();g.moveTo(-w*.45,-h*.29+h*.18*j)
     g.quadraticCurveTo(0,h*(.05+.12*j),w*.45,h*(.13*j-.2));g.stroke()
   }
   g.restore()
 }
 function drive(){
   const travel=st.progress*TRAVEL
   strip(466,422,426,12,PI*.5)
   strip(550,426,446,19,PI*.5)
   strip(472,219,206,25)
   strip(633,664,461,20)
   strip(455,665,117,18)
   strip(769,675,179,11)
   cable(536,643,536,219,travel)
   cable(558,643,558,219,-travel)
   cable(547,205,468,205,travel,6)
   cable(547,231,468,231,-travel,5)
   gear(547,218,49,travel/19)
   gear(A,218,53,travel/21)
   for(let [x,y] of [[395,219],[419,663],[583,664],[703,663],[834,663]]){
     g.fillStyle='#552505';g.beginPath();g.arc(x,y,5,0,TAU);g.fill()
     g.fillStyle='#ffc45d';g.beginPath();g.arc(x-.8,y-1,3.8,0,TAU);g.fill()
     sparkle(x-2,y-2,2.4)
   }
 }
 function bakehouse(){
   const age=3.25-st.bake
   spot(626,265,153,'#f59626',.26)
   pic(moliArt[3],636,277,126)
   const hot=st.bake>0&&age>.72
   if(hot)spot(636,258,84,'#ffb116',.75)
   pic(fornArt[0],635,249,101)
   if(hot){
     spot(634,273,44,'#ffd04c',.68+.21*sin(11*t))
     for(let j=0;j<4;j++){
       const u=(age*1.35+.25*j)%1
       sparkle(639+7*sin(u*8+j),213-34*u,4.8*(1-u),'#ffffc8')
     }
   }
   pic(fornArt[3],709,268+2*sin(t*4)-(hot?6*abs(sin(t*4)):0),73,.035*sin(t*3),1)
   if(st.bake&&age<1){
      let u=smooth(age)
      pic(moliArt[5],mix(A+21,631,u),mix(TOP-39,268,u)-60*sin(PI*u),42*(1-.56*u),.38*sin(PI*u))
   }
   if(st.biscuit){
     spot(plate.x,plate.y,54,'#ffbd21',.85)
     pic(fornArt[1],plate.x,plate.y+sin(t*3)*3,57,.09*sin(t*3))
     sparkle(plate.x+21,plate.y-17,6+3*sin(t*5))
   }
 }
 function bakeryMill(){
   let a=st.angle
   const grinding=jet&&st.batch==='grain'
   spot(660,526,193,'#ffc450',.2+.22*velocity)
   const wiggle=grinding?sin(20*t)*1.5:0
   pic(moliArt[0],658,530+wiggle,259)
   if(velocity>.05)spot(591,550,48,'#ffdf67',.24*velocity)
   if(grinding||t-flash<1){
     let u=(t*1.1)%1
     for(let j=0;j<3;j++){
       const f=(u+j/3)%1
       g.save();g.globalAlpha*=.54*(1-f)
       g.fillStyle='#ffedbd';g.beginPath();g.arc(718+9*sin(f*6),416-46*f,4+10*f,0,TAU);g.fill();g.restore()
     }
   }
   if(st.batch!=='sack'){
     let grain=st.batch==='grain'
     let u=st.work
     if(grain){
       pic(fornArt[2],679,563+wiggle,58)
       pic(antPic[3],678+sin(11*t)*wiggle,511+39*u,34*(1-u)+5,2.8*a)
       if(grinding){
         for(let j=0;j<6;j++){
           let v=(a*.96+j/6)%1
           g.fillStyle='#fff3c6';g.beginPath();g.arc(676+sin(j*3+v)*12,589+v*22,2.5-v,0,TAU);g.fill()
         }
       }
     }else{
       pic(antPic[1],665,554+sin(t*4)*2,71)
       pic(antPic[3],704,542+sin(t*4)*3,39,-.06)
     }
   }else{
     let z=cl((t-flash)/.55,0,1)
     pic(moliArt[5],677,549-12*sin(z*PI),85,-.055*sin(t*3))
     sparkle(646,514,7+2*sin(4*t))
   }
   const power=cl(velocity*.63,0,1)
   spot(X,Y,143,'#ffeaa3',.17+power*.4)
   g.save()
   g.globalAlpha*=.38;g.beginPath();g.arc(X+3,Y+6,91,0,TAU);g.fillStyle='#291604';g.fill();g.restore()
   pic(moliArt[1],X,Y,217,a)
   if(jet){
     // A blue glint travels with a filling bucket and spills off the rim.
     g.save()
     const hit=jet.angle
     for(let j=0;j<10;j++){
       const z=a-PI/2+j*TAU/10
       const after=(z-hit+TAU*3)%TAU
       if(after>1.82)continue
       const cx=X+cos(z)*93,cy=Y+sin(z)*93
       g.save();g.translate(cx,cy);g.rotate(z)
       g.globalAlpha*=cl((1.82-after)*1.45,0,1)*.92
       g.fillStyle='#09c2da';g.strokeStyle='#cfffff';g.lineWidth=1.5
       g.beginPath();g.ellipse(1,0,5.6,13,0,0,TAU);g.fill();g.stroke()
       g.restore()
       if(after>.62){
         let u=(after-.62)/1.2
         g.save();g.globalAlpha*=1-u
         g.fillStyle='#adffff'
         for(let m=0;m<3;m++){
            g.beginPath();g.ellipse(cx+7*m-4,cy+u*u*51+m*4,2.1,3.8,.12,0,TAU);g.fill()
         }
         g.restore()
       }
     }
     g.restore()
     const x=jet.x,y=jet.y
     spot(x,y,52,'#67ffff',.54)
     for(let i=0;i<15;i++){
       let u=(t*1.76+i*.273)%1
       let px=x+u*(14+29*sin(742*i+3)),py=y+u*u*78-58*u*(1+sin(317*i)*.62)
       g.save();g.globalAlpha*=1-u
       g.fillStyle=i%3?'#aeffff':'#ffffff'
       g.beginPath();g.arc(px,py,1.8+3.1*(1-u),0,TAU);g.fill();g.restore()
     }
     if(!riders.active())for(let j=0;j<4;j++)sparkle(X+cos(a+PI*j/2)*93,Y+sin(a+PI*j/2)*93,2.5+2*cos(t*4+j))
   }
   // The reduction gear on the rim powers the countershaft along the floor.
   // One closed drive belt. Its stripes circulate with the wheel; the
   // upright rope only moves while the car's clutch is engaged.
   let motion=(st.turns*TAU+a)*53
   cable(550,630,717,630,-motion,4.2)
   cable(550,656,717,656,motion,4.2)
   gear(550,643,48,a*4)
   gear(757,628,48,-a*4)
   gear(718,643,46,a*4)
   if(st.direction&&jet&&!st.hold){
     let q=(st.progress*1.7)%1
     sparkle(551,626-q*388,7,'#ffec92')
   }
   if(st.batch==='grain'&&st.work>.03){
     g.strokeStyle='#ffe28a';g.lineWidth=4.2;g.lineCap='round'
     g.beginPath();g.arc(678,558,42,-PI/2,-PI/2+TAU*st.work);g.stroke()
   }
 }
 function acorn(){
   const active=jet&&st.direction&&!st.hold,phase=st.progress*TRAVEL,breaks=st.direction&&!active
   let swing=(active?1.6*sin(t*3.1):0)+3.8*sin((t-wobble)*16)*cl(1-(t-wobble),0,1)
   let x=A+swing,y=cabin+sin(t*4)*.65
   let rise=t-whoosh,foxie=st.occupant==='fox'
   cable(A-9,226,x-48,y-35,phase,6.6)
   cable(A+9,226,x+48,y-35,phase,6.6)
   let h=92,w=h*moliArt[2].width/moliArt[2].height
   spot(x,y,99,active?'#ffe170':'#ffb925',active?.53:.23)
   pic(moliArt[2],x,y,h)
   if(st.occupant){
     const f=smooth(rise/.61),bounce=(smile>t?15*abs(sin(9*t)):0)+sin(t*4)*1.4
     if(foxie){
       const fx=mix(origin.x,x-(st.cargo?13:0),f),fy=mix(origin.y,y-56-bounce,f)-82*sin(f*PI)
       pic(castPic[f<1?7:6],fx,fy,77+5*f,f<1?-.22*sin(f*TAU):.03*sin(t*4),f<1&&origin.x>x?-1:1)
       if(st.cargo) {spot(fx+19,fy-13,6,'#fff4d4',.9);sparkle(fx+21,fy-12,3)}
     }else{
       pic(antPic[1],x-(st.cargo?18:0),y-54-16*sin(f*PI)-bounce,64,.07*sin(5*t))
     }
   }
   if(st.cargo){
      let f=smooth((t-flourHop)/.68)
      pic(moliArt[5],mix(678,x+(st.occupant?23:0),f),mix(549,y-42,f)-109*sin(PI*f),76-26*f,TAU*f)
   }
   if(st.occupant||st.cargo){
     g.save();g.beginPath();g.rect(x-w/2,y-22,w,h);g.clip()
     pic(moliArt[2],x,y,h);g.restore()
   }
   if(st.direction&&(!active||st.hold)){
      g.save();g.fillStyle='#2e1403d3';g.strokeStyle='#ffda78';g.lineWidth=2
      g.beginPath();g.arc(x,y+5,21,0,TAU);g.fill();g.stroke()
      g.fillStyle='#ffefb1';g.beginPath()
      if(st.hold){g.moveTo(x-6,y-6);g.lineTo(x+10,y+5);g.lineTo(x-6,y+16);g.closePath();g.fill()}
      else{g.translate(x,y+7);g.scale(.52,.52);water.dropArt(g)}
      g.restore()
   }
 }
 function paint(){
   if(!st.visible)return
   g.save()
   const dragging=pointer?.drawing&&!pointer.seedMode&&!pointer.seed&&reserved(pointer.px,pointer.py)
   if(dragging)g.globalAlpha=.48
   else if(riders.active())g.globalAlpha=.76
   drive();bakeryMill();bakehouse();acorn()
   for(const p of flourDust){
     g.save();g.globalAlpha*=.65*(1-p.age/p.ttl)
     g.fillStyle='#fff8dc';g.beginPath();g.arc(p.x,p.y,p.r*(.45+p.age),0,TAU);g.fill();g.restore()
   }
   g.restore()
 }
 function hint(){
   if(fling){
     let q=cl((t-fling.start)/1.13,0,1),p=cookieDest()
     pic(fornArt[1],mix(plate.x,p.x,q),mix(plate.y,p.y,q)-106*sin(q*PI),58-32*q,TAU*q)
   }
   if(pointer||mode!=='dig'||riders.active())return
   if(st.biscuit)whiteDot(plate.x+19,plate.y-28,10)
   if(st.batch==='sack'&&!st.cargo&&!st.bake&&!st.biscuit){
     whiteDot(708,520,10)
     if(!st.direction&&!st.progress){
       const q=(t*.59)%1
       for(let j=0;j<5;j++){
         const f=cl(q-.052*j,0,1)
         if(f>0&&f<1)sparkle(mix(647,490,f),mix(539,553,f)-56*sin(PI*f),6-j*.68,'#fff5b4')
       }
     }
   }
   if(st.batch==='empty'&&!st.cargo&&!st.bake&&!st.biscuit)whiteDot(716,520,10)
   if((jet||st.engaged||st.known)&&(!st.direction||st.hold))whiteDot(A-42,cabin+16,11)
   if(!orienta.target()&&!orienta.resuming()&&!jet&&(!st.engaged||st.direction||t-notice<6||st.batch==='grain')){
     g.save()
     const off=water.active()&&!water.on()
     if(off){spot(1155,378,54,'#86ffff',.5+.32*sin(t*5))}
     else{
       let u=(t*.42)%1
       const p=q=>[1127-q*176-28*sin(q*PI),411+q*127-20*sin(PI*q)]
       for(let j=1;j<=12;j++){
         g.beginPath();g.arc(...p(j/13),3.7,0,TAU);g.fillStyle='#c1fefb';g.fill()
       }
       const [x,y]=p(u)
       spot(x,y,34,'#1affff',.82);g.fillStyle='white';g.strokeStyle='#006881';g.lineWidth=2.4
       g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.stroke()
       const glow=.5+.35*sin(t*4)
       spot(949,533,38,'#30faff',glow)
       sparkle(949,533,11+3*sin(t*4),'#d0fff9')
     }
     g.restore()
   }
 }
 return {setup,reset,restore,save:()=>({...st}),state:()=>({...st,drive:velocity,water:!!jet,touch:jet,cabin}),visible:()=>!!st?.visible,wet:()=>!!jet,working:()=>st.visible&&(st.bake||jet&&(st.direction&&!st.hold||st.batch==='grain')),step,paint,hint,feedAt,offer,tap,toggle,hidden,passToSlide,reserved}
})()

/* FORMIGUER-06 · Les galeries de llum.
   Underground time and navigation are independent of the garden and its mill. */
const coves=(()=>{
 const home={x:768,y:170},gate={x:1060,y:730},lamp={x:768,y:95}
 const doors=[
  {x:238,y:410,id:'orgue',c:'#8bf8ff'},
  {x:770,y:679,id:'bolets',c:'#ffad75'},
  {x:1290,y:429,id:'estany',c:'#6dffe6'}]
 const under=makeGround(
  (x,y)=>oval(x,y,home.x,home.y,182,100)||doors.some(p=>oval(x,y,p.x,p.y,110,91)),
  (x,y)=>y>46&&y<821&&!(y<117&&(x<186||x>1220))&&!(y>716&&(x<286||x>1300)))
 const clan=[{off:-50,body:0},{off:24,body:1},{off:84,body:2},{off:-103,body:3}]
 const prev=[],next=[],mix=(a,b,f)=>a+(b-a)*f,unit=v=>cl(v,0,1),ease=v=>unit(v)**2*(3-2*unit(v))
 const C=layer(N,M),cx=C.getContext('2d'),rock=cx.createImageData(N,M),tunnels=layer(),tx=tunnels.getContext('2d')
 const veil=layer(),glass=veil.getContext('2d')
 const lights=[false,false,false],dust=[],color=['#ff648f','#ffbe52','#71ff97','#5eedff','#de99ff']
 let gfx,room='surface',opened=false,s=0,hand=null,enterAt=-2,focus=-1,changed=-1,
   lampAt=-10,portalAt=-10,fest=false,autoHint=-9,goal=-1
 let song=[],echo=[],beat=0,hits=[],touched=color.map(()=>false),lastGem=-1,concert=-9,notesAt=-9
 let capSeen=color.map(()=>false),shellPlayed=false,newtGreeted=false,remembered='',lastCut=-1
 // Last unfinished visit wins. Finishing another room never erases earlier discoveries.
 const unfinished=i=>!lights[i]||i===0&&!shellPlayed||i===2&&!newtGreeted
 function pending(){
   if(!opened)return ''
   const last=doors.findIndex(d=>d.id===remembered)
   if(last>=0&&unfinished(last))return remembered
   if(unfinished(0)&&(touched.some(Boolean)||shellPlayed))return 'orgue'
   if(unfinished(1)&&capSeen.some(Boolean))return 'bolets'
   if(unfinished(2)&&lights[2])return 'estany'
   return ''
 }
 let onCap=-1,air=null,queue=[],pressed=[],boat,friend,reveal,meetAt,lakeRipples=[]
 const key=p=>idx(p.x,p.y),familia=()=>under.ids[key(home)],linked=p=>under.ids[key(p)]===familia()
 const on=()=>room!=='surface'
 function setup(){
   gfx=spriteSheet(images.coses,[[1,73,383,348],[393,97,354,300],[766,101,378,331],[1145,196,390,185],
        [11,563,369,390],[437,530,261,433],[766,529,345,422],[1202,523,272,440]],310)
   travel(home,true)
 }
 // Position is captured on pointerdown, so a moving fox can be tapped.
 let foxBody
 function foxGuide(){
   if(room==='galeries')return {x:clan[1].x,y:clan[1].y-21}
   if(room==='orgue')return {x:896,y:630}
   if(room==='bolets'){const [x,y]=cap(onCap);return {x:x-63,y:y-73}}
   if(room==='estany')return {x:boat.x+48,y:boat.y-123}
 }
 function lucia(x,y,age,back){
   const f=back?{
     orgue:{x:771+255*sin((s-age)*1.4),y:141+44*cos((s-age)*3)},
     bolets:{x:526+138*sin((s-age)*1.1),y:155+34*sin((s-age)*2.5)},
     estany:{x:830+95*sin((s-age)*1.5),y:245+20*cos((s-age)*3)}
   }[room]:foxGuide(),u=ease(age*.56)
   fly(mix(f.x,x,u)+11*sin(s*3),mix(f.y,y,u)-(back?65:115)*sin(u*PI)+8*cos(s*4),47,x>f.x?1:-1)
 }
 function pistes(asked){
   const list=[],add=(id,label,x,y,path,fly=false)=>list.push({id,label,x,y,path,fly})
   const exit=()=>list.push({id:'back',label:'TOCA LA FLETXA',button:'leave',fly:true,quiet:!asked})
   if(room==='galeries'){
     if(mode==='fill'){
       const k=coverSpot(under,under.base,lastCut,foxBody)
       if(k>=0)add('cover','TAPA AQUÍ',px(k),py(k))
       else list.push({id:'dig',label:'TOCA CAVA',button:'dig'})
       return list
     }
     function door(i){
       const b=doors[i]
       if(linked(b)){
         const path=under.route(key(clan[1]),key(b),4)
         // Follow the tunnel she made, even when it bends around the rock.
         const route=path&&[[clan[1].x,clan[1].y],...path.map(k=>[px(k),py(k)])]
         list.push({id:'enter'+i,label:'ENTRA AQUÍ',x:b.x,y:b.y,route})
       }else{
         const k=under.near(b.x,b.y,familia(),1990,5)
         if(k>=0)add('dig'+i,'CAVA FINS AQUÍ',px(k),py(k),[[px(k),py(k)],[b.x,b.y]])
       }
     }
     const resume=pending(),first=doors.findIndex(d=>d.id===resume)
     const linkedFirst=doors.map((d,i)=>linked(d)?i:-1)
     for(const i of new Set([focus,goal,first,...linkedFirst,0,1,2])){
       if(i>=0&&(unfinished(i)||i===focus||i===goal))door(i)
     }
     if(!list.length&&fest){
       if(!asked&&s-lampAt<6.7)return []
       list.push({id:'back',label:'TOCA TORNAR',button:'leave',quiet:!asked})
     }
     if(!fest||asked)add('lamp','TOCA EL FANAL',768,95)
   }else if(room==='orgue'){
     if(!lights[0]){
       for(let i=0;i<5;i++)if(!touched[i])add('gem'+i,'TOCA EL CRISTALL',gems[i][0],458,null,true)
       add('sound','LLISCA EL DIT',260,462,gems.map(([x])=>[x,462]))
     }
     if(song.length&&!shellPlayed)add('shell','TOCA EL CORN',1374,738)
     if(lights[0]&&shellPlayed)exit()
   }else if(room==='bolets'){
     if(lights[1])exit()
     else for(let i of [1,2,4,0,3])if(!capSeen[i]&&air?.to!==i&&!queue.includes(i))add('jump'+i,'TOCA UN BOLET',caps[i][0],caps[i][1]+23)
   }else if(room==='estany'){
     if(meetAt<0)add('lake','MOU LA BARCA',boat.x,boat.y-34,[[boat.x,boat.y-34],[835,392]])
     else if(!newtGreeted)add('meet','TOCA EL TRITÓ',friend.x,friend.y)
     else exit()
   }
   return list
 }
 function setUI(){
   setTool('dig')
   if(on()){
     el('scene').dataset.cave=room
     el('undo').disabled=!prev.length;el('redo').disabled=!next.length
   }else{delete el('scene').dataset.cave;historyUI()}
   orienta.clear()
 }
 function saveData(){return {opened,map:under.pack(),lights:lights.slice(),song:song.slice(),
   touched:touched.slice(),capSeen:capSeen.slice(),shellPlayed,newtGreeted,pending:pending(),lastCut}}
 function restore(d){
   if(!d)return
   opened=!!d.opened
   if(typeof d.map==='string'){try{under.unpack(d.map)}catch{under.restore(under.base)}}
   for(let i=0;i<3;i++)lights[i]=!!d.lights?.[i]
   song=Array.isArray(d.song)?d.song.filter(n=>Number.isInteger(n)&&n>=0&&n<=4).slice(-12):[]
   touched=color.map((_,i)=>d.touched?.[i]===true||song.includes(i))
   capSeen=color.map((_,i)=>d.capSeen?.[i]===true)
   shellPlayed=d.shellPlayed===true||d.shellPlayed==null&&lights[0]
   newtGreeted=d.newtGreeted===true||d.newtGreeted==null&&lights[2]
   remembered=doors.some(p=>p.id===d.pending)?d.pending:''
   lastCut=Number.isInteger(d.lastCut)&&d.lastCut>=0&&d.lastCut<L?d.lastCut:-1
 }
 function state(){return {room,opened,linked:doors.map(linked),lights:lights.slice(),song:song.slice(),echo:echo.length,
   onCap,meet:meetAt>0,boat:boat&&[boat.x,boat.y],positions:clan.map(a=>[a.x,a.y]),moving:clan.some(a=>a.path.length),lampAt}}
 function slide(dt){
   let u=unit((on()?s-enterAt:t-portalAt)/.49)
   if(u>=1)return
   g.save();g.globalAlpha=1-ease(u)
   g.drawImage(veil,0,(on()?-1:1)*ease(u)*116)
   g.fillStyle='#17072d';g.globalAlpha=.41*sin(PI*u);g.fillRect(0,0,W,H);g.restore()
 }
 function go(to){
   glass.drawImage(canvas,0,0);hand=null;foxBody=null
   if(room==='surface')save()
   const from=room
   room=to;enterAt=s;focus=-1;goal=-1
   const dest=doors.findIndex(d=>d.id===room)
   if(dest>=0&&unfinished(dest))remembered=room
   echo=[];dust.length=0
   sons.clear();sons.unlock();setUI()
   if(!on()){portalAt=t;sons.play('burrow');save();return}
   sons.play(to==='galeries'&&from==='surface'?'cave':'glow',.7)
   if(room==='galeries'){
     const p=doors.find(d=>d.id===from)
     travel(p||home,true)
     if(p&&lights.every(Boolean)&&!fest)festival()
   }
   if(room==='orgue'){hits=color.map(()=>-10);lastGem=-1;concert=-9;notesAt=-9}
   if(room==='bolets'){onCap=-1;air=null;queue=[];pressed=color.map(()=>-9)}
   if(room==='estany'){
     boat={x:768,y:698,tx:768,ty:698,vx:0,vy:0,wake:-5,stroke:-4}
     reveal=lights[2];meetAt=reveal?s:-1;friend={x:835,y:368,hop:-9};lakeRipples=[]
   }
   save()
 }
 function back(){if(!hand)go(room==='galeries'?'surface':'galeries')}
 function dot(x,y,r=12,clock=s){
   g.save();const a=sin(clock*4.2+x)*.5+.5
   spot(x,y,r*3.4,'#ffb326',.47)
   for(let [sz,col,lw] of [[r+6+4*a,'#fff8ddbb',1.8],[r+2,'#fff8ce',2.7],[r,'#321a32',3.6]]){
     g.beginPath();g.arc(x,y,sz,0,TAU);g.lineWidth=lw;g.strokeStyle=col
     if(sz===r){g.fillStyle='white';g.fill()}g.stroke()
   }
   g.restore()
 }
 function arrow(x,y,dir,sc=1){
   g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(dir)
   g.lineJoin='round';g.lineCap='round'
   g.beginPath();g.arc(0,0,28,0,TAU);g.fillStyle='#65320e';g.fill()
   g.lineWidth=3.1;g.strokeStyle='#ffde84';g.stroke()
   g.beginPath();g.moveTo(-14,-1);g.lineTo(12,-1);g.moveTo(2,-12);g.lineTo(13,-1);g.lineTo(2,11)
   g.lineWidth=7;g.strokeStyle='#fff9d6';g.stroke();g.restore()
 }
 function fly(x,y,h,f=1,clock=s){
   spot(x,y,h*1.35,'#ffd02c',.67+.1*sin(clock*8))
   pic(gfx[1],x,y,h,sin(clock*6)*.14,f)
 }
 function portalTap(x,y){
   if(!oval(x,y,1060,730,72,72))return false
   if(opened)go('galeries')
   else{opened=true;orienta.gate();sons.play('glow');burst(gate.x,gate.y,19);save()}
   return true
 }
 function checkPortal(){
   if(!opened&&field.mask[key(gate)])portalTap(gate.x,gate.y)
 }
 function portal(dt){
   if(!opened){
     spot(1060,730,92,'#de75ff',.69)
     pic(gfx[5],1060,730,93+3*sin(t*3),.2)
     sparkle(1071,705,10+6*cos(t*4),'#fffbfc')
     if(mode==='dig')dot(1091,697,12,t)
   }else{
     spot(1060,730,113,'#bb8bff',.5)
     pic(gfx[0],1060,728,131)
     if(mode==='dig')arrow(1061,740+sin(t*3)*4,PI*.5,.92)
     lights.forEach((v,i)=>{if(v)fly(1055+62*cos(t*1.2+i*2.1),654+14*sin(t*2+i*2.1),32,1,t)})
   }
   slide(dt)
 }
 function spray(x,y,c='#fff6be',n=15,speed=1){
   for(let i=0;i<n;i++)dust.push({x,y,vx:rand(-146,146)*speed,vy:rand(-232,44)*speed,born:s,k:rand(4,13),c})
   if(dust.length>170)dust.splice(0,dust.length-170)
 }
 function sprinkle(dt){
   for(let i=dust.length-1;i>=0;i--){
      const a=dust[i],u=(s-a.born)/1.16
      if(u>1){dust.splice(i,1);continue}
      a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=255*dt
      g.globalAlpha=1-u*u;sparkle(a.x,a.y,a.k*(1-.5*u),a.c)
   }
   g.globalAlpha=1
 }
 function earn(i,x,y){
   if(lights[i])return
   lights[i]=true;sons.play('glow',.84);spray(x,y,'#fff3a1',37,1.35);save()
 }
 function festival(){
   fest=true;lampAt=s;sons.play('three',.84)
   for(let d of [home,...doors])spray(d.x,d.y-18,'#fffbd1',25,1.3)
 }
 function travel(p,snap=false){
   const b=under.near(p.x,p.y,familia(),130,6)
   if(b<0)return
   for(let [i,a] of clan.entries()){
      const byDoor=doors.some(d=>dist(d,p)<96)
      const off=byDoor?[-25,56,89,-83][i]:a.off
      const end=under.near(px(b)+off,py(b)+[0,12,17,13][i],familia(),92,byDoor?3:6)
      const target=end>=0&&under.clearLine(b,end,byDoor?2:4)?end:b
      const k=key(a)
      if(snap||!Number.isFinite(a.x)||under.ids[k]!==familia()){
        a.x=px(target);a.y=py(target);a.path=[];a.face=p.x>900?-1:1
      }else{
        const at=under.near(a.x,a.y,familia(),110,4)
        a.path=under.route(at,target,6)||[];a.wait=s+(.23*i)
      }
   }
 }
 function restoreCrew(){
   // An interrupted family regroups in the lit chamber, never inside a newly filled wall.
   if(clan.some(a=>!linked(a)||under.depth[key(a)]<3)){
     travel(home,true);spray(home.x,home.y,'#ffecba',17)
   }else{
     for(let a of clan)a.path=[]
   }
 }
 function edit(back){
   if(hand||room!=='galeries')return
   const take=back?prev:next,put=back?next:prev
   if(!take.length)return
   put.push(under.snapshot());under.restore(take.pop())
   restoreCrew();goal=focus=-1;setUI();sons.play('burrow');save()
 }
 function packMap(h){
   under.update()
   if(!h.dirty)return
   if(!h.fill)lastCut=key(h)
   prev.push(h.start);if(prev.length>28)prev.shift()
   next.length=0;el('undo').disabled=false;el('redo').disabled=true
   if(h.fill)restoreCrew()
   else{
     let newPath=doors.findIndex((a,i)=>linked(a)&&!h.links[i])
     if(newPath>=0){
        goal=newPath;const p=doors[goal]
        if(unfinished(goal))remembered=p.id
        travel(p);spray(p.x,p.y,p.c,27);sons.play('glow')
     }else travel(h)
   }
   save()
 }
 // Mask and navigation are the same six-pixel cells, rendered once per revision.
 function rockFace(){
   if(changed===under.rev)return
   changed=under.rev
   let data=rock.data
   for(let i=0;i<L;i++){
     if(!under.mask[i]){data[i*4+3]=0;continue}
     const d=under.depth[i],rim=unit(2.2-d),inner=unit((d-2)/6),lit=cl((under.depth[i-N]-under.depth[i+N])/2,-1,1)
     data[i*4]=35+rim*(129+lit*55)+inner*39
     data[i*4+1]=12+rim*(77+lit*44)+inner*20
     data[i*4+2]=36+rim*24+inner*13
     data[i*4+3]=233-24*inner
   }
   cx.putImageData(rock,0,0);tx.clearRect(0,0,W,H);tx.drawImage(C,0,0,W,H)
 }
 function party(dt){
   for(const [i,a] of clan.entries()){
     let step=(s<a.wait?0:dt*404)
     while(step>0&&a.path.length){
       const b=point(a.path[0]),d=dist(a,b)
       if(abs(a.x-b.x)>4)a.face=a.x<b.x?1:-1
       if(d<=step){a.x=b.x;a.y=b.y;step-=d;a.path.shift()}
       else{a.x+=(b.x-a.x)*step/d;a.y+=(b.y-a.y)*step/d;step=0}
     }
     const move=a.path.length&&s>a.wait,hop=move?abs(sin(s*13+i))*5:sin(s*3+i)
     const h=[87,64,43,41][i],foot=a.y+30,walk=sin(s*17)>0?1:2
     if(i===1&&!move&&orienta.target())a.face=orienta.target().x>a.x?1:-1
     if(i===1)foxBody=[a.x,foot-h*.49-hop,40,44]
     const f=i===0?castPic[move?walk:0]:i===1?castPic[move?6+walk:6]:antCrew[i-2]
     shadow(a.x,foot,h*.35);pic(f,a.x,foot-h*.49-hop,h,(move?.055:.023)*sin(s*(move?16:4)),a.face)
     if(i===2){spot(a.x,a.y-23,66,'#ffce46',.36);pic(gfx[7],a.x+19*a.face,foot-25-hop,24)}
   }
 }
 function view(d,i){
   let ok=linked(d),r=ok?104:80,angle=s*1.7+i
   const x=d.x,y=d.y
   spot(x,y,r*1.76,d.c,ok?.56:.35)
   g.save();g.translate(x,y);g.scale(1,.86)
   for(let [sz,col] of [[r+10,'#371423'],[r+6,ok?'#ffcd57':'#94512d'],[r+3,'#56222a'],[r,ok?'#fff5b4':'#e0a059']]){
     g.fillStyle=col;g.beginPath();g.arc(0,0,sz,0,TAU);g.fill()
   }
   g.beginPath();g.arc(0,0,r-3,0,TAU);g.clip()
   const a=images[d.id]
   g.drawImage(a,-r*1.62,-r,r*3.24,r*2)
   if(!ok){g.fillStyle='#280b285e';g.fillRect(-r,-r,r*2,r*2)}
   g.restore()
   for(let j=0;j<6;j++){
     let ang=angle*.28+j*TAU/6
     sparkle(x+cos(ang)*(r+2),y+sin(ang)*.86*(r+2),6+sin(s*4+j)*4,d.c)
   }
   if(!ok){
     const n=[5,4,3][i]
     pic(gfx[n],x,y+3*sin(angle),i===2?54:92,i===0?.37:0)
   }
 }
 function guide(i){
   const b=doors[i],q=under.near(b.x,b.y,familia(),1990,5)
   const a=point(q),size=max(1,Math.floor(dist(a,b)/23))
   if(!size)return
   for(let j=0;j<size;j++){
     let f=j/size,x=mix(a.x,b.x,f),y=mix(a.y,b.y,f)
     if(dist({x,y},b)<86||dist({x,y},a)<16)continue
     const u=.5+sin(8*s-j)*.5
     g.fillStyle='#fefdda';g.beginPath();g.arc(x,y,3.8+1.6*u,0,TAU);g.fill()
     spot(x,y,17,b.c,.54)
   }
   if(s-autoHint<2.6){
     const u=min(.82,((s-autoHint)*.56)%1)
     pic(antPic[4],mix(a.x,b.x,u),mix(a.y,b.y,u)-25,70,.16*sin(8*s))
   }
 }
 function drawHub(dt){
   under.update();rockFace();g.drawImage(tunnels,0,0)
   doors.forEach(view)
   if(!hand&&mode==='dig'&&!orienta.target()&&!doors.some((d,i)=>linked(d)&&unfinished(i))){
     const i=doors.findIndex(a=>a.id===pending())
     const target=focus>=0&&!linked(doors[focus])?focus:i>=0?i:doors.findIndex((a,k)=>!linked(a)&&unfinished(k))
     if(target>=0){
       guide(target)
     }
   }
   const n=lights.filter(Boolean).length,partyTime=s-lampAt
   if(n===3&&partyTime<6){
     for(let i=0;i<52;i++){
       let u=unit(partyTime/2.3),a=i*2.39+partyTime*.56
       let x=768+u*(654-41*(i%7))*cos(a),y=100+u*(335+260*sin(a*1.7))
       g.save();g.globalAlpha=unit((6-partyTime)/2)
       spot(x,y,29,color[i%5],.9);sparkle(x,y,8+4*sin(5*s+i),'#fff7b2');g.restore()
     }
   }
   g.strokeStyle='#5c2c14';g.lineWidth=7;g.beginPath();g.moveTo(768,0);g.lineTo(768,63);g.stroke()
   spot(768,110,155+n*21,'#ffd867',.42+.1*n)
   pic(gfx[7],768,90,90,.085*sin(s*2.5))
   if(mode==='dig')dot(801,74,10)
   party(dt)
   doors.forEach((p,i)=>{
     if(mode==='dig'&&linked(p)){
       const dy=i===1?73:-70
       dot(p.x+78,p.y+dy,14)
     }
     if(lights[i]){
       const f=unit(partyTime*.62),ang=s*1.7+i*2.1
       fly(mix(768,p.x+114*cos(ang),f),mix(98,p.y-77+28*sin(ang*1.6),f),51,cos(ang)>0?-1:1)
     }
   })
   if(hand&&hand.drawing&&!hand.fill)pic(antPic[4],hand.x+26,hand.y-35,65,.2*sin(s*14))
   if(n===3&&partyTime<6.7&&!hand)showStars(partyTime)
 }
 // A little silhouette of Rosset, traced by the three lights. Interaction is never locked.
 function showStars(u){
   const f=ease((u-.34)*.9)*(1-ease((u-5.3)/1.15))
   if(f<=0)return
   const x=768,y=419
   const lines=[
    [[0,-96],[-63,-91],[-149,-149],[-128,-45],[-157,12],[-91,64],[-40,83],[0,117],[40,83],[91,64],[157,12],[128,-45],[149,-149],[63,-91],[0,-96]],
    [[-157,12],[-92,-3],[-32,36],[0,60],[32,36],[92,-3],[157,12]],
    [[-86,104],[-9,145],[66,114],[115,137],[98,90],[64,114]]]
   g.save();g.translate(x,y)
   let shade=g.createRadialGradient(0,0,66,0,0,356)
   shade.addColorStop(0,'#1c103c');shade.addColorStop(1,'#180c3c00')
   g.globalAlpha=f;g.fillStyle=shade;g.fillRect(-360,-360,720,720)
   for(let [j,line] of lines.entries()){
     let n=unit((u-.47-j*.44)/1.28)*(line.length-1)
     if(!n)continue
     const w=Math.ceil(n)
     const [a,b]=line[w-1],[c,d]=line[w]
     const ax=mix(a,c,n-w+1),ay=mix(b,d,n-w+1)
     g.lineWidth=3.1;g.strokeStyle=j===2?'#f9b5ff':'#ffdf8a'
     g.beginPath()
     for(let k=0;k<w;k++)g.lineTo(...line[k])
     g.lineTo(ax,ay);g.stroke()
     for(let k=0;k<w;k++)sparkle(...line[k],8+sin(u*6+k)*3)
     if(n<line.length-1)fly(ax,ay,38)
   }
   if(u>2.42){
     g.lineWidth=4;g.lineCap='round';g.strokeStyle='#fff9c5'
     for(let m of [-1,1]){
       g.beginPath();g.arc(m*52,-20,13,PI,TAU);g.stroke()
     }
     sparkle(0,60,17+sin(s*4)*4,'#ffeba0')
   }
   g.restore()
 }
 function tapMap(p){
   if(mode==='dig'&&dist(p,lamp)<71){
     travel(home);if(lights.every(Boolean))festival()
     else{lampAt=autoHint=s;sons.play('glow');spray(lamp.x,lamp.y)}
     return
   }
   const i=doors.findIndex(d=>dist(d,p)<133)
   if(mode==='dig'&&i>=0){
      if(linked(doors[i]))go(doors[i].id)
      else{focus=i;autoHint=s;orienta.miss();sons.play('tap');spray(p.x,p.y,doors[i].c,7,.6)}
      return
   }
   if(mode==='dig'&&linked(p)){travel(p);sons.play('tap',.48);spray(p.x,p.y,'#ffec93',8,.55);return}
   p.dirty=under.stamp(p.x,p.y,p.fill?65:66,p.fill)>0
   if(p.dirty){sons.play(p.fill?'fill':'burrow');packMap(p)}
 }
 // Five playable, independent crystals. Shell repeats the child's latest phrase.
 const gems=[[260,204],[511,325],[762,273],[1017,279],[1266,153]]
 function gemHit(x,y){
   return gems.findIndex(([a,b])=>abs(a-x)<124&&y>=b-28&&y<625)
 }
 function note(n,again=false){
   if(n<0)return
   if(!again){
     if(!touched[n])parent.enllac.remember('cova')
     echo=[];song.push(n);song=song.slice(-12);touched[n]=true
     if(touched.filter(Boolean).length>=3)earn(0,gems[n][0],368)
   }
   hits[n]=s;lastGem=n;notesAt=s;sons.play('gem'+n,again?.76:.86)
   spray(gems[n][0],gems[n][1]+91,color[n],18)
 }
 function playShell(){
   if(song.length&&!shellPlayed){shellPlayed=true;save()}
   echo=song.length?song.slice():[0,2,4,3,1]
   beat=s+.19;concert=s;sons.play('bubble',.54);spray(1371,728)
 }
 function crystalRoom(){
   if(echo.length&&s>=beat){note(echo.shift(),true);beat=s+.38}
   for(let i=0;i<5;i++){
     let [x,y]=gems[i],d=s-hits[i],k=1-unit(d/1.12)
     if(k){
        g.save();g.globalCompositeOperation='lighter'
        spot(x,y+128,200,color[i],.67*k);spot(x,540,149,color[i],.33*k)
        g.restore()
        sparkle(x,y+58,30*k,'#ffffff')
        g.save();g.globalAlpha=k;g.lineWidth=5;g.strokeStyle=color[i]
        g.beginPath();g.ellipse(x,622,95+d*100,10+19*d,0,0,TAU);g.stroke();g.restore()
     }
     if(!hand&&!echo.length){
       if(!lights[0]&&touched[i])sparkle(x,460,19+3*cos(s*5))
       else dot(x,460,13)
     }
   }
   let music=s-notesAt,pulse=music<.66?sin(music*PI/.66):0
   let f=orienta.target()?(orienta.target().x<896?-1:1):lastGem<2?-1:1
   const echoAnt=echo.length||music<.53&&s-concert<5
   for(let i=0;i<3;i++){
     const nx=[253,406,1137][i],u=unit((s-hits[[0,1,4][i]])/.64)
     let ht=84
     shadow(nx,751,40);pic(antCrew[i],nx,711-88*sin(u*PI)-3*sin(3*s+i),ht,sin(7*s)*.07,i===2?-1:1)
   }
   shadow(694,785,66);shadow(896,788,70)
   pic(castPic[pulse>.17?4:0],694,677-67*pulse,221,-.08*pulse,f)
   foxBody=[896,700-pulse*68,70,78]
   pic(castPic[pulse>.22?8:6],896,700-pulse*68,167-.21*167*pulse,.09*pulse,f)
   if(echoAnt&&lastGem>=0){
     const x=gems[lastGem][0],u=unit((s-notesAt)/.39)
     pic(antPic[1],x,555-sin(u*PI)*64,88,-.08)
   }
   const y=743+sin(3*s)*4
   shadow(1374,803,75);spot(1374,y,116,'#ffc252',echo.length?.87:.42)
   pic(gfx[6],1374,y,150,.1+sin(s*10)*(echo.length?.16:0))
   if(!echo.length)dot(1444,694,14)
   if(lights[0]&&orienta.target()?.id!=='back')fly(771+255*sin(s*1.4),141+44*cos(s*3),64,cos(s*1.4))
 }
 // Feet land on the illuminated surface of the chosen cap. Followers jump in sequence.
 const caps=[[218,505],[518,397],[800,204],[977,496],[1278,375]],floor=[712,729]
 const cap=i=>i<0?floor:caps[i]
 const capId=(x,y)=>caps.findIndex(([cx,cy])=>oval(x,y,cx,cy+21,163,105))
 function jumpTo(n){
   if(n<0)return
   if(air){if(queue.length<3)queue.push(n);else queue[2]=n;return}
   let [ax,ay]=cap(onCap),[bx,by]=cap(n)
   const duration=.49+min(.26,hypot(ax-bx,ay-by)/3140)
   air={from:onCap,to:n,at:s,duration,landed:false}
   if(onCap>=0)pressed[onCap]=s
   sons.play('fungus')
 }
 function mushroomRoom(){
   if(air){
     let t=s-air.at
     if(!air.landed&&t>=air.duration){
       const fresh=!capSeen[air.to]
       if(fresh&&!lights[1])parent.enllac.remember('cova')
       air.landed=true;pressed[air.to]=s;capSeen[air.to]=true
       const [x,y]=cap(air.to);spray(x,y,'#ffe780',17,.86)
       sons.play('gem'+air.to,.53)
       if(capSeen.filter(Boolean).length>=3&&!lights[1]){orienta.clear();earn(1,x,y)}
       else if(fresh)save()
     }
     if(t>air.duration+.32){onCap=air.to;air=null;if(queue.length)jumpTo(queue.shift())}
   }
   caps.forEach(([x,y],i)=>{
     const u=unit((s-pressed[i])/.82)
     if(u<1||capSeen[i]){
       g.save();g.globalCompositeOperation='lighter'
       spot(x,y+22,168,'#ffc745',.16+.38*(1-u));g.restore()
       if(u<1){
         g.save();g.strokeStyle='#fffcc5';g.lineWidth=5;g.globalAlpha=1-u
         g.beginPath();g.ellipse(x,y+34,99+u*100,18+u*20,0,0,TAU);g.stroke();g.restore()
       }
     }
     if(air?.to!==i&&onCap!==i){
       if(capSeen[i]&&!lights[1])sparkle(x,y+26,18+3*sin(s*4))
       else dot(x,y+26,13)
     }
     if(queue.includes(i))sparkle(x,y-33,19+7*sin(s*7))
   })
   for(const i of [3,2,0,1]){
     const [a,b]=cap(air?air.from:onCap),[x,y]=cap(air?air.to:onCap)
     const f=air?unit((s-air.at-i*.092)/air.duration):1
     const side=[15,-63,79,-111][i],h=[135,95,60,54][i]
     let cx=mix(a,x,f)+side,yy=mix(b,y,f)
     const rise=min(173+abs(a-x)*.08,yy-h-38)
     const jump=4*f*(1-f),lift=rise*jump,cy=yy-lift
     if(f===0||f===1)shadow(cx,cy,h*.35)
     const who=i===0?castPic[jump>.02?4:0]:i===1?castPic[jump>.03?7:6]:antCrew[i-1]
     if(i===1)foxBody=[cx,cy-h*.49,53,56]
     const facing=i===1&&!air&&orienta.target()?(orienta.target().x<cx?-1:1):x===a?(i===0?-1:1):x>a?1:-1
     pic(who,cx,cy-h*.49-abs(sin(3*s+i))*2,h,jump*(f-.44)*.67*facing,facing)
   }
   if(lights[1]&&orienta.target()?.id!=='back')fly(526+138*sin(s*1.1),155+34*sin(s*2.5),61,cos(s*1.1))
 }
 function ripple(x,y,size=1){
   lakeRipples.push({x,y,size,born:s})
 }
 function paddle(x,y){
   const b=boat
   if(!hand?.drawing&&meetAt>0&&dist(friend,{x,y})<117){
     if(s-friend.hop>.6){
       if(!newtGreeted){newtGreeted=true;save()}
       friend.hop=s;sons.play('newt');spray(friend.x,friend.y,'#ffdde9',22);ripple(friend.x,friend.y+37)}
     return
   }
   if(x>603&&x<1070&&y<475&&!reveal){
     reveal=true;sons.play('splash',.52);spray(827,388,'#c9ffff',22);x=829;y=435
   }
   if(!hand?.drawing&&(x<261||x>1280)&&y<525){
     const left=x<261,wx=left?119:1421
     spray(wx,434,'#ffecaf',21);sons.play('bubble',.6)
     for(let i=0;i<5;i++)ripple(wx+rand(-75,75),rand(450,530),.59)
   }
   if(!hand?.drawing&&y>500)ripple(x,y,.76)
   if(s-b.stroke>.31){b.stroke=s;sons.play('paddle',.67)}
   b.ty=cl(y,440,771)
   const pad=210+94*unit((b.ty-693)/69)
   b.tx=cl(x,pad,1536-pad);if(s-b.wake>.07)ripple(b.tx,b.ty,.65)
 }
 function lake(dt){
   const b=boat,u=b.x,v=b.y
   const fx=1-Math.exp(-dt*5.2)
   b.x+=(b.tx-b.x)*fx;b.y+=(b.ty-b.y)*fx
   b.vx=mix(b.vx,(b.x-u)/max(.001,dt),fx)
   const mag=hypot(b.x-u,b.y-v)/max(.001,dt)
   if(s-b.wake>.158&&mag>15){b.wake=s;ripple(u,v,.56)}
   const deep=unit((b.y-440)/332),scale=.67+.41*deep
   const dest=dist(b,{x:831,y:438})
   if(dest<133&&!reveal){reveal=true;sons.play('glow')}
   if(dest<133&&reveal&&meetAt<0){
     orienta.clear();meetAt=s;sons.play('newt');ripple(832,426,2);spray(833,405,'#ffd7fa',26,1.35)
     if(!lights[2])parent.enllac.remember('cova')
     earn(2,838,379)
   }
   const elapsed=s-meetAt,found=meetAt>0
   sons.water(.11,.18+unit((650-b.y)/200)*.13,0)
   g.save();g.lineWidth=2;g.lineCap='round'
   for(let j=0;j<57;j++){
      const side=j%2===0?1:-1
      const x=836+side*(104+87*(sin(j*179)+1)*.5),yy=421*((s*(.96+.006*j)+j*.086)%1)
      g.strokeStyle='rgba(232,252,255,'+(.2+.2*cos(j+s*3))+')'
      g.beginPath();g.moveTo(x,yy);g.lineTo(x+2,min(yy+18+j%36,427));g.stroke()
   }
   for(let j=0;j<49;j++){
     let x=114+(j*151)%1312,y=453+(j*103)%351
     let a=sin(s*2.9+j*53)
     g.globalAlpha=unit(a)*.56;sparkle(x+sin(s*2+j)*6,y,4+4*a,'#ecffff')
   }
   g.restore()
   for(let i=lakeRipples.length-1;i>=0;i--){
      const r=lakeRipples[i],t=(s-r.born)/1.44
      if(t>=1){lakeRipples.splice(i,1);continue}
      g.globalAlpha=(1-t)*.65;g.strokeStyle='#c9ffff';g.lineWidth=2.7
      g.beginPath();g.ellipse(r.x,r.y,(19+119*t)*r.size,(5+26*t)*r.size,0,0,TAU);g.stroke()
   }
   g.globalAlpha=1
   if(!found){
     spot(837,328,128,'#ffd2ff',.46+.2*sin(s*4))
     dot(835,328,15)
     for(let j=0;j<3;j++)sparkle(838+52*cos(s*2+j*2),320+63*sin(s*2+j*2),12+6*sin(4*s+j))
   }else{
     let k=ease(elapsed/1.26),e=1-Math.exp(-dt*3.1)
     let off=b.x>1030?-1:1
     friend.x+=e*(mix(827,b.x+off*221*scale+24*cos(s*2),k)-friend.x)
     friend.y+=e*(mix(355,b.y-36*scale+15*sin(s*3),k)-friend.y)
     let rise=sin(PI*unit((s-friend.hop)/.73))
     const h=(.61+.39*k)*129*scale
     spot(friend.x,friend.y,141*scale,'#ffdbea',.38)
     g.save()
     const waterline=friend.y+h*.31
     g.beginPath();g.rect(friend.x-h,-135,2*h,135+waterline);g.clip()
     pic(gfx[2],friend.x,friend.y-99*rise,h,sin(3*s)*.14-.3*rise,off)
     g.restore()
     g.strokeStyle='#d2ffffb5';g.lineWidth=2;g.beginPath()
     g.ellipse(friend.x,waterline,h*.62,h*.092,0,0,PI);g.stroke()
     if(rise>.05){
        for(let i=0;i<6;i++)sparkle(friend.x+sin(28*i+2*s)*63,waterline-rise*(24+5*i),6*rise,'#cffdff')
     }
     if(s-friend.hop>.8)dot(friend.x+37*off,friend.y-h*.47,10)
     if(sin(s*6)>.92&&Math.random()<dt*12)ripple(friend.x,friend.y+46*scale,.72)
   }
   if(lights[2]&&orienta.target()?.id!=='back')fly(830+95*sin(s*1.5),245+20*cos(s*3),61,cos(s*1.5))
   g.save();g.translate(b.x,b.y+3*sin(s*4));g.scale(scale,scale);g.rotate(sin(s*3)*.033+cl(b.vx/5200,-.085,.085))
   g.fillStyle='#0c334b6e';g.beginPath();g.ellipse(0,-2,149,18,0,0,TAU);g.fill()
   pic(castPic[3],-43,-113,144,.026*sin(s*4))
   foxBody=[b.x+48*scale,b.y-100*scale,51*scale,57*scale]
   pic(castPic[6],48,-100,121,0,orienta.target()?.x>b.x+48?1:-1)
   pic(antCrew[0],110,-93,64,.1*cos(s*5),-1)
   pic(antCrew[2],-112,-97,75,.12*sin(s*5))
   pic(gfx[3],0,-54,140)
   g.restore()
   if(mag<18&&!hand&&!found)dot(b.x,b.y-31*scale,11)
 }
 function start(e){
   if(!ready||!playing||locked||hand||e.button>0||e.isPrimary===false)return
   e.preventDefault();sons.unlock()
   let p=localPoint(e)
   hand={...p,id:e.pointerId,ox:p.x,oy:p.y,drawing:false,fill:mode==='fill',at:s,active:-1}
   e.currentTarget.setPointerCapture(e.pointerId)
   hand.fox=foxBody&&oval(p.x,p.y,...foxBody)&&!(hand.fill&&under.mask[key(p)]&&!under.base[key(p)])
   if(room==='galeries'){
     hand.start=under.snapshot();hand.links=doors.map(linked)
   }else if(hand.fox)return
   else if(room==='orgue'){
      let n=gemHit(p.x,p.y)
      if(n>=0){note(n);hand.active=n}
      else if(oval(p.x,p.y,1377,740,126,108))playShell()
      else orienta.miss()
   }else if(room==='bolets'){
     let i=capId(p.x,p.y)
     hand.active=i
     if(i>=0)jumpTo(i)
     else if(p.y>630)jumpTo(cl(Math.floor(p.x/310),0,4))
     else orienta.miss()
   }else paddle(p.x,p.y)
 }
 function drag(e){
   let h=hand
   if(!h||h.id!==e.pointerId)return
   const p=localPoint(e),d=dist(p,h)
   if(!d||!h.drawing&&hypot(p.x-h.ox,p.y-h.oy)<(h.fox?24:17))return
   h.drawing=true
   if(room==='galeries'){
     const n=Math.ceil(d/9);let cuts=0
     for(let j=0;j<=n;j++)cuts+=under.stamp(mix(h.x,p.x,j/n),mix(h.y,p.y,j/n),h.fill?65:66,h.fill)
     if(cuts){h.dirty=true;sons.dig(min(1,d/25));spray(p.x,p.y,h.fill?'#c67343':'#facc86',3,.53)}
   }else if(room==='estany')paddle(p.x,p.y)
   else if(room==='orgue'){
     const k=Math.ceil(d/65)
     for(let j=1;j<=k;j++){
       const n=gemHit(mix(h.x,p.x,j/k),mix(h.y,p.y,j/k))
       if(n!==h.active&&n>=0)note(n)
       h.active=n
     }
   }else if(room==='bolets'){
     const n=capId(p.x,p.y)
     if(n>=0&&n!==h.active){jumpTo(n);h.active=n}
   }
   h.x=p.x;h.y=p.y
 }
 function end(e,abort){
   if(!hand||hand.id!==e.pointerId)return
   if(!abort)drag(e)
   let h=hand;hand=null
   if(h.fox&&!h.drawing&&!abort){
     spray(h.x,h.y-26,'#ffec93',9,.55);sons.play('fox',.76);orienta.help(true);return
   }
   if(room==='galeries'){
     if(h.drawing)packMap(h)
     else if(!abort)tapMap(h)
   }else if(room==='orgue')save()
 }
 function cancel(){if(hand)end({pointerId:hand.id},true)}
 function frame(dt){
   s+=dt
   g.drawImage(images[room],0,0,W,H)
   for(let j=0;j<24;j++){
      let ax=(83*j+sin(s*.59+j)*23+20)%W,ay=(306*j+cos(s*.68+j)*21+777)%H
      sparkle(ax,ay,3+3*sin(s*2.3+j*8),'#fffbc899')
   }
   if(room==='galeries')drawHub(dt)
   if(room==='orgue')crystalRoom()
   if(room==='bolets')mushroomRoom()
   if(room==='estany')lake(dt)
   sprinkle(dt);slide(dt);orienta.draw(dt)
 }
 return {setup,state,save:saveData,restore,on,back,start,drag,end,cancel,edit,portal,portalTap,checkPortal,frame,busy:()=>!!hand,pistes,pending,fox:foxGuide,lucia,newt:()=>({x:friend.x,y:friend.y})}
})()

/* FORMIGUER-09 · El jardí de les arrels.
   The garden is an independently paused, reversible area of the ant colony. */
const hort=(()=>{
 const gardenX=[405,768,1130],soil=259,seedY=310,pond={x:1420,y:700}
 const exchange=parent.enllac,art=exchange.art,gifts=exchange.state().seeds
 const enabled=k=>k<3||k>=5||gifts[k-3]
 const tools=[87,225,363,790,925,509,653],labels=[...exchange.names,'REGA','LUPA']
 const grain=k=>k<3?items[k+3]:art('seed'+k)
 const product=k=>k<3?[items[3],plant[7],items[5]][k]:art('flower'+k)
 let invited=exchange.state().boxes.length>0||Object.keys(exchange.state().delivered).length>0
 let boxes=exchange.state().boxes,carryingAt=-10,lastBox=null
 let ideas=null,wish=null,glowworm,mushroom,leafBoat
 const dreams=[{k:4,at:1,name:'EL PORT',room:1},{k:3,at:2,name:'LES LLUERNES',room:2},
   {k:0,at:2,name:'LES LLUERNES',room:5},{k:2,at:3,name:'ELS BOLETS',room:3},{k:1,at:3,name:'ELS BOLETS',room:4}]
 const dreamX=[168,468,768,1068,1368]
 // Dins els buits entre dues plantes. La mateixa geometria determina el dibuix i el toc.
 const trips=[{x:586,id:'train',name:'TREN'},{x:949,id:'flight',name:'VOLA'}]
 const ripeSpot=a=>({x:a.x+[44,57,65,57,48][a.kind],y:[110,163,126,126,113][a.kind]})
 let visiting=false,festaSeen=false
 async function visit(id){
    if(visiting||!playing)return
    visiting=true;save();sons.clear();playing=false;exchange.quiet=muted
    const resume=quiet=>{
       if(!visiting)return
       visiting=false;setSound(quiet);playing=true;last=0
       const state=exchange.state()
       gifts.splice(0,2,...state.seeds);boxes=state.boxes
       resetCoach()
    }
    try{if(!await parent.escena08.open(id,resume))resume(exchange.quiet);else if(id===6)festaSeen=true}
    catch(err){resume(exchange.quiet);console.error(err)}
 }
 function travel(destination){
   save();sons.clear();playing=false
   frameElement.dispatchEvent(new CustomEvent('formiguer-'+destination,{detail:muted}))
 }
 function send(k){
    const changed=exchange.pack(k)
    invited=true
    boxes=exchange.state().boxes
    lastBox=boxes.find(b=>b.kind===k)
    carryingAt=s+(changed?2.45:0)
 }
 function freight(){
   if(!boxes.length)return
   const dt=s-carryingAt,front=lastBox||boxes[0]
   const x=1110
   spot(x,797,107,'#ffb438',.43)
   g.save();g.shadowBlur=6;g.shadowColor='#210d09';g.shadowOffsetY=3
   g.drawImage(images.tren,100,0,1470,645,1034,748,167,73)
   for(let j=0;j<5;j++){
     let u=(s*.69+j*.2)%1
     g.globalAlpha=.72*(1-u);g.fillStyle='#fffee1';g.beginPath();g.arc(1164-u*22,752-u*41,5+u*11,0,TAU);g.fill()
   }
   g.restore()
   const u=smooth(dt/1.26),a=blend(169,1051,u),b=blend(597,797,u)-57*sin(PI*u)
   if(dt>=0&&u<1){
     pic(art('ant'),a-37,b+26,70,sin(47*s)*.095)
     pic(art('box'+front.kind),a,b-11+sin(47*s)*4,60,-.04)
     for(let j=0;j<5;j++)sparkle(a-77-j*19,b-20+12*sin(s*13+j),7-j)
   }else if(dt>=0||boxes.length>1){
     pic(art('box'+(dt>=0?front:boxes[0]).kind),1053,790,64)
   }
   dot(1187,774,12)
   g.save();g.textAlign='center';g.fillStyle='#ffedb9';g.shadowColor='#261204';g.shadowBlur=6
   g.font='900 20px "Trebuchet MS",system-ui,sans-serif';g.fillText('AL TREN',1110,849);g.restore()
 }
 
 const unit=x=>cl(x,0,1),blend=(a,b,u)=>a+(b-a)*u,smooth=t=>unit(t)**2*(3-2*unit(t))
 const floorY=745,scene=layer(),fade=layer(),old=[],future=[]
 let plant,items,resetText,resetTitle
 let lens=null,manual=false,foundAt=-8
 let active=false,hand=null,s=0,age=0,selected=0,lastKind=0,rev=-1,coach=-9,foxX=463,heroX=567,walkTo=441
 let plots=[null,null,null],finds=[false,false,false],dust=[],waterings=[],prizes=[],partyAt=-25,lastStop=-20
 const readyPlot=a=>a&&a.shown>=3
 function setup(){
   ;[glowworm,mushroom,leafBoat]=spriteSheet(images.coses,[[393,97,354,300],[11,563,369,390],[1145,196,390,185]],190)
   plant=spriteSheet(images.plantes,[[151,1,266,295],[574,12,351,281],[1086,0,302,293],
     [109,303,322,401],[531,316,413,383],[1041,302,371,404],
     [93,709,367,313],[613,717,264,296],[1003,727,428,248]],282)
   items=spriteSheet(images.estris,[[23,15,485,304],[543,73,440,234],[1081,5,383,308],
     [148,341,243,318],[674,361,190,279],[1150,395,237,229],
     [109,720,309,260],[607,665,302,348],[1094,636,319,386]],272)
   const ico=el('potIcon').getContext('2d')
   ico.imageSmoothingQuality='high';ico.drawImage(items[7],14,5,132,151)
   const h=scene.getContext('2d')
   h.drawImage(images.hort,0,0,W,H)
   // Cut an illuminated walkway below the roots, retaining the original grain.
   h.save();h.beginPath();h.moveTo(163,720)
   for(let x=162;x<=1362;x+=4){
     const u=smooth((x-161)/108)*smooth((1363-x)/100)
     h.lineTo(x,719-u*(91+6*sin(x*.016)+4*cos(x*.033)+3*sin(.17*x)+2*sin(x*.31)))
   }
   h.lineTo(1331,741)
   for(let x=1320;x>=163;x-=6)h.lineTo(x,746+sin(x*.081)*2)
   h.closePath()
   let shade=h.createLinearGradient(0,615,0,747)
   for(let [a,c] of [[0,'#1b0803ed'],[.19,'#230d05e0'],[.62,'#56230bc0'],[.96,'#ba611eaf'],[1,'#e69b43a8']])shade.addColorStop(a,c)
   h.strokeStyle='#e99c443c';h.lineWidth=4;h.stroke();h.fillStyle=shade;h.fill();h.clip()
   for(let x=200;x<1361;x+=8){
     const r=1.3+1.1*cos(x)
     h.fillStyle=sin(x)>0?'#fac0776c':'#2e0e0577';h.beginPath();h.ellipse(x,738+6*sin(x*2.9),r*2,r,0,0,TAU);h.fill()
   }
   h.restore()
 }
 function guide(show){
   const d=document.querySelector('#reset p'),title=el('question')
   el('yes').textContent=show?'BUIDA L’HORT':'COMENÇA DE NOU';el('no').textContent=show?'CONTINUA':'CONTINUA JUGANT';if(!show){title.textContent=resetTitle;d.textContent=resetText;return}
   resetTitle=title.textContent;resetText=d.textContent
   title.textContent='BUIDAM L’HORT?';d.textContent='NOMÉS BUIDARÀS L’HORT.'
 }
 function digest(a){return a&&{kind:a.kind,stage:a.stage,shown:a.shown,picked:a.picked,aim:a.aim.slice(),salt:a.salt}}
 // La tria no ocupa cap parcel·la fins que la nina la sembra.
 let pendingSeed=-1,taskPlot=-1
 function vacant(){
   const free=plots.findIndex(a=>!a)
   return free>=0?free:plots.findIndex(a=>a.picked)
 }
 const sowing=()=>manual&&selected>=0&&selected<5
 function saveData(){return {plots:plots.map(digest),finds:finds.slice(),pendingSeed,taskPlot}}
 function make(i,k,src){
    const stage=cl(src?.stage|0,0,3)
    const shown=cl(Number(src?.shown)||0,0,stage)
    return {i,x:gardenX[i],kind:k,stage,shown,picked:!!src?.picked&&shown===3,
      aim:[0,1,2].map(n=>cl(Number(src?.aim?.[n])||0,-1,1)),salt:(src?.salt|0)||1+Math.floor(Math.random()*127),
      since:src?s-8:s,rain:-15,glint:-9,rootTime:-9,arrive:s,harvest:-20,
      branches:null,readyTexture:null}
 }
 function restore(q){
    if(!q||!Array.isArray(q.plots))return
    ideas=wish=null;resetCoach()
    plots=gardenX.map((x,i)=>{
      const a=q.plots[i];return a&&[0,1,2,3,4].includes(a.kind)&&enabled(a.kind)?make(i,a.kind,a):null
    })
    pendingSeed=[0,1,2,3,4].includes(q.pendingSeed)&&enabled(q.pendingSeed)?q.pendingSeed:-1
    taskPlot=[0,1,2].includes(q.taskPlot)&&plots[q.taskPlot]&&!plots[q.taskPlot].picked?q.taskPlot:-1
    finds=gardenX.map((x,i)=>!!q.finds?.[i]);prizes=[];waterings=[];dust=[];partyAt=-25;celebrated=false;lens=null;manual=false
 }
 function state(){return {...saveData(),active,selected,foxX,party:partyAt>0,waterings:waterings.length,lens:selected===6?lens:null,
   ideas:!!ideas,idea:wish?.k,hint:focus?.msg,hintPlot:focus?.plot,games:plots.map(a=>a?.toy&&{k:a.kind,caught:a.toy.caught,drag:a.toy.drag,notes:a.toy.notes,sign:a.toy.dir})}}
 function ui(){el('undo').disabled=!old.length;el('redo').disabled=!future.length}
 function remember(){
   old.push(saveData());if(old.length>40)old.shift()
   future.length=0;ui()
 }
 function edit(back){
    const src=back?old:future,dst=back?future:old
    if(!src.length||hand)return
    dst.push(saveData());restore(src.pop());ui();selectNext();sons.play('burrow');save()
 }
 function clear(){
   remember();restore({plots:[null,null,null]})
   lastKind=selected=0;coach=s;walkTo=441
   sons.clear();sons.unlock();sons.play('burrow');save()
 }
 function choose(k,from,fromY=428){
   pendingSeed=lastKind=selected=k;manual=true;exchange.remember('hort')
   if(from!=null)wish={k,from,fromY,start:s+(fromY===52 ? .39 : 0)}
   save()
 }
 function selectNext(){
   if(pendingSeed>=0){lastKind=selected=pendingSeed;manual=true;return}
   manual=false
   if(plots.some(a=>a&&a.stage<3))selected=5
   else{
     const i=gardenX.findIndex((x,k)=>!plots.some(a=>a&&a.kind===k))
     selected=i<0?-1:i
     if(selected>=0)lastKind=selected
   }
 }
 function open(){
   if(active||coves.on()||!playing||locked)return
   const incoming=exchange.state()
   gifts.splice(0,2,...incoming.seeds)
   save();fade.getContext('2d').drawImage(canvas,0,0)
   active=true;hand=null;age=0;resetCoach();rev=-1;selectNext()
   el('orchard').classList.remove('present')
   const n=gifts.findIndex((v,i)=>v&&!plots.some(p=>p?.kind===i+3))
   const target=Number(frameElement.dataset.desig)
   delete frameElement.dataset.desig
   const fresh=incoming.rosset?.grans
   const recent=Array.isArray(fresh)&&fresh.find(k=>(k===3||k===4)&&enabled(k))
   if((target===3||target===4)&&enabled(target))choose(target,trips[1].x,52)
   else if(pendingSeed<0&&recent)choose(recent,trips[1].x,52)
   else if(pendingSeed<0&&!boxes.length&&n>=0&&plots.every(a=>!a)){lastKind=selected=n+3;manual=true}
   guide(true);el('scene').dataset.hort='';ui()
   sons.clear();sons.unlock();sons.play('leaf')
 }
 function back(){
   if(!active||hand||visiting)return
   if(ideas){ideas=null;resetCoach();sons.play('burrow',.55);return}
   wish=null
   active=false;guide(false);delete el('scene').dataset.hort;historyUI()
   sons.clear();sons.unlock();sons.play('burrow',.68);save()
 }
 function puff(x,y,n=15,col='#fff193',mul=1){
    for(let i=0;i<n;i++)dust.push({x,y,vx:rand(-134,134)*mul,vy:rand(-240,10)*mul,at:s,c:col,r:rand(3,10)})
    if(dust.length>146)dust.splice(0,dust.length-146)
 }
 function drop(x,y,r){
   g.save();g.translate(x,y)
   g.beginPath();g.moveTo(0,-r*1.35);g.bezierCurveTo(.26*r,-.66*r,r,-.12*r,.84*r,.46*r)
   g.bezierCurveTo(.57*r,1.33*r,-.7*r,1.24*r,-.84*r,.48*r)
   g.bezierCurveTo(-r,-.2*r,-.28*r,-.65*r,0,-r*1.35)
   let h=g.createLinearGradient(0,-r,0,r)
   h.addColorStop(0,'#f1ffff');h.addColorStop(.24,'#57eeff');h.addColorStop(.68,'#0299e0');h.addColorStop(1,'#136cbb')
   g.fillStyle=h;g.fill();g.lineWidth=max(1,r*.07);g.strokeStyle='#cffffe';g.stroke()
   g.fillStyle='white';g.beginPath();g.ellipse(-r*.36,0,r*.125,r*.31,.4,0,TAU);g.fill();g.restore()
 }
 function dot(x,y,r=12){
    g.save();const wave=sin(s*4+x)*.5+.5
    spot(x,y,r*3.4,'#ffc549',.53)
    for(let [sz,col,lw] of [[r+6+4*wave,'#fffadaaf',2.2],[r+2,'#fff9cf',2.9],[r,'#321a32',3.65]]){
      g.beginPath();g.arc(x,y,sz,0,TAU);g.lineWidth=lw;g.strokeStyle=col
      if(sz===r){g.fillStyle='white';g.fill()}g.stroke()
    }
    g.restore()
 }
 function hole(i){
    const x=gardenX[i],y=soil,highlight=hand&&hand.draw&&col(hand.x)===i
    g.save();g.translate(x,y)
    spot(0,0,125,'#ffd546',highlight?.9:.47)
    const r=highlight?85:73
    g.fillStyle='#6e3113';g.strokeStyle='#ffcb73';g.lineWidth=2.2
    g.beginPath();g.ellipse(0,2,r,21,0,0,TAU);g.fill();g.stroke()
    g.fillStyle='#321507';g.beginPath();g.ellipse(0,3,r-12,16,0,0,TAU);g.fill()
    for(let j=0;j<20;j++){
       const k=j*.314,px=r*cos(k),py=19*sin(k)+3
       let tone=g.createRadialGradient(px-2,py-4,0,px,py,12)
       tone.addColorStop(0,'#edaf54');tone.addColorStop(.54,'#965020');tone.addColorStop(1,'#502209')
       g.fillStyle=tone;g.beginPath();g.ellipse(px,py,8+4*sin(17*j),7+3*cos(j),k*.3,0,TAU);g.fill()
    }
    g.restore()
    if(!ideas&&selected!==6&&!(manual&&selected===5))dot(x,y-5,15)
 }
 function seed(i,k){
   if(plots[i]&&!plots[i].picked)return
   wish=null;resetCoach()
   manual=false
   remember();pendingSeed=-1;taskPlot=i;const a=plots[i]=make(i,k)
   exchange.planted(k);exchange.remember('hort')
   walkTo=a.x-58;lastStop=s;lastKind=k;selected=5
   puff(a.x,soil+4,11,'#ebac69',.65);sons.play('sow');save()
 }
 function waterBed(i,x,trace){
   resetCoach()
   const a=plots[i]
   if(!a)return
   if(a.stage===3){
     if(readyPlot(a))drink(a)
     else{puff(x,soil+21,7,'#86ecff',.6);sons.play('bubble',.5)}
     return
   }
   remember();taskPlot=i;exchange.remember('hort');a.aim[a.stage]=cl((x-a.x)/115,-1,1)
   const delay=trace ? .86 : .68
   a.stage++;a.rain=s;a.branches=null
   if(a.stage===1||a.shown>=a.stage-1)a.arrive=s+delay
   walkTo=a.x-58;lastStop=s
   waterings.push({x:a.x,at:s,trace,i,landed:false})
   sons.play(trace?'paddle':'pour',.8)
   if(a.stage===3)selectNext()
   save()
 }
 function drink(a){
   if(s-a.rootTime<.37)return
   a.rootTime=s;walkTo=a.x;sons.play('bubble',.76)
   if(a.branches)for(let b of a.branches.filter(b=>b.depth===0))puff(a.x+b.line.at(-1).x,b.line.at(-1).y,4,'#b1fdff',.43)
 }
 function pick(a){
   if(!readyPlot(a)||s-a.harvest<2.8||prizes.some(p=>p.i===a.i))return
   resetCoach()
   if(!a.picked){old.length=future.length=0;ui()}
   if(taskPlot===a.i)taskPlot=-1
   a.picked=true;a.harvest=s;walkTo=a.x-58;lastStop=s
   send(a.kind);const first=a.kind<3&&!finds[a.kind];if(a.kind<3)finds[a.kind]=true
   prizes.push({i:a.i,kind:a.kind,at:s,x:a.x})
   puff(a.x,156,22,['#fff181','#ffb68f','#eaff80','#b7cfff','#ff8464'][a.kind])
   sons.play(['pollinate','fruit','pea','chime','pollinate'][a.kind])
   if(first&&finds.every(Boolean)){partyAt=s+2.6+(prizes.length-1)*4.1;lastStop=-20;celebrated=false}
   selectNext();save()
 }
 // One touch can harvest as before. While held, each living plant responds to
 // a different motion. Only releasing the original touch can pack a box.
 function playPlant(a,p){
   a.toy={start:s,up:null,dx:0,dy:0,dir:a.i===2?-1:1,drag:false,shakes:[],notes:[],caught:0,peas:[]}
   if(a.kind===3)ringBell(a,p)
   else sons.play('leaf',.55)
 }
 function ringBell(a,p){
   const z=a.toy,n=p.x<a.x-32?0:p.x>a.x+32?2:1
   if(n===z.note)return
   z.notes.push(n);z.note=n;z.bell=s
   if(z.notes.length>12)z.notes.shift()
   sons.play('gem'+[0,2,4][n],.82)
   puff(a.x+(n-1)*53,[179,107,154][n],7,'#f3d9ff',.53)
 }
 function movePlant(a,p,h){
   const z=a.toy,dx=cl(p.x-h.origin.x,-159,159)
   z.drag=true
   if(a.kind===0&&abs(dx-(z.last||0))>34){
     z.last=dx;z.shakes.push({at:s,x:a.x+dx*.5})
     if(z.shakes.length>5)z.shakes.shift()
     sons.play('pea',.72)
   }
   if(a.kind===3)ringBell(a,p)
   if(abs(dx)>15)z.dir=Math.sign(dx)
   z.dx=dx;z.dy=cl(p.y-h.origin.y,-143,120)
 }
 function letGo(a){
   const z=a.toy
   z.up=s
   if(a.kind===0&&!z.shakes.length)z.shakes.push({at:s,x:a.x})
   if(a.kind===1)sons.play('fruit')
   if(a.kind===2){
     for(let i=0;i<3;i++){
       const x=a.x+[-57,0,57][i]
       z.peas.push({x,y:153,vx:(i-1)*180+z.dx*.35,vy:-318-i*53,i,bounces:0})
     }
   }
   if(a.kind===3)sons.play('pollinate',.66)
   if(a.kind===4)sons.play('leaf',.8)
   pick(a)
 }
 function catchPea(p){
   let best,d=60
   for(const a of plots){
     if(!a?.toy)continue
     for(const q of a.toy.peas){
       if(q.when!=null)continue
       const u=dist(q,p)
       if(u<d){best={q,a};d=u}
     }
   }
   if(!best)return false
   const {q,a}=best
   q.when=s;a.toy.caught++
   sons.play('gem'+[0,2,4][a.toy.caught-1]);puff(q.x,q.y,11,'#ebff87',.72)
   lastStop=s
   return true
 }
 function drawPeas(a,z,dt,age){
   // A low bounce gives the child time to catch a pea without holding the
   // whole harvest hostage. Missed peas come to rest, then roll into hiding.
   const goal=a.x+122*z.dir
   for(const q of z.peas){
     if(q.when!=null){
       const f=unit((s-q.when)/.59)
       if(f<1)pic(items[5],blend(q.x,goal,f),blend(q.y,213,f)-sin(PI*f)*62,45-22*f,f*2)
       continue
     }
     if(q.bounces<5){
       q.vy+=798*dt;q.x+=dt*q.vx;q.y+=dt*q.vy
       if(q.x<284||q.x>1290){q.x=cl(q.x,284,1290);q.vx*=-.75}
       if(q.y>=232&&q.vy>0){
         q.vy*=-.73;q.y=232;q.vx*=.71;q.bounces++
         sons.play('pea',.78/(1+q.bounces*.3))
       }
     }
     if(age>5){q.when=s;continue}
     shadow(q.x,257,17+q.y*.025)
     spot(q.x,q.y,43,'#eaff71',.7)
     pic(items[5],q.x,q.y,46,age*4)
     if(!ideas&&selected!==6&&!q.i&&age>1.3)dot(q.x+14,q.y-15,9)
   }
   let f=unit((5.9-age)*3)
   g.save();g.globalAlpha=f
   for(let j=0;j<z.caught;j++)pic(items[5],goal+(j-1)*13,211-abs(j-1)*3,24)
   pic(items[1],goal,232,34)
   g.restore()
 }
 function plantScenes(a,dt){
   const z=a.toy,k=a.kind,x=a.x
   if(!z)return
   const held=z.up==null,age=held?0:s-z.up,time=s-z.start
   if(age>6){a.toy=null;return}
   if(k===0){
     if(held){
       const px=x+z.dx*.57
       spot(px,48,80,'#fff868',.81);sparkle(px,42,19)
     }
     for(const b of z.shakes){
       const u=unit((s-b.at)/1.04)
       if(u===1)continue
       for(let j=0;j<4;j++){
         const px=b.x+sin(11*j+2)*110*u,py=104+141*u*u-(41+9*j)*sin(PI*u)
         pic(items[3],px,py,(26+j*2)*(1-u**6),j+4*u)
       }
     }
   }else if(k===1){
     if(age>1.9)return
     const lift=held?unit((-z.dy+abs(z.dx)*.4)/72):max(unit(-z.dy/73),smooth(age/.28))
     const strength=smooth((1.9-age)/.43)
     g.save();g.globalAlpha=strength
     for(let i=0;i<3;i++){
       const h=[38,54,30][i]*lift
       if(h>1)pic(plant[7],x+76+42*(i-1),225-h*.5-8*lift*sin(time*6+i),h,.21*sin(time*4+i))
     }
     const leaf=art('leaf08')||items[6]
     spot(x+76,193,78,'#ffd880',.24)
     pic(leaf,x+65+lift*21,202-92*lift,min(106,141*leaf.height/leaf.width),-.34+lift*.94)
     g.restore()
   }else if(k===2){
     if(held){
       const u=unit((abs(z.dx)+abs(z.dy))/94)
       const pod=art('pod08')||plant[8]
       spot(x,148,114,'#d9ff60',.4)
       pic(pod,x,156-22*u,min(110,215*pod.height/pod.width),-.3+.48*u)
       for(let j=0;j<3;j++)pic(items[5],x+(j-1)*50,160-12*u-19*abs(j-1)+u*(j+1)*21,34+9*u)
     }else drawPeas(a,z,dt,age)
   }else if(k===3){
     if(age>3.64)return
     const n=z.note,dx=x+(n-1)*53,Y=[179,107,154][n],f=unit((s-z.bell)/.68)
     if(f<1){
       spot(dx,Y,89,'#ffecaf',.89*(1-f))
       g.lineWidth=3;g.strokeStyle='#fffdba';g.save();g.globalAlpha=1-f
       g.beginPath();g.arc(dx,Y,22+f*62,0,TAU);g.stroke();g.restore()
     }
     const arrive=smooth(time/.72),depart=smooth((age-2.37)/1.27)
     const dir=x>800?-1:1,px=blend(x+dir*173,dx+sin(time*5)*32,arrive)+depart*dir*322
     const py=blend(0,Y-36+sin(time*7)*17,arrive)-depart*241
     pic(art('bee')||items[2],px,py,61,.19*sin(time*13),px>dx?1:-1)
   }else if(k===4){
     if(age>3.64)return
     for(let j=0;j<3;j++){
       const u=unit((age-.17*j)/1.65),wind=held?cl(z.dx,-66,66):cl(z.dx,-66,66)*(1-u)
       const x1=cl(x+z.dir*115,356,1128)+z.dir*64*j
       const y1=218+3*sin(time*17+j),returning=unit((age-2.19)/1.45)
       const tx=x1+z.dir*returning*(abs(x-768)>300&&z.dir*(x-768)>0?47:107)
       g.save();g.globalAlpha=1-returning**4
       if(!held)pic(antCrew[j],tx,y1+12,49,.09*sin(time*17+j),z.dir)
       if(u>0||held&&abs(wind)>6){
         let px=blend(x+(j-1)*18+wind,tx,u)+26*sin(u*TAU)
         let py=blend(103,y1-24,u)-(53+11*j)*sin(PI*u)+6*sin(time*12+j)
         const petal=art('petal')||product(4)
         pic(petal,px,py,52,sin(u*TAU)*.8+1.24+.14*sin(time*7+j))
       }
       g.restore()
     }
   }
 }
 // A root is a tree of dated paths. A later watering can bend only the part
 // that is still growing, preserving the exact shape of every older segment.
 function makeRoots(a){
   let u=a.salt*13531+(a.i+4)*231+(a.kind+5)*1531
   const rng=()=>{u=(1664525*u+1013904223)>>>0;return u/4294967296}
   const paths=[],k=a.kind
   function path(line,r,depth,age,end){paths.push({line,r,depth,age,end})}
   const fan=[[0],[-1,-.54,-.12,.31,.8],[-.58,.1,.79],[-.91,-.33,.29,.88],[0]][k]
   const reach=[292,238,274,253,299][k]
   for(let j=0;j<fan.length;j++){
     let f=fan[j],len=reach*(1-.23*abs(f)),w=k===0?8.7:k===1?4.7:5.7
     const phase=rng()*TAU
     const main=[]
     for(let n=0;n<=76;n++){
       const q=n/76
       const steer=60*(a.aim[0]*smooth(q*3.1)+a.aim[1]*smooth((q-.34)*3.1)*.84+a.aim[2]*smooth((q-.68)*3.1)*.66)
       const wave=(sin(14*q+phase)*8+4.4*cos(25*q-phase)+sin(69*q+phase)*1.6)*smooth(q*8)
       const x=cl(steer*(1-.52*abs(f))+wave+f*128*(.52*q+.48*sin(PI*q*.77)),-149,149)
       main.push({x,y:seedY+7+q*len})
     }
     path(main,w,0,0,.92)
     const count=[17,7,9,7,13][k]
     for(let b=0;b<count;b++){
       const q=.055+(.815*(b+rng()*.51)/count),m=main[Math.floor(q*76)]
       const sign=b%2?1:-1
       const l=([119,48,68,57,88][k]*(.58+rng()*.66))*(1-.58*q)
       const h=l*(.43+.75*rng())
       const age=q*.92+.024,limit=min(.998,age+.18+rng()*.22)
       const branch=[]
       const wig=rng()*TAU
       for(let n=0;n<=21;n++){
         const v=n/21
         const x=cl(m.x+sign*l*(v+.095*sin(v*4)+.065*sin(v*8+wig)*v),-165,165)
         const y=min(615,m.y+h*(.38*v+.62*v*v)+5*sin(v*12+wig)*v)
         branch.push({x,y})
       }
       path(branch,w*.43,1,age,limit)
       const twigs=k===0?5:3
       for(let n=0;n<twigs;n++){
         let v=.08+n*.82/twigs+rng()*.08
         const p=branch[Math.floor(21*v)],d=(n%2?1:-1),r=9+rng()*18
         const twig=Array.from({length:7},(_,i)=>{
           const t=i/6
           return {x:cl(p.x+sign*r*t*(.27+.79*d)+sin(t*PI)*3,-172,172),y:min(618,p.y+r*t*(1.1-.46*d))}
         })
         const when=blend(age,limit,v)
         path(twig,1.35,2,when,min(1,when+.109))
       }
     }
   }
   a.branches=paths
 }
 function at(line,f){
   let d=(line.length-1)*unit(f),i=min(line.length-2,Math.floor(d)),u=d-i
   return {x:blend(line[i].x,line[i+1].x,u),y:blend(line[i].y,line[i+1].y,u)}
 }
 function paintBranch(h,b,age){
    const u=unit((age-b.age)/(b.end-b.age))
    if(u<=0)return
    const n=(b.line.length-1)*u,last=Math.ceil(n)
    const points=[]
    for(let i=0;i<last;i++)points.push(b.line[i])
    points.push(at(b.line,u))
    const path=new Path2D()
    for(let side of [1,-1]){
      for(let j=0;j<=last;j++){
        const i=side===1?j:last-j,m=points[i],p=points[max(0,i-1)],q=points[min(last,i+1)]
        const dx=q.x-p.x,dy=q.y-p.y,scale=side*b.r*unit(1.05-.96*i/max(.01,n))*min(1,.34+u*2)/max(.15,hypot(dx,dy))
        path.lineTo(m.x+dy*scale,m.y-dx*scale)
      }
    }
    path.closePath()
    if(b.depth<2){h.lineJoin='round';h.lineWidth=b.depth?2:3.5;h.strokeStyle='#411604d0';h.stroke(path)}
    h.fillStyle=b.depth===0?'#dca258':b.depth===1?'#e4b578':'#edc589';h.fill(path)
    if(b.depth<2){
       h.lineCap='round';h.beginPath()
       points.forEach((v,i)=>h.lineTo(v.x-b.r*.19*(1-i/max(.1,n)),v.y-.8))
       h.strokeStyle='#fff2bc';h.lineWidth=b.depth===0?2.45:1.16;h.stroke()
    }
    if(b.depth===0){
       for(let i=3;i<last-2;i+=3){
         let p=points[i],k=i%2===0?-1:1
         h.strokeStyle='#f9d79c';h.lineWidth=.85;h.beginPath()
         h.moveTo(p.x,p.y);h.quadraticCurveTo(p.x+7*k,p.y-2,p.x+(9+3*sin(i))*k,p.y+5);h.stroke()
       }
    }
 }
 function paintRoots(a){
   const f=a.shown/3
   if(f<=0)return
   if(!a.branches)makeRoots(a)
   const {x}=a
   if(!a.readyTexture)a.readyTexture=layer(368,348)
   if(a.drawn!==a.shown){
     const h=a.readyTexture.getContext('2d')
     h.clearRect(0,0,368,348);h.save();h.translate(184,-286)
     for(let j=2;j>=0;j--)for(let b of a.branches)if(b.depth===j)paintBranch(h,b,f)
     if(a.kind===2){
       for(let b of a.branches.filter(b=>b.depth===1)){
         if(f>blend(b.age,b.end,.62)&&b.line[13].x>0){
            let p=b.line[11]
            h.fillStyle='#ffcb95';h.beginPath();h.arc(p.x,p.y,3.8,0,TAU);h.fill()
            h.fillStyle='#fff8c4';h.beginPath();h.arc(p.x-1,p.y-1,1.6,0,TAU);h.fill()
         }
       }
     }
     h.restore();a.drawn=a.shown
   }
   g.drawImage(a.readyTexture,x-184,286)
   const q=s-a.rootTime
   for(let b of a.branches){
     if(b.depth)continue
     const tip=unit(f/b.end),v=at(b.line,tip)
     if(a.shown<a.stage){
       spot(x+v.x,v.y,27,'#ffb634',.54)
       sparkle(x+v.x,v.y,7+3*sin(s*9))
     }
     if(q<2.1&&q>=0){
        for(let i=0;i<3;i++){
          const z=(q-i*.2)/1.36
          if(z>1||z<0)continue
          const p=at(b.line,tip*(1-z))
          spot(x+p.x,p.y,23,'#2edefa',.84);drop(x+p.x,p.y,5.6)
        }
     }
   }
 }
 function stagePicture(img,x,y,h,strength,tilt,offset=0){
    if(strength<.005||h<2)return
    g.save();g.globalAlpha=strength;g.translate(x,y);g.rotate(tilt)
    pic(img,offset*h,-h*.5,h);g.restore()
 }
 // Cada gota s'omple al regar. Només s'il·lumina la següent.
 function drops(a){
    const y=330
    g.save()
    g.beginPath();g.roundRect(a.x+18,y-32,143,64,32)
    g.fillStyle='#192137d9';g.fill();g.strokeStyle='#ebb16c';g.lineWidth=2;g.stroke()
    for(let i=0;i<3;i++){
       const x=a.x+47+43*i
       if(i===a.stage)spot(x,y,36,'#49faff',.64)
       const f=i===a.stage-1?unit((s-a.rain)/.52):1
       g.globalAlpha=i<a.stage?1:i===a.stage?.75:.26
       drop(x,y+(i===a.stage?sin(4*s)*3:0),i<a.stage?17+6*sin(PI*f):15)
       g.globalAlpha=1
       if(i===a.stage)dot(x+12,y-17,9)
    }
    g.restore()
 }
 function vegetation(a){
   const {x,kind:k,shown:q}=a
   let f=unit((s-a.since)/.44)
   const under=seedY-(1-f)**2*95
   const z=a.toy,dt=z&&z.up!=null?s-z.up:0
   const tilt=z&&[0,3,4].includes(k)?z.dx*(k===0?.0032:.0017)*cos(16*dt)*Math.exp(-5*dt):0
   const sway=tilt+.022*sin(s*2.7+a.i*2)+.085*sin((s-a.harvest)*13)*unit(1-(s-a.harvest)/1.2)
   let r=unit((q-.12)*2.65)
   if(q>0){
     g.save()
     const h=54*r
     g.strokeStyle='#41290e';g.lineCap='round';g.lineWidth=12;g.beginPath();g.moveTo(x,seedY)
     g.quadraticCurveTo(x-15,seedY-h*.53,x,seedY-h);g.stroke()
     g.strokeStyle='#99c445';g.lineWidth=8;g.stroke()
     g.strokeStyle='#e6fa7d';g.lineWidth=2;g.stroke();g.restore()
   }
   if(a.rain>s-2.8){
     const v=unit((s-a.rain-.23)/2.56)
     spot(x,soil+54+156*v,128+50*v,'#111f31',sin(v*PI)*.57)
   }
   paintRoots(a)
   const sz=([54,45,49,47,45][k])*(1-.49*unit(q))+4*sin(PI*f)
   spot(x,under,69,'#ffb343',.36)
   if(q>.18){
     g.beginPath();g.moveTo(x,seedY-3);g.lineTo(x,seedY+11)
     g.lineWidth=10;g.strokeStyle='#cfa353';g.stroke()
     g.lineWidth=3.5;g.strokeStyle='#ffe0a6';g.stroke()
   }
   if(q<1.6){
    g.save();g.globalAlpha=1-smooth((q-.56)/1.04)
    pic(grain(k),x,under,sz,.21+.22*sin(f*PI)+q*.32)
    g.restore()
   }
   if(k===0&&q>.18&&q<1.12){
     g.strokeStyle='#5e4219';g.lineWidth=2.2;g.beginPath();g.moveTo(x-11,under+6);g.lineTo(x,under+2);g.lineTo(x+2,under+7);g.lineTo(x+14,under+2);g.stroke()
   }
   const rest=s-a.harvest
   const spr=smooth((q-.49)/.49),leaf=smooth((q-1.11)/.66)
   // Replace the painted pod while the moving pod is open.
   const openPod=k===2&&z&&dt<.28
   const ripe=openPod?0:smooth((q-2.28)/.67)*(k===0?1:1-smooth(rest/.28)+smooth((rest-2.9)/1.1))
   const grow=unit((q-1.25)/1.2),plantH=[229,184,212,214,220][k]
   stagePicture(items[6],x,soil+4,spr*81,1-leaf,sway)
   stagePicture(k<3?plant[k]:art('bud'+k),x,soil+4,blend(87,plantH*.83,grow),leaf*(1-ripe),sway,k===2?.06:0)
   stagePicture(k<3?plant[3+k]:art('plant'+k),x,soil+4,plantH*(.82+.18*ripe),ripe,sway,k===2?.059:0)
   if(a.shown<a.stage&&q>.1)spot(x,soil,59,'#ddff86',.28)
   if(!ideas&&selected!==6&&(a.stage<3||q<3))drops(a)
   if(readyPlot(a)&&!ideas&&selected!==6){
     if(!a.picked&&hand?.a!==a){const p=ripeSpot(a);dot(p.x,p.y,12)}
     else if(s-a.harvest>4.1)sparkle(x+42,118,10+6*sin(4*s))
     if(manual&&selected>=0&&selected<5&&a.picked)dot(x,soil,12)
     if(!hand&&selected!==6&&s-a.rootTime>2.6&&s-a.glint>1.8){
        const p=at(a.branches[0].line,.85)
        if((s+a.i*1.3)%6<2.4)drop(x+p.x,p.y+5*sin(s*3),10)
     }
     if(s-a.glint<1.6)spot(x,soil-92,163,'#fff78a',.28*unit(1-(s-a.glint)/1.6))
     if(s-a.rootTime>1.3&&s-a.rootTime<2.4)spot(x,soil-76,161,'#c7ffdf',.57*sin(PI*(s-a.rootTime-1.3)/1.1))
   }
 }
 function pathLine(pts,done,tail=0){
   if(pts.length<2)return
   const m=pts.length-1,t=min(done,1),k=at(pts,tail)
   g.save();g.lineJoin=g.lineCap='round'
   g.beginPath();g.moveTo(k.x,k.y)
   for(let j=Math.floor(tail*m)+1;j<t*m;j++)g.lineTo(pts[j].x,pts[j].y)
   const p=at(pts,t);g.lineTo(p.x,p.y)
   for(let [w,col] of [[44,'#3416068c'],[37,'#1c130cbd'],[28,'#065e77'],[22,'#17a7b2'],[12,'#50ddea']]){
     g.lineWidth=w;g.strokeStyle=col;g.stroke()
   }
   for(let j=0;j<12;j++){
     let f=((j+s*2.7)/12)%1
     if(f<tail||f>t)continue
     const b=at(pts,f),c=at(pts,max(tail,f-.028))
     g.lineWidth=3.9;g.strokeStyle='#e7ffffb8';g.beginPath();g.moveTo(c.x,c.y+sin(j)*5);g.lineTo(b.x,b.y+cos(j)*6);g.stroke()
     sparkle(b.x+8*sin(j),b.y+9*cos(j),4.8)
   }
   g.restore();spot(p.x,p.y,42,'#15e6ff',.62);drop(p.x,p.y,13)
 }
 function rain(a){
   const u=s-a.at,x=a.x
   if(a.trace){
     const z=unit(u/.86),end=unit((u-.92)/1.1)
     if(end<1)pathLine(a.trace,z,end)
     if(u>.86&&!a.landed){
       a.landed=true;sons.play('bubble')
       let p=a.trace.at(-1);puff(p.x,p.y,13,'#abf7ff',.8)
       const target=plots[a.i]
       if(target&&target.shown>0)target.rootTime=s
     }
     return
   }
   let k=smooth(u/.15)*(1-smooth((u-.92)/.27))
   if(k>0){
      const offset=x>1000?-1:1
      g.save();g.globalAlpha=k
      pic(items[0],x+137*offset,146,97,-.68*offset,offset)
      g.restore()
   }
   for(let j=0;j<26;j++){
     const v=(u-j*.031-.06)/.64
     if(v<0||v>1)continue
     const dx=(x>1000?-1:1)*((46-78*v)+30*v*v)+sin(j*3.68)*v*59
     drop(x+dx,166+134*v*v,4+1.6*sin(j))
   }
   if(u>.67&&!a.landed){a.landed=true;puff(x,soil,12,'#c4faff',.6)}
 }
 function shaft(){
   let x=133
   g.save()
   const h=g.createLinearGradient(x-58,0,x+58,0)
   for(let [a,c] of [[0,'#c8783344'],[.11,'#1c0c06bb'],[.4,'#482413a0'],[.78,'#301209bd'],[1,'#d9873433']])h.addColorStop(a,c)
   g.fillStyle=h;g.beginPath();g.roundRect(x-54,soil-5,108,344,30);g.fill()
   for(let m of [-1,1]){
     g.lineCap='round'
     g.beginPath();g.moveTo(x+m*34,soil-49);g.lineTo(x+m*34,600)
     g.lineWidth=4;g.strokeStyle='#7d4117';g.stroke()
     g.lineWidth=2;g.strokeStyle='#e7ae5e';g.stroke()
   }
   for(let j=0;j<4;j++)sparkle(x+32*cos(s+j),319+((s*49+j*61)%241),4+3*sin(j+s*4))
   g.restore()
   g.save();g.lineCap='round'
   for(let [width,colour] of [[11,'#4e210a'],[7,'#ad6324'],[2,'#f8ba53']]){
      g.beginPath();g.moveTo(81,267);g.lineTo(81,152);g.quadraticCurveTo(133,128,185,152);g.lineTo(185,267)
      g.strokeStyle=colour;g.lineWidth=width;g.stroke()
   }
   for(let side of [-1,1]){
     g.strokeStyle='#ffcd75';g.lineWidth=3;g.beginPath();g.moveTo(x+side*34,150);g.lineTo(x+side*34,220);g.stroke()
     pic(moliArt[1],x+side*34,147,36,side*sin(s)*.22)
   }
   g.restore()
 }
 function kitchen(){
   let first=prizes[0],t=first?s-first.at:-1
   const down=first?(smooth((t-1.42)/1.07)-smooth((t-3.1)/.92)):0
   let y=235+down*342,x=133
   spot(x,y,98,'#ffc450',.36)
   if(first){
     let k=first.kind,h=first.x
     if(k===0&&t<2.1){
       let u=unit(t/1.26),px=h+73*cos(PI*u)-346*unit(t-.86),py=91-39*sin(PI*u)+31*sin(s*9)
       pic(items[2],px,py,72,.19*sin(9*s),1)
     }
     if(t>=1.23&&t<2.77){
       const img=product(k)
       for(let j=0;j<(k===1||k>=3?1:3);j++)pic(img,x+[-20,0,20][j]*(k===1||k>=3?0:1),y-23-(j===1?6:1),k===1||k>=3?64:26,.26*j)
     }
   }
   pic(items[1],x,y,58)
   if(first){
     const n=first.kind===1||first.kind>=3?1:3
     for(let j=0;j<n;j++){
       const k=first.kind,u=unit((t-j*.104)/(n===1?1.23:1.04))
       if(u>=1||t<j*.104)continue
       const x=blend(first.x+(k===1?-31:19),133+(n===1?0:(j-1)*23),u),y=blend([122,180,158,115,93][k],215,u)-(94+j*11)*4*u*(1-u)
       const img=product(k)
       pic(img,x,y,(k===1||k>=3?68:34)*(1-.16*u),u*TAU*(j%2===0?1:-1))
     }
     if(t>1.22&&!first.caught){first.caught=true;sons.play('pop');puff(x,y-15,11,'#fff6b0',.46)}
     if(t>=2.55&&!first.delivered){
       first.delivered=true;sons.play('chime',.7);puff(180,580,19)
       walkTo=347;lastStop=s
       if(finds.every(Boolean)&&prizes.length===1&&partyAt<0)partyAt=s+.52
     }
     if(t>=4.1){prizes.shift();if(prizes.length){prizes[0].at=s;sons.play(['pollinate','fruit','pea','chime','pollinate'][prizes[0].kind])}}
   }
   pic(items[8],242,soil-48,103,.063*sin(s*3),-1)
   if(!ideas&&selected!==6&&finds.every(Boolean)&&s-partyAt>6.1)dot(164,663,10)
 }
 function showCrew(dt){
    const time=s-partyAt,picnic=partyAt>0&&time>=0&&time<7.2
    const to=picnic?862:walkTo
    const before=foxX,delta=cl(to-foxX,-dt*336,dt*336)
    foxX+=delta
    const hmove=delta
    heroX=foxX+104
    const speed=sin(s*16),running=abs(delta)>1,roll=abs(hmove)>1
    const jump=picnic?max(0,sin(time*4))*35:sin(PI*unit((s-lastStop)/.56))*30
    spot(foxX,688,157,'#ffc04c',.35);spot(heroX,683,116,'#ffb44c',.26)
    shadow(foxX,floorY,41);shadow(heroX,floorY,38)
    const facing=running?Math.sign(foxX-before):heroX>foxX?1:-1
    const sprout=plots.find(a=>a&&a.stage>a.shown)
    const glance=focus?.x??sprout?.x
    if(!running&&!picnic&&(ideas||glance!=null)){
       const side=glance!=null?(glance>=foxX?-1:1):cos(s)>0?1:-1
       pic(art(focus?.train?'catch':'listen'),foxX,floorY-46-jump,96,.058*sin(4*s),side)
       if(glance!=null)sparkle(foxX-41*side,658-jump,6+3*sin(6*s))
    }
    else pic(castPic[running?(speed>0?7:8):jump>6?8:6],foxX,floorY-40-jump-(running?5*abs(speed):1.6*sin(s*4)),running?73:84,.025*cos(6*s),facing)
    pic(castPic[roll?(speed>0?1:2):jump>9?4:0],heroX,floorY-57-jump*.81-(roll?abs(speed)*4:sin(s*4)),120,.02*cos(4*s),roll?Math.sign(hmove):-facing)
    for(let i=0;i<4;i++){
      const a=s*(.39+i*.024)+i*1.65
      let x=749+527*sin(a),h=44
      const dir=cos(a)>0?1:-1,run=sin(s*16+i)
      if(picnic){x=607+i*62}
      else if(abs(x-heroX)<45||abs(x-foxX)<47)continue
      const y=743-4*abs(run)-(picnic?21*max(0,sin(s*8+i)):0)
      shadow(x,745,21)
      pic(antCrew[i],x,y-h*.5,h,run*.093,dir)
      if(finds[i%3]&&!picnic&&i<3){
        pic(i===0?items[3]:i===1?plant[7]:items[5],x+4*dir,y-52,i===1?30:20,run*.13)
      }
    }
    if(picnic){
      if(!celebrated){celebrated=true;sons.play('orchard');puff(765,638,43,'#fff9b7',1.55)}
      pic(nouPic[10],702,705,99)
      for(let j=0;j<3;j++)pic([items[3],plant[7],items[5]][j],659+j*45,693,j===1?33:22)
      for(let i=0;i<24;i++){
        const x=766+462*cos(2.4*i+time*.41),y=585+62*sin(3*i+time)
        sparkle(x,y,6+5*sin(5*s+i),'#fff3a1')
      }
    }
 }
 let celebrated=false
 function feast(){partyAt=s+.05;celebrated=false;walkTo=853}
 // The hand and lens share the same world transformation. The glass samples the live
 // frame at native resolution. It does not create another game simulation.
 const glass=layer(344,344),gc=glass.getContext('2d')
 function rim(small=false){
    g.save();g.lineCap='round'
    for(let [w,c] of [[64,'#3b160a'],[55,'#a04911'],[29,'#c36a2d'],[8,'#ffb261']]){
       g.strokeStyle=c;g.lineWidth=w;g.beginPath()
       g.moveTo(98,98);g.lineTo(198,198);g.stroke()
    }
    for(let i=0;i<3;i++){
       g.strokeStyle=i===1?'#ffe991':'#974915';g.lineWidth=9
       g.beginPath();g.moveTo(113+i*6,151+i*6);g.lineTo(151+i*6,113+i*6);g.stroke()
    }
    if(small){
       g.fillStyle='#72c7db';g.beginPath();g.arc(0,0,139,0,TAU);g.fill()
    }
    const l=g.createLinearGradient(-84,-134,118,160)
    for(let [i,c] of [[0,'#ffcf6e'],[.16,'#fff6b8'],[.25,'#d88317'],[.5,'#82410f'],[.76,'#ffc549'],[.82,'#fff1a1'],[1,'#ae570d']])l.addColorStop(i,c)
    for(let [r,c,w] of [[140,'#4e210b',small?42:19],[140,l,small?34:14],[132,'#ffecb3',3]]){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
    }
    g.strokeStyle='#ffffffb8';g.lineWidth=small?19:7;g.beginPath();g.arc(0,0,116,3.54,4.52);g.stroke()
    g.restore()
 }
 function inspect(p){
    lensMoved=true; lens={x:cl(p.x,70,1466),y:cl(p.y,85,720)}
    let i=col(p.x),a=plots[i]
    if(a?.shown>0&&p.y>300&&s-a.rootTime>2.2)drink(a)
    for(let [x,y] of neighbours){
       if(abs(x-p.x)<60&&abs(y-p.y)<52&&s-foundAt>1){foundAt=s;sons.play('chime',.56)}
    }
 }
 const neighbours=[[507,466],[696,520],[1222,548]]
 function magnify(){
    for(let [i,[x,y]] of neighbours.entries()){
       if(dist(lens,{x,y})>65)sparkle(x,y,8+4*sin(3*s+i))
    }
    const {x,y}=lens,lx=cl(x,154,1382),ly=cl(y-116,155,587)
    gc.save();gc.clearRect(0,0,344,344);gc.translate(172,172);gc.scale(2.17,2.17);gc.translate(-x,-y)
    gc.drawImage(canvas,0,0)
    for(let [i,[tx,ty]] of neighbours.entries()){
       if(abs(tx-x)>102||abs(ty-y)>99)continue
       const img=[nouPic[2],antCrew[2],nouPic[0]][i]
       const k=[43,36,32][i]/img.height
       gc.save();gc.translate(tx,ty)
       gc.fillStyle='#3e1a09ac';gc.beginPath();gc.ellipse(0,0,32,25,0,0,TAU);gc.fill()
       gc.translate(0,-5*sin(PI*unit((s-foundAt)/.54)))
       gc.rotate(.11*sin(6*s));gc.drawImage(img,-img.width*k/2,-img.height*k/2,img.width*k,img.height*k)
       gc.restore()
    }
    gc.restore()
    g.save();g.translate(lx,ly)
    g.save();g.beginPath();g.arc(0,0,140,0,TAU);g.clip();g.drawImage(glass,-172,-172)
    let tint=g.createRadialGradient(0,0,65,0,0,150)
    tint.addColorStop(0,'#fff39c08');tint.addColorStop(.79,'#58bdff19');tint.addColorStop(1,'#b4ffff8c')
    g.fillStyle=tint;g.fillRect(-155,-155,310,310);g.restore()
    if(lx>1260)g.scale(-1,1)
    rim();g.restore()
 }
 // Les cinc idees d'en Rosset. El mateix dibuix acompanya la collita fins al mirador.
 function ideaBasket(){
    const basket=art('idea')||items[1],x=1403,y=256,h=min(138,183*basket.height/basket.width)
    shadow(x,y+3,88);spot(x,192,114,'#ffd659',.49+.12*sin(s*3))
    for(let i=0;i<3;i++){
      const a=s*1.6+i*TAU/3
      sparkle(x+77*cos(a),181+52*sin(a),6+3*sin(a*3))
    }
    pic(basket,x,y-h/2,h)
    if(!ideas)dot(x+56,157)
    else{
      g.save();g.fillStyle='#4e2118';g.strokeStyle='#ffeca3';g.lineWidth=3.5
      g.beginPath();g.arc(x+56,157,25,0,TAU);g.fill();g.stroke()
      g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x+47,148);g.lineTo(x+65,166);g.moveTo(x+47,166);g.lineTo(x+65,148);g.stroke();g.restore()
    }
 }
 function dreamScene(k,age){
    if(k===0){
      g.save();g.translate(0,-14);g.rotate(age*.48)
      g.strokeStyle='#f9b851';g.lineWidth=7;g.beginPath();g.arc(0,0,86,0,TAU);g.stroke()
      for(let j=0;j<6;j++){
        const angle=TAU*j/6,px=cos(angle)*86,py=sin(angle)*86
        g.beginPath();g.moveTo(0,0);g.lineTo(px,py);g.lineWidth=4;g.stroke()
        pic(art('nut'),px,py,22,-age*.48)
      }
      pic(art('flower0'),0,0,111)
      g.restore()
      pic(art('firefly'),83*cos(age),-60+33*sin(2*age),43)
    }else if(k===1){
      pic(art('leaf08'),-2,24,139,-.62)
      pic(art('flower1'),-10,-9,131,.14*sin(2*age))
      pic(art('lady'),87*sin(age*1.1),-67+6*sin(6*age),62,.16*sin(4*age))
    }else if(k===4){
      for(let j=0;j<3;j++){
        g.strokeStyle=['#a2edfc','#fefeff','#3dbddd'][j];g.lineWidth=3;g.beginPath()
        for(let x=-113;x<=113;x+=3)g.lineTo(x,43+6*j+3*sin(x*.047+age*3+j))
        g.stroke()
      }
      g.save();g.translate(17*sin(1.7*age),30+3*cos(age*3));g.rotate(.052*sin(age*3))
      g.strokeStyle='#703f15';g.lineWidth=5
      g.beginPath();g.moveTo(-26,-99);g.lineTo(-26,0);g.stroke()
      pic(art('sail')||product(4),5,-59,77,-.018*sin(3*age))
      pic(art('nut')||leafBoat,0,0,67);g.restore()
    }else if(k===3){
      for(let j=0;j<3;j++){
        const x=69*(j-1),y=j===1?-31:5,u=age*3.1-j*1.23,v=max(0,sin(u))
        g.strokeStyle='#98cc5a';g.lineWidth=4;g.beginPath();g.moveTo(x,-113);g.quadraticCurveTo(x+22,-84,x,y-23);g.stroke()
        spot(x,y+9,66,'#feef93',.15+.79*v)
        pic(product(k),x,y,69+7*v,.36*sin(u))
        sparkle(x,y+35,5+8*v)
      }
      pic(glowworm,85*sin(age*2),49+14*sin(age*4),50,.15*sin(age*4),cos(age*2)>0?1:-1)
    }else{
      for(let j=0;j<3;j++)pic(mushroom,81*(j-1),j===1?10:29,76+6*sin(8*age+j),.27*(j-1))
      const u=(age*1.7)%4,p=u<2?u:4-u
      pic(items[5],81*(p-1),-26-18*(1-abs(p-1))-69*abs(sin(PI*p)),44,age*4)
    }
 }
 function drawDream(i){
   const d=ideas[i],x=dreamX[i],y=444,r=126,age=s-ideas.since
   const focus=hand?.type==='dream'&&hand.i===i
   g.save();g.translate(x,y)
   const scale=(.87+.13*smooth(age/.28))*(focus?1.035:1)
   g.scale(scale,scale)
   const halo=g.createRadialGradient(-42,-40,4,0,0,r)
   halo.addColorStop(0,['#ceffff','#354a98','#7c4c9c','#fffacd','#ffe7db'][i])
   halo.addColorStop(.85,['#61d5df','#2f1e68','#482c66','#fbad55','#cd3649'][i])
   halo.addColorStop(1,['#339092','#1b0e47','#311a4a','#a76032','#951f35'][i])
   spot(0,0,189,'#fff09c',.76)
   g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=halo;g.fill()
   for(const [w,c] of [[15,'#803415'],[10,'#ed9f37'],[5,'#fff5b4']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   g.save();g.clip();dreamScene(d.k,age);g.restore()
   g.save();g.translate(-87,-96)
   g.fillStyle='#fff7da';g.strokeStyle='#cf893d';g.lineWidth=4
   g.beginPath();g.arc(0,0,47,0,TAU);g.fill();g.stroke()
   pic(art('flower'+d.k),0,1,d.k===2?40:65)
   g.restore()
   if(d.done)sparkle(88,-117,21,'#ffec6e')
   const go=goal(d)
   g.fillStyle='#481c10';g.strokeStyle='#ffe3a2';g.lineWidth=3
   g.beginPath();g.roundRect(-123,72,246,89,29);g.fill();g.stroke()
   g.textAlign='center';g.fillStyle='#fff6d8'
   g.font='900 23px "Trebuchet MS",system-ui,sans-serif';g.fillText(d.name,0,102)
   g.fillStyle='#ffe470';g.font='900 21px "Trebuchet MS",system-ui,sans-serif';g.fillText(go,10,140)
   if(d.boxtop)pic(art('box'+d.k),-72,130,38)
   else if(d.done)pic(art('flower'+d.k),-70,130,39)
   else if(enabled(d.k))pic(grain(d.k),-67,130,37,.24)
   else{
      g.save();g.translate(-62,131);g.rotate(-.63);g.lineCap='round';g.strokeStyle='#ffefb8';g.lineWidth=2.2
      g.beginPath();g.moveTo(0,-5);g.lineTo(0,17);g.stroke();pic(items[3],0,18,14,.12)
      g.strokeStyle='#fffbe6'
      for(let j=-5;j<=5;j++){
        const a=j*.275;g.beginPath();g.moveTo(0,-4);g.lineTo(sin(a)*19,-4-20*cos(a));g.stroke()
      }
      g.restore()
   }
   dot(88,131,12);g.restore()
 }
 function showIdeas(){
   if(!ideas)return
   for(let j=0;j<3;j++){
     g.save();g.fillStyle='#fff2ca';g.strokeStyle='#f3b35a';g.lineWidth=2
     g.beginPath();g.arc(foxX+9+(j+1)*10,638-17*j+3*sin(s*6),5+3*j,0,TAU);g.fill();g.stroke();g.restore()
   }
   for(let i=0;i<dreams.length;i++)drawDream(i)
 }
 function toggleDream(){
   wish=null
   if(ideas){ideas=null;sons.play('burrow',.55);return}
   ideas=dreams.map(d=>({...d,done:exchange.has?.(d.at,d.k),boxtop:boxes.some(b=>b.kind===d.k)}))
   ideas.since=s
   if(selected===6)selectNext()
   walkTo=726;lastStop=s;sons.play('fox');sons.play('chime',.7)
 }
 function goal(d){return d.boxtop?'AL TREN':d.done?'JUGA':enabled(d.k)?'SEMBRA':'VOLA'}
 function suggest(i){
   const d=ideas[i];ideas=null
   if(!d)return
   if(d.boxtop){travel('train');return}
   if(d.done){visit(d.room);return}
   if(!enabled(d.k)){frameElement.dataset.desig=String(d.k);travel('flight');return}
   choose(d.k,dreamX[i])
   sons.play('leaf');puff(tools[selected],778,12,'#fff5b9')
 }
 function ideaGlow(){
   if(!wish||hand||ideas||selected!==wish.k)return
   const age=s-wish.start
   if(age<0)return
   if(age>6){wish=null;return}
   const x=tools[wish.k],u=smooth(age/1.05)
   const glow=.5+.3*cos(age*5)
   spot(x,794,102,'#ffef7a',glow)
   if(u<1)pic(grain(wish.k),blend(wish.from,x,u),blend(wish.fromY??428,790,u)-104*sin(PI*u),68-26*u,.3+u*5)
   else{
     for(let j=0;j<6;j++){
       const a=j*TAU/6+age
       sparkle(x+64*cos(a),794+58*sin(a),5+10*glow)
     }
   }
 }
 function controls(){
    for(let i=0;i<tools.length;i++){
       if(!enabled(i))continue
       const x=tools[i],y=797,sel=selected===i
       g.save()
       g.translate(x,y)
       const grad=g.createLinearGradient(0,-54,0,55)
       grad.addColorStop(0,sel?'#fffbd9':'#8a4923')
       grad.addColorStop(.75,sel?'#ffd03d':'#422109')
       grad.addColorStop(1,sel?'#e79227':'#2e160b')
       g.beginPath();g.roundRect(-59,-51,118,107,29);g.fillStyle=grad
       g.shadowBlur=sel?14:7;g.shadowColor=sel?'#ffd150':'#210d09';g.fill()
       g.shadowBlur=0;g.strokeStyle=sel?'#ffffdd':'#efbc6a';g.lineWidth=sel?4:2.5;g.stroke()
       g.shadowBlur=5;g.shadowColor='#43230a99';g.shadowOffsetY=3
       if(i<5){
          pic(i<3?plant[i+6]:art('flower'+i),-9,-13,[66,63,51,60,61][i],i===2?-.1:0)
          pic(grain(i),32,4,i===2?28:31,.17)
       }else if(i===5)pic(items[0],0,-10,62,-.09)
       else {g.save();g.translate(-10,-19);g.scale(.195,.195);rim(true);g.restore()}
       g.shadowBlur=0;g.shadowOffsetY=0
       g.textAlign='center';g.fillStyle=sel?'#5c240b':'#fff4c8'
       g.font='900 18px "Trebuchet MS",system-ui,sans-serif';g.fillText(labels[i],0,43,109)
       g.restore()
    }
    if(selected===6&&!ideas&&!hand)dot(698,761,10)
    if(!ideas&&!hand&&sowing()&&pendingSeed===selected){
      // Si encara no hi cap, la llavor espera a la safata. Quan hi cap
      // el mateix dibuix assenyala la terra, sense tapar el punt blanc.
      const i=vacant()
      if(i<0)sparkle(tools[selected]+46,749,13+2*sin(3*s))
      else{
        const x=gardenX[i]-48
        spot(x,soil,45,'#ffd44b',.72)
        pic(grain(selected),x,soil-5,43,-.25)
      }
    }
    if(hand?.draw){
       if(hand.type==='stream'){pathLine(hand.points,1);return}
       let k=hand.tool
       if(k>=0&&k<6){
         spot(hand.x,hand.y,77,'#fff176',.46)
         if(k<5)pic(grain(k),hand.x,hand.y-22,74,.19)
         else{pic(items[0],cl(hand.x+72,112,1424),hand.y-85,111,-.57);drop(hand.x,hand.y,16)}
       }
    }
 }
 // Autonomia. Una sola pista, sense avançar el joc per ella.
 let misses=0,focus=null,urgent=false,fromPond=false,lensMoved=false
 function resetCoach(){
   coach=s;focus=null;misses=0;urgent=fromPond=false
 }
 function help(repeat=true){
   if(!active||hand||!playing||visiting)return
   const other=repeat&&urgent&&focus&&!focus.alt
   urgent=true;focus=nextHint(!!other);coach=s-7
   lastStop=s;sons.play('fox',.65)
 }
 function miss(pond=false){
   fromPond=pond
   if(++misses>=2)help(false)
   else{coach=min(coach,s-3);focus=null}
 }
 function nextHint(other=false){
   const alt=h=>({...h,alt:true})
   if(ideas){
     const n=ideas.findIndex(d=>d.boxtop)
     const first=n<0?ideas.findIndex(d=>enabled(d.k)&&!d.done):n
     const i=first<0?2:first
     return other?alt({x:dreamX[(i+1)%ideas.length]+88,y:575,msg:'TRIA UNA IDEA'}):{x:dreamX[i]+88,y:575,msg:'TRIA UNA IDEA'}
   }
   if(selected===6){
     if(lensMoved&&!other)return {x:653,y:797,msg:'DESA LA LUPA'}
     const [x,y]=neighbours[other?1:0]
     return {x,y,start:[lens.x,lens.y],msg:'MOU LA LUPA',alt:other}
   }
   const i=vacant()
   const plantHere=k=>({x:gardenX[i],y:soil,msg:'TOCA LA TERRA'})
   const festa={x:116,y:142,msg:'ANEM A LA FESTA!'}
   const fullHarvest=()=>[2,3,3,2,1].every((at,k)=>exchange.has(at,k))
   if(i>=0&&sowing())return plantHere(selected)
   // Si l’hort és ple, primer cal acabar un cultiu. Prioritzam la
   // darrera parcel·la regada i, si no en tenim cap, la més avançada.
   const todo=plots.filter(a=>a&&!a.picked).sort((a,b)=>b.stage-a.stage)
   const ripe=todo.find(a=>a.i===taskPlot&&readyPlot(a))||todo.find(readyPlot)
   const train={x:1110,y:790,msg:'TOCA EL TREN',train:true}
   const basket={x:1403,y:198,msg:'TOCA EL CISTELL'}
   const trainFirst=boxes.length>0&&taskPlot<0&&pendingSeed<0&&!fromPond
   if(trainFirst&&!other)return train
   const recent=todo.find(p=>p.i===taskPlot&&p.stage<3)
   if(recent&&ripe&&!other&&!fromPond)return {x:recent.x+59+43*recent.stage,y:313,plot:recent.i,msg:'TOCA LA GOTA'}
   if(ripe&&!fromPond){
      if(other&&!trainFirst){
         const another=todo.find(a=>a!==ripe&&readyPlot(a))
         if(another)return alt({...ripeSpot(another),plot:another.i,msg:'TOCA LA PLANTA'})
         if(boxes.length&&pendingSeed<0)return alt(train)
      }
      return {...ripeSpot(ripe),plot:ripe.i,msg:'TOCA LA PLANTA',alt:other}
   }
   const a=todo.find(a=>a.i===taskPlot&&a.stage<3)||todo.find(a=>a.stage<3)
   if(a){
     if(!trainFirst&&fromPond!==other)return {x:a.x+53,y:327,start:[1422,693],water:true,plot:a.i,msg:'FES UN CANAL',alt:other}
     return {x:a.x+59+43*a.stage,y:313,plot:a.i,msg:'TOCA LA GOTA',alt:other}
   }
   if(ripe)return {...ripeSpot(ripe),plot:ripe.i,msg:'TOCA LA PLANTA'}
   if(todo.length)return {x:todo[0].x,watch:true}
   if(boxes.length)return other?alt(basket):train
   if(invited&&!festaSeen&&fullHarvest()&&!other)return festa
   if(i>=0&&selected>=0&&selected<5){
     if(!other)return {x:tools[selected],y:797,msg:'TRIA UNA LLAVOR'}
     if(!plots[i])return alt({x:gardenX[i],y:soil,msg:'TOCA LA TERRA'})
   }
   if(i>=0&&selected===5&&!other)return {x:tools[lastKind],y:781,msg:'TRIA UNA LLAVOR'}
   return other?alt(basket):basket
 }
 function guideFox(){
   if(hand||s-coach<4||(partyAt>0&&s-partyAt>=0&&s-partyAt<7.2&&!urgent)){focus=null;return}
   if(!focus)focus=nextHint()
 }
 function demo(){
   if(!focus||hand||focus.watch)return
   const age=s-coach,{x,y,start,msg,seed,water}=focus
   const [fromX,fromY]=start||[x,y],sig=age-4
   const v=smooth(sig/1.94)
   if(v<1){
      for(let j=0;j<7;j++){
         const u=v-.034*j
         if(u<=0)continue
         const X=blend(foxX,fromX,u),Y=blend(667,fromY,u)-78*sin(u*PI)
         spot(X,Y,21,'#ffd965',.4)
         sparkle(X,Y,11-j)
      }
   }
   const t=age-7
   if(sig>=1.8&&(age<7||t>=2.8)){
      g.save();g.strokeStyle='#ffdf86';g.lineWidth=4
      g.beginPath();g.arc(x,y,32+6*sin(5*s),0,TAU);g.stroke()
      g.restore()
   }
   if(age<7)return
   if(t<2.8){
      const u=smooth((t-.36)/1.92),lift=water?95:0
      const ax=blend(fromX,x,u),ay=blend(fromY,y,u)-lift*sin(u*PI)
      if(start){
        for(let i=1;i<20;i++){
          const a=i/20
          sparkle(blend(fromX,x,a),blend(fromY,y,a)-lift*sin(a*PI),a<=u?7:4)
        }
        if(seed!=null)pic(grain(seed),ax,ay,53,-.26+u*.53)
        if(water)drop(ax,ay,22)
      }
      const press=start?sin(u*PI):max(0,sin(t*4.5))
      ditPista(ax,ay,press,ax>1190?-1:1)
   }
   if(urgent||age>11){
      g.save()
      g.font='900 30px "Trebuchet MS",system-ui,sans-serif'
      const w=g.measureText(msg).width+61,ty=ideas?199:569
      let tx=ideas?768:cl(foxX,w/2+68,W-68-w/2)
      // La frase no ha de tapar el trajecte que mostra el dit.
      if(start){
         const pathX=blend(fromX,x,water?.19:unit((fromY-ty)/(fromY-y||1)))
         const margin=w/2+81
         if(abs(tx-pathX)<margin)tx=pathX+(pathX<768?margin:-margin)
      }
      g.fillStyle='#fff4d4';g.strokeStyle='#ffbb43';g.lineWidth=4.5
      g.shadowColor='#522111';g.shadowBlur=8;g.shadowOffsetY=3
      g.beginPath();g.roundRect(tx-w/2,ty-33,w,64,28);g.fill();g.shadowBlur=g.shadowOffsetY=0;g.stroke()
      g.fillStyle='#582610';g.textAlign='center';g.fillText(msg,tx,ty+10);g.restore()
   }
 }
 function update(dt){
    for(let a of plots){
       if(!a||s<a.arrive||a.shown>=a.stage)continue
       const before=a.shown
       a.shown=min(a.stage,before+dt*.56)
       if(!before){sons.play('sprout');puff(a.x,seedY,9,'#ffd687',.57)}
       if(before<.52&&a.shown>=.52||before<1.38&&a.shown>=1.38||before<2.52&&a.shown>=2.52){
          sons.play('leaf');puff(a.x,soil,10,'#eeff96',.71)
       }
       if(Math.floor(before)<Math.floor(a.shown)){
          a.glint=s;sons.play('gem'+[0,0,2,4][Math.floor(a.shown)],.62)
          if(focus?.watch)focus=null
          if(a.shown===3){puff(a.x,soil-120,22,'#fff59b',1.05);lastStop=s;resetCoach()}
          save()
       }
    }
    if(s-rev>1.8&&plots.some(a=>a&&a.stage>a.shown)){
       rev=s;save()
    }
 }
 function frame(dt){
    s+=dt;age+=dt;update(dt);guideFox()
    g.drawImage(scene,0,0)
    for(let j=0;j<30;j++)sparkle((j*111+25*sin(s*.67+j))%W,134+112*sin(j*91+s*.39),3+2.6*sin(j*15+3*s),'#fffcd7ab')
    shaft()
    for(let i=0;i<3;i++){
      let a=plots[i];if(a)vegetation(a);else hole(i)
    }
    kitchen();showCrew(dt)
    for(let a of plots)if(a?.toy)plantScenes(a,dt)
    ideaBasket()
    if(!hand||hand.type!=='stream'){
      spot(1429,696,95,'#49f5ff',.37);drop(1422,693+5*sin(s*3),33)
      if(!ideas)dot(1459,657,11)
      for(let j=0;j<6;j++)sparkle(1423+76*sin(19*j+s),722+14*sin(j*21+s*1.8),6+4*cos(s*3+j))
    }
    for(let j=waterings.length-1;j>=0;j--){
      const a=waterings[j]
      if(s-a.at>2.12){waterings.splice(j,1);continue}
      rain(a)
    }
    for(let j=dust.length-1;j>=0;j--){
       const d=dust[j],t=(s-d.at)/1.24
       if(t>=1){dust.splice(j,1);continue}
       g.globalAlpha=1-t*t
       d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=dt*300
       sparkle(d.x,d.y,d.r*(1-t*.54),d.c)
    }
    g.globalAlpha=1
    if(lens&&selected===6)magnify()
    freight();controls();showIdeas();ideaGlow()
    if(!ideas){
      for(const {x,id:k,name:label} of trips){
        g.save();g.fillStyle='#522d20e8';g.strokeStyle='#ffde91';g.lineWidth=3
        g.beginPath();g.roundRect(x-77,13,154,76,37);g.fill();g.stroke()
        if(k==='train')g.drawImage(images.tren,100,0,1470,645,x-68,36,64,29)
        else{
          g.save();g.translate(x-41,52);g.rotate(-.64)
          g.strokeStyle='#fffade';g.lineWidth=2.6;g.beginPath();g.moveTo(0,-8);g.lineTo(0,15);g.stroke()
          pic(items[3],0,18,18,.1)
          for(let j=-5;j<=5;j++){
            const angle=j*.25;g.beginPath();g.moveTo(0,-6);g.lineTo(sin(angle)*22,-6-17*cos(angle));g.stroke()
          }
          g.restore()
        }
        g.font='900 22px system-ui';g.fillStyle='#fff7d5';g.textAlign='center';g.fillText(label,x+28,59);g.restore()
      }
    }
    if(invited&&!ideas){
       g.save()
       g.fillStyle='#653051';g.strokeStyle='#ffe39c';g.lineWidth=4
       g.beginPath();g.roundRect(26,104,181,74,37);g.fill();g.stroke()
       g.fillStyle='#fff9ce';g.beginPath();g.roundRect(46,125,44,32,5);g.fill()
       g.strokeStyle='#ad622e';g.lineWidth=2;g.beginPath()
       g.moveTo(47,126);g.lineTo(68,143);g.lineTo(89,126);g.stroke()
       g.beginPath();g.arc(68,142,6,0,TAU);g.fillStyle='#bc252e';g.fill()
       g.font='900 27px system-ui';g.textAlign='left';g.fillStyle='#fff6d7';g.fillText('FESTA',96,151)
       g.restore();dot(193,114,12)
    }
    demo()
    if(age<.39){g.globalAlpha=1-smooth(age/.39);g.drawImage(fade,0,0);g.globalAlpha=1}
 }
 const col=x=>gardenX.findIndex(z=>abs(z-x)<=171)
 const basketAt=p=>p.x>1300&&p.x<1515&&p.y>104&&p.y<275
 const dreamAt=p=>p.y>=288&&p.y<=621?dreamX.findIndex(z=>abs(z-p.x)<=149):-1
 const toolAt=(x,y)=>y>=729?tools.findIndex((u,i)=>enabled(i)&&abs(u-x)<=66):-1
 function start(e){
   if(!active||hand||locked||!playing||e.isPrimary===false||e.button>0)return
   e.preventDefault();sons.unlock();e.currentTarget.setPointerCapture(e.pointerId)
   const p=localPoint(e),n=toolAt(p.x,p.y)
   const trip=!ideas&&p.y>=13&&p.y<=89&&trips.find(t=>abs(p.x-t.x)<=77)
   if(trip){
     hand={...p,id:e.pointerId,origin:p,points:[],draw:false,tool:-1,type:'travel14',prev:selected,dest:trip.id};return
   }
   const special=type=>hand={...p,id:e.pointerId,origin:p,points:[],draw:false,tool:-1,type,prev:selected}
   if(invited&&!ideas&&p.x>15&&p.x<221&&p.y>99&&p.y<190){special('festa');return}
   if(basketAt(p)){special('basket');return}
   if(boxes.length&&p.x>=994&&p.x<1228&&p.y>726){special('train');return}
   if(n<0&&p.y>618&&p.y<749&&abs(p.x-foxX)<67){special('fox');return}
   if(ideas&&n<0){special('dream').i=dreamAt(p);return}
   ideas=null;wish=null
   if(selected!==6&&p.y<281){
      if(catchPea(p)){special('catch');return}
      const a=plots[col(p.x)]
      if(readyPlot(a)&&p.y>=16&&!(a.picked&&sowing()&&p.y>=soil-43)){
         special('crop').a=a;playPlant(a,p);return
      }
   }
   const stream=oval(p.x,p.y,1421,689,103,84)
   hand={...p,id:e.pointerId,origin:p,points:stream?[pond]:[p],draw:false,tool:stream?5:n,
      type:stream?'stream':n>=0?'tool':'tap',prev:selected}
   if(n>=0||stream){
     selected=hand.tool;manual=true;if(selected<5)lastKind=selected;sons.play('tap',.54)
     if(n===6){
       let plot=plots.find(a=>a?.shown>0)||plots.find(Boolean)
       lens={x:plot?.x||768,y:418};lensMoved=false
     }
   }else if(selected===6){
      hand.tool=6;inspect(p)
   }
 }
 function drag(e){
   if(!hand||hand.id!==e.pointerId)return
   const p=localPoint(e)
   if(!hand.draw&&dist(hand.origin,p)<9)return
   hand.draw=true
   if(hand.type==='crop')movePlant(hand.a,p,hand)
   if(hand.type==='catch')catchPea(p)
   if(hand.tool===6)inspect(p)
   if(hand.type==='stream'){
     const prev=hand.points.at(-1),d=dist(prev,p)
     if(d>3){
        const n=Math.ceil(d/9)
        for(let j=1;j<=n;j++)hand.points.push({x:blend(prev.x,p.x,j/n),y:blend(prev.y,p.y,j/n)})
        if(hand.points.length>720)hand.points=hand.points.filter((q,j)=>!(j%2))
        if(s-(hand.bubble||-1)>.25){hand.bubble=s;sons.play('paddle',.41)}
     }
   }
   hand.x=p.x;hand.y=p.y
 }
 function end(e,abort){
   if(!hand||hand.id!==e.pointerId)return
   if(!abort)drag(e)
   const h=hand;hand=null
   if(abort){selected=h.prev;if(h.type==='crop')h.a.toy=null;return}
   if(h.type==='fox'){
     if(dist(h.origin,h)<62){help();return}
     if(ideas||selected===6||h.y<=620||h.y>=756)return
     h.type='tap'
   }
   if(h.type!=='tap'&&h.type!=='stream'&&!(h.type==='tool'&&h.draw))resetCoach()
   if(h.type==='festa'){
     if(dist(h.origin,h)<38)visit(6)
     return
   }
   if(h.type==='travel14'){
     if(dist(h.origin,h)<29)travel(h.dest)
     return
   }
   if(h.type==='basket'){
     if(basketAt(h))toggleDream()
     return
   }
   if(h.type==='dream'){
     if(h.i===dreamAt(h))suggest(h.i)
     return
   }
   if(h.type==='catch')return
   if(h.type==='crop'){letGo(h.a);return}
   if(h.type==='train'){
      if(dist(h.origin,h)<48)travel('train')
      return
   }
   if(h.tool===6){
     resetCoach();if(h.type==='tool'&&h.prev===6&&dist(h.origin,h)<40){lens=null;selectNext()}
     return
   }
   const x=h.x,y=h.y,n=col(x),a=plots[n]
   if(h.type==='tool'&&h.tool>=0&&h.tool<=4&&(!h.draw||y>643||y<17||n<0||a&&!a.picked)){
     resetCoach();choose(h.tool)
     if(h.draw&&y<=643&&a&&!a.picked){puff(a.x,soil,7);miss()}
     return
   }
   if(!h.draw&&h.type!=='tap'){
      if(h.type==='stream'){miss(true);puff(1417,680,16,'#92ffff');sons.play('paddle')}
      return
   }
   if(h.type==='tap'&&y>620){
     if(x<=222&&finds.every(Boolean)){resetCoach();feast();return}
     if(y<756){
       resetCoach();walkTo=cl(x,258,1231)
       lastStop=s;sons.play(abs(x-foxX)<65?'fox':'tap');puff(x,y,11,'#ffefa9',.61)
     }
     return
   }
   if(n<0||y<17||y>643){miss(h.type==='stream');return}
   if(h.tool>=0&&h.tool<=4){seed(n,h.tool);return}
   if(a?.picked&&sowing()&&h.type==='tap'&&y>=soil-43&&y<=soil+71){seed(n,selected);return}
   if(!a){
     if(h.type==='stream'||h.tool===5||(manual&&selected===5)){
       puff(x,soil,16,'#a8ffff');sons.play('paddle');miss(h.type==='stream');return
     }
     if(selected===5||selected<0)selected=lastKind
     seed(n,selected);return
   }
   if(readyPlot(a)){
     if(y<291&&h.tool!==5)pick(a)
     else {resetCoach();drink(a)}
     return
   }
   if(h.type==='stream'){
     const p=h.points.at(-1),q=a.shown&&a.branches?at(a.branches[0].line,a.shown/3/.92):{x:0,y:seedY}
     const end={x:a.x+q.x,y:q.y}
     let m=Math.ceil(dist(p,end)/11)
     for(let j=1;j<=m;j++)h.points.push({x:blend(p.x,end.x,j/m),y:blend(p.y,end.y,j/m)})
     waterBed(n,x,h.points)
   }else waterBed(n,y<366&&abs(x-a.x)<170?a.x:x)
 }
 function cancel(){if(hand)end({pointerId:hand.id},true)}
 return {setup,state,save:saveData,restore,on:()=>active,busy:()=>!!hand||visiting,open,back,clear,edit,start,drag,end,cancel,frame,help}
})()

let t=0,last=0,mode='dig',held=null,pointer=null,playing=true,ready=false,muted=false,visited=false
const SAVE='enu.diminut.formiguer.09.v1',undoStack=[],redoStack=[]
let toastUntil=0,locked=false,saveSoon=0,savedAt=0,modified=false
function notify(label,seconds=4){
 el('toast').textContent=label;el('toast').hidden=false;toastUntil=t+seconds
}
function snapshot(){
 return {works:mill.save(),stream:water.save(),ride:riders.save(),bank:ribera.save(),life:lifeSave(),soil:field.pack(),seeds:seeds.filter(a=>!a.lost).map(({x,y,button,angle})=>[Math.round(x),Math.round(y),!!button,angle]),
  fox:[fox.x,fox.y,fox.face],lit:[lightL,lightR],visited,recentCut}
}
function save(){
 if(!ready)return
 try{
  parent.enllac.storage.setItem(SAVE,JSON.stringify({...snapshot(),deep:coves.save(),garden:hort.save(),muted,v:1}))
  el('savewarn').hidden=true
 }catch{el('savewarn').hidden=false}
 saveSoon=0;savedAt=t;modified=false
}
function later(){saveSoon=t+.34;modified=true}
function historyUI(){
 el('undo').disabled=!undoStack.length
 el('redo').disabled=!redoStack.length
}
function remember(state,terrainOnly=false){
 if(terrainOnly)state.terrainOnly=true
 undoStack.push(state);if(undoStack.length>32)undoStack.shift()
 redoStack.length=0;historyUI();later()
}
function retire(){
 if(stray){actors.splice(actors.indexOf(stray),1);stray=null}
}
function restore(s){
 retire()
 if(!field.unpack(s.soil))throw new Error('Dades incompletes')
 visited=!!s.visited;recentCut=Number.isInteger(s.recentCut)&&s.recentCut>=0&&s.recentCut<L?s.recentCut:-1
 lightL=s.lit?.[0]!==false;lightR=s.lit?.[1]!==false
 for(let a of actors){idle(a);a.wait=.25}
 seeds.length=0;held=null
 if(Array.isArray(s.seeds)){
  for(let [x,y,b,angle] of s.seeds.slice(0,25)){
   if(!Number.isFinite(x+y))continue
   const z=spawnSeed(x,y,b)
   if(z){z.angle=Number(angle)||0;if(field.depth[idx(x,y)]>=2){z.x=x;z.y=y}z.wet=wet(x,y)}
  }
 }
 if(s.fox&&Number.isFinite(s.fox[0]+s.fox[1])&&field.ids[idx(...s.fox)]){
   fox.x=s.fox[0];fox.y=s.fox[1];fox.face=s.fox[2]===-1?-1:1
 }else{fox.x=285;fox.y=466;fox.face=1}
 riders.restore(s.ride);ribera.restore(s.bank);lifeRestore(s.life);water.restore(s.stream);if(!s.terrainOnly)mill.restore(s.works);dirty();changedMap(true,true);mark=guidePoint=null
}
function reset(){
 orienta.reset()
 const retainFold=ready&&!mill.visible()
 retire()
 field.restore(field.base);seeds.length=0;visited=false;lightL=lightR=true;held=null;mark=guidePoint=null
 fox.x=285;fox.y=466;fox.face=1
 riders.reset();ribera.reset();water.reset();lifeRestore(null);mill.reset();if(retainFold)mill.restore({visible:false})
 trainAt=-100;nextTrain=t+19;smoke=[];motes=[];ripples=[];sons.clear()
 for(let i=0;i<13;i++){field.stamp(424+i*6,446-i*.7,50);field.stamp(1112-i*6,556+i*.28,50)}
 startingFloor=field.snapshot();recentCut=-1
 dirty();changedMap(true,true);setTool('dig')
}
function historyStep(back){
 let src=back?undoStack:redoStack,dst=back?redoStack:undoStack
 if(pointer||!src.length)return
 // Rolling back a dam changes the flow, not the height reached by the cab.
 const prev=src.pop(),now=snapshot()
 if(prev.terrainOnly)now.terrainOnly=true
 dst.push(now);restore(prev);historyUI();setTool('dig');sons.play('burrow');save()
}
function setTool(kind){
 mode=kind
 for(let k of ['dig','fill','grain'])el(k).setAttribute('aria-pressed',String(k===kind))
 el('toast').hidden=true
}
function action(x,y){
 if(mode==='dig'&&coves.portalTap(x,y))return
 if(mode==='dig'&&riders.tap(x,y))return
 if(mode==='dig'&&mill.visible()){
   // The foreground dot must remain clickable even where the roof starts.
   const b=bola.save(),f=maduixa.pista()
   if(!riders.ballBusy()&&['stone','ready','peek'].includes(b.phase)&&hypot(x-b.x,y-bola.y())<=40){
     const before=snapshot()
     if(bola.tap(x,y)){visited=true;remember(before);return}
   }
   if(f&&hypot(f.x-x,f.y-y)<46){const before=snapshot();maduixa.tap(x,y);remember(before);return}
   if(mill.tap(x,y)){visited=true;return}
 }
 if(mode!=='grain'&&water.springNear(x,y)){
    const before=snapshot()
    setTool('dig');water.toggle();remember(before,true);return
 }
 if(y<=160&&oval(x,y,229,75,66,72)&&mode!=='dig')setTool('dig')
 if(mode==='grain'){
   const snap=snapshot()
   if(mill.feedAt(x,y)){if(mill.offer())remember(snap);setTool('dig');return}
   if(placeSeed(x,y)){remember(snap);setTool('dig')}
   return
 }
 if(mode==='dig'){
   const snap=snapshot()
   if(hitRoom(x,y,true)||maduixa.tap(x,y)||onIsland(x,y)||!riders.ballBusy()&&bola.tap(x,y)||cuc.tap(x,y)||hitRoom(x,y)){
     visited=true;remember(snap);return
   }
 }
 if(y<=184){callTrain(true);return}
 if(mode==='fill'&&field.diggable[idx(x,y)]){
   let before=snapshot()
   if(markEarth(x,y)){changedMap(true);remember(before,true);sons.play('fill')}
   return
 }

 if(mode==='dig'&&ribera.tap(x,y))return
 if(hypot(x-311,y-326)<35){lightL=!lightL;sons.play('chime');burst(x,y,5);later();return}
 if(hypot(x-1269,y-469)<37){lightR=!lightR;sons.play('chime');burst(x,y,5);later();return}
 if(!riders.hidden(girl)&&hypot(x-girl.sx,y-girl.sy)<53){visitGirl();return}
 for(let a of actors)if(a!==fox&&a!==girl&&hypot(x-a.sx,y-a.sy)<30){
   greetAnt(a)
   if(mode==='dig'&&!field.base[cell(a)])target(a.x,a.y,fox,true)
   return
 }
 if(mode==='dig'&&water.touch(x,y))return
 if(wet(x,y)||oval(x,y,810,787,154,40)){splash(x,y);if(shore)target(x,758,fox,true);return}
 if(oval(x,y,1324,544,115,46)){
   const snap=snapshot()
   let s=placeSeed(1261,509)
   if(s){s.vx=-198;s.vy=-65;remember(snap)}
   return
 }
 const k=idx(x,y)
 if(field.mask[k]&&mode!=='fill'){target(x,y,fox,true);return}
 if(wood(x,y)){burst(x,y,6,'water');sons.play('bubble');return}
 if(!field.diggable[k]){
   if(field.base[k])target(x,y,fox,true)
   return
 }
 let before=snapshot()
 if(markEarth(x,y)){
   changedMap(true);visited=true;remember(before,true)
   if(mode==='dig')guideTo(x,y,true)
   sons.play(mode==='dig'?'burrow':'fill')
 }
}
function markEarth(x,y){
 let n=field.stamp(x,y,mode==='fill'?56:51,mode==='fill')
 if(n){if(mode==='dig')recentCut=idx(x,y);dirty(x,y);return n}
 return 0
}
function localPoint(e){
 const b=canvas.getBoundingClientRect()
 return {x:cl((e.clientX-b.left)*W/b.width,0,W-1),y:cl((e.clientY-b.top)*H/b.height,0,H-1)}
}
function start(e,fromIcon=false){
 if(hort.on())return hort.start(e)
 if(coves.on())return coves.start(e)
 if(!ready||!playing||locked||pointer||e.button>0||e.isPrimary===false)return
 e.preventDefault();sons.unlock()
 const p=localPoint(e)
 if(fromIcon&&mode!=='grain')setTool('grain')
 foxFree=t+11
 const cellId=idx(p.x,p.y)
 const filling=mode==='fill'&&field.mask[cellId]&&!startingFloor[cellId]
 const foxTap=!fromIcon&&!filling&&!riders.hidden(fox)&&!mill.hidden(fox)&&oval(p.x,p.y,fox.sx,fox.sy,46,54)
 const ballDrag=mode==='dig'&&!fromIcon&&!riders.ballBusy()&&bola.hit(p.x,p.y)
 const chosen=!ballDrag&&mode==='dig'&&!fromIcon?seedBy(p.x,p.y):null
 pointer={bridged:bridge,shore,originFox:fox.x,originY:fox.y,id:e.pointerId,x:p.x,y:p.y,px:p.x,py:p.y,drawing:false,touched:false,previous:snapshot(),fromIcon,
    minX:p.x,minY:p.y,maxX:p.x,maxY:p.y,ballDrag,foxTap,seed:chosen,seedMode:mode==='grain',at:e.timeStamp,prevTime:e.timeStamp,lastPoint:p,add:false}
 if(chosen){pointer.seedX=chosen.x;pointer.seedY=chosen.y;held=chosen;chosen.vx=chosen.vy=0}
 e.currentTarget.setPointerCapture(e.pointerId)
 guidePoint=null
}
function drag(e){
 if(hort.on())return hort.drag(e)
 if(coves.on())return coves.drag(e)
 let p=pointer
 if(!p||e.pointerId!==p.id)return
 let {x,y}=localPoint(e)
 const len=hypot(x-p.px,y-p.py),dt=cl((e.timeStamp-p.prevTime)/1000,.009,.13)
 if(!p.drawing&&hypot(x-p.x,y-p.y)<(p.foxTap?24:mill.visible()&&mode==='dig'&&!p.seed&&mill.reserved(p.x,p.y)?20:15))return
 if(!len)return
 p.drawing=true
 p.minX=min(x,p.minX);p.maxX=max(x,p.maxX);p.minY=min(y,p.minY);p.maxY=max(y,p.maxY)
 if(p.ballDrag){
   if(field.diggable[idx(x,y)]&&!field.mask[idx(x,y)]&&hypot(p.x-x,p.y-y)<105){
     p.ballDrag=false;bola.restore(p.previous.life.b);p.px=p.x;p.py=p.y
   }else{
     bola.drag(x,y);p.prevTime=e.timeStamp;p.px=x;p.py=y;return
   }
 }
 if(p.seedMode||p.seed){
   let k=field.near(x,y,0,66,3.8)
   p.lastPoint={x,y};p.valid=k>=0||mill.feedAt(x,y)
   if(held&&p.valid){
      held.x=mill.feedAt(x,y)?x:px(k);held.y=mill.feedAt(x,y)?y:py(k);held.wet=false
      held.vx=cl((x-p.px)/dt*.55,-448,448);held.vy=cl((y-p.py)/dt*.55,-352,352);held.angle+=(x-p.px)/22
   }
 }else{
   let steps=Math.ceil(hypot(x-p.px,y-p.py)/9),count=0
   for(let i=1;i<=steps;i++)count+=markEarth(p.px+(x-p.px)*i/steps,p.py+(y-p.py)*i/steps)
   if(count){
     let filling=mode==='fill'
     pointer.touched=true;visited=true;p.add=true
     burst(x,y,min(6,1+Math.ceil(len*.16)),filling?'fill':'dirt');sons.dig(min(1,len/18))
     if(filling)sons.play('fill',.35)
   }
 }
 p.prevTime=e.timeStamp;p.px=x;p.py=y
}
function end(e,cancel=false){
 if(hort.on())return hort.end(e,cancel)
 if(coves.on())return coves.end(e,cancel)
 const p=pointer
 if(!p||p.id!==e.pointerId)return
 if(!cancel)drag(e)
 pointer=null
 if(p.foxTap&&!cancel&&!p.drawing&&!p.seed&&!p.ballDrag){
   fox.sleep=0;jump(fox);foxFun=t;foxFree=t+8;sons.play('fox');burst(fox.x,fox.y-27)
   orienta.help(true);return
 }
 if(!cancel)orienta.explore()
 if(p.ballDrag&&p.drawing){
   if(cancel)bola.restore(p.previous.life.b)
   else {bola.release();remember(p.previous)}
   return
 }
 if(p.seed){
   if(cancel&&p.drawing&&mill.feedAt(p.lastPoint.x,p.lastPoint.y)){held.x=p.seedX;held.y=p.seedY;held.vx=held.vy=0}
   if(p.drawing&&!cancel&&mill.feedAt(p.lastPoint.x,p.lastPoint.y)){
     if(mill.offer()){seeds.splice(seeds.indexOf(held),1);remember(p.previous)}
     else{held.x=p.seedX;held.y=p.seedY;held.vx=held.vy=0}
     held=null;return
   }
   if(!p.drawing&&!cancel){held.wet=false;held.vy=-288;held.vx=held.x>W/2?-116:116}
   else if(!p.valid||e.timeStamp-p.prevTime>102)held.vx=held.vy=0
   if(p.drawing&&p.valid&&!cancel){
     const into=rooms.find(r=>r.built&&r.type!=='kitchen'&&dist(held,r)<55)
     if(into){switchRoom(into,'kitchen');seeds.splice(seeds.indexOf(held),1)}
   }
   held=null;remember(p.previous);sons.play('seed');return
 }
 if(p.fromIcon&&!p.drawing)return
 if(p.seedMode&&!cancel){
    if(p.lastPoint.y<=160&&oval(p.lastPoint.x,p.lastPoint.y,229,75,66,72)){action(p.lastPoint.x,p.lastPoint.y);return}
    let {x,y}=p.lastPoint
    if(mill.feedAt(x,y)){action(x,y);return}
    const into=rooms.find(r=>r.built&&r.type!=='kitchen'&&hypot(r.x-x,r.y-y)<58)
    if(into){switchRoom(into,'kitchen');setTool('dig');remember(p.previous)}
    else action(x,y)
    return
 }
 if(p.touched){
   changedMap(true);if(mode==='dig'){water.scan();coves.checkPortal()}
   if(mode==='dig'){orienta.dug();invite(p);lookForIsland(p)}
   remember(p.previous,true);save();return
 }
 if(!p.drawing&&!cancel)action(p.x,p.y)
}
canvas.addEventListener('pointerdown',e=>start(e))
el('grain').addEventListener('pointerdown',e=>start(e,true))
for(let obj of [canvas,el('grain')]){
 obj.addEventListener('pointermove',drag)
 obj.addEventListener('pointerup',e=>end(e))
 obj.addEventListener('pointercancel',e=>end(e,true))
 obj.addEventListener('lostpointercapture',e=>end(e,true))
 obj.oncontextmenu=e=>e.preventDefault()
}
el('grain').onclick=e=>{if(e.detail===0)setTool('grain')}
function helpPath(){
 if(guidePoint&&guidePoint.expires>t&&!pointer){
   let {x,y,endX,endY}=guidePoint
   for(let j=0;j<7;j++){
    const f=j/7;let k=min(1,159/max(1,hypot(endX-x,endY-y)))
    sparkle(x+(endX-x)*f*k,y+(endY-y)*f*k,6+sin(t*5-j)*2)
   }
 }
}
function setSound(m){
 muted=m;sons.mute(m);el('sound').setAttribute('aria-pressed',String(!muted))
 el('waves').setAttribute('d',m?'M25 14L33 22M33 14L25 22':'M25 12q6 6 0 12 M29 7q11 11 0 22')
}
function panel(id){
 orienta.clear()
 if(id)sons.water(0,0,0)
 locked=!!id
 el('ui').inert=locked
 for(let z of ['reset','map'])el(z).hidden=z!==id
 if(id)el(id==='reset'?'no':'entry').focus({preventScroll:true})
}
function leave(){
 save();sons.clear();playing=false;frameElement.dispatchEvent(new CustomEvent('formiguer-return',{detail:muted}))
}
function enter(){
 panel('');playing=true;trainAt=-100;nextTrain=t+17;smoke=[];sons.unlock()
}
function button(id,callback){
 const node=el(id)
 let down=null,handled=-1e5
 const run=e=>{
   if(!ready||pointer||coves.busy()||hort.busy()||node.disabled||node.closest('[inert],[hidden]'))return
   if(id!=='leave')sons.unlock()
   if(id!=='help')orienta.clear()
   callback(e)
 }
 // Chromium may suppress a compatibility click after a quick swipe. Use the
 // primary contact itself and consume its later click, keeping keyboard input.
 node.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   if(e.pointerType==='mouse'){handled=-1e5;return}
   down=e.pointerId
 })
 node.addEventListener('pointercancel',e=>{if(down===e.pointerId)down=null})
 node.addEventListener('pointerup',e=>{
   if(e.pointerId!==down)return
   down=null
   const r=node.getBoundingClientRect()
   handled=performance.now()
   if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)run(e)
 })
 node.onclick=e=>{if(e.detail!==0&&performance.now()-handled<850)return;run(e)}
}
button('orchard',()=>{orienta.explore();hort.open()})
button('mill',()=>{orienta.explore();setTool('dig');mill.toggle();save()})
button('dig',()=>{orienta.explore();setTool('dig');sons.play('tap')})
button('fill',()=>{orienta.explore();setTool('fill');sons.play('fill')})
button('ring',()=>callTrain(true));button('sound',()=>{setSound(!muted);parent.enllac.quiet=muted;save()})
button('full',async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notify('NO ES POT OBRIR A PANTALLA COMPLETA')}
})
button('undo',()=>hort.on()?hort.edit(true):coves.on()?coves.edit(true):historyStep(true));button('redo',()=>hort.on()?hort.edit(false):coves.on()?coves.edit(false):historyStep(false))
button('new',()=>panel('reset'));button('no',()=>panel(''));button('yes',()=>{if(hort.on()){panel('');hort.clear();return}remember(snapshot());reset();panel('');sons.unlock();save();sons.play('burrow')})
window.ajudaRosset=()=>{
 if(!ready||!playing||locked||pointer||coves.busy()||hort.busy())return
 orienta.help()
}
button('help',window.ajudaRosset)
button('leave',()=>hort.on()?hort.back():coves.on()?coves.back():leave());button('entry',enter)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(locked&&playing)panel('');else if(!locked&&!document.fullscreenElement&&!coves.busy()&&!hort.busy())hort.on()?hort.back():coves.on()?coves.back():leave()}
})
function pause(){
 hort.cancel();coves.cancel()
 if(pointer)end({pointerId:pointer.id},true)
 save()
}
window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();last=0})
// The frame hangs from the canopy of the original entrance. The ceiling,
// its picture, and the residents all share the underground world's scale.
function quadre09(){
 const img=parent.obra09?.img('cau')
 if(!img)return
 g.save();g.translate(140,310);g.rotate(-.048)
 g.beginPath();g.moveTo(-51,-32);g.lineTo(0,-69);g.lineTo(51,-32)
 g.lineWidth=4;g.strokeStyle='#55300e';g.stroke()
 g.lineWidth=1.5;g.strokeStyle='#ffd474';g.stroke()
 g.shadowColor='#210901cc';g.shadowBlur=10;g.shadowOffsetY=6
 const wood=g.createLinearGradient(0,-43,0,43)
 ;['#ffdc92','#bb6117','#65300d','#a94e12','#f0a641'].forEach((a,i)=>wood.addColorStop(i/4,a))
 g.beginPath();g.roundRect(-75,-46,150,92,9);g.fillStyle=wood;g.fill()
 g.shadowColor='transparent';g.lineWidth=3;g.strokeStyle='#5e2409';g.stroke()
 g.fillStyle='#ffdc78';g.fillRect(-68,-41,136,82)
 g.drawImage(img,-65,-38,130,76)
 for(const [x,y] of [[-69,-40],[69,-40],[-69,40],[69,40],[0,-68]]){
  g.beginPath();g.arc(x,y,3.8,0,TAU);g.fillStyle='#ffe28d';g.fill();g.lineWidth=1.5;g.stroke()
 }
 g.restore()
}
let lastTouch14=0,nextAutoFox14=25
 document.addEventListener('pointerdown',orienta.touch,true)
 function frame(ms){
 const dt=last?cl((ms-last)/1000,0,.055):.01;last=ms
 if(ready&&playing&&!locked&&!document.hidden){
   if(hort.on()){hort.frame(dt);requestAnimationFrame(frame);return}
   if(coves.on()){
     coves.frame(dt);requestAnimationFrame(frame);return
   }
   t+=dt
   const p=pointer
   if(visited&&t>=nextAutoFox14&&t-lastTouch14>14&&!p&&mode==='dig'){
      nextAutoFox14=t+22
      if(t>foxFree&&riders.tryFox14())foxFree=t+15
   }
   if(field.changed){
     changedMap()
     if(p?.add&&mode==='dig'){guideTo(p.px,p.py);p.add=false}
     redraw()
   }
   if(!el('toast').hidden&&t>toastUntil)el('toast').hidden=true
   g.drawImage(baseArt,0,0);g.drawImage(dirt,0,0)
   quadre09();ambient();drawTrain(dt);water.step(dt);riders.step(dt);mill.step(dt);lifeStep(dt);ribera.step(dt);water.paint();ribera.drawBack();mill.paint();drawRooms();showCharacters(dt);grains(dt)
   cuc.draw();if(!riders.ballBusy())bola.draw();maduixa.draw();ribera.drawFront();water.spring();riders.draw();effects(dt);moments();roomControl();islandSuggestion();dock.show()
   if(mill.visible())mill.hint();else water.hint()
   helpPath();drawMark();coves.portal(dt);orienta.draw(dt)
   if(p&&p.drawing&&p.seedMode){
     const {x,y}=p.lastPoint;g.globalAlpha=p.valid?.93:.54;pic(antPic[3],x,y-16,46);g.globalAlpha=1
   }
   if(!pointer&&(modified&&t>saveSoon||((seeds.length&&seeds.some(s=>abs(s.vx)>6||abs(s.vy)>30))||fox.motion||girl.motion||savedAt<followAt)&&t-savedAt>2.8))save()
 }
 requestAnimationFrame(frame)
}
async function boot(){
 await loadArt();dock.setup();mill.setup();coves.setup();hort.setup()
 reset()
 try {
  let data=JSON.parse(parent.enllac.storage.getItem(SAVE))
  if(data&&data.v===1){restore(data);coves.restore(data.deep);hort.restore(data.garden);setSound(!!data.muted)}
 }catch{el('savewarn').hidden=false}
 setSound(parent.enllac.quiet)
  if(parent.enllac.state().seeds.some(Boolean))el('orchard').classList.add('present')
  orienta.resume();historyUI();ready=true;el('loading').hidden=true;frame(performance.now())
  window.hort14={open:()=>{orienta.explore();hort.open()},state:()=>hort.state(),back:leave}
  frameElement.dispatchEvent(new Event('formiguer-ready'))
}
boot().catch(err=>{el('loading').textContent='NO S’HA POGUT CARREGAR EL JARDÍ';console.error(err);frameElement.dispatchEvent(new Event('formiguer-error'))})
