/* PD02 · El mirador. Recursos relatius al mòdul, sense dependències. */
(() => {
  'use strict';
  const base = document.currentScript.src;
  const film = new URL('entrada-03b.mp4',base).href;
  const view = new URL('mirador-03.webp?v=llavor01fr4',base).href;
  const gameURL = new URL('world/index.html?v=autonomia04',base).href;
  const endPicture = 537 / 24;
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  const image = new Image();
  image.alt = 'El mirador del món diminut';
  image.fetchPriority = 'low';
  let active = false, quiet = false, scheduled = false;
  function prepare(){
    if(!image.src || (image.complete && !image.naturalWidth)){
      image.src = view;
      image.decode().catch(()=>{});
    }
    if(!video.src || video.error) video.src = film;
  }
  function onMap(){
    if(scheduled || video.src || navigator.connection?.saveData) return;
    const map = document.querySelector('#app .is-map .art img');
    if(!map) return;
    scheduled = true;
    map.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const run = ()=>{
        scheduled = false;
        if(!active && map.isConnected && !document.hidden && !navigator.connection?.saveData) prepare();
      };
      if(window.requestIdleCallback) requestIdleCallback(run,{timeout:1800});
      else setTimeout(run,350);
    })));
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) onMap()});
  document.addEventListener('click',event=>{
    if(event.target.closest?.('[data-action="music"]')) quiet = musicOn();
  },true);
  function open(){
    if(active) return;
    const map = document.querySelector('#app .is-map .art img');
    if(!map) return;
    active = true;
    const theme = document.getElementById('music');
    const resume = musicOn();
    if(resume) { quiet = false; theme.pause(); }
    const host = document.createElement('div');
    (document.fullscreenElement || document.body).append(host);
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `<style>
      dialog{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;
        margin:0;padding:0;border:none;background:#19190e;color:white;overflow:hidden;
        user-select:none;touch-action:manipulation}
      dialog::backdrop{background:#19190e}
      section{position:absolute;inset:0;margin:auto;width:min(100vw,177.7777778dvh);
        height:min(100dvh,56.25vw);overflow:hidden}
      img,video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
      .approach{transform-origin:76% 74%;animation:zoom .84s ease-in-out forwards}
      @keyframes zoom{to{transform:scale(3.6)}}
      .veil{transition:opacity .42s ease;z-index:1}
      .gone{opacity:0}
      button,output{position:absolute;z-index:4;font:700 clamp(15px,1.7vw,21px) system-ui;
        border:1px solid #e6c27f;border-radius:32px;background:#302219df;color:#fff4d2;
        min-width:46px;min-height:46px;cursor:pointer;top:3%;right:2%;padding:0 12px}
      .exit,.sound{font-size:25px}.sound{right:calc(2% + 54px)}
      .skip,.replay{top:auto;bottom:4%;right:3%;background:#fff1cf;color:#482a15;padding:0 21px}
      .replay{background:#352317cf;color:#fff4d2;font-size:26px;padding:0 12px}
      output{top:auto;bottom:16%;right:50%;transform:translateX(50%);padding:10px 18px;white-space:nowrap;min-height:0}
      /* Punt blanc sobre la llavor marró. Mateixa paleta que els punts del mapa. */
      .seed,.tren,.ant,.invent{left:24.21875%;top:85.694444%;right:auto;transform:translate(-50%,-50%);
        width:clamp(22px,2.4vw,36px);height:clamp(22px,2.4vw,36px);min-width:0;min-height:0;
        box-sizing:border-box;padding:0;appearance:none;border:4px solid #241430;border-radius:50%;
        background:#fff;box-shadow:0 0 0 2px #fff3cc,0 0 14px 6px #ffc545;touch-action:manipulation}
      .seed::before,.tren::before,.ant::before,.invent::before{content:"";position:absolute;inset:-22px;border-radius:50%}
      .seed::after,.tren::after,.ant::after,.invent::after{content:"";position:absolute;inset:-13px;border:2px solid #fff4cc;
        border-radius:50%;animation:llum 1.65s ease-in-out infinite alternate;pointer-events:none}
      @keyframes llum{0%{transform:scale(.88);opacity:.48}100%{transform:scale(1.13);opacity:1}}
      .marcat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
      .rastrell{z-index:3}
      .rosset{top:67.2%;left:71.1%;right:auto;transform:translate(-50%,-50%);background:transparent;
        width:5.7%;aspect-ratio:1;border:0;padding:0;display:grid;place-items:center}
      .rosset[hidden]{display:none}
      .rosset svg{width:53%;filter:drop-shadow(0 1px 3px #552011);animation:crida 2.2s ease-out 1s 2}
      .rosset:active svg{transform:scale(.75)}
      .rosset:focus-visible{outline:3px solid white}
      @keyframes crida{0%,68%,100%{transform:scale(1)}28%{transform:scale(1.34);filter:drop-shadow(0 0 6px #ffcf39)}}
      @media(prefers-reduced-motion:reduce){.rosset svg{animation:none}}
      .pista{top:auto;bottom:4%;color:#51260c;background:#fff2cf;border:3px solid #e6a544;
        padding:.54em 1.15em;box-shadow:0 3px 8px #40180366;pointer-events:none}
      .seed:focus-visible,.tren:focus-visible,.ant:focus-visible,.invent:focus-visible{outline:3px solid white;outline-offset:3px}
      .llavor{position:absolute;inset:0;width:100%;height:100%;border:0;z-index:5}
      .llavor[hidden],.seed[hidden],.tren[hidden],.ant[hidden],.invent[hidden],section.playing>button,section.playing>output{display:none}
      @media(prefers-reduced-motion:reduce){.seed::after,.tren::after,.ant::after,.invent::after{animation:none}}
      @media(prefers-reduced-motion:reduce){.approach{animation:none}.veil{transition:none}}
    </style>
    <dialog aria-label="El món diminut"><section>
      <img class="approach veil" alt="">
      <button class="exit" aria-label="TORNA AL MAPA">×</button>
      <button class="sound" aria-label="SO"></button>
      <button class="skip">BOTA</button>
      <button class="replay" aria-label="TORNA A VEURE L’ENTRADA" hidden>↻</button>
      <button class="rosset" aria-label="ROSSET, M’AJUDES?" hidden><svg viewBox="-20 -20 40 40" aria-hidden="true">
        <path d="M0 -19L5 -6L19 -6L8 3L12 17L0 9L-12 17L-8 3L-19 -6L-5 -6Z" fill="#ffcc47" stroke="#57234d" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M0 -12Q1 -2 9 -1Q1 0 0 9Q-1 0 -9 -1Q-1 -2 0 -12" fill="#fffef0"/></svg></button>
      <button class="seed" aria-label="EL VIATGE DE LA LLAVOR" hidden>
      </button>
      <button class="tren" style="left:32.109375%;top:48.611111%" aria-label="LA VOLTA DEL TRÈVOL" hidden></button><button class="ant" style="left:24.6%;top:64.2%" aria-label="EL FORMIGUER" hidden></button><button class="invent" data-kind="invent1" style="left:60.5%;top:58%" aria-label="EL PORT · LA VELA DE ROSELLA" hidden></button><button class="invent" data-kind="invent2" style="left:47.7%;top:25.8%" aria-label="LES CAMPANETES" hidden></button><button class="invent" data-kind="invent3" style="left:38.2%;top:38.8%" aria-label="ELS PÈSOLS SALTADORS" hidden></button><button class="invent" data-kind="invent4" style="left:12.4%;top:30.3%" aria-label="LA MADUIXA GEGANT" hidden></button><button class="invent" data-kind="invent5" style="left:60%;top:26%" aria-label="LA SÍNIA DELS GIRA-SOLS" hidden></button><output hidden></output>
    </section></dialog>`;
    const q = s=>root.querySelector(s);
    const box=q('dialog'), stage=q('section'), cover=q('.approach'), skip=q('.skip'),
      sound=q('.sound'), replay=q('.replay'), info=q('output');
    const controller = new AbortController();
    const listen=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal});
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode='intro', running=false, zoomed=false, shouldResume=false, introTimer, waitTimer, frame;
    cover.src=map.currentSrc || map.src;
    stage.prepend(image,video);
    box.showModal();
    function paintSound(){
      video.muted=quiet;
      sound.textContent=quiet?'♩̸':'♫';
      sound.setAttribute('aria-pressed',String(!quiet));
    }
    function note(message){info.textContent=message;info.hidden=!message}
    function reveal(){
      if(mode==='intro' && zoomed && running){
        cover.classList.add('gone');note('');
      }
    }
    const seed=q('.seed'),tren=q('.tren'),ant=q('.ant'),invents=[...root.querySelectorAll('.invent')];
    const markers=[seed,tren,ant,...invents],names=['seed','train','ants','invent1','invent2','invent3','invent4','invent5'];
    const unlocked=[[1,4],[2,3],[3,2],[3,1],[2,0]];
    let selected='seed';
    function garden(){
      try{return (loaded&&game.contentWindow.DiminutWorld.state())||JSON.parse(localStorage.getItem('enu.diminut.intercanvi.09.v1'))||{}}catch{return {}}
    }
    function points(show){
      q('.rosset').hidden=!show;
      const state=show?garden():{};
      markers.forEach((b,i)=>{const a=i>=3?state.delivered?.[unlocked[i-3][0]]:null;b.hidden=!show||(i>=3&&!(a&&(a.kind===unlocked[i-3][1]||a.crops?.includes(unlocked[i-3][1]))))})
    }
    // La còpia de la il·lustració conserva el punt fins i tot si el botó no es pinta.
    const surface=document.createElement('canvas');
    surface.className='marcat';surface.hidden=true;surface.setAttribute('aria-hidden','true');
    stage.insertBefore(surface,seed);
    function paintView(){
      if(surface.hidden){
        surface.width=image.naturalWidth;surface.height=image.naturalHeight;
        const c=surface.getContext('2d');
        if(!c)return;
        c.drawImage(image,1.65,0,surface.width-1.65,surface.height,0,0,surface.width-1.65,surface.height);
        c.drawImage(image,surface.width-1,0,1,surface.height,surface.width-2,0,2,surface.height);
        const scale=surface.width/1280;
        for(const [radius,color] of [[17,'#fff3cc'],[15,'#241430'],[10.5,'white']]){
          c.beginPath();c.arc(310*scale,617*surface.height/720,radius*scale,0,Math.PI*2);
          c.fillStyle=color;c.fill();c.beginPath();c.arc(411*scale,350*surface.height/720,radius*scale,0,Math.PI*2);c.fill();
        }
        if(loaded)game.contentWindow.DiminutWorld.paint(c);
        for(const [i,b] of markers.entries())if(i>=2&&!b.hidden){
          const x=parseFloat(b.style.left)*surface.width/100,y=parseFloat(b.style.top)*surface.height/100;
          for(const [radius,color] of [[17,'#fff3cc'],[15,'#241430'],[10.5,'white']]){c.beginPath();c.arc(x,y,radius*scale,0,Math.PI*2);c.fillStyle=color;c.fill()}
        }
        surface.hidden=false;
      }
    }
    let game=null, loaded=false, waiting=false, stall, fade, tipTimer, entering=false;
    // Un sol estel neix al mocador d'en Rosset. El dibuix sempre es pot tocar,
    // fins i tot mentre l'estel es mou. El progrés és el de les aventures.
    const trail=document.createElement('canvas'),hint=document.createElement('output');
    trail.className='marcat rastrell';trail.setAttribute('aria-hidden','true');
    trail.width=1280;trail.height=720;trail.hidden=true;
    hint.className='pista';hint.textContent='TOCA EL PUNT BLANC';hint.hidden=true;
    stage.append(trail,hint);
    const visited=new Set();
    let guideFrame,guideTimer,misses=0,previous=null,guideIndex=0,badge=null,asked=-1,lastAsk=-Infinity;
    function hideGuide(){
      clearTimeout(guideTimer);cancelAnimationFrame(guideFrame);
      trail.hidden=hint.hidden=true;badge=null;
    }
    function guide(index,token=''){
      clearTimeout(guideTimer);cancelAnimationFrame(guideFrame);
      if(mode!=='view'||waiting||markers[index]?.hidden)return;
      guideIndex=index;badge=null;
      const g=trail.getContext('2d');if(!g)return;
      const b=markers[index],X=index?parseFloat(b.style.left)*12.8:310,Y=index?parseFloat(b.style.top)*7.2:617;
      const icon=()=>token&&loaded?game.contentWindow.enllac?.art(token):null;
      const at=u=>[911+(X-911)*u,484+(Y-484)*u-128*Math.sin(Math.PI*u)];
      const star=new Path2D('M0 -1Q.1 -.12 .82 0Q.1 .12 0 1Q-.1 .12 -.82 0Q-.1 -.12 0 -1');
      function shine(x,y,r){
        g.save();g.translate(x,y);g.scale(r,r);g.fillStyle='#fffdeb';g.shadowBlur=10;
        g.lineWidth=2/r;g.strokeStyle='#8c4805';g.stroke(star);
        g.shadowColor='#ffad09';g.fill(star);g.restore();
      }
      let start;
      function draw(ms){
        if(mode!=='view'||waiting)return;
        start??=ms;
        const t=(ms-start)/1000,d=reduce?0:1.55,u=Math.min(1,t/(d||1));
        if(t>d+1.6){
          trail.hidden=true;badge=null;
          return;
        }
        trail.hidden=false;g.clearRect(0,0,1280,720);
        g.save();g.globalAlpha=Math.max(0,Math.min(1,(d+1.6-t)*3));
        if(t<d){
          const v=u*u*(3-2*u);
          const end=Math.min(v,.29);
          g.beginPath();g.moveTo(...at(v));
          for(let k=1;k<=20;k++)g.lineTo(...at(v-end*k/20));
          g.strokeStyle='#6b3309a0';g.lineWidth=6;g.stroke();
          g.strokeStyle='#ffe986';g.lineWidth=3;g.stroke();
          for(let k=1;k<=10&&v>k*.028;k++)shine(...at(v-k*.028),9-k*.59);
          shine(...at(v),22);
        }else{
          const r=reduce?34:37+6*Math.sin(5*(t-d));
          g.beginPath();g.arc(X,Y,r,0,Math.PI*2);g.strokeStyle='#73360b';g.lineWidth=7;g.stroke();
          g.strokeStyle='#ffeb87';g.lineWidth=4;g.stroke();
          for(let j=0;j<5;j++){
            const a=j*1.257+(reduce?0:(t-d)*.75);
            shine(X+Math.cos(a)*(r+8),Y+Math.sin(a)*(r+8),9);
          }
        }
        const art=icon();
        if(art||token==='aigua'||token==='musica'){
          const [x0,y0]=t<d?at(u*u*(3-2*u)):[X,Y];
          const offset=index===2?(t<d?u:1):0,x=x0-46*offset,y=y0+14*offset;
          badge=t<d?null:[x,y-63,36,36];
          const R=29;
          g.beginPath();g.arc(x,y-63,R,0,2*Math.PI);g.fillStyle='#fff4c9';g.fill();
          g.strokeStyle='#a65a17';g.lineWidth=4;g.stroke();
          if(art){
            const H=43*art.height/Math.max(art.width,art.height),W=H*art.width/art.height;
            g.drawImage(art,x-W/2,y-63-H/2,W,H)
          }else if(token==='aigua'){
            g.save();g.translate(x,y-63);g.fillStyle='#52cdf8';g.strokeStyle='#125d87';g.lineWidth=2.5;
            const drop=new Path2D('M0 -21C-4 -14 -15 -3 -15 5A15 15 0 0 0 15 5C15 -3 4 -14 0 -21');
            g.fill(drop);g.stroke(drop);shine(-6,3,6);g.restore()
          }else{
            g.fillStyle='#6d325c';g.font='bold 39px sans-serif';g.textAlign='center';g.fillText('♫',x,y-50)
          }
        }
        g.restore();guideFrame=requestAnimationFrame(draw);
      }
      guideFrame=requestAnimationFrame(draw);
    }
    // Recuperam les pistes de la partida real, sense crear una còpia del progrés.
    // L'estel només convida. No entra enlloc ni consumeix res.
    function saved(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
    function unfinished(s){
      const list=[],add=(index,token)=>{
        if(markers[index]?.hidden||list.some(x=>x[0]===index))return;
        const fil=index===0?'niu':index===1?'tren':index!==2?'taller':token==='firefly'?'cova':'hort';
        if(s.rosset?.fil===fil&&fil!=='taller')list.unshift([index,token]);
        else list.push([index,token]);
      };
      const {deep,garden:h}=saved('enu.diminut.formiguer.09.v1'),r=s.rosset;
      for(const k of Array.isArray(r?.noves)?r.noves:[])if(Number.isInteger(k)&&k>=0&&k<=4)add(7-k,'flower'+k);
      const box=s.boxes?.find?.(b=>b?.place==='aboard')||s.boxes?.find?.(b=>b?.place==='ready');
      if(box)add(1,'box'+box.kind);
      const cave=['orgue','bolets','estany'].includes(deep?.pending);
      if(cave&&r?.fil!=='hort')add(2,'firefly');
      const plots=Array.isArray(h?.plots)?h.plots:[],active=a=>a&&!a.picked&&Number.isInteger(a.stage);
      const a=active(plots[h?.taskPlot])?plots[h.taskPlot]:plots.find(active);
      const grain=[0,1,2,3,4].includes(h?.pendingSeed)?h.pendingSeed:r?.grans?.find?.(n=>(n===3||n===4)&&s.seeds?.[n-3]);
      if(grain!=null&&(!plots.length||plots.some(p=>!p||p.picked)))add(2,'seed'+grain);
      if(a)add(2,a.stage<3?'aigua':'flower'+a.kind);
      if(cave)add(2,'firefly');
      const {tune}=saved('enu.diminut.llavor.canco.02.v1');
      if(Array.isArray(tune)&&tune.length>0&&tune.length<=6&&tune.every(n=>[0,1,2].includes(n)))add(0,'musica');
      return list;
    }
    function guideOnReturn(){
      asked=-1;lastAsk=-Infinity;
      const s=garden(),ideas=unfinished(s),now=ideas.map(i=>i.join('/'));
      const fresh=ideas.find((_,i)=>!previous?.includes(now[i]));
      if(fresh)guideTimer=setTimeout(()=>guide(...fresh),previous?850:3000);
      else if(!previous&&!s.seeds?.some(Boolean)&&!s.boxes?.length&&!invents.some(b=>!b.hidden))
        guideTimer=setTimeout(()=>guide(0),5600);
      previous=now;
    }
    function askRosset(direct){
      if(mode!=='view'||waiting||seed.hidden)return;
      const now=performance.now();
      if(now-lastAsk<460)return;
      const options=unfinished(garden());
      for(const seen of [false,true])markers.forEach((m,i)=>{
        if(!m.hidden&&visited.has(names[i])===seen&&!options.some(v=>v[0]===i))options.push([i])
      });
      if(direct){
        misses=0;hint.hidden=true;
        asked=now-lastAsk<11000?(asked+1)%options.length:0;
        lastAsk=now;
      }
      guide(...options[direct?asked:0]);
    }
    q('.rosset').onclick=()=>askRosset(true);
    function discardGame(){
      clearTimeout(stall);
      if(game){try{game.contentWindow.DiminutWorld?.dispose()}catch{}game.remove()}
      game=null;loaded=false;
    }
    function clearLaunch(){
      clearTimeout(tipTimer);cancelAnimationFrame(fade);
      video.volume=1;entering=false;waiting=false;
      markers.forEach(b=>b.removeAttribute('aria-busy'));
    }
    function cannotLoad(){
      const requested=waiting||entering;
      clearLaunch();discardGame();
      if(mode==='view'&&requested)note('TORNA-HO A PROVAR');
    }
    function returnView(){
      if(mode!=='flight')return;
      game.hidden=true;
      surface.hidden=true;mode='view';stage.classList.remove('playing');
      paintSound();showView();
      markers[names.indexOf(selected)]?.focus({preventScroll:true});
    }
    function enterGame(){
      if(!waiting||!loaded||entering||mode!=='view'||document.hidden)return;
      entering=true;
      const finish=async()=>{
        if(!waiting||mode!=='view')return;
        video.pause();shouldResume=false;
        if(document.hidden){entering=false;video.volume=1;return}
        const child=game;let started=false;
        try{started=await child.contentWindow.DiminutWorld.start(selected,quiet)}catch{}
        if(child!==game||!waiting||mode!=='view')return;
        if(!started){cannotLoad();return}
        game.hidden=false;mode='flight';clearLaunch();note('');
        points(false);stage.classList.add('playing');
        game.focus({preventScroll:true});
      };
      // The song lasts 13 seconds longer than the picture. Fade only its live tail.
      if(video.paused||video.ended||video.muted){finish();return}
      const begin=performance.now();
      function soften(now){
        if(!waiting||mode!=='view')return;
        const k=Math.max(0,Math.min(1,(now-begin)/220));
        video.volume=1-k;
        if(k===1)finish();else fade=requestAnimationFrame(soften);
      }
      fade=requestAnimationFrame(soften);
    }
    function prepareGame(){
      if(game||mode!=='view')return;
      const child=game=document.createElement('iframe');
      child.hidden=true;child.title='El món diminut';child.className='llavor';child.allowFullscreen=true;
      child.addEventListener('world-ready',()=>{
        if(child!==game)return;
        clearTimeout(stall);loaded=true;surface.hidden=true;paintView();enterGame();
      });
      child.addEventListener('world-return',e=>{
        if(child!==game||mode!=='flight')return;
        quiet=!!e.detail.quiet;returnView();if(e.detail.error)note("TORNA-HO A PROVAR");
      });
      const fail=()=>{if(child===game&&mode!=='flight')cannotLoad()};
      child.addEventListener('world-update',()=>{if(child===game&&mode==='view'){points(true);surface.hidden=true;paintView()}});
      child.addEventListener('error',fail);
      child.addEventListener('load',()=>{
        if(child!==game||loaded)return;
        try{if(!child.contentWindow.DiminutWorld)fail()}catch{fail()}
      });
      stall=setTimeout(fail,45000);
      child.src=gameURL;stage.append(child);
    }
    function chooseSeed(kind='seed'){
      if(mode!=='view'||waiting||markers[names.indexOf(kind)]?.hidden)return;
      hideGuide();misses=0;visited.add(kind);
      selected=kind;waiting=true;markers[names.indexOf(kind)].setAttribute('aria-busy','true');note('');
      tipTimer=setTimeout(()=>{if(waiting)note('UN MOMENT…')},650);
      prepareGame();enterGame();
    }
    markers.forEach((b,i)=>b.onclick=()=>chooseSeed(names[i]));
    // The white light, the plume and its stalk use the coordinates of the painting.
    listen(stage,'click',e=>{
      if(mode!=='view'||e.target!==stage||seed.hidden)return;
      const r=stage.getBoundingClientRect();
      const x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;
      // Dibuixos en el mateix espai de la il·lustració que els punts blancs.
      const inside=(X,Y,w,h)=>((x-X)/w)**2+((y-Y)/h)**2<=1;
      if(badge&&inside(...badge))return chooseSeed(names[guideIndex]);
      const drawings=[[753,414,114,52],[604,181,70,53],[486,273,95,52],[161,211,111,55],[755,185,77,49]];
      const j=drawings.findIndex((rect,i)=>!invents[i].hidden&&inside(...rect));
      if(j>=0)return chooseSeed(names[j+3]);
      if(inside(400,380,106,65)||(inside(467,364,45,43)&&garden().boxes?.length))return chooseSeed('train');
      if(inside(315,462,82,43)||inside(440,499,80,30))return chooseSeed('ants');
      if(((x-144)/148)**2+((y-332)/114)**2<1||Math.hypot(x-147,y-416)<53||
        Math.hypot(x-316,y-619)<48||(y>410&&y<621&&Math.abs(x-(148+.77*(y-410)-20*Math.sin((y-410)/210)))<36))return chooseSeed();
      if(inside(902,467,52,78)||inside(906,542,57,58)||inside(847,537,45,65))return askRosset(true);
      if(++misses<2)return;
      if(trail.hidden)askRosset(false);
      if(misses>=3)hint.hidden=false;
    });
    function showView(){
      if(mode!=='view') return;
      if(image.naturalWidth && image.complete){
        cover.classList.add('gone');note('');
        const blend=!reduce && video.currentTime>=endPicture-.08 && video.style.opacity!=='0';
        if(blend){
          // Hold the real last frame above the sharp background while its audio continues.
          video.style.zIndex='3';
          video.style.transition='opacity 1.15s ease-in-out';
        }
        video.style.opacity='0';
        points(true);paintView();guideOnReturn();
        if(!navigator.connection?.saveData)prepareGame();
      }else if(image.complete){
        note('TORNA-HO A PROVAR');
      }else note('UN MOMENT…');
    }
    function arrive(stop){
      if(mode!=='intro')return;
      mode='view';
      clearTimeout(introTimer);clearTimeout(waitTimer);cancelAnimationFrame(frame);
      if(stop){video.pause();shouldResume=false}
      skip.hidden=true;replay.hidden=false;
      showView();
    }
    function monitor(){
      if(mode!=='intro')return;
      if(video.currentTime>=endPicture) arrive(false);
      else frame=requestAnimationFrame(monitor);
    }
    function play(){
      video.play().catch(err=>{
        if(mode==='intro' && err.name!=='AbortError')arrive(true);
      });
    }
    function start(first){
      hideGuide();clearLaunch();points(false);surface.hidden=true;
      mode='intro';running=false;zoomed=!first||reduce;shouldResume=false;
      note('');skip.hidden=false;replay.hidden=true;
      prepare();paintSound();
      video.style.transition='none';video.style.zIndex='';
      video.style.opacity='1';
      if(video.currentTime)video.currentTime=0;
      introTimer=setTimeout(()=>{zoomed=true;reveal()},zoomed?0:420);
      waitTimer=setTimeout(()=>{if(!running)note('UN MOMENT…')},1600);
      play();monitor();
    }
    function close(){
      if(mode==='closed')return;
      mode='closed';controller.abort();hideGuide();clearLaunch();discardGame();
      clearTimeout(introTimer);clearTimeout(waitTimer);cancelAnimationFrame(frame);
      video.pause();video.muted=true;
      if(video.readyState)video.currentTime=0;
      box.close();host.remove();video.remove();image.remove();active=false;
      if(resume&&!quiet&&!document.hidden)theme.play().catch(()=>{});
    }
    listen(video,'playing',()=>{running=true;reveal()});
    listen(video,'waiting',()=>{if(mode==='intro'&&running)note('UN MOMENT…')});
    listen(video,'ended',()=>arrive(false));
    listen(video,'error',()=>arrive(true));
    listen(image,'load',showView);listen(image,'error',showView);
    listen(document,'visibilitychange',()=>{
      if(document.hidden){
        shouldResume=!video.paused&&!video.ended&&!waiting&&mode!=='flight';video.pause();
      }else if(waiting)enterGame();
      else if(shouldResume&&mode!=='flight'){shouldResume=false;play()}
    });
    listen(window,'pagehide',close);
    listen(box,'cancel',e=>{
      e.preventDefault();
      if(mode==='flight'){game.contentWindow.DiminutWorld.back();return}
      if(waiting){clearLaunch();discardGame();note('');return}
      close()
    });
    q('.exit').onclick=close;
    skip.onclick=()=>arrive(true);
    replay.onclick=()=>{if(waiting){clearLaunch();discardGame()}start(false)};
    sound.onclick=()=>{quiet=!quiet;paintSound()};
    start(true);
  }
  // The pending festival photo survives destruction of every activity iframe.
  // It lives only in this page's memory, never in a second persistent store.
  const festaDraft=(()=>{
    let row=null,target='',busy=false,savedId='',error='';
    const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
    const eq=(a,b)=>!!a&&!!b&&a.id===b.id&&JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
    function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
    function state(){return {row,target,busy,savedId,error}}
    function hold(next){
      const M=window.InventemModel;
      if(busy||row)throw Error('HI HA UNA FOTO PENDENT');
      if(!M.validPhoto(next?.photo)||!M.validate({...M.empty(),records:[next]}))throw Error('FOTO NO VÀLIDA');
      row=freeze(M.copy(next));target='file';error='';
      try{if(!window.racopapaRecordDisk().active())target='browser'}catch{error='permission'}
      return row
    }
    function discard(id){
      if(busy||!row||row.id!==id)return false;
      row=null;target=error='';return true
    }
    async function save(id){
      if(busy||!row||row.id!==id)return false;
      const item=row;busy=true;error='';
      let disk;
      try{
        const M=window.InventemModel;disk=window.racopapaRecordDisk();
        if(target==='file'||disk.active()){
          target='file';
          if(!disk.active())throw Error('RECUPERA EL FITXER DE RECORDS');
          await disk.save(item);
          if(!disk.info().loaded||!disk.list().some(r=>eq(r,item)))throw Error('NO S’HA CONFIRMAT EL RECORD');
        }else{
          const written=await disk.browserWrite(()=>{
            const previous=M.read(window.localStorage).records.find(r=>r.id===item.id);
            if(previous){if(!eq(previous,item))throw Error('RECORD DIFERENT')}
            else M.write(window.localStorage,d=>{d.records.push(M.copy(item));return d});
            if(!M.read(window.localStorage).records.some(r=>eq(r,item)))throw Error('NO S’HA CONFIRMAT EL RECORD');
          });
          // Native activation may win the lock. Never write to the old browser store in that case.
          if(!written){target='file';throw Error('RECUPERA EL FITXER DE RECORDS')}
        }
        savedId=item.id;row=null;target=error='';return true
      }catch(e){
        error='save';
        if(target==='file')try{if(!disk||!disk.info().writable)error='permission'}catch{error='permission'}
        console.warn('Foto de la festa pendent:',e?.message);return false
      }finally{busy=false}
    }
    return Object.freeze({state,hold,discard,save})
  })();
  window.PD02Mirador={onMap,open,festaDraft};
})();
