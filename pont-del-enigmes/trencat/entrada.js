/* EL PONT TRENCAT · La passarel·la es reconstrueix davant en Tinet.
   L'escena i els gestos comparteixen el sistema de coordenades del pont. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const stage = byId('stage');
  if (!stage || byId('hit-trencat')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(stage.namespaceURI, tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    parent.append(node);
    return node;
  }
  const hit = svg('polygon', {
    id:'hit-trencat', class:'hit', role:'button', tabindex:0, 'aria-label':'EL PONT TRENCAT',
    points:'594,617 790,623 856,666 901,661 977,616 1094,622 1094,779 937,790 812,792 733,767 592,754'
  }, stage);
  const dot = svg('g', {id:'punt-trencat','pointer-events':'none','aria-hidden':'true'}, stage);
  svg('circle', {cx:788,cy:698,r:21,fill:'#ffe4a8','fill-opacity':'.55',class:'pont-ambient-dot'},dot);
  svg('circle', {cx:788,cy:698,r:9,fill:'#fffaf0',stroke:'#241430','stroke-width':4.5},dot);
  const skin=document.createElement('style');
  skin.textContent=`
    #pont-trencat{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;
      overflow:hidden;border:0;background:transparent;color:#fff4d5;touch-action:none}
    #pont-trencat::backdrop{background:transparent}
    #pont-trencat iframe,#pont-trencat .viatge{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
    #pont-trencat .viatge{overflow:hidden;background:transparent}
    #pont-trencat canvas{position:absolute;display:block;pointer-events:none}
    #pont-trencat button{position:absolute;bottom:3%;z-index:2;min-height:max(42px,4.7vw);padding:0 2.1vw;
      font:900 clamp(14px,1.58vw,28px)/1 Georgia,serif;color:#fff4d7;background:none;border:0;
      border-image:url("assets/ui-boto-lila.webp") 0 138 fill / 0 max(38px,4.34vw) / 0 stretch;
      filter:drop-shadow(0 3px 4px #210e38a6)}
    #pont-trencat .surt{left:2%} #pont-trencat .bota{right:2%}
    #pont-trencat .avis{position:absolute;bottom:3%;min-height:44px;left:50%;transform:translateX(-50%);
      font:900 clamp(13px,1.49vw,28px)/1.2 Georgia,serif;color:#482052;border-radius:22px;text-align:center;
      padding:.8em 1.8em;background:#fff0c8;border:3px solid #e6a845;box-shadow:0 4px 10px #210e3866}
    #pont-trencat [hidden]{display:none!important}
  `;
  document.head.append(skin);

  let live = null;
  function openBridge() {
    if (live || stage.closest('[inert]') || document.body.classList.contains('pont-welcome') || document.querySelector('dialog[open]')) return;
    const dialog = live = document.createElement('dialog');
    const life = new AbortController(), opts={signal:life.signal};
    const sound=byId('sound'), toolbar=byId('pont-host-toolbar'), caption=byId('status');
    const soundOn=()=>sound?.getAttribute('aria-pressed')==='true';
    const initial=soundOn();
    let on=initial, ready=false, painted=false, entering=false, failed=false, raf=0, guard, timer, reveal;
    const active=()=>live===dialog;
    const effects=[];
    const previous=[toolbar,caption,document.querySelector('main > header')].filter(Boolean).map(el=>[el,el.style.visibility]);
    for(const [el] of previous)el.style.visibility='hidden';
    dot.style.visibility='hidden';
    dialog.id='pont-trencat';
    dialog.setAttribute('aria-label','EL PONT TRENCAT');
    dialog.innerHTML=`<div class="viatge"><canvas width="1672" height="941" aria-hidden="true"></canvas>
      <span class="avis" role="status" hidden>UN MOMENT…</span>
      <button type="button" class="surt">TORNAR</button>
      <button type="button" class="bota">BOTA</button></div>`;
    const film=dialog.firstChild, canvas=film.querySelector('canvas'), skip=film.querySelector('.bota');
    const status=film.querySelector('.avis'), back=film.querySelector('.surt');
    const frame=document.createElement('iframe');
    frame.title='EL PONT TRENCAT';frame.allow='fullscreen; autoplay';
    frame.inert=true;frame.style.opacity='0';frame.tabIndex=-1;
    function endEffects(){
      cancelAnimationFrame(raf);
      for(const a of effects){a.pause();a.removeAttribute('src');a.load()}
      effects.length=0;
    }
    function exit(restore=true){
      if(!active())return;
      live=null;life.abort();endEffects();
      clearTimeout(timer);clearTimeout(guard);clearTimeout(reveal);
      frame.remove();dialog.remove();
      for(const [el,v] of previous)el.style.visibility=v;
      dot.style.removeProperty('visibility');
      stage.removeAttribute('data-pont-obert');
      if(restore){
        if(on!==soundOn())sound?.click();
        stage.dispatchEvent(new Event('pont-repren'));
        hit.focus({preventScroll:true})
      }
    }
    function waiting(){
      if(!active()||entering||failed)return;
      if(!painted&&!reduced.matches)return;
      skip.hidden=true;status.hidden=false;
    }
    function fail(){
      if(!active()||failed||entering)return;
      failed=true;endEffects();clearTimeout(timer);clearTimeout(guard);frame.remove();
      status.textContent='NO S’HA POGUT OBRIR EL JOC.';status.hidden=false;
      skip.hidden=true;back.focus({preventScroll:true})
    }
    function enter(){
      if(!active()||entering||failed||!painted)return;
      if(!ready){waiting();return}
      entering=true;endEffects();clearTimeout(timer);clearTimeout(guard);
      if(soundOn())sound.click();
      stage.setAttribute('data-pont-obert','trencat');
      skip.hidden=back.hidden=status.hidden=true;
      const duration=reduced.matches?0:375;
      frame.style.transition=film.style.transition='opacity '+duration+'ms ease';
      frame.style.opacity='1';film.style.opacity='0';
      reveal=setTimeout(()=>{
        if(!active())return;
        film.remove();frame.inert=false;frame.removeAttribute('tabindex');
        frame.focus({preventScroll:true});
      },duration+32)
    }
    function finishFilm(){
      if(!active()||failed||painted)return;
      painted=true;cancelAnimationFrame(raf);enter()
    }
    function receive(e){
      if(!active()||failed||e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.joc!=='trencat')return;
      const action=e.data.action;
      if(action==='obert'){ready=true;enter()}
      if(action==='error')fail();
      if((action==='so'||action==='sortir')&&ready&&typeof e.data.so==='boolean')on=e.data.so;
      if(action==='sortir'&&ready)exit()
    }
    window.addEventListener('message',receive,opts);
    window.addEventListener('pagehide',e=>exit(e.persisted),opts);
    dialog.addEventListener('cancel',e=>{e.preventDefault();exit()},opts);
    dialog.addEventListener('close',()=>exit(),opts);
    back.addEventListener('click',()=>exit(),opts);
    skip.addEventListener('click',finishFilm,opts);
    reduced.addEventListener('change',()=>{if(reduced.matches)finishFilm()},opts);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)for(const a of effects)a.pause()
    },opts);
    document.body.append(dialog);dialog.showModal();
    const cache={};
    const parts=['portada','taula','nou','carro','passa1','passa2','passa3','passa4','barca'];
    const art=parts.map(name=>{
      const img=cache[name]=new Image();
      img.fetchPriority='high';img.src='trencat/art/'+name+'.webp';return img.decode()
    });
    timer=setTimeout(fail,26000);
    guard=setTimeout(()=>{if(!entering&&!failed){status.hidden=false}},6500);
    frame.src='trencat/index.html?pont=1&so='+(initial?'1':'0');
    dialog.prepend(frame);
    const stop=()=>!active()||painted||failed;
    if(reduced.matches){
      Promise.allSettled(art);finishFilm();return
    }
    skip.focus({preventScroll:true});
    const river=cache.river=new Image();
    river.src=byId('original').getAttribute('href');
    art.push(river.decode());
    function effect(name,volume){
      if(!initial||document.hidden||stop())return;
      const a=new Audio('trencat/so/'+name+'.wav');effects.push(a);
      a.volume=volume;a.play().catch(()=>{})
    }
    function play(){
      if(stop())return;
      const c=canvas.getContext('2d',{alpha:false});
      if(!c){finishFilm();return}
      let start=null,previous=0,t=0;
      function draw(ms){
        if(stop())return;
        if(start===null)start=ms;
        t=(ms-start)/1000;
        const matrix=stage.getScreenCTM();
        if(!matrix){finishFilm();return}
        const k=Math.min(innerWidth/1672,innerHeight/941);
        const u=smooth(t/1.26),width=1672*mix(matrix.a,k,u);
        canvas.style.cssText='left:'+mix(matrix.e,(innerWidth-k*1672)/2,u)+'px;top:'+
          mix(matrix.f,(innerHeight-k*941)/2,u)+'px;width:'+width+'px;height:'+width*941/1672+'px';
        film.style.backgroundColor='rgba(36,24,50,'+u+')';
        journey(c,cache,t);
        for(const [at,key,gain] of [[.28,'fibra',.14],[1.33,'fusta',.13],[1.62,'fusta',.15],[1.91,'fusta',.19],[3.58,'fibra',.15]]){
          if(t>=at&&previous<at&&t-at<.22)effect(key,gain)
        }
        previous=t;
        if(t>=4.94)finishFilm();else raf=requestAnimationFrame(draw)
      }
      raf=requestAnimationFrame(draw)
    }
    Promise.all(art).then(play).catch(finishFilm)
  }
  hit.addEventListener('click',openBridge);
  hit.addEventListener('keydown',e=>{
    if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openBridge()}
  });

  function mix(a,b,u){return a+(b-a)*u}
  function smooth(u){u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
  function journey(c,a,t){
    const W=1672,H=941;
    function glow(x,y,r,alpha,tint='255,219,96'){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+tint+','+alpha+')');g.addColorStop(1,'rgba('+tint+',0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    function spark(x,y,r){
      if(r<=0)return;
      glow(x,y,r*3.1,.78);
      c.fillStyle='#fffee1';c.beginPath();c.moveTo(x,y-r);
      for(let k=0;k<4;k++)c.quadraticCurveTo(x,y,x+r*Math.cos(k*Math.PI/2),y+r*Math.sin(k*Math.PI/2));
      c.fill()
    }
    function ripples(x,y,r){
      for(let j=0;j<3;j++){
        const p=(t*1.1+j/3)%1;
        c.strokeStyle='rgba(254,255,225,'+.82*(1-p)+')';c.lineWidth=1.2;
        c.beginPath();c.ellipse(x,y+3*p,r*(.62+p*.61),r*(.09+.13*p),0,0,Math.PI*2);c.stroke()
      }
    }
    c.save();
    const u=smooth(t/2.5),v=smooth((t-2.45)/1.78),dissolve=smooth((t-3.85)/.96);
    const scale=1+u*1.38+v*1.21;
    c.translate(W/2,H/2);c.scale(scale,scale);
    c.translate(-mix(836,813,u)-v*27,-mix(470.5,649,u)-v*38);
    c.drawImage(a.river,0,0,W,H);
    ripples(870,776,42);ripples(804,755,31);
    const trace=smooth((t-.05)/1.12);
    for(let i=0;i<32;i++){
      const p=trace-i*.011;if(p<0)break;
      spark(788+93*p+12*Math.sin(p*7),698+67*p-76*Math.sin(Math.PI*p),
        (i===0?13:4.7)*(1-i/32)*(1-smooth((t-1.11)/.66)))
    }
    for(let k=0;k<3;k++){
      const dt=t-.64-.29*k,p=smooth(dt/.69);
      if(dt<=0)continue;
      const x=mix(873,854+4*k,p),y=mix(756,675+12*k,p)-48*Math.sin(p*Math.PI);
      c.save();c.globalAlpha=smooth(dt/.29);c.translate(x,y);
      c.rotate(mix(-.43+(k-1)*.52,-.082,p)+.09*Math.sin(p*Math.PI*2));
      c.fillStyle='#4222159c';c.fillRect(-57,-2,114,11);
      c.drawImage(a.taula,-58,-7,116,16);c.restore();
      const f=dt-.69;
      if(f>0&&f<.61)for(let i=0;i<12;i++){
        const j=f/.61;
        spark(x+(i%2?54:-54)+j*(14*Math.sin(i*12)),y-j*(11+i*3)+j*j*17,(1-j)*(2+i%4))
      }
    }
    const sail=smooth((t-1.27)/2.62);
    if(sail>0){
      const x=998-69*sail,y=749+39*sail,h=50+84*sail;
      c.save();c.globalAlpha=smooth((t-1.4)/.78);
      ripples(x,y,h*.41);
      c.translate(x,y+1.9*Math.sin(t*5));
      c.rotate(.05*Math.sin(t*3));c.drawImage(a.barca,-h*.35,-h,h*.67,h);c.restore()
    }
    const run=smooth((t-.83)/2.85);
    if(run>0){
      const x=685+149*run,y=689+14*run,rot=(x-685)/10.35;
      c.save();c.globalAlpha=smooth((t-.94)/.74);
      c.fillStyle='#4320104a';
      for(const [u,w] of [[-67,24],[0,38]]){
        c.beginPath();c.ellipse(x+u,y,w,2.1,0,0,Math.PI*2);c.fill()
      }
      c.drawImage(a['passa'+(1+Math.floor((x-685)/8)%4)],x-102,y-68,66,70);
      c.translate(x,y);c.rotate(.068);
      for(const [dx,dy] of [[-13,-35],[11,-34],[0,-46]])c.drawImage(a.nou,dx-11,dy-10,23,23);
      c.drawImage(a.carro,-48,-33,82,33.5);
      for(const dx of [-20,20]){
        c.save();c.translate(dx,-10.7);c.beginPath();c.arc(0,0,9.5,0,Math.PI*2);c.clip();
        c.rotate(rot);c.drawImage(a.carro,-48-dx,-22.3,82,33.5);c.restore()
      }
      c.restore()
    }
    for(let k=0;k<33;k++){
      const p=((k*.313+t*.41)%1),x=669+(k*71)%327+20*Math.sin(k*457+p*4);
      spark(x,708-138*p+31*Math.cos(k),Math.sin(p*Math.PI)*3.2*smooth(t/.68))
    }
    c.restore();
    if(dissolve){
      c.save();c.globalAlpha=dissolve;c.drawImage(a.portada,0,0,W,H);c.restore()
    }
    const flash=smooth((t-3.54)/.7)*(1-smooth((t-4.25)/.66));
    if(flash>0){
      glow(881,551,1210,flash*.86,'255,244,183');
      for(let i=0;i<38;i++){
        const ang=i*2.399,r=(75+(i*137)%540)*smooth((t-3.61)/1.15);
        spark(881+r*Math.cos(ang),531+r*Math.sin(ang),flash*(9+i%14))
      }
    }
  }
})();
