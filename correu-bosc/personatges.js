'use strict';
// Each sheet contains three rows: watching, greeting, and receiving mail.
// Anchors are measured on the artwork so the paws stay on the same stone.
function makeForestFriends(picture) {
  const sprite = picture.querySelector('#friend');
  const paint = sprite.getContext('2d');
  const shadow = picture.querySelector('.ground');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cast = {
    'EL MUSSOL': {
      id:'mussol', label:'SALUDA EL MUSSOL',
      rows:[0,406,825,1254], feet:[377,377,377,796,796,762,1236,1235,1236],
      anchors:[211,194,190,204,182,214,209,204,214], scale:[1,1,1,1,1,1,.95,.95,.95],
      wave:[0,3,4,3,4,3,0], notice:[0,2,2,1,0], air:[0,3,5,4,5,4,5,3,0],
      jump:18, drift:8, duration:1140
    },
    'EL CONILL': {
      id:'conill', label:'SALUDA EL CONILL',
      rows:[0,410,831,1254], feet:[401,401,402,820,820,790,1243,1243,1243],
      anchors:[225,210,212,220,210,202,214,205,202], scale:[1,1,1,1,1,1,1,1,1],
      wave:[0,3,4,4,3,0], notice:[0,2,1,2,0], air:[0,1,5,5,5,1,0],
      jump:22, drift:13, duration:810
    },
    'EN ROSSET': {
      id:'rosset', label:'SALUDA EN ROSSET',
      rows:[0,407,811,1254], feet:[397,396,395,800,800,772,1221,1222,1222],
      anchors:[231,224,210,231,222,198,231,218,206], scale:[1,1,1,1,1,1,1,1,1],
      wave:[0,3,4,3,4,0], notice:[0,2,2,0], air:[0,3,5,5,5,4,3,0],
      jump:17, drift:14, duration:920
    }
  };
  let actor, sheet, timer, movement, shade, state='waiting', suspended=false;
  let touches=0, idleCount=0, drawn=-1, greeting='wave';
  const still = () => state==='sent' ? 8 : 0;
  function cancel(){
    clearTimeout(timer);
    movement?.cancel(); shade?.cancel();
    movement=shade=null;
  }
  function draw(n) {
    if (!sheet || !sheet.complete || !sheet.naturalWidth || drawn===n) return;
    const row=Math.floor(n/3), y=actor.rows[row], height=actor.rows[row+1]-y;
    const k=actor.scale[n];
    paint.clearRect(0,0,sprite.width,sprite.height);
    paint.drawImage(sheet,(n%3)*418,y,418,height,
      240-actor.anchors[n]*k,410+(y-actor.feet[n])*k,418*k,height*k);
    drawn=n;
    picture.dataset.pose=String(n);
  }
  function hold() {
    cancel();
    picture.dataset.action=state;
    draw(still());
    if(state!=='waiting' || suspended || motion.matches || document.hidden) return;
    // Keep the page quiet while the child is concentrating.
    timer=setTimeout(()=>{
      if(++idleCount%3===0) run('curious',actor.notice,940);
      else run('blink',[1,0],actor.id==='conill'?420:260);
    },3500+(idleCount%3)*950);
  }
  function run(action, poses, length) {
    cancel();
    if(suspended || document.hidden || !sheet?.naturalWidth) return;
    picture.dataset.action=action;
    if(motion.matches) {
      draw(state==='sent'?8:(action==='wave'?4:action==='curious'?2:0));
      return;
    }
    const leap=action==='leap';
    const high=actor.jump, dx=actor.drift;
    const arc=[
      {transform:'translate(0,0)',offset:0},
      {transform:'translate(0,1%)',offset:.17,easing:'ease-out'},
      {transform:'translate('+dx+'%,-'+high+'%)',offset:.5,easing:'ease-in'},
      {transform:'translate(1%,1%)',offset:.82},
      {transform:'translate(0,0)',offset:1}
    ];
    // Discrete painted key poses, plus continuous flight on the launch and landing.
    if(leap){
      movement=sprite.animate(arc,{duration:length});
      shade=shadow.animate([{opacity:1},{opacity:.24,transform:'scale(.64)'},{opacity:1}],{duration:length});
    } else if(action==='wave'||action==='read'||action==='curious'){
      const turn=action==='read'?3:action==='wave'?-4:4;
      movement=sprite.animate([
        {transform:'rotate(0)'},{transform:'rotate('+turn+'deg)'},{transform:'rotate(0)'}
      ],{duration:length,easing:'ease-in-out'});
    }
    let i=0;
    function frame(){
      if(i===poses.length) { hold(); return; }
      draw(poses[i++]);
      timer=setTimeout(frame,length/poses.length);
    }
    frame();
  }
  function ready(){
    if(!sheet.complete) return;
    if(sheet.naturalWidth!==1254 || sheet.naturalHeight!==1254){
      picture.dataset.missing=''; picture.disabled=true;
      return;
    }
    if(state!=='waiting' || motion.matches || suspended) hold();
    else if(greeting==='leap') run('leap',actor.air,actor.duration);
    else if(greeting==='curious') run('curious',actor.notice,990);
    else run('wave',actor.wave,1170);
  }
  function select(name,kind){
    cancel();
    actor=cast[name]; sheet=document.getElementById(actor.id);
    state='waiting'; idleCount=0; drawn=-1;
    greeting=kind==='messages'?'curious':kind==='free'?'leap':'wave';
    touches=greeting==='leap'?1:0;
    paint.clearRect(0,0,sprite.width,sprite.height);
    delete picture.dataset.missing;
    delete picture.dataset.pose;
    picture.disabled=false;
    picture.dataset.character=actor.id;
    picture.setAttribute('aria-label',actor.label);
    ready();
  }
  // An old image finishing after a quick navigation must never replace the new recipient.
  for(const item of Object.values(cast)){
    const el=document.getElementById(item.id);
    for(const ev of ['load','error']) el.addEventListener(ev,()=>{ if(el===sheet && drawn===-1) ready(); });
  }
  function tap(){
    if(suspended || state==='sending') return;
    if(state==='sent'){
      if(motion.matches) {draw(drawn===7?8:7);return;}
      run('read',[6,7,7,7,8,8],1850);
    }else if(motion.matches){
      run(++touches%2?'wave':'curious',[],0);
    }else{
      switch(touches++%3){
        case 0: run('leap',actor.air,actor.duration); break;
        case 1: run('curious',actor.notice,1100); break;
        default: run('wave',actor.wave,1200);
      }
    }
  }
  function pause(on){
    suspended=on;
    hold();
  }
  motion.addEventListener('change',hold);
  document.addEventListener('visibilitychange',hold);
  window.addEventListener('pagehide',cancel);
  return {
    select, tap, pause,
    look(){state='sending';run('watch',[0,2,2,3],780);},
    receive(){
      state='sent';
      picture.setAttribute('aria-label','TORNA A LLEGIR LA CARTA');
      run('read',[6,6,7,7,7,8,8],2240);
    },
    stop:cancel
  };
}
