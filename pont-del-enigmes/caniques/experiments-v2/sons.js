/* Sorolls de la màquina. Només open(), des d'un gest, obre l'àudio.
 * Cada timbre es calcula una vegada. Cap pista externa ni rellotge JS. */
(() => {
  'use strict';
  let ctx, bus, enabled=true, paused=false, rolling=null;
  const clips=new Map(), active=new Set();
  const lengths={wood:.19,pick:.13,height:.13,go:.18,lip:.14,rim:.20,
    splash:.61,basket:.29,bell:1.55,twig:.27,nut:.37,cart:1.07,paper:.41,unlock:.32,hint:.21,roll:1.45,
    rope:.32,wedge:.29,bridge:.88,wheel:1.65,spark:.43,flight:1.4,frog:.39,latch:.46,train:1.13,squish:.44,crystal:.98,pop:.32,wind:.84,ice:.41,flap:.58,clap:.61,steam:.63};
  const canPlay=()=>ctx && bus && enabled && !paused && ctx.state!=='closed';
  function open(){
    if(!enabled||paused||document.hidden)return;
    try {
      if(!ctx || ctx.state==='closed'){
        const Audio=globalThis.AudioContext || globalThis.webkitAudioContext;
        if(!Audio)return;
        ctx=new Audio();
        clips.clear();active.clear();rolling=null;bus=null;
      }
      if(!bus){
        const master=ctx.createGain();
        master.gain.value=enabled && !paused ? .63 : 0;
        master.connect(ctx.destination);
        bus=master;
      }
      if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
    }catch{}
  }
  function soften(param,v,lag=.012){
    const t=ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(v,t,lag);
  }
  function stop(s){
    if(!s)return;
    try{
      soften(s.gain.gain,0,.005);
      s.node.stop(ctx.currentTime+.032);
    }catch{}
    active.delete(s);
  }
  function sync(){
    if(!ctx||!bus)return;
    try{soften(bus.gain,canPlay() ? .63 : 0,.005)}catch{}
    if(!canPlay()){
      for(const s of active)stop(s);
      rolling=null;
    }
  }
  function enable(v){enabled=!!v;sync()}
  function pause(v){paused=!!v;sync()}

  function clip(name){
    if(clips.has(name))return clips.get(name);
    const rate=ctx.sampleRate;
    const buf=ctx.createBuffer(1,Math.ceil(rate*lengths[name]),rate);
    const data=buf.getChannelData(0), tau=Math.PI*2;
    let seed=381+name.charCodeAt(0);
    function noise(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/2147483648-1;
    }
    // Ressonància d'un sol impacte. Els parcials decauen independentment.
    function mode(at,secs,hz,level,sweep=0){
      const offset=Math.floor(at*rate),end=Math.min(data.length-offset,secs*rate);
      if(end<=0)return;
      const decay=Math.exp(-6/end), delta=tau*sweep/(rate*end);
      let phase=0, step=tau*hz/rate;
      for(let i=0;i<end;i++){
        data[offset+i]+=Math.sin(phase)*level*Math.min(1,i/(.0014*rate));
        phase+=step;step+=delta;level*=decay;
      }
    }
    // Fregament entre dues freqüències de tall. Atac i cua sense clics.
    function rub(at,secs,lo,hi,level,attack=.08){
      const offset=Math.floor(at*rate),end=Math.min(data.length-offset,secs*rate);
      const a=1-Math.exp(-tau*lo/rate), b=1-Math.exp(-tau*hi/rate);
      let low=0,high=0;
      for(let i=0;i<end;i++){
        const w=noise(),u=i/end;
        low+=a*(w-low);high+=b*(w-high);
        data[offset+i]+=(high-low)*level*Math.min(1,u/attack)*(1-u)**2;
      }
    }
    function knock(t,f,g){
      mode(t,.135,f,g,-.04*f);
      mode(t,.069,f*2.83,g*.39);
      rub(t,.033,620,4500,g*.56);
    }
    switch(name){
      case 'wood': knock(0,261,.23);knock(.045,504,.076);break;
      case 'pick': rub(0,.084,400,3100,.095);knock(.029,465,.086);break;
      case 'height': knock(0,390,.128);mode(0,.12,1192,.021);break;
      case 'go': knock(0,307,.128);mode(.008,.142,764,.044,-38);break;
      case 'lip': rub(0,.11,390,2350,.08);knock(.009,529,.057);break;
      case 'rim': knock(0,407,.163);rub(.009,.17,850,4600,.072);break;
      case 'splash':
        rub(0,.54,95,1720,.34,.052);rub(.06,.46,1100,5950,.12);
        mode(.007,.16,158,.118,-51);
        for(let i=0;i<9;i++){
          const r=noise();
          mode(.049+i*.043+r*.014,.068+r*.013,560+263*r,.057*(1-i*.082),452);
        }
        break;
      case 'basket':
        knock(0,221,.155);rub(0,.25,440,2750,.125);
        for(let i=0;i<5;i++)knock(.057+i*.024,520+noise()*119,.028);
        break;
      case 'bell':
        knock(0,319,.069);
        mode(0,1.54,831,.125);mode(0,1.16,833.6,.037);
        mode(0,.82,1689,.045);mode(0,.55,2283,.015);mode(0,.21,3181,.008);
        break;
      case 'twig':
        rub(0,.25,970,6100,.125,.12);knock(.012,595,.112);
        rub(.116,.141,640,3650,.079);
        break;
      case 'nut':
        knock(0,207,.184);knock(.127,298,.079);knock(.205,311,.039);break;
      case 'unlock':
        rub(0,.26,315,1990,.145,.32);
        knock(.006,461,.124);mode(.006,.17,1477,.038);
        knock(.139,233,.151);mode(.139,.175,976,.047);break;
      case 'rope':
        // La fibra frega la politja i vibra breument quan queda tibant.
        rub(0,.204,260,3350,.17,.34);
        for(let i=0;i<6;i++)rub(.012+i*.021,.032,440,2090,.096);
        mode(.105,.205,301,.093,142);
        mode(.105,.145,634,.031,302);
        knock(.139,425,.046);
        break;
      case 'wedge':
        rub(0,.22,144,1480,.29,.26);rub(.04,.16,591,2450,.094,.3);
        knock(.139,268,.142);knock(.167,415,.051);
        break;
      case 'bridge':
        // Desplegament dels taulons i contacte final amb el suport.
        rub(0,.69,77,847,.205,.28);
        for(const at of [.016,.17,.298,.401,.494,.608]){
          knock(at,231+noise()*33,.076);
          knock(at+.022,422+noise()*46,.032);
          rub(at,.15,156,1690,.109,.21);
        }
        knock(.716,189,.151);mode(.717,.156,104,.071,-11);
        knock(.753,308,.061);
        break;
      case 'wheel':
        // Pales a l'aigua, petits degotissos i cruixit de l'eix.
        for(let i=0;i<6;i++){
          const at=.013+i*.248+.037*Math.sin(tau*i/6);
          const z=.72+.28*Math.sin(Math.PI*i/5);
          rub(at,.4,90,1730,.141*z,.21);
          rub(at+.035,.29,590,3910,.051*z,.24);
          knock(at+.054,211+noise()*22,.054*z);
          for(let j=0;j<4;j++){
            mode(at+.08+j*.047+.019*noise(),.079,646+noise()*396,.024*z,480);
          }
        }
        knock(1.48,277,.08);rub(1.49,.15,163,1095,.061);
        break;
      case 'spark':
        // Parcials inharmònics d'un reflex de vidre.
        mode(0,.42,1518,.047);mode(.001,.34,1526,.018);
        mode(0,.248,2210,.015);mode(.003,.166,3152,.008);
        rub(0,.102,960,4610,.027);
        break;
      case 'flight':
        // Un sol buf d'aire amb un tremolor d'ales i reflexos irregulars.
        rub(0,1.35,377,3030,.124,.34);rub(.38,1.02,845,4830,.089,.29);
        for(let i=0;i<data.length;i++){
          const t=i/rate;
          data[i]*=.79+.21*Math.sin(tau*(24*t+6*t*t));
        }
        for(let i=0;i<22;i++){
          const at=.021+1.105*(i+.33*noise())/22;
          const z=Math.sin(Math.PI*at/1.26);
          mode(at,.24,1860+426*noise(),.011*z,-30*noise());
        }
        break;
      case 'frog': {
        // Pulsació de la gola i ressonància nasal d'un únic raucar.
        let phase=0;
        for(let i=0;i<data.length;i++){
          const t=i/rate,u=i/data.length;
          const mouth=Math.sin(Math.PI*u)**.8;
          const pulse=.68+.32*Math.sin(tau*(41*t-19*t*t));
          phase+=tau*(217+83*Math.sin(Math.PI*(u+.17))-48*u)/rate;
          data[i]=mouth*pulse*(.084*Math.sin(phase)+.045*Math.sin(2*phase)
            +.035*Math.sin(3*phase)+.013*Math.sin(5*phase));
        }
        rub(.039,.31,383,1320,.117,.31);
        break;
      }
      case 'latch': {
        knock(0,319,.115);rub(.012,.148,550,2750,.077);
        let phase=0;
        for(let i=0;i<data.length;i++){
          const t=i/rate,u=i/data.length;
          phase+=tau*(365+149*Math.sin(56*t)*Math.exp(-8*t)-72*u)/rate;
          const z=Math.min(1,t/.009)*Math.exp(-9*t)*(1-u);
          data[i]+=z*(.086*Math.sin(phase)+.026*Math.sin(2.71*phase));
        }
        break;
      }
      case 'train':{
        rub(0,1.08,355,1120,.084,.085);
        let phase=0;
        for(let i=0;i<data.length;i++){
          const t=i/rate;phase+=tau*(635+64*Math.min(1,13*t)-155*Math.max(0,t-.65)+4*Math.sin(t*35))/rate;
          data[i]+=.077*Math.sin(Math.PI*t/1.13)**.65*(Math.sin(phase)+.36*Math.sin(phase*1.04)+.18*Math.sin(phase*2));
        }break;
      }
      case 'squish':rub(0,.37,61,900,.29);mode(.05,.35,234,.09,-140);mode(.14,.21,318,.061,-166);break;
      case 'crystal':mode(0,.94,1163,.071,-2);mode(0,.77,2856,.035);mode(.02,.91,1180,.044,-3);mode(.004,.56,3483,.019);break;
      case 'pop':mode(0,.27,426,.17,755);mode(.011,.17,147,.09,300);break;
      case 'steam':rub(.01,.58,486,5419,.14,.12);rub(.09,.49,731,1586,.11);break;
      case 'ice':rub(0,.36,201,4460,.135,.18);for(let n=0;n<6;n++)mode(.021*n,.17,1685+noise()*702,.032,200);break;
      case 'clap':for(let i=0;i<10;i++){let t=i*.044;rub(t,.109,353,2221,.125);knock(t,483+noise()*97,.053)}break;
      case 'wind':rub(.002,.79,135,961,.28,.34);rub(.05,.7,378,1708,.106,.54);break;
      case 'flap':for(let i=0;i<4;i++){rub(i*.13,.13,192,1580,.21,.32);rub(i*.13+.034,.11,740,4890,.09)}break;
      case 'cart':
        for(let i=0;i<8;i++){
          const q=i/8, at=.013+.895*q+.024*Math.sin(q*tau);
          const strength=.04+.039*Math.sin(Math.PI*q);
          knock(at,202+noise()*29,strength);
          knock(at+.027,347+noise()*41,strength*.46);
          rub(at,.171,110,1110,.091);
        }
        break;
      case 'paper':
        rub(0,.23,940,6160,.096,.3);rub(.113,.24,510,3880,.127,.21);
        rub(.232,.165,1530,6240,.075,.18);break;
      case 'hint': mode(0,.209,1029,.055);rub(0,.18,850,3350,.046);break;
      case 'roll': {
        // Soroll continu de vetes menudes, sense batecs periòdics.
        let low=0,high=0;
        const a=1-Math.exp(-tau*116/rate), b=1-Math.exp(-tau*810/rate);
        for(let i=0;i<data.length;i++){
          const w=noise();
          low+=a*(w-low);high+=b*(w-high);
          data[i]=(high-low)*Math.min(1,i/(.006*rate),(data.length-1-i)/(.006*rate));
        }
      }
    }
    clips.set(name,buf);
    return buf;
  }

  function play(name,loop){
    const node=ctx.createBufferSource(), gain=ctx.createGain();
    node.buffer=clip(name);node.loop=loop;
    gain.gain.value=loop?0:1;
    node.connect(gain);gain.connect(bus);
    const s={node,gain,name};
    node.onended=()=>{
      active.delete(s);
      if(rolling===s)rolling=null;
      node.disconnect();gain.disconnect();
    };
    node.start();active.add(s);
    return s;
  }
  function fx(name){
    if(!canPlay() || !Object.hasOwn(lengths,name) || name==='roll')return;
    try{
      // Si una mà petita toca ràpidament un control, no acumular capes del mateix so.
      for(const s of active)if(s.name===name)stop(s);
      if(active.size>=8)stop([...active].find(s=>s!==rolling));
      play(name,false);
    }catch{}
  }
  function roll(speed){
    if(!canPlay() || !(speed>0) || !Number.isFinite(speed)){
      stop(rolling);rolling=null;return;
    }
    try{
      const k=Math.min(1,speed/560);
      if(!rolling)rolling=play('roll',true);
      soften(rolling.node.playbackRate,.45+1.07*k,.024);
      soften(rolling.gain.gain,.013+.095*k,.024);
    }catch{stop(rolling);rolling=null}
  }
  globalThis.Sons=Object.freeze({open,enable,pause,fx,roll});
})();
