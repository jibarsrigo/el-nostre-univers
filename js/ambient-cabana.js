'use strict';

(() => {
  const app = document.getElementById('app');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, min, max, PI} = Math;
  const tau = PI * 2;
  const targets = [
    ['finestra','Fer brillar la finestra',226,183,117,73],
    ['tetera','Fer sortir vapor de la tetera',964,258,54,47],
    ['ovillo','Tocar el cabdell de llana',354,482,41,38],
    ['arena','Fer córrer l’arena del rellotge',820,107,25,42],
    ['bolles','Fer brillar les bolles de vidre',322,291,39,19],
  ];
  const marbles=[[299,285,8,'155,229,255'],[319,283,7,'254,222,130'],
    [340,287,8,'145,255,194'],[308,297,7,'181,216,255'],[330,295,8,'186,226,255']];
  const thread = new Path2D('M387 478 Q404 478 399 499 Q391 530 424 524 C456 521 471 509 486 514 S510 527 516 541 C535 548 548 526 575 530 Q601 532 588 545 L625 551');
  // Contorn interior del vidre de la il·lustració, inclòs el coll estret.
  const glass = new Path2D('M804 83 L834 83 C836 91 831 99 823 105 Q820 108 822 111 C828 119 836 125 835 134 Q834 139 821 139 L807 138 Q801 138 802 132 C804 122 814 116 818 110 Q819 108 817 106 C808 99 801 92 804 83 Z');
  let room, ctx, frame=0, last=0, clock=0, effect, timeout, steamAt=-Infinity;

  function glow(x,y,r,color,strength){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,`rgba(${color},${strength})`);
    g.addColorStop(1,`rgba(${color},0)`);
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function windows(t,flash){
    ctx.save();
    ctx.beginPath();
    // Els quatre vidres. El marc i els objectes del davant queden fora.
    ctx.moveTo(106,132);ctx.lineTo(219,113);ctx.lineTo(218,180);ctx.lineTo(101,193);ctx.closePath();
    ctx.moveTo(247,112);ctx.lineTo(340,125);ctx.lineTo(337,177);ctx.lineTo(246,180);ctx.closePath();
    ctx.moveTo(101,207);ctx.lineTo(215,195);ctx.lineTo(213,250);ctx.lineTo(114,263);ctx.closePath();
    ctx.moveTo(244,194);ctx.lineTo(335,190);ctx.lineTo(337,254);ctx.lineTo(246,272);ctx.closePath();
    ctx.clip();
    glow(175+84*sin(t*.71),142+14*cos(t*.57),112,'255,236,167',.21+.53*flash+.08*sin(t*1.1));
    for(let i=0;i<7;i++){
      const p=(t*.15+i*.618)%1;
      const x=117+i*33+23*sin(i+p*4),y=121+164*p;
      ctx.fillStyle=`rgba(255,215,223,${(.59+.34*flash)*sin(PI*p)})`;
      ctx.beginPath();ctx.ellipse(x,y,2.1+i%3*.45,1.3,p*7+i,0,tau);ctx.fill();
    }
    ctx.restore();

    // Un reflex càlid damunt la catifa de llum que ja hi ha al trespol.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(239,533);ctx.lineTo(327,517);ctx.lineTo(477,538);ctx.lineTo(426,554);
    ctx.lineTo(284,572);ctx.closePath();ctx.clip();
    glow(331+41*sin(t*.66),543,105,'255,199,102',.18+.36*flash);
    ctx.restore();

    // Motetes de pols on entra el raig de sol, per davant de la finestra.
    for(let i=0;i<14;i++){
      const p=(t*.09+i*.618)%1;
      const x=238+p*177+(i*19%77),y=332+p*154+16*sin(t*.83+i);
      glow(x,y,2.1+i%3*.7,'255,224,141',(.60+flash*.33)*sin(PI*p));
    }
  }
  function steam(t,age){
    // El vapor surt pel broc de la tetera, a l'esquerra de la tassa.
    for(let i=0;i<5;i++){
      const p=(t*(.33+i*.025)+i*.203)%1;
      const y=243-p*77,x=915-14*p+sin(p*7+i)*13*p;
      const r=6+14*p;
      glow(x,y,r,'255,244,218',.44*sin(PI*p));
      const g=ctx.createLinearGradient(x,y+14,x,y-18);
      g.addColorStop(0,'#fff9e400');
      g.addColorStop(.45,`rgba(255,246,225,${.62*sin(PI*p)})`);
      g.addColorStop(1,'#fff9e400');
      ctx.strokeStyle=g;ctx.lineWidth=1.5+2.7*p;
      ctx.beginPath();ctx.moveTo(x-3,y+13);
      ctx.bezierCurveTo(x+8,y+7,x-9,y-4,x+4,y-16);ctx.stroke();
    }
    if(age>=2.6)return;
    for(let i=0;i<14;i++){
      const p=(age-i*.047)/(1.63+i%4*.11);
      if(p<0 || p>=1)continue;
      const y=243-140*p;
      const x=915-p*39+sin(p*9+i*.73)*28*p;
      const r=9+35*p+i%3*3;
      const opacity=sin(PI*p)**.68;
      glow(x,y,r,'255,247,227',.57*opacity);
      glow(x+7*p,y-6,r*.57,'255,252,239',.34*opacity);
    }
  }
  function hourglass(t,power){
    ctx.save();
    ctx.clip(glass);
    glow(819.7,126.2,5,'255,195,94',.23+.40*power);
    for(let i=0;i<9;i++){
      const p=(t*(1.68+power*.69)+i*.618)%1;
      const x=819.8+sin(i*4+p*3)*(.32+.68*p);
      const y=105.2+20.1*p*p;
      ctx.fillStyle=`rgba(255,218,139,${.3+(.46+.15*power)*sin(PI*p)})`;
      ctx.fillRect(x-.54,y,1.08+power*.38,1.15+p*.65+power*.55);
    }
    ctx.restore();
  }
  function marbleLight(t,power){
    for(const [i,[x,y,r,color]] of marbles.entries()){
      const phase=t*(1.12+i*.11)+i*2.7;
      const strength=.28+.38*max(0,sin(phase))**3+.24*power;
      const px=x-.32*r+sin(phase)*r*.35, py=y-r*.36+cos(phase)*r*.17;
      glow(x,y,r+3,color,strength*.46);
      glow(px,py,4.4+2*power,'251,255,239',strength);
    }
  }
  function yarn(t,amount){
    if(amount<=0)return;
    ctx.save();
    ctx.strokeStyle=`rgba(255,190,245,${.91*amount})`;
    ctx.lineCap='round';ctx.lineWidth=2.8;
    ctx.shadowColor='#dd62d6';ctx.shadowBlur=6;
    ctx.setLineDash([26,143]);ctx.lineDashOffset=-t*165;
    ctx.stroke(thread);
    ctx.setLineDash([]);
    for(let i=0;i<3;i++){
      const swing=sin(t*12+i)*2.1;
      ctx.beginPath();ctx.moveTo(328+8*i,496);
      ctx.quadraticCurveTo(336+12*i,469+swing,361+8*i,453+4*i);
      ctx.stroke();
    }
    ctx.restore();
  }
  function paint(){
    const t=reduce.matches?0:clock;
    const age=effect?(reduce.matches?.29:clock-effect.at):3;
    const power=max(0,1-age/1.82);
    ctx.clearRect(0,0,1200,675);
    windows(t,effect?.id==='finestra'?power:0);
    const steamAge=reduce.matches && Number.isFinite(steamAt) ? 1.05 : clock-steamAt;
    steam(t,steamAge);
    yarn(t,effect?.id==='ovillo'?power:0);
    hourglass(t,effect?.id==='arena'?power:0);
    marbleLight(t,effect?.id==='bolles'?power:0);
    if(age>=1.82)effect=null;
  }
  function active(){
    return room?.isConnected && !document.hidden && !app.inert &&
      !room.closest('[inert]') && !room.querySelector('.bib-forest-chest-prompt');
  }
  function resume(){
    const visible=active();
    const controls=room?.querySelector('.bcab-controls');
    if(controls && controls.hasAttribute('inert')===visible)controls.toggleAttribute('inert',!visible);
    if(!visible || reduce.matches){
      cancelAnimationFrame(frame);frame=0;last=0;
      if(visible)paint();
      else ctx?.clearRect(0,0,1200,675);
      return;
    }
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!active() || reduce.matches){resume();return}
    if(now-last>=33){
      clock+=last?min(.12,(now-last)/1000):0;
      last=now;paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function activate(id){
    if(!active())return;
    if(id==='tetera')steamAt=clock;
    else effect={id,at:clock};
    resume();
    if(reduce.matches){
      clearTimeout(timeout);
      timeout=setTimeout(()=>{effect=null;steamAt=-Infinity;resume()},720);
    }
  }
  function bind(){
    const next=app.querySelector('.bib-forest-sub-stage--cabin');
    if(next===room){resume();return}
    cancelAnimationFrame(frame);clearTimeout(timeout);
    frame=0;last=0;clock=0;effect=null;steamAt=-Infinity;ctx=null;room=next;
    if(!room)return;
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=675;
    canvas.className='bcab-ambient';
    canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      objectFit:'cover',objectPosition:'center',pointerEvents:'none',zIndex:'1'});
    ctx=canvas.getContext('2d');
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('class','bcab-controls');
    svg.setAttribute('viewBox','0 0 1200 675');
    svg.setAttribute('preserveAspectRatio','xMidYMid slice');
    Object.assign(svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
      pointerEvents:'none',zIndex:'2'});
    const focusStyle=document.createElementNS(ns,'style');
    focusStyle.textContent='.bcab-controls [data-cabana-detail]:focus{outline:none}' +
      '.bcab-controls [data-cabana-detail]:focus-visible{stroke:#fff2c5;stroke-width:2}';
    svg.append(focusStyle);
    for(const [id,label,cx,cy,rx,ry] of targets){
      const el=document.createElementNS(ns,'ellipse');
      for(const [k,v] of Object.entries({cx,cy,rx,ry,fill:'transparent',role:'button',tabindex:'0',
        'aria-label':label,'data-cabana-detail':id}))el.setAttribute(k,v);
      el.style.pointerEvents='all';el.style.cursor='pointer';
      el.addEventListener('click',()=>activate(id));
      el.addEventListener('keydown',e=>{
        if(e.key===' ' || e.key==='Enter'){e.preventDefault();activate(id)}
      });
      svg.append(el);
    }
    room.append(canvas,svg);
    resume();
  }
  new MutationObserver(bind).observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['inert']});
  document.addEventListener('visibilitychange',resume);
  reduce.addEventListener('change',resume);
  window.addEventListener('pagehide',()=>{
    cancelAnimationFrame(frame);clearTimeout(timeout);frame=0;last=0;effect=null;steamAt=-Infinity;
  });
  window.addEventListener('pageshow',resume);
  bind();
})();
