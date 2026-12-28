'use strict';

(() => {
  const stage=document.getElementById('stage');
  if(!stage)return;
  const ns='http://www.w3.org/2000/svg';
  function add(parent,tag,attrs){
    const node=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
    parent.append(node);return node;
  }
  const motion=add(stage,'g',{id:'pont-ambient-fx','pointer-events':'none','aria-hidden':'true'});
  document.getElementById('original').after(motion);
  const defs=add(motion,'defs',{});
  const warm=add(defs,'radialGradient',{id:'pont-ambient-warm'});
  add(warm,'stop',{'stop-color':'#ffd66f','stop-opacity':'.86'});
  add(warm,'stop',{offset:'1','stop-color':'#ffc24c','stop-opacity':'0'});
  for(const [i,[x,y,r]] of [[325,324,36],[408,648,43],[957,159,47],[1518,207,54],[1231,597,59]].entries()){
    add(motion,'circle',{cx:x,cy:y,r,fill:'url(#pont-ambient-warm)',class:'pont-ambient-lamp',style:'--delay:'+(-i*.8)+'s'});
  }
  const spark='M0 -13 Q2 -2 9 0 Q2 2 0 13 Q-2 2 -9 0 Q-2 -2 0 -13Z';
  for(const [i,[x,y]] of [[545,545],[1380,211],[1141,287]].entries()){
    add(motion,'path',{d:spark,fill:'#ffeab2',transform:'translate('+x+' '+y+')',class:'pont-ambient-spark',style:'--delay:'+(-i*2.7)+'s'});
  }
  for(const [i,[x,y]] of [[948,853],[896,916],[703,663],[1086,835]].entries()){
    const origin=add(motion,'g',{transform:'translate('+x+' '+y+')'});
    const onWater=i!==2;
    add(origin,'path',{
      d:onWater?'M-8 0 Q-3 -8 10 -3 Q7 7 -8 0Z':'M-7 0 Q-6 -8 4 -8 Q11 -4 5 5 Q-1 8 -7 0Z',
      fill:i%2?'#f9d277':'#f8badc',stroke:'#fff0c1','stroke-width':'.7',
      class:onWater?'pont-ambient-petal':'pont-ambient-fall',style:'--delay:'+(-i*2.1)+'s'
    });
  }

  // Reuse the tower destination created by pont-nav. The painted door gains a matching marker.
  const cx=248,cy=366,r=21;
  function fitTower(){
    const hit=document.getElementById('hit-laberint');
    if(!hit)return false;
    hit.setAttribute('points',Array.from({length:32},(_,i)=>{
      const a=i*Math.PI/16;
      return (cx+r*Math.cos(a)).toFixed(2)+','+(cy+r*Math.sin(a)).toFixed(2);
    }).join(' '));
    if(!document.getElementById('pont-tower-dot')){
      const dot=add(stage,'g',{id:'pont-tower-dot','pointer-events':'none','aria-hidden':'true'});
      add(dot,'circle',{cx,cy,r,fill:'#ffe4a8','fill-opacity':'.55',class:'pont-ambient-dot'});
      add(dot,'circle',{cx,cy,r:9,fill:'#fffaf0',stroke:'#241430','stroke-width':4.5});
    }
    return true;
  }
  if(!fitTower()){
    const watch=new MutationObserver(()=>{if(fitTower())watch.disconnect();});
    watch.observe(stage,{childList:true});
    window.addEventListener('pagehide',()=>watch.disconnect(),{once:true});
  }
  // Match actual scene contours, including taps the browser retargets near a polygon.
  let start;
  function location(event){
    const matrix=stage.getScreenCTM();
    if(!matrix)return null;
    // Els Chromium antics demanen un SVGPoint per a isPointInFill.
    const point=stage.createSVGPoint();
    point.x=event.clientX;point.y=event.clientY;
    return point.matrixTransform(matrix.inverse());
  }
  stage.addEventListener('pointerdown', e=>{
    start=e.isPrimary&&e.button===0?e:null;
    const h=e.target.closest('polygon.hit');
    if(!h||h.id!=='hit-manivela')return;
    const p=location(e);
    if(p&&!h.isPointInFill(p)){e.stopPropagation();e.preventDefault();}
  },true);
  stage.addEventListener('pointercancel',()=>{start=null;},true);
  stage.addEventListener('click',e=>{
    const point=start??e;start=null;
    const h=e.target.closest('polygon.hit');
    if(!e.detail||!h)return;
    const p=location(point);
    if(p&&!h.isPointInFill(p)){e.preventDefault();e.stopPropagation();}
  },true);
})();

(() => {
  const stage=document.getElementById('stage');
  const decor=document.getElementById('pont-ambient-fx');
  if(!stage||!decor)return;
  const ns='http://www.w3.org/2000/svg';
  const windowLayer=document.createElementNS(ns,'foreignObject');
  for(const [name,value] of Object.entries({x:0,y:0,width:1672,height:941,'pointer-events':'none','aria-hidden':'true'}))
    windowLayer.setAttribute(name,value);
  windowLayer.id='pont-water-motion';
  const canvas=document.createElement('canvas');
  canvas.style.cssText='display:block;width:1672px;height:941px;pointer-events:none';
  const c=canvas.getContext('2d');
  if(!c)return;
  windowLayer.append(canvas);decor.prepend(windowLayer);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const a=clamp(x);return a*a*(3-2*a);};
  const turn=x=>x-Math.floor(x);
  const seed=i=>turn(Math.sin(i*12.971+4.81)*43758.5453);
  const falls=[
    {mask:'M1005 134 Q991 143 984 167 Q974 189 962 226 Q976 233 1001 220 Q1006 186 1021 158 Q1030 141 1049 133Z',
     top:[1009,143,25], bend:[985,171,23], foot:[965,229,29], size:18, cycle:.77},
    {mask:'M861 260 Q887 260 919 265 L970 268 Q978 285 982 311 Q964 325 922 320 Q909 314 895 309 Q888 285 861 260Z',
     top:[878,265,87], bend:[911,277,55], foot:[921,320,58], size:27, cycle:.62},
    {mask:'M867 562 Q901 559 928 559 Q908 568 906 593 Q882 606 850 598 Q842 593 842 584Z',
     top:[867,562,55], bend:[856,574,55], foot:[844,603,54], size:24, cycle:.58},
    {mask:'M567 902 Q614 888 647 890 Q676 889 706 881 L736 873 Q746 881 732 911 Q714 930 665 936 L615 941 580 941Z',
     top:[585,905,125], bend:[606,913,104], foot:[624,939,80], size:21, cycle:.67}
  ].map(spec=>({...spec,clip:new Path2D(spec.mask)}));
  const pools=[
    [956,239,60,8],[942,337,47,10],[880,613,82,16],[869,660,99,19],
    [869,712,71,16],[850,772,81,18],[772,802,150,15],
    [655,846,126,25],[754,881,95,21],[963,843,104,17],[1087,881,59,16]
  ];
  const river=new Path2D('M901 325Q931 316 982 320L1009 350 902 354Z M789 607Q819 595 876 608L970 597 1002 622 987 664 955 696 929 735 963 762 1048 781 1116 826 1166 835 1194 910 1233 941H384L329 889 295 872 292 828 359 796 502 787 550 771 668 776 697 765 820 748 817 689 768 647Z M746 678L836 659 839 697 810 742 748 756Z M941 674L985 664 1004 715 1004 770 981 758 975 719Z M824 870 Q867 827 919 873 L964 941H787Z M1073 874Q1123 831 1163 868L1203 941H1050Z');
  function point(spec,u,lane){
    const inv=1-u;
    const at=i=>inv*inv*spec.top[i]+2*inv*u*spec.bend[i]+u*u*spec.foot[i];
    return [at(0)+lane*at(2),at(1)];
  }
  function filament(f,t,i){
    const lane=(i+.28+seed(i+8)*.45)/f.size;
    const cycle=f.cycle*(.75+seed(i+50)*.5);
    const u=turn(t/cycle+seed(i*7+11));
    const a=point(f,Math.max(0,u-(.18+seed(i*13)*.32)),lane);
    const b=point(f,u,lane);
    const mid=point(f,(u+Math.max(0,u-.28))*.5,lane);
    if(b[1]-a[1]<2)return;
    const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
    g.addColorStop(0,'rgba(200,254,255,0)');
    g.addColorStop(.46,'rgba(183,246,255,.32)');
    g.addColorStop(.84,'rgba(250,255,255,.78)');
    g.addColorStop(1,'rgba(224,255,255,.18)');
    c.globalAlpha=ease(u*8)*ease((1-u)*7)*(.48+seed(i+25)*.51);
    c.strokeStyle=g;c.lineWidth=.85+seed(i+83)*2.1;
    c.beginPath();c.moveTo(...a);c.quadraticCurveTo(mid[0]-1.5,mid[1],...b);c.stroke();
  }
  function mist(f,t,j){
    const [x,y,w]=f.foot;
    for(let i=0;i<17;i++){
      const n=i+j*19, u=turn(t/(.56+seed(n+2)*.61)+seed(n+30));
      const origin=x+seed(n+65)*w;
      const drift=(seed(n+37)-.5)*(29+j*7);
      const px=origin+drift*u, py=y-2+(j%2)-4*seed(n)-Math.sin(Math.PI*u)*(6+seed(n+8)*14)+u*u*5;
      const r=.7+seed(n+29)*2.05;
      c.globalAlpha=Math.sin(Math.PI*u)**1.5*(.28+seed(n+7)*.4);
      c.fillStyle=i%4?'#eeffff':'#a9f5ff';
      c.beginPath();c.ellipse(px,py,r,r*.75,0,0,tau);c.fill();
    }
  }
  function highlights(t){
    c.save();c.clip(river,'evenodd');
    for(let j=0;j<pools.length;j++){
      const [x,y,rx,ry]=pools[j];
      for(let i=0;i<7;i++){
        const n=j*11+i,u=turn(t/(.92+seed(n+12)*1.17)+seed(n+32));
        const sx=x+(seed(n+94)*2-1)*rx+(seed(j+16)-.48)*27*u;
        const sy=y+(seed(n+20)*2-1)*ry+u*(4+ry*.78);
        const length=(6+seed(n+4)*rx*.4)*(.64+u*.44);
        const g=c.createLinearGradient(sx-length,sy,sx+length,sy);
        g.addColorStop(0,'rgba(151,227,234,0)');
        g.addColorStop(.36,'rgba(163,241,247,.47)');
        g.addColorStop(.59,i%4?'rgba(234,255,253,.82)':'rgba(255,230,154,.72)');
        g.addColorStop(1,'rgba(169,239,243,0)');
        c.globalAlpha=Math.sin(Math.PI*u)**1.75*(.6+.39*seed(n+41));
        c.strokeStyle=g;c.lineWidth=.8+seed(n+53)*1.2;
        c.beginPath();c.moveTo(sx-length,sy);
        c.bezierCurveTo(sx-length*.32,sy-2.2,sx+length*.16,sy+2.6,sx+length,sy+.15);c.stroke();
      }
    }
    c.restore();
  }
  let frame=0,last=0;
  function paint(now){
    c.clearRect(0,0,1672,941);
    const t=now/1000;
    for(const [j,f] of falls.entries()){
      c.save();c.clip(f.clip);
      for(let i=0;i<f.size;i++)filament(f,t,i+j*37);
      c.restore();mist(f,t,j);
    }
    c.globalAlpha=1;
    highlights(t);
    c.globalAlpha=1;
  }
  function tick(now){
    frame=0;
    if(document.hidden||reduce.matches||stage.hasAttribute('data-pont-obert'))return;
    if(now-last>30){paint(now);last=now;}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;
    c.clearRect(0,0,1672,941);
    if(!document.hidden&&!reduce.matches)frame=requestAnimationFrame(tick);
  }
  function size(){
    const b=stage.getBoundingClientRect();
    const k=Math.min(1,Math.min(b.width/1672,b.height/941)*devicePixelRatio);
    if(!k)return;
    canvas.width=Math.round(1672*k);canvas.height=Math.round(941*k);
    c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);sync();
  }
  const obs=new ResizeObserver(size);
  obs.observe(stage);
  stage.addEventListener('pont-repren',sync);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  window.addEventListener('pagehide',event=>{
    cancelAnimationFrame(frame);frame=0;
    if(!event.persisted){
      obs.disconnect();
      document.removeEventListener('visibilitychange',sync);
      reduce.removeEventListener('change',sync);
    }
  });
  window.addEventListener('pageshow',size);
  size();
})();
