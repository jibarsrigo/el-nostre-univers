'use strict';

customElements.define('enu-ambient-torre', class extends HTMLElement {
  connectedCallback() {
    const room = this.parentElement;
    const touchLayer = room.querySelector('.hit-layer');
    const ns = 'http://www.w3.org/2000/svg';
    const life = new AbortController();
    const on = (el, event, fn, options) => el.addEventListener(event, fn, {...options, signal: life.signal});
    const add = (parent, tag, attributes = {}) => {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
      parent.append(node);
      return node;
    };
    const scene = add(this, 'svg', {viewBox: '0 0 1672 941', 'aria-hidden': 'true', class: 'torre-fx'});
    const defs = add(scene, 'defs');
    const gradient = (id, colour) => {
      const node = add(defs, 'radialGradient', {id});
      add(node, 'stop', {'stop-color': colour, 'stop-opacity': '.92'});
      add(node, 'stop', {offset: '.48', 'stop-color': colour, 'stop-opacity': '.40'});
      add(node, 'stop', {offset: '1', 'stop-color': colour, 'stop-opacity': '0'});
      return 'url(#' + id + ')';
    };
    const clip = (id, tag, attrs) => {
      add(add(defs, 'clipPath', {id}), tag, attrs);
      return 'url(#' + id + ')';
    };
    const star = (parent, x, y, colour, size, className = '', delay = 0) => {
      const position = add(parent, 'g', {transform: 'translate(' + x + ' ' + y + ') scale(' + size + ')'});
      return add(position, 'path', {
        d: 'M0 -12 Q2 -2 9 0 Q2 2 0 12 Q-2 2 -9 0 Q-2 -2 0 -12Z',
        fill: colour, class: className, style: '--delay:' + delay + 's'
      });
    };

    // Camera positions follow the approved 1672 by 941 tower illustration.
    const windowSky = add(scene, 'g', {'clip-path': clip('torre-window', 'path', {
      d: 'M386 407 L386 204 Q428 61 492 60 Q566 65 598 206 L598 413Z'
    })});
    for (const [i, [x, y]] of [[432,107],[461,140],[421,223],[505,146],[548,129],[554,218],[536,271]].entries()) {
      star(windowSky, x, y, '#fff0bd', .57 + i % 3 * .11, 'torre-twinkle', -i * .66);
    }
    const shooting = add(windowSky, 'g', {class:'torre-shoot'});
    add(shooting,'path',{d:'M427 100L457 121',stroke:'#c3dcff','stroke-width':2,'stroke-linecap':'round'});
    star(shooting, 457, 121, '#fff5db', .51);

    const lens = add(scene,'g',{'clip-path':clip('torre-lens','ellipse',{cx:648,cy:306,rx:14,ry:23,transform:'rotate(-28 648 306)'})});
    add(lens,'path',{d:'M625 271L653 332',class:'torre-lens-sweep',stroke:'#d5faff','stroke-width':5,'stroke-linecap':'round'});

    const crystal = add(scene, 'g', {'clip-path': clip('torre-orb', 'circle', {cx:745, cy:490, r:60})});
    const violet = gradient('torre-violet', '#ad66ff');
    const blue = gradient('torre-blue', '#8adfff');
    const mist = add(crystal,'g',{class:'torre-mist'});
    add(mist,'ellipse',{cx:720,cy:486,rx:53,ry:23,fill:violet,transform:'rotate(-22 720 486)'});
    add(mist,'ellipse',{cx:766,cy:511,rx:51,ry:26,fill:blue,transform:'rotate(-32 766 511)'});
    for (const [i,[x,y]] of [[719,463],[764,453],[781,493],[738,517],[709,497]].entries()) {
      star(crystal,x,y,i%2?'#eed3ff':'#fff4c6',.48+i*.043,'torre-twinkle',-i*.79);
    }

    const amber = gradient('torre-amber', '#ffd36e');
    add(scene,'ellipse',{cx:563,cy:603,rx:87,ry:96,fill:amber,class:'torre-lamp'});
    add(scene,'ellipse',{cx:560,cy:655,rx:117,ry:29,fill:amber,class:'torre-lamp'});
    const orbit = add(scene,'g',{transform:'translate(827 79)'});
    for(const [i,[x,y]] of [[-65,-3],[43,-60],[-38,61]].entries()){
      const point = add(orbit,'g',{class:'torre-orbit',style:'--delay:' + (-i * 3.2) + 's'});
      add(point,'circle',{cx:x,cy:y,r:13,fill:amber});
      star(point,x,y,'#fff2ab',.37);
    }
    const route = 'M925 331 Q946 320 982 322 Q1016 314 999 297 Q979 283 958 280 Q934 272 947 258 Q961 246 996 252 Q1026 258 1029 243 Q1035 229 1013 222 Q984 210 1003 206 Q1016 201 1040 202';
    add(scene,'path',{d:route,pathLength:100,fill:'none',stroke:'#ffe49c','stroke-width':3.5,'stroke-linecap':'round',class:'torre-route'});

    const owl = add(scene,'g',{class:'torre-owl'});
    add(owl,'path',{d:'M688 145 Q692 151 697 146 M704 145 Q709 151 714 146',fill:'none',stroke:'#532e28','stroke-width':2.8,'stroke-linecap':'round'});
    const owlTouch = add(scene,'g',{class:'torre-owl-touch'});
    star(owlTouch, 670, 145, '#fff0aa', .73);
    star(owlTouch, 724, 135, '#fff0aa', .48);

    let ctx, audioClose, contact;
    const active = () => this.isConnected && !document.hidden &&
      !this.closest('[inert]') && !document.querySelector('#mussol-overlay:not([hidden]),dialog[open]');
    function stopAudio() {
      clearTimeout(audioClose);
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
      }
    }
    function sound(kind) {
      const music = document.getElementById('music');
      if (!active() || !window.AudioContext || music?.muted || music?.volume === 0 ||
          (typeof mapNatureOn !== 'undefined' && !mapNatureOn)) return;
      stopAudio();
      ctx = new AudioContext();
      ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const bubble = kind === 'blue';
      for (const [i, frequency] of (bubble ? [355, 450, 565] : [555, 832, 1109]).entries()) {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        const at = now + (bubble ? i * .135 : i * .028);
        const length = bubble ? .23 : .53 + i * .10;
        osc.frequency.setValueAtTime(frequency, at);
        if (bubble) osc.frequency.exponentialRampToValueAtTime(frequency * 1.68, at + length);
        gain.gain.setValueAtTime(.0001, at);
        gain.gain.linearRampToValueAtTime(bubble ? .041 : .028 / (i + 1), at + .028);
        gain.gain.exponentialRampToValueAtTime(.0001, at + length);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(at); osc.stop(at + length);
      }
      audioClose = setTimeout(stopAudio, 1250);
    }
    const glowPink = gradient('torre-pink', '#f3a5ff');
    const flaskFX = {
      blue: add(scene,'g',{class:'torre-blue-fx'}),
      violet: add(scene,'g',{class:'torre-violet-fx'})
    };
    for(let i=0;i<5;i++){
      const p=add(flaskFX.blue,'g',{class:'torre-bubble',style:'--delay:'+i*.125+'s;--shift:'+((i%3-1)*13)+'px'});
      add(p,'circle',{cx:143+i*6,cy:223+i%2*13,r:5+i%3*3,fill:'#a6eaff66',stroke:'#d5faff','stroke-width':2});
      add(p,'circle',{cx:141+i*6,cy:220+i%2*13,r:1.75,fill:'#fff'});
    }
    add(flaskFX.violet,'ellipse',{cx:245,cy:193,rx:48,ry:32,fill:glowPink,class:'torre-puff'});
    for(const [i,[x,y]] of [[218,178],[253,166],[262,187],[231,196],[272,163]].entries())
      star(flaskFX.violet,x,y,'#fff2c0',.55+i%3*.16,'torre-dust',i*.091);

    // Glass buttons use the same SVG coordinates as the decoration and scale with the scene.
    const flaskControls = add(this,'svg',{viewBox:'0 0 1672 941',class:'torre-flasks'});
    function playFlask(kind) {
      if (!active()) return;
      const group = flaskFX[kind];
      group.classList.remove('play');
      group.getBoundingClientRect();
      group.classList.add('play');
      try { sound(kind); } catch { stopAudio(); }
    }
    for (const [kind,label,cx,cy,rx,ry] of [
      ['blue','Fes bombolles en es flascó blau',153,233,38,53],
      ['violet','Desperta es flascó violeta',245,240,37,48]
    ]) {
      const button = add(flaskControls,'ellipse',{cx,cy,rx,ry,role:'button',tabindex:0,
        'aria-label':label,'data-torre-flask':kind});
      on(button,'click',()=>playFlask(kind));
      on(button,'keydown', e => {
        if(e.repeat || !['Enter',' '].includes(e.key)) return;
        e.preventDefault();
        playFlask(kind);
      });
    }

    function point(e, svg) {
      const matrix = svg.getScreenCTM();
      return matrix && new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    }
    function inside(hit, p) {
      return p && Math.hypot(p.x - hit.cx.baseVal.value, p.y - hit.cy.baseVal.value) <= hit.r.baseVal.value;
    }
    on(room,'pointerdown', e => {
      contact = e.isPrimary && e.button === 0 ? e : null;
      const hit = e.target.closest('circle.hit[data-hotspot="owl"]');
      if (!hit || !inside(hit,point(e,touchLayer))) return;
      owlTouch.classList.add('play');
    }, {capture:true});
    on(room,'pointercancel',() => {contact = null; owlTouch.classList.remove('play');}, {capture:true});
    on(room,'pointerup',() => owlTouch.classList.remove('play'),{capture:true});
    on(room,'click', e => {
      const origin = contact ?? e;
      contact = null;
      if (!e.detail) return;
      const hit = e.target.closest('circle.hit');
      const p = point(origin,hit ? touchLayer : flaskControls);
      const flask = e.target.closest('[data-torre-flask]');
      if ((hit && !inside(hit,p)) || (flask && (!p || Math.hypot(
        (p.x-flask.cx.baseVal.value)/flask.rx.baseVal.value,
        (p.y-flask.cy.baseVal.value)/flask.ry.baseVal.value)>1))) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, {capture:true});
    const pause = () => {
      const canPlay = active();
      this.toggleAttribute('data-paused', !canPlay);
      if (!canPlay) stopAudio();
    };
    const observer = new MutationObserver(pause);
    for (const item of [room.closest('.world'), room.closest('#app'), document.getElementById('mussol-overlay')]) {
      if(item) observer.observe(item,{attributes:true,attributeFilter:['inert','hidden']});
    }
    on(document,'visibilitychange',pause);
    on(window,'pagehide',stopAudio);
    this.dispose = () => { observer.disconnect(); life.abort(); stopAudio(); };
  }

  disconnectedCallback() { this.dispose?.(); }
});
