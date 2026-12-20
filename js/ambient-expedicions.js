'use strict';
// Decorative layers stay below the controls and never receive pointer events.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function svg(parent, tag, attrs) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  function layer(baseId, className = '') {
    const base = document.getElementById(baseId);
    const group = svg(base.ownerSVGElement, 'g', {
      class: 'exp-ambient ' + className, 'aria-hidden': 'true', 'pointer-events': 'none'
    });
    base.after(group);
    return group;
  }
  const valley = layer('background', 'exp-valley');
  const cave = layer('secretBase', 'exp-cave');
  document.getElementById('secretDark').after(cave);
  const cabin = layer('campBase', 'exp-cabin');
  const tent = layer('campBase', 'exp-tent');
  const brook = layer('riberaBase', 'exp-brook');
  const leafShape = 'M-15 1 Q-6 -15 16 -9 Q10 12 -15 1Z';
  function leaf(group, x, y, size, i, duration) {
    const pos = svg(group, 'g', {transform: 'translate(' + x + ' ' + y + ') scale(' + size + ')'});
    const mover = svg(pos, 'g', {class: 'exp-leaf'});
    mover.style.setProperty('--delay', i * .29 + 's');
    mover.style.setProperty('--duration', duration + 's');
    mover.style.setProperty('--drift', (42 + i * 19) + 'px');
    svg(mover, 'path', {d: leafShape, fill: ['#a4bf42','#dfbb47','#6e9a32'][i % 3], stroke: '#e5da8e', 'stroke-width': '.8'});
    svg(mover, 'path', {d: 'M-18 4 Q-4 -1 13 -8 M-8 1 L-3 -7 M-3 -1 L6 1', fill: 'none', stroke: '#fff3bb', 'stroke-width': '1'});
    return pos;
  }
  for (const [i, x, y] of [[0, 295, 154], [1, 203, 252], [2, 1400, 216], [3, 512, 414], [4, 1214, 312]]) {
    leaf(valley, x, y, 1 + .11 * (i % 3), i, 6.4 + i * 1.16);
  }
  function radial(group, id, color) {
    const defs = svg(group, 'defs', {});
    const grad = svg(defs, 'radialGradient', {id});
    svg(grad, 'stop', {'stop-color': color, 'stop-opacity': '.76'});
    svg(grad, 'stop', {offset: '1', 'stop-color': color, 'stop-opacity': '0'});
    return 'url(#' + id + ')';
  }
  svg(valley, 'ellipse', {cx: 443, cy: 402, rx: 285, ry: 137, fill: radial(valley,'exp-cloud-shade','#1c3455'), class: 'exp-cloud'});
  for (const [i,x,y,color] of [[0,392,159,'#fff0a0'],[1,529,351,'#fff1c8'],[2,1480,463,'#a9f4ff'],[3,812,353,'#86eaff']]) {
    const p = svg(cave, 'g', {transform: 'translate(' + x + ' ' + y + ')'});
    const spark = svg(p, 'g', {class:'exp-spark', style:'--delay:' + i * .72 + 's'});
    svg(spark, 'circle', {r:43, fill:radial(spark,'exp-crystal-'+i,color)});
    svg(spark, 'path', {d:'M0 -21 Q2 -3 15 0 Q2 3 0 21 Q-2 3 -15 0 Q-2 -3 0 -21Z',fill:color});
    svg(spark, 'circle', {r:3, fill:'#fff'});
  }
  // Follow the painted channels. The dry basin keeps its existing mission state.
  const valleyWater = svg(valley,'g',{class:'exp-water'});
  const falls = [
    'M686 144 Q680 168 678 190 T667 248 T660 308',
    'M710 141 Q699 165 696 202 T683 266 T674 318',
    'M728 138 Q718 178 715 207 T701 263 T688 310',
    'M750 135 Q741 166 738 198 T721 261 T706 301',
    'M552 234 Q558 246 551 264','M521 294 Q532 304 536 336',
    'M558 291 Q566 309 564 336','M755 829 Q762 841 767 855',
    'M794 821 Q803 835 806 854','M851 813 Q862 824 868 847'
  ];
  for (const [i,d] of falls.entries()) {
    svg(valleyWater,'path',{d,class:'exp-current',style:'--delay:'+(-i*.17)+'s','stroke-width':i%3===0?4:2.5});
  }
  function shimmer(group, marks) {
    for (const [i,[x,y,rx]] of marks.entries()) {
      svg(group,'ellipse',{cx:x,cy:y,rx,ry:rx/4,class:'exp-water-glint',style:'--delay:'+(-i*.49)+'s'});
    }
  }
  shimmer(valleyWater,[[635,323,25],[678,330,31],[701,339,23],[581,346,18],[718,379,31],
    [756,423,26],[768,571,24],[766,594,23],[735,631,29],[725,703,23],[700,752,21],
    [800,871,28],[853,868,33],[892,882,24]]);
  for(let i=0;i<15;i++) {
    const x=635+i*5, y=324+(i%3)*4;
    svg(valleyWater,'circle',{cx:x,cy:y,r:1.9+(i%4)*.68,class:'exp-foam',
      style:'--delay:'+(-i*.13)+'s;--spray:'+((i%5-2)*11)+'px'});
  }
  const cabinGlow = radial(cabin,'exp-cabin-light','#ffc450');
  svg(cabin,'ellipse',{cx:117,cy:180,rx:110,ry:125,fill:cabinGlow,class:'exp-warm'});
  svg(cabin,'ellipse',{cx:1142,cy:465,rx:150,ry:88,fill:cabinGlow,class:'exp-warm',style:'--delay:1.9s'});
  for(let i=0;i<3;i++) {
    svg(cabin,'path',{d:'M297 473 C277 448 316 435 301 416 C287 397 311 388 314 374', class:'exp-steam', style:'--delay:'+i*.86+'s'});
  }
  svg(tent,'ellipse',{cx:477,cy:164,rx:126,ry:112,fill:radial(tent,'exp-tent-light','#ffc45c'),class:'exp-warm'});
  const defs = svg(tent,'defs',{});
  const mask = svg(defs,'mask',{id:'exp-cloth-mask',maskUnits:'userSpaceOnUse',x:835,y:0,width:440,height:346});
  const soft = radial(defs,'exp-cloth-feather','#ffffff');
  svg(mask,'ellipse',{cx:1090,cy:141,rx:174,ry:126,transform:'rotate(47 1090 141)',fill:soft});
  const cloth = svg(tent,'g',{mask:'url(#exp-cloth-mask)'});
  svg(cloth,'use',{href:'#campBase',class:'exp-cloth'});
  function localPoint(surface,e) {
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(surface.getScreenCTM().inverse());
  }
  function freeTap(surface, eligible, effect) {
    let press;
    surface.addEventListener('pointerdown', e => {
      press = e.isPrimary && e.button === 0 && eligible(e, localPoint(surface,e)) ? e : null;
    }, true);
    surface.addEventListener('pointercancel', () => { press = null; });
    surface.addEventListener('pointerup', e => {
      const start = press;
      press = null;
      if (!start || e.pointerId !== start.pointerId || Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>12) return;
      const point = localPoint(surface,e);
      if (eligible(e,point)) effect(point);
    }, true);
  }
  const forest = layer('secretBase', 'exp-forest');
  const forestView = forest.ownerSVGElement;
  let leafTimer;
  freeTap(forestView, (_, {x,y}) =>
    forestView.dataset.region==='bosc' && forestView.dataset.phase!=='search' &&
    x>210 && x<990 && y>24 && y<285,
  ({x,y}) => {
    clearTimeout(leafTimer);
    forest.replaceChildren();
    for(let i=0;i<3;i++)leaf(forest,x+i*11,y,.92,i,2.1);
    leafTimer=setTimeout(()=>forest.replaceChildren(),reduce.matches?560:2900);
  });
  const riverView = brook.ownerSVGElement;
  const riverOutline='M423 313 Q528 296 606 353 L575 404 L644 450 651 492 558 517 538 557 477 580 431 638 403 714 469 781 479 849 588 900 H0 V507 L152 493 193 467 302 451 346 405 413 392Z';
  const riverClip=svg(svg(brook,'defs',{}),'clipPath',{id:'exp-river-clip'});
  const water=svg(riverClip,'path',{d:riverOutline});
  const riverFx=svg(brook,'g',{'clip-path':'url(#exp-river-clip)'});
  for(const [i,d] of ['M490 398 Q463 417 428 428','M488 425 Q443 443 423 455',
    'M368 474 Q301 487 286 505','M310 502 Q267 514 235 524','M269 520 Q217 538 194 548',
    'M216 535 Q172 549 148 556','M181 554 Q133 565 91 570'].entries()) {
    svg(riverFx,'path',{d,class:'exp-current',style:'--delay:'+(-i*.31)+'s','stroke-width':3.3});
  }
  shimmer(riverFx,[[512,405,21],[542,433,24],[444,465,28],[300,526,26],[214,556,33],
    [125,589,21],[130,647,29],[274,665,28],[121,774,26],[239,823,30],[350,877,28]]);
  const ripples=svg(riverFx,'g',{class:'exp-ripples'});
  freeTap(riverView, (e, point) =>
    !e.target.closest('[role="button"]') && water.isPointInFill(point),
  ({x,y}) => {
    while(ripples.childElementCount>7)ripples.firstElementChild.remove();
    const pulse=svg(ripples,'g',{class:'exp-ripple'});
    for(const [i,r] of [15,30,47].entries()) {
      svg(pulse,'ellipse',{cx:x,cy:y,rx:r,ry:r*.43,style:'--delay:'+i*.125+'s'});
    }
    setTimeout(()=>pulse.remove(),reduce.matches?720:1900);
  });
})();
