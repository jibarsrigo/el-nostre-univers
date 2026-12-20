'use strict';
// Only the concert entitlement survives a reload. Never write the host's progress.
const marPipa=(()=>{
  const names=['POP','PEIX','CRANC','MEDUSA','BALENA','TORTUGA'];
  const concertKey='enu.mar-pipa.canconer.v1';
  const vocabulary=['EL POP','EL PEIX','EL CRANC','LA MEDUSA','LA BALENA','LA TORTUGA',
    'LA MAR','EL SOL','L’ONA','LA SAL','EL ROC','EL CEL','L’ILLA','L’ALGA','EL COR','L’OR',
    'EL CORALL','L’ARENA','LA BARCA','LA PERLA','L’ÀNCORA','EL DOFÍ','EL CARGOL','LA PETXINA','EL FAR',
    'EL TAURÓ','L’ESTRELLA','EL CAVALLET','EL TRESOR','EL SUBMARÍ','LA SIRENA','EL CALAMAR',
    'EL PINGÜÍ','L’ESPONJA','LA MALETA','LA BRÚIXOLA'];
  const words=vocabulary.map(label=>label.replace(/^(EL |LA |L’)/,''));
  const levels=[[0,1,6,7,8,9,10,11,12,13,14,15],[2,3,4,16,17,18,19,20,21,22,23,24],[5,25,26,27,28,29,30,31,32,33,34,35]];
  let deck=[],completed=0,unlocked=false;
  function deal(){
    const bags=levels.map(ids=>jocsShuffle([...ids]));
    for(let i=0;i<6;i++)for(const bag of bags)deck.push(...bag.splice(0,2));
  }
  function unlock(){
    unlocked=true;
    try{localStorage.setItem(concertKey,'1')}catch{} // Keep both choices available in this tab.
  }
  const pipa='<img class="mp-pipa" src="imagenes/personatges/personatge-pipa.webp" alt="Na Pipa" draggable="false">';
  const friend=i=>i===6?'<span class="mp-friend mp-fox" aria-hidden="true"></span>':`<span class="mp-friend" style="--col:${i%3*50}%;--row:${i<3?0:100}%" aria-hidden="true"></span>`;
  const thumb=()=>`<span class="jocs-lupa-card-thumb mp-thumb" aria-hidden="true">${pipa}${friend(1)}${friend(0)}</span>`;
  const close=()=>universVidreCloseBtn('mar-exit');
  const button=(act,text,cls='')=>`<button type="button" class="mp-btn ${cls}" data-mar="${act}">${text}</button>`;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode='intro',round=null,count=0,previous=-1,stop=null,quiet=false,ctx;
  let tune=[],bonusWin=false;
  const colors=['#d3a6ff','#ffb467','#ff7775','#ff9bcf','#70dafa','#a9f27e','#ffdb5e'];
  const tones=[261.63,293.66,329.63,392,440,523.25,587.33];
  // Four two-bar phrases in 3/4. The number after a note is its duration in beats.
  const solfa=['DO','RE','MI','FA','SOL','LA','SI'];
  const waltz=[
    [[0,1],[2,1],[4,1],[2,3]],
    [[5,1],[4,1],[3,1],[2,3]],
    [[4,1],[6,1],[5,1],[4,2],[2,1]],
    [[3,1],[2,1],[1,1],[0,3]]
  ];
  const harmony=[
    [130.81,196,329.63],[130.81,196,329.63],[174.61,220,349.23],[130.81,196,329.63],
    [98,196,246.94],[130.81,196,329.63],[98,196,246.94],[130.81,196,329.63]
  ];
  // Mi burrito sabanero (Hugo Blanco). Pickup and opening line in eighth notes.
  // Pipa and the child follow the same score. Degree 7 is the upper DO.
  const burritoVerse=[
    [[4,1],[4,1],[4,1],[4,1],[4,1]],
    [[4,1],[4,1],[7,1.5],[7,.5]],
    [[7,1],[7,1],[5,1],[5,1]],
    [[4,1],[5,.5],[6,1],[4,1.5]]
  ];
  const lessons=[
    {title:'MI BURRITO SABANERO',parts:burritoVerse,verse:0,cursor:0,finished:false},
    {title:'EL VALS DE NA PIPA',parts:waltz,verse:0,cursor:0,finished:false,preview:false}
  ];
  let learn=true,songId=0;
  const gaps=[];
  const pitches=[261.63,293.66,329.63,349.23,392,440,493.88];
  // A soft piano attack. Upper partials fade faster than the fundamental.
  function piano(frequency,length=1.05,level=.13){
    if(quiet||document.hidden||!ctx||ctx.state==='closed')return;
    const t=ctx.currentTime;
    for(const [ratio,amp,decay] of [[1,1,1],[2.001,.4,.68],[3.005,.19,.38],[4.01,.07,.17]]){
      const o=ctx.createOscillator(),gain=ctx.createGain(),end=t+length*decay;
      o.frequency.value=frequency*ratio;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(amp*level,t+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(gain);gain.connect(ctx.destination);
      o.onended=()=>{o.disconnect();gain.disconnect()};
      o.start();o.stop(end+.02);
    }
  }
  // Brief instrumental excerpts. One animal always keeps the same note name.
  // Degrees 7+ are played in the next octave, only in the guided tune.
  const songs=[
    // Eighth notes. Leave room for the pickup before the first downbeat.
    {title:'MILIONS D’ESTRELLES',by:'XANGUITO',step:30000/124,style:'guitar',lowNote:6,
      parts:[
        [[2,1],[2,2],[4,2],[5,1],[4,1]],
        [[4,2],[3,1],[2,1],[2,1],[4,3]],
        [[2,3],[1,1],[2,1],[1,1],[1,2]],
        [[6,1],[0,1],[1,1],[4,2],[2,4]]
      ],chords:[[5,41,48,57],[9,48,53,57],[13,48,55,52],[17,43,52,55],
        [21,43,50,59],[25,50,55,59],[29,45,52,60]]},
    // Pipa plays the lead-in. Only the four short groups of the hook need taps.
    {title:'SUPERESTRELLA',by:'AITANA',step:30000/136,style:'pop',
      intro:[
        [[6,1],[6,1],[6,1],[6,1],[6,2]],
        [[6,2],[4,2],[1,1],[6,2],[5,2]],
        [[6,1],[6,1],[6,1],[6,1],[6,1],[6,2]],
        [[6,2],[4,2],[1,1],[6,2],[5,2]]
      ],
      parts:[
        [[4,1],[4,1],[4,1],[6,1],[5,1],[4,1],[5,2]],
        [[2,1],[2,1],[2,1],[6,1],[5,1],[4,1],[5,2]],
        [[2,1],[2,1],[2,1]],
        [[7,1],[7,1],[7,1],[7,2],[6,4]]
      ],chords:[[0,43,50,59],[6,43,50,57],[10,50,55,59],[14,43,50,59],
        [18,50,55,59],[22,45,52,60],[26,52,55,60],[30,45,52,60],
        [34,52,55,60],[38,48,55,64],[42,43,52,60],[46,48,55,64],
        [50,43,52,60],[54,43,50,59]]},
    {title:'HARRY POTTER',by:'HEDWIG’S THEME',step:208,style:'bells',
      parts:[
        [[2,2],[5,3],[7,1],[6,2]],
        [[5,4],[9,2],[8,6]],
        [[6,6],[5,3],[7,1],[6,2]],
        [[5,4],[9,2],[5,6]]
      ],chords:[[2,45,52,60],[8,45,52,60],[14,43,50,59],[20,40,47,56],[26,45,52,60],[32,45,52,60],[38,45,52,60]]},
    {title:'BLUEY',by:'',step:111,style:'bounce',
      parts:[
        [[9,2],[8,2],[7,2],[6,4]],
        [[4,4],[5,6],[7,4]],
        [[5,2],[7,1],[5,1],[4,4]],
        [[9,2],[8,2],[7,2],[6,4],[4,4]]
      ],chords:[[0,48,55,64],[6,48,55,64],[12,45,52,60],[18,41,48,57],[20,43,50,59],[24,48,55,64],[32,48,55,64],[38,48,55,64],[44,45,52,60]]}
  ];
  for(const song of songs)lessons.push({...song,verse:0,cursor:0,finished:false,preview:true});
  const pitchOf=degree=>pitches[degree%7]*(degree>=7?2:1);
  function wake(){
    if(quiet||document.hidden||!window.AudioContext)return;
    try{
      ctx??=new AudioContext();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{}
  }
  function note(n){
    if(quiet||!ctx||ctx.state!=='running'||document.hidden)return;
    const t=ctx.currentTime;
    for(const [ratio,volume] of [[1,.09],[2,.025]]){
      const o=ctx.createOscillator(),gain=ctx.createGain();
      o.frequency.value=tones[n%tones.length]*ratio;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(volume,t+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.56);
      o.connect(gain);gain.connect(ctx.destination);
      o.onended=()=>{o.disconnect();gain.disconnect()};
      o.start();o.stop(t+.6);
    }
  }
  function silence(){if(ctx){ctx.close().catch(()=>{});ctx=null}}
  function show(next){mode=next==='reef'&&count===names.length?'book':next;render()}
  function intro(){
    try{unlocked=unlocked||localStorage.getItem(concertKey)==='1'}catch{}
    if(unlocked)count=names.length;
    mode=unlocked?'choice':'intro';go('marPipa');
  }
  function begin(){
    wake();
    if(round)show('swim');
    else startRound();
  }
  function startRound(){
    const bonus=count===names.length;
    if(bonus&&!deck.length)deal();
    if(completed===6)completed=0;
    const id=bonus?deck.shift():count;
    const word=words[id],letters=[...word];
    const other=jocsShuffle([...'MARFOSCIVENT'].filter(c=>!word.includes(c)));
    const extras=bonus?Math.min(1+Math.floor(completed/2),9-letters.length):[0,1,1,2,2,2][id];
    letters.push(...other.slice(0,extras));
    const cells=jocsShuffle([0,1,2,3,4,5,6,7,8]);
    const balls=letters.map((letter,i)=>{
      const cell=cells[i];
      return {letter,x:.28+cell%3*.29+(Math.random()-.5)*.084,
        y:.18+Math.floor(cell/3)*.32+(Math.random()-.5)*.034,used:false};
    });
    round={id,word,balls,step:0,help:!bonus&&id===0,bonus};
    show('swim');
  }
  function wordBar(){
    return [...round.word].map((c,k)=>`<span class="${k<round.step?'mp-got':k===round.step?'mp-next':''}">${c}</span>`).join('');
  }
  function bubbles(){
    return round.balls.map((b,i)=>b.used?'':`<button type="button" data-pearl="${i}" style="left:${100*b.x}%;top:${100*b.y}%;--delay:-${i*.63}s" aria-label="Lletra ${b.letter}"><span>${b.letter}</span></button>`).join('');
  }
  function group(){
    return Array.from({length:count},(_,i)=>`<button data-fish="${i}" aria-label="${names[i]}" style="--i:${i}">${friend(i)}</button>`).join('');
  }
  function score(){
    return tune.map(i=>`<b aria-hidden="true" style="--ink:${colors[i]}">♪</b>`).join('');
  }
  function bookScene(){
    const cards=[2,3,4,5,0,1].map((id,i)=>{
      const song=lessons[id];
      const pic=`<span aria-hidden="true" class="mp-cover" style="--col:${i%3*50}%;--row:${i<3?0:100}%"></span>`;
      return `<button class="mp-track" type="button" data-track="${id}">
        ${pic}<span class="mp-caption">${song.title}${song.by?`<small>${song.by}</small>`:''}</span>
        ${song.finished?'<span class="mp-medal" aria-label="Completada">★</span>':''}
      </button>`;
    }).join('');
    return `<nav class="mp-album" aria-label="Tria una cançó">${cards}</nav>
      <footer>${button('free','♫ TOCA LLIURE','mp-gold')}</footer>`;
  }
  function bindBook(root){
    root.addEventListener('click',e=>{
      const key=e.target.closest('[data-mar],[data-track]');
      if(!key)return;
      if(key.dataset.mar==='sound'){
        quiet=!quiet;key.setAttribute('aria-pressed',String(!quiet));
        if(quiet)silence();else{wake();note(2)}
        return;
      }
      wake();
      if(key.dataset.mar==='next')return round?show('swim'):startRound();
      learn=key.hasAttribute('data-track');
      if(learn)songId=Number(key.dataset.track);
      show('piano');
    });
  }
  function concert(){
    const keys=[...names,'ROSSET'].map((name,i)=>`<button type="button" class="mp-key" data-fish="${i}" style="--ink:${colors[i]};--i:${i}" aria-label="${name}, ${solfa[i]}">
        ${friend(i)}<span class="mp-ivory"><b>${solfa[i]}</b></span></button>`).join('');
    return `<div class="mp-lesson">
        ${pipa}
        <div><p role="status"></p><div class="mp-bars"></div></div>
      </div>
      <div class="mp-keys">${keys}</div>
      <footer>
        ${button('toggle',learn?'TOCA LLIURE':'♫ AMB NA PIPA','mp-gold')}
        ${button('music','♫ ESCOLTA')}
        ${learn?button('restart','TORNA A TOCAR'):button('clear','NETEJA')}
      </footer>`;
  }
  function scene(){
    if(mode==='choice'){
      const music='<span class="jocs-lupa-card-thumb mp-thumb mp-music">'+friend(6)+'<b>♫</b>'+friend(0)+'</span>';
      const card=(act,label,img)=>`<button type="button" class="jocs-lupa-card" data-mar="${act}">${img}<span class="jocs-lupa-card-label">${label}</span></button>`;
      return `<div class="f2-scene jocs-lupa jocs-chest-hub univers-vidre-hub mp-choice" style="${universVidreSceneBg('biblioteca')}">
        <div class="f2-window univers-vidre-panel">${close()}${universVidreHeading('LA MAR DE NA PIPA')}
        <div class="f2-illustrated"><div class="jocs-lupa-menu">
        ${card('words',round?'CONTINUAM AMB LES LLETRES':'JUGAM AMB LES LLETRES',thumb())}
        ${card('album','EL CANÇONER MÀGIC',music)}</div></div></div></div>`;
    }
    if(mode==='intro'){
      const art=`<div class="mp-preview">${pipa}<div>${[...'MAR'].map(c=>`<b>${c}</b>`).join('')}</div></div>`;
      return access02Scene('LA MAR DE NA PIPA','biblioteca',art,
        'GUIA NA PIPA AMB EL DIT. AJUNTA LES LLETRES I DESCOBREIX QUI S’AMAGA A LA MAR!',
        'mar-play','mar-exit',round||count?'CONTINUAR':'COMENÇAR');
    }
    const play=mode==='swim',book=mode==='book',reef=mode==='reef'||mode==='piano';
    const mist=Array.from({length:15},(_,i)=>`<i style="left:${(i*23+3)%100}%;--time:${7+i%6}s;--delay:-${i*.83}s;--size:${6+(i*7)%17}px"></i>`).join('');
    const sound=`<button class="mp-sound" data-mar="sound" aria-label="So del joc" aria-pressed="${!quiet}">${SOUND_ICON}</button>`;
    const tools=`<div class="mp-tools">${sound}${close()}</div>`;
    const top=play?`<div class="mp-word" aria-label="${round.word}">${wordBar()}</div>`:
      `<h2>${book?'CANÇONER MÀGIC':reef?(count===names.length?(learn?lessons[songId].title:'EL PIANO DE LA MAR'):'EL MEU ESCULL'):bonusWin?'MOLT BÉ!':unlocked?'ELS SET AMICS!':'UN NOU AMIC!'}</h2>`;
    const collection=mode==='piano'?button('book','‹ CANÇONER'):book?button('choice','‹ NA PIPA'):bonusWin||unlocked&&play?`<b class="mp-score">★ ${completed+(play?1:0)}/6</b>`:play&&count?button('reef',`ESCULL · ${count}/6`):`<b class="mp-score">AMICS · ${count}/6</b>`;
    let body;
    if(book){body=bookScene()}else if(play){
      body=`<div class="mp-pool">${bubbles()}<div class="mp-swimmer">${pipa}</div></div>
        <div class="mp-floor" aria-hidden="true">${names.slice(0,count).map((_,i)=>friend(i)).join('')}</div>
        <footer><span class="mp-message" role="status"></span>${button('hint','✦ PISTA')}</footer>`;
    }else if(reef&&count===names.length){
      body=concert();
    }else if(reef){
      body=`<div class="mp-band">${group()}</div>
        <div class="mp-song"><span role="status"></span><div class="mp-tune">${score()}</div></div>
        <footer>${button('clear','NETEJA')}${button('music','♫ ESCOLTA')}${button('next',round?'CONTINUAR':count===names.length?'TORNA A JUGAR':'MÉS AMICS','mp-gold')}</footer>`;
    }else if(bonusWin){
      const art=previous<6?friend(previous):`<img class="mp-prize" src="imagenes/mar-pipa/paraules/${previous}.svg" alt="">`;
      body=`<div class="mp-discovery"><div class="mp-pair">${pipa}${art}</div>
        <strong>${vocabulary[previous]}</strong><p>${completed===6?'★ HAS TROBAT LES SIS PARAULES! ★':'MOLT BÉ! HO HAS ACONSEGUIT!'}</p>
        <div>${button('choice','‹ NA PIPA')}${button('next',completed===6?'TORNAM A JUGAR':'UNA ALTRA PARAULA ›','mp-gold')}</div></div>`;
    }else if(unlocked){
      body=`<div class="mp-discovery mp-gift"><div class="mp-parade">${[0,1,2,3,4,5,6].map(i=>friend(i)).join('')}</div>
        <strong>HAS DESCOBERT EL CANÇONER MÀGIC!</strong><p>ELS SET AMICS T’HAN PREPARAT UNA SORPRESA!</p>
        <div>${button('reef','♫ DESCOBRIM-LA!','mp-gold')}</div></div>`;
    }else{
      body=`<div class="mp-discovery">
        <div class="mp-pair">${pipa}${friend(previous)}</div>
        <strong>${vocabulary[previous]}</strong>
        <p>ARA NEDARÀ AMB TU!</p>
        <div>${button('reef','♫ EL MEU ESCULL')}${button('next','UN ALTRE AMIC ›','mp-gold')}</div></div>`;
    }
    return `<section class="mp-sea mp-${mode} ${count===names.length?'mp-night'+(reef?' mp-concert':''):''}" aria-label="La mar de na Pipa">
      <div class="mp-air" aria-hidden="true">${mist}</div>
      <header>${collection}${top}${tools}</header>${body}</section>`;
  }
  function splash(el){
    if(reduced())return;
    const area=el.parentElement;
    const x=el.offsetLeft,y=el.offsetTop;
    for(let i=0;i<10;i++){
      const spark=document.createElement('i'),a=i*Math.PI/5;
      spark.className='mp-foam';
      spark.style.cssText=`left:${x}px;top:${y}px;--x:${Math.cos(a)*68}px;--y:${Math.sin(a)*58-26}px`;
      area.append(spark);
      spark.addEventListener('animationend',()=>spark.remove(),{once:true});
    }
  }

  function swim(pool,message){
    const player=pool.querySelector('.mp-swimmer');
    const pearls=round.balls.map((_,i)=>pool.querySelector('[data-pearl="'+i+'"]'));
    const bar=pool.parentElement.querySelector('.mp-word');
    const target=i=>({...round.balls[i],i});
    let x=.09,y=.5,heading=1,frame=0,last=0,finger=null;
    const queue=[];
    let hintTimer;
    function guide(text){
      clearTimeout(hintTimer);
      if(!round.help)hintTimer=setTimeout(()=>{round.help=true;guide()},6000);
      const letter=round.word[round.step];
      message.textContent=text||(!round.step?'TOCA LA '+letter+' O GUIA NA PIPA AMB EL DIT':'ARA CERCA LA '+letter+'!');
      round.balls.forEach((b,i)=>{
        pearls[i]?.classList.toggle('mp-lit',round.help&&b.letter===letter&&!b.used);
      });
    }
    function collect(i){
      const b=round.balls[i],el=pearls[i];
      if(b.used)return;
      if(round.word[round.step]!==b.letter){
        if(!reduced())el.firstElementChild.animate([{translate:'-7px'},{translate:'7px'},{translate:'0px'}],{duration:210});
        round.help=true;guide('PROVA LA '+round.word[round.step]+' QUE BRILLA!');
        return;
      }
      splash(el);el.hidden=true;b.used=true;note(round.step++);
      bar.innerHTML=wordBar();
      if(round.step===round.word.length){
        previous=round.id;bonusWin=round.bonus;
        if(bonusWin)completed++;
        else if(++count===names.length)unlock();
        round=null;show('win');return;
      }
      round.help=round.id===0&&!round.bonus;
      guide();
    }
    function draw(){
      player.style.left=x*100+'%';player.style.top=y*100+'%';
      player.style.setProperty('--dir',heading);
    }
    function tick(now){
      frame=0;
      const goal=queue[0],w=pool.clientWidth,h=pool.clientHeight;
      if(!goal||!w||!h||!round)return;
      const dx=(goal.x-x)*w,dy=(goal.y-y)*h,d=Math.hypot(dx,dy);
      const stride=Math.min(last?now-last:16,40)*Math.max(.78,w/675);
      const arrived=d<=stride||reduced();
      if(Math.abs(dx)>2)heading=Math.sign(dx);
      x=arrived?goal.x:x+dx*stride/d/w;
      y=arrived?goal.y:y+dy*stride/d/h;
      last=now;draw();
      if(arrived){
        queue.shift();
        if(goal.i!=null)collect(goal.i);
      }else if(goal.i==null){
        const hit=round.balls.findIndex((b,i)=>!b.used&&b.letter===round.word[round.step]&&
          Math.hypot((b.x-x)*w,(b.y-y)*h)<pearls[i].offsetWidth*.42);
        if(hit>=0)collect(hit);
      }
      if(round&&queue.length)frame=requestAnimationFrame(tick);
    }
    function aim(goal){
      wake();
      queue.push(goal);
      if(!frame){last=0;frame=requestAnimationFrame(tick)}
    }
    function point(e,drag){
      const box=pool.getBoundingClientRect();
      const px=e.clientX-box.x,py=e.clientY-box.y;
      const i=round.balls.findIndex((b,k)=>!b.used&&
        Math.hypot(px-b.x*box.width,py-b.y*box.height)<=pearls[k].offsetWidth*.56);
      if(!drag&&i>=0){
        if(!queue.some(g=>g.i===i))aim(target(i));
        return;
      }
      // Keep successive correct contacts even if a quick swipe outruns Pipa.
      if(drag){
        if(i>=0&&queue.some(g=>g.i===i))return;
        while(queue.length){
          const tail=queue.at(-1);
          if(tail.i!=null&&tail.letter===round.word[round.step+queue.length-1])break;
          queue.pop();
        }
      }else queue.length=0;
      const clamp=v=>Math.min(.94,Math.max(.06,v));
      aim(i>=0?target(i):{x:clamp(px/box.width),y:clamp(py/box.height)});
    }
    pool.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      finger=e.pointerId;pool.setPointerCapture(finger);point(e,false);
    });
    pool.addEventListener('pointermove',e=>{if(e.pointerId===finger)point(e,true)});
    pool.addEventListener('pointerup',e=>{if(e.pointerId===finger)finger=null});
    pool.addEventListener('lostpointercapture',()=>{finger=null});
    pool.addEventListener('click',e=>{
      const el=e.target.closest('[data-pearl]');
      if(el&&!e.detail)aim(target(+el.dataset.pearl));
    });
    pool.parentElement.querySelector('[data-mar="hint"]').onclick=()=>{
      wake();round.help=true;guide('CERCA LA '+round.word[round.step]+' QUE BRILLA!');note(round.step);
    };
    draw();guide();
    return ()=>{clearTimeout(hintTimer);cancelAnimationFrame(frame);queue.length=0};
  }
  function bindConcert(root){
    wake();
    const lesson=lessons[songId],parts=lesson.parts;
    const $=s=>root.querySelector(s);
    const keys=[...root.querySelectorAll('.mp-key')];
    const play=$('[data-mar="music"]'),restart=$('[data-mar="restart"]');
    const erase=$('[data-mar="clear"]'),message=$('.mp-lesson p'),bars=$('.mp-bars');
    const pending=new Set(),contacts=new Map();
    let playing=false,lastTap=null;
    function later(fn,ms){
      const id=setTimeout(()=>{pending.delete(id);fn()},ms);
      pending.add(id);
    }
    function dots(seq,at,done){
      bars.innerHTML=seq.map((n,k)=>`<span class="${k===at?'mp-current':k<done?'mp-done':''}" aria-label="${solfa[n%7]}" style="--ink:${colors[n%7]}">${learn?friend(n%7):solfa[n%7]}</span>`).join('');
    }
    function guide(){
      keys.forEach(key=>key.classList.remove('mp-aim'));
      if(learn){
        restart.hidden=!lesson.finished;
        if(lesson.finished){
          message.textContent='HO HAS ACONSEGUIT!';
          bars.innerHTML='<strong>★ ★ ★ ★</strong>';
          play.textContent='♫ EL CONCERT';
        }else{
          const seq=parts[lesson.verse].map(([n])=>n);
          message.textContent='ARA TU!  ·  '+(lesson.verse+1)+' / 4';
          dots(seq,lesson.cursor,lesson.cursor);
          keys[seq[lesson.cursor]%7].classList.add('mp-aim');
          play.textContent='♫ ESCOLTA';
        }
      }else{
        erase.disabled=!tune.length;
        play.textContent='♫ ESCOLTA';
        message.textContent=tune.length?'LA TEVA MELODIA':'TOCA ELS AMICS I FES MÚSICA!';
        dots(tune,-1,0);
      }
    }
    function resetLights(){
      keys.forEach(k=>k.classList.remove('mp-aim','mp-lit-key'));
      root.classList.remove('mp-show');
    }
    function stopMusic(){
      pending.forEach(clearTimeout);pending.clear();lastTap=null;
      resetLights();
      playing=false;
    }
    function strike(degree,hold=1.1){
      // Keep the descending line below DO without adding another key.
      const lower=learn&&degree===lesson.lowNote;
      piano(pitchOf(degree)*(lower ? .5 : 1),hold);
      const n=degree%7;
      const key=keys[n];
      key.classList.add('mp-lit-key');
      if(!reduced()){
        const sprite=key.querySelector('.mp-friend');
        sprite.animate([{translate:'0 0'},{translate:'0 -13%'},{translate:'0 0'}],{duration:280,easing:'ease-out'});
      }
      const beat=key.dataset.beat=String(Number(key.dataset.beat||0)+1);
      later(()=>{if(key.dataset.beat===beat)key.classList.remove('mp-lit-key')},learn&&(lesson.style||songId===0)?170:330);
    }
    function burritoConcert(preview){
      const step=60000/(105*2);
      const at=(beat,fn)=>later(fn,120+beat*step);
      const chords={
        G:[98,146.83,196,246.94,293.66],
        C:[130.81,196,164.81,196,261.63],
        D:[146.83,110,185,220,261.63]
      };
      function strum(beat,chord,soft=false){
        const [bass,fifth,...triad]=chords[chord];
        at(beat,()=>piano(bass,1.26,.058));
        at(beat+2,()=>piano(fifth,1.02,.049));
        for(const offset of [1,3]){
          triad.forEach((f,j)=>at(beat+offset+j*.03,()=>piano(f,.46,soft ? .014 : .023)));
        }
      }
      function opening(start,repeat){
        // The three pickup notes precede the first strong beat.
        strum(start+3,'G',true);strum(start+7,'C');strum(start+11,'D');
        let beat=start;
        burritoVerse.forEach((part,j)=>{
          const notes=part.map(([n])=>n);
          part.forEach(([n,duration],idx)=>{
            at(beat,()=>{
              message.textContent=(preview?'ESCOLTA NA PIPA':'TOTS JUNTS!')+'  ·  '+(j+1)+' / 4';
              dots(notes,idx,idx);
              strike(n,.55+duration*.71);
            });
            beat+=duration;
          });
        });
        if(repeat)strum(start+15,'G');
        else at(start+15,()=>piano(98,1.2,.056));
      }
      function answer(start){
        strum(start+2,'C');strum(start+6,'G');strum(start+10,'D');
        const reply=[
          [[4,0],[4,1],[4,2]],[[4,4],[4,5],[4,6]],
          [[6,8],[6,9],[5,10],[5,11]],[[4,12],[4,13.5]]
        ];
        reply.forEach(part=>{
          const notes=part.map(([n])=>n);
          part.forEach(([n,t],i)=>at(start+t,()=>{
            message.textContent='TOTS JUNTS!';
            dots(notes,i,i);
            strike(n,i===part.length-1?1.54:1.04);
          }));
        });
        at(start+13,()=>piano(369.99,.74,.116));
        at(start+14,()=>{piano(98,1.62,.075);piano(246.94,1.3,.048);piano(293.66,1.32,.04)});
      }
      root.classList.add('mp-show');
      opening(0,!preview);
      if(preview)return 120+step*18.5;
      opening(16,true);answer(33);
      return 120+step*50;
    }
    function songConcert(full){
      const step=lesson.step;
      const at=(beat,fn)=>later(fn,120+beat*step);
      const hz=midi=>440*2**((midi-69)/12);
      root.classList.add('mp-show');
      let beat=0;
      const repeats=full&&['guitar','bounce'].includes(lesson.style)?2:1;
      for(let repeat=0;repeat<repeats;repeat++){
        const start=beat;
        for(const [offset,bass,third,fifth] of lesson.chords){
          const down=start+offset;
          at(down,()=>piano(hz(bass),1.7,.068));
          if(lesson.style==='bells'){
            at(down+1,()=>piano(hz(third),1.3,.032));
            at(down+3,()=>piano(hz(fifth),1.65,.029));
          }else if(lesson.style==='guitar'){
            for(const pos of [1,3]){
              at(down+pos,()=>piano(hz(third),.59,.04));
              at(down+pos+.09,()=>piano(hz(fifth),.7,.04));
            }
          }else{
            for(const pos of (lesson.style==='pop'?[1,3]:[2,4])){
              at(down+pos,()=>{
                piano(hz(third),.48,.034);piano(hz(fifth),.54,.034);
              });
            }
          }
        }
        const playPart=(part,j)=>{
          const notes=part.map(([n])=>n);
          part.forEach(([n,duration],idx)=>{
            at(beat,()=>{
              const caption=full?'TOTS JUNTS!':'ESCOLTA NA PIPA';
              message.textContent=j==null?caption:caption+'  ·  '+(j+1)+' / 4';
              dots(notes,idx,idx);
              strike(n,Math.min(1.95,.48+duration*step/850));
              if(lesson.style==='bells')piano(pitchOf(n)*2,1.42,.022);
            });
            beat+=duration;
          });
        };
        lesson.intro?.forEach(part=>playPart(part));
        parts.forEach(playPart);
        if(lesson.style==='bounce'){
          at(beat,()=>strike(5,.72));at(beat+6,()=>strike(7,1.12));beat+=16;
        }
      }
      // The sung tunes resolve on their own last note and chord.
      if(lesson.style==='guitar'||lesson.style==='pop')return 120+beat*step+180;
      at(beat,()=>{
        const [bass,n]=({bells:[45,5],bounce:[48,7]})[lesson.style];
        piano(hz(bass),1.05,.075);piano(pitchOf(n),1.12,.083);
      });
      return 120+beat*step+820;
    }
    function perform(){
      stopMusic();
      playing=true;
      play.textContent='■ ATURA';
      let ms=100;
      if(learn||!tune.length){
        const full=lesson.finished||!learn;
        if(songId===0&&(full||lesson.verse===0)){
          const duration=burritoConcert(!full);
          later(()=>{stopMusic();guide()},duration);
          return;
        }
        if(lesson.style&&(full||lesson.preview)){
          lesson.preview=false;
          later(()=>{stopMusic();guide()},songConcert(full));
          return;
        }
        const tempo=lesson.style?Math.max(238,lesson.step*1.52):songId===0?365:full?460:575;
        const passage=full?parts:[parts[lesson.verse]];
        if(full){
          root.classList.add('mp-show');
          harmony.forEach(([bass,low,high],bar)=>{
            const down=ms+bar*tempo*3;
            later(()=>piano(bass,1.3,.09),down);
            for(const step of [1,2])later(()=>{
              piano(low,.7,.035);piano(high,.73,.038);
            },down+tempo*step);
          });
        }
        passage.forEach((part,j)=>{
          const notes=part.map(([n])=>n);
          part.forEach(([n,duration],idx)=>{
            later(()=>{
              message.textContent=full?'EL VALS DE NA PIPA  ·  '+(j+1)+' / 4':'ESCOLTA NA PIPA  ·  '+(lesson.verse+1)+' / 4';
              dots(notes,idx,idx);
              strike(n,songId===0 ? .55+duration*.71:duration===1?1.05:1.75);
            },ms);
            ms+=duration*tempo;
          });
        });
      }else{
        tune.forEach((n,idx)=>{
          if(idx)ms+=gaps[idx]??370;
          later(()=>{strike(n);dots(tune,idx,0)},ms);
        });
        ms+=750;
      }
      later(()=>{stopMusic();guide()},ms);
    }
    function press(n){
      wake();
      if(playing&&lesson.finished&&learn){strike(n);return}
      if(playing){
        stopMusic();
        guide();
      }
      const expected=learn&&!lesson.finished?parts[lesson.verse][lesson.cursor][0]:null;
      strike(expected!==null&&expected%7===n?expected:n);
      if(!learn){
        const now=performance.now();
        gaps.push(lastTap==null?370:Math.min(1400,Math.round(now-lastTap)));
        lastTap=now;
        tune.push(n);
        if(tune.length>12){tune.shift();gaps.shift()}
        guide();dots(tune,tune.length-1,0);
        return;
      }
      if(lesson.finished)return;
      if(n!==expected%7){
        message.textContent='TOCA EL '+solfa[expected%7]+' QUE BRILLA!';
        return;
      }
      if(++lesson.cursor<parts[lesson.verse].length){guide();return}
      dots(parts[lesson.verse].map(([id])=>id),-1,lesson.cursor);
      keys[n].classList.remove('mp-aim');
      lesson.cursor=0;
      if(lesson.verse===parts.length-1){
        lesson.finished=true;guide();
      }else{
        lesson.verse++;
        message.textContent='MOLT BÉ!  ·  '+lesson.verse+' / 4';
      }
      playing=true;play.textContent='■ ATURA';
      later(perform,800);
    }
    const board=$('.mp-keys');
    // Press on contact, including simultaneous fingers. A glide plays each crossed key.
    board.addEventListener('pointerdown',e=>{
      const key=e.target.closest('[data-fish]');
      if(!key||e.button!==0)return;
      board.setPointerCapture(e.pointerId);
      contacts.set(e.pointerId,key);
      press(+key.dataset.fish);
    });
    board.addEventListener('pointermove',e=>{
      if(!contacts.has(e.pointerId))return;
      const key=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-fish]');
      if(!key||contacts.get(e.pointerId)===key)return;
      contacts.set(e.pointerId,key);
      press(+key.dataset.fish);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      board.addEventListener(type,e=>contacts.delete(e.pointerId));
    }
    board.addEventListener('click',e=>{
      const key=e.target.closest('[data-fish]');
      if(key&&!e.detail)press(+key.dataset.fish);
    });
    root.addEventListener('click',e=>{
      const key=e.target.closest('[data-mar]');
      if(!key)return;
      const act=key.dataset.mar;
      if(act==='sound'){
        quiet=!quiet;key.setAttribute('aria-pressed',String(!quiet));
        if(quiet)silence();else wake();
        return;
      }
      wake();
      if(act==='book'){show('book')}
      else if(act==='toggle'){learn=!learn;show('piano')}
      else if(act==='next'){round?show('swim'):startRound()}
      else if(act==='clear'){stopMusic();silence();tune=[];gaps.length=0;guide()}
      else if(act==='restart'){lesson.finished=false;lesson.verse=lesson.cursor=0;guide();perform()}
      else if(act==='music'){
        if(playing){stopMusic();silence();guide()}
        else perform();
      }
    });
    function pause(){
      if(document.hidden){stopMusic();silence();contacts.clear();guide()}
    }
    document.addEventListener('visibilitychange',pause);
    guide();
    if(learn&&(lesson.style==='guitar'||lesson.style==='pop')&&!lesson.verse&&!lesson.cursor)lesson.preview=true;
    if(learn&&((!lesson.finished&&!lesson.cursor)||(songId===0&&lesson.finished)))perform();
    return ()=>{
      document.removeEventListener('visibilitychange',pause);
      stopMusic();contacts.clear();silence();
    };
  }
  function bind(){
    stop?.();stop=null;
    const choice=app.querySelector('.mp-choice');
    if(choice){
      silence();
      choice.querySelector('[data-mar="words"]').onclick=begin;
      choice.querySelector('[data-mar="album"]').onclick=()=>{wake();show('book')};
      return;
    }
    const root=app.querySelector('.mp-sea');
    if(!root){silence();return}
    // Some touch browsers suppress the click immediately following a drag.
    root.addEventListener('touchend',e=>{
      if(!e.cancelable||e.touches.length)return;
      const button=e.target.closest('button');
      if(!button||button.matches('[data-pearl],.mp-key'))return;
      const t=e.changedTouches[0];
      e.preventDefault();
      if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
    },{passive:false});
    root.querySelector('[data-mar="choice"]')?.addEventListener('click',e=>{e.stopPropagation();show('choice')});
    if(mode==='book'){bindBook(root);return}
    if(mode==='piano'){stop=bindConcert(root);return}
    const pending=new Set(),song=root.querySelector('.mp-song span'),music=root.querySelector('[data-mar="music"]');
    const later=(fn,ms)=>{
      const timer=setTimeout(()=>{pending.delete(timer);fn()},ms);
      pending.add(timer);
    };
    const cleanup=mode==='swim'?swim(root.querySelector('.mp-pool'),root.querySelector('.mp-message')):null;
    const staff=root.querySelector('.mp-tune'),erase=root.querySelector('[data-mar="clear"]');
    function ready(){
      erase.disabled=!tune.length;
      song.textContent=tune.length?'LA TEVA MELODIA':'TOCA ELS AMICS I FES MÚSICA!';
      staff.innerHTML=score();
    }
    function cancel(){
      pending.forEach(clearTimeout);pending.clear();
      if(music){
        music.textContent='♫ ESCOLTA';
        staff.querySelector('.mp-beat')?.classList.remove('mp-beat');
      }
    }
    function pause(){if(document.hidden){cancel();silence()}}
    document.addEventListener('visibilitychange',pause);
    stop=()=>{cleanup?.();cancel();document.removeEventListener('visibilitychange',pause)};
    if(mode==='win'){
      if(unlocked&&!bonusWin)pitches.forEach((hz,i)=>later(()=>piano(hz,.68),120+i*230));
      else [2,4,5].forEach((n,i)=>later(()=>note(n),135+i*135));
    }
    if(song)ready();
    function sing(i,idx){
      const fish=root.querySelector('[data-fish="'+i+'"]');
      piano(pitches[i]);
      if(!reduced()){
        fish.animate([{scale:'1',rotate:'0deg'},{scale:'1.14',rotate:'-6deg'},{scale:'1',rotate:'0deg'}],{duration:360});
      }
      song.textContent=names[i];
      staff.querySelector('.mp-beat')?.classList.remove('mp-beat');
      staff.children[idx]?.classList.add('mp-beat');
      root.querySelector('.mp-playing')?.classList.remove('mp-playing');
      fish.classList.add('mp-playing');
    }
    root.addEventListener('click',e=>{
      const key=e.target.closest('[data-mar],[data-fish]');
      if(!key)return;
      const act=key.dataset.mar;
      if(act==='sound'){
        quiet=!quiet;key.setAttribute('aria-pressed',String(!quiet));
        if(quiet){cancel();silence()}else{wake();later(()=>note(4),60)}
        return;
      }
      wake();
      if(act==='next')return round?show('swim'):startRound();
      if(act==='reef')return show('reef');
      if(key.hasAttribute('data-fish')){
        cancel();
        const i=+key.dataset.fish;
        tune.push(i);gaps.push(370);if(tune.length>12){tune.shift();gaps.shift()}
        ready();sing(i,tune.length-1);
      }else if(act==='clear'){
        cancel();tune=[];gaps.length=0;ready();
        root.querySelector('.mp-playing')?.classList.remove('mp-playing');
      }else if(act==='music'){
        if(pending.size){cancel();return}
        const sequence=tune.length?tune.slice():Array.from({length:count},(_,i)=>i);
        if(!tune.length)sequence.push(...sequence.slice(0,-1).reverse());
        music.textContent='■ ATURA';
        sequence.forEach((id,i)=>later(()=>sing(id,i),i*370+60));
        later(cancel,sequence.length*370+140);
      }
    });
  }
  function exit(){silence();if(unlocked&&mode!=='choice')show('choice');else back()}
  return {thumb,intro,begin,scene,bind,exit};
})();
