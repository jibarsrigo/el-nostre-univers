'use strict';

customElements.define('enu-ambient-contes', class extends HTMLElement {
  connectedCallback() {
    const shelf=this.parentElement, books=shelf.querySelector('.hit-layer');
    const ns='http://www.w3.org/2000/svg', life=new AbortController();
    const on=(el,event,run,options)=>el.addEventListener(event,run,{...options,signal:life.signal});
    const add=(parent,tag,attrs={})=>{
      const el=document.createElementNS(ns,tag);
      for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
      parent.append(el);
      return el;
    };
    this.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4';
    const layer=add(this,'svg',{viewBox:'0 0 1672 941',class:'contes-ambient-fx','aria-hidden':'true'});
    const controls=add(this,'svg',{viewBox:'0 0 1672 941',class:'contes-ambient-input'});
    for(const node of [layer,controls])node.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const style=document.createElement('style');this.append(style);
    style.textContent=`
      .contes-ambient-input ellipse{fill:transparent;pointer-events:fill;cursor:pointer;touch-action:manipulation;outline:none}
      .contes-ambient-input ellipse:focus-visible{stroke:#ffe3a2;stroke-width:3}
      .contes-glow{animation:contes-light 4.8s ease-in-out infinite var(--delay,0s)}
      @keyframes contes-light{0%,100%{opacity:.34}45%{opacity:.67}65%{opacity:.43}}
      .contes-star{animation:contes-twinkle 4.5s ease-in-out infinite var(--delay);opacity:.2}
      @keyframes contes-twinkle{0%,100%{opacity:.1}43%{opacity:.93}}
      .contes-leaf{animation:contes-leaf 8s ease-in-out infinite var(--delay);opacity:0}
      @keyframes contes-leaf{0%,100%{opacity:0}12%{opacity:.76}45%{transform:translate(24px,60px) rotate(37deg)}72%{opacity:.6}82%,100%{transform:translate(55px,118px) rotate(117deg);opacity:0}}
      .contes-particle{opacity:0}
      .contes-play .contes-particle{animation:contes-pop 1.65s ease-out var(--delay) both}
      @keyframes contes-pop{0%{opacity:0;transform:translate(0,0) scale(.5)}18%,45%{opacity:.98}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.05)}}
      .contes-cover-focus{opacity:0}
      .contes-cover-focus.shown{opacity:.68}
      @media(prefers-reduced-motion:reduce){
        .contes-ambient-fx *{animation:none}
        .contes-glow,.contes-star{opacity:.34}
        .contes-play .contes-particle{animation:contes-still 1s ease-out both}
        @keyframes contes-still{16%,65%{opacity:.75}to{opacity:0}}
      }`;
    const defs=add(layer,'defs');
    function gradient(id,colour){
      const g=add(defs,'radialGradient',{id});
      add(g,'stop',{'stop-color':colour,'stop-opacity':'.80'});
      add(g,'stop',{offset:'1','stop-color':colour,'stop-opacity':'0'});
      return 'url(#'+id+')';
    }
    const gold=gradient('contes-lamp-glow','#ffca68'), violet=gradient('contes-globe-glow','#f2b0ff');
    for(const [x,y,rx,ry,fill,delay] of [[342,103,88,103,gold,-.3],[121,374,83,94,violet,-1.7],[1582,719,71,97,gold,-2.9]]){
      add(layer,'ellipse',{cx:x,cy:y,rx,ry,fill,class:'contes-glow',style:'--delay:'+delay+'s'});
    }
    const starPath='M0 -11 Q2 -2 9 0 Q2 2 0 11 Q-2 2 -9 0 Q-2 -2 0 -11Z';
    const heartPath='M0 10 C-22 -4 -9 -15 0 -6 C9 -15 22 -4 0 10Z';
    function symbol(group,x,y,shape,colour,size,cls,style){
      const where=add(group,'g',{transform:'translate('+x+' '+y+') scale('+size+')'});
      return add(where,'path',{d:shape,fill:colour,class:cls,style});
    }
    for(const [i,[x,y]] of [[106,52],[72,145],[27,256],[116,369],[144,341],[1212,98],[1626,226],[1652,478],[1579,678],[1602,730]].entries())
      symbol(layer,x,y,starPath,'#fff0b0',.46+i%3*.20,'contes-star','--delay:'+(-i*.47)+'s');
    for(const [i,[x,y]] of [[604,176],[1133,130],[1481,729],[1594,93]].entries())
      symbol(layer,x,y,'M-12 1 Q-6 -13 13 -7 Q7 9 -12 1Z',['#f2cd54','#98b34f','#e3b557'][i%3],.95,'contes-leaf','transform-origin:0 0;--delay:'+(-i*2.7)+'s');
    const play=new Map();
    const ornaments=[
      ['globe',119,373,73,71,'Desperta les estrelles de la bolla',starPath,'#fff1c1'],
      ['cat',263,175,59,36,'Saluda el moix',heartPath,'#f8aec8'],
      ['fox',1412,128,105,47,'Saluda en Rosset',heartPath,'#ffc687']
    ];
    let contact;
    function coords(event){
      const matrix=books.getScreenCTM();
      return matrix&&new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    }
    function inRect(el,p){
      return p&&p.x>=el.x.baseVal.value&&p.x<=el.x.baseVal.value+el.width.baseVal.value&&
        p.y>=el.y.baseVal.value&&p.y<=el.y.baseVal.value+el.height.baseVal.value;
    }
    function erupt(id){
      const group=play.get(id);if(!group)return;
      group.classList.remove('contes-play');group.getBoundingClientRect();group.classList.add('contes-play');
    }
    for(const [id,x,y,rx,ry,label,shape,colour] of ornaments){
      const burst=add(layer,'g');play.set(id,burst);
      const count=id==='globe'?8:4;
      for(let i=0;i<count;i++){
        const a=i*2.399,dx=30*Math.cos(a)+(i%3-1)*11,dy=-42-i%4*11;
        symbol(burst,x+(i%3-1)*19,y-9+i%3*13,shape,colour,.63+i%3*.20,'contes-particle',
          '--delay:'+i*.073+'s;--dx:'+dx+'px;--dy:'+dy+'px');
      }
      const hit=add(controls,'ellipse',{cx:x,cy:y,rx,ry,role:'button',tabindex:'0','aria-label':label,'data-contes-ambient':id});
      on(hit,'click',()=>erupt(id));
      on(hit,'keydown',e=>{if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();erupt(id);}});
    }
    const halo=add(layer,'rect',{rx:18,fill:'none',stroke:'#ffedaf','stroke-width':3,class:'contes-cover-focus','aria-hidden':'true'});
    const showBook=(el,show)=>{
      if(show)for(const k of ['x','y','width','height'])halo.setAttribute(k,el.getAttribute(k));
      halo.classList.toggle('shown',show);
    };
    for(const el of books.querySelectorAll('rect.hit')){
      on(el,'focus',()=>showBook(el,el.matches(':focus-visible')));
      on(el,'blur',()=>showBook(el,false));
    }
    // Keep every original book rectangle, while rejecting Chromium's retargeted near misses.
    on(shelf,'pointerdown',e=>{contact=e.isPrimary&&e.button===0?e:null;},{capture:true});
    on(shelf,'pointercancel',()=>{contact=null;},{capture:true});
    on(shelf,'click',e=>{
      const last=contact??e;contact=null;
      if(!e.detail)return;
      const p=coords(last), h=e.target.closest('rect.hit'), ornament=e.target.closest('[data-contes-ambient]');
      const validOrnament=ornament&&p&&Math.hypot((p.x-ornament.cx.baseVal.value)/ornament.rx.baseVal.value,
        (p.y-ornament.cy.baseVal.value)/ornament.ry.baseVal.value)<=1;
      if((h&&!inRect(h,p))||(ornament&&!validOrnament)){e.preventDefault();e.stopPropagation();}
    },{capture:true});
    this.dispose=()=>life.abort();
  }
  disconnectedCallback(){this.dispose?.();}
});
