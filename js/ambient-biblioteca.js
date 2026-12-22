'use strict';
// All positions refer to the unscaled biblioteca.webp (1672 × 941).
customElements.define('enu-ambient-biblioteca',class extends HTMLElement {
  connectedCallback(){
    const room=this.parentElement,art=room.querySelector('img');
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    if(!c||!art)return;
    const {sin,cos,PI,max,min,exp}=Math,tau=2*PI;
    this.style.cssText='position:absolute;z-index:4;pointer-events:none';
    canvas.style.cssText='width:100%;height:100%;display:block';
    canvas.setAttribute('aria-hidden','true');
    this.replaceChildren(canvas);
    const life=new AbortController(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:life.signal});
    const music=document.getElementById('music');
    let t=0,last=0,frame=0,ctx=null,quietUntil=0,audioTimer=0;
    const touches=new Map();
    const since=id=>t-(touches.get(id)??-100);
    const smooth=x=>{const a=min(1,max(0,x));return a*a*(3-2*a)};
    const pulse=(age,length)=>age<0||age>=length?0:sin(PI*age/length)**2;
    const active=()=>this.isConnected&&!document.hidden&&!this.closest('[inert]')&&
      !document.querySelector('#mussol-overlay:not([hidden]),dialog[open]');
    function stopAudio(){
      clearTimeout(audioTimer);
      if(ctx){ctx.close().catch(()=>{});ctx=null}
      quietUntil=0;
    }
    // Short, local Foley only on touch. Use the same ambience preference as the map.
    function sound(kind){
      if(!kind||!window.AudioContext||t<quietUntil||!active()||
        (typeof mapNatureOn!=='undefined'&&!mapNatureOn)||music?.muted||music?.volume===0)return;
      try{
        ctx??=new AudioContext();
        if(ctx.state==='suspended')ctx.resume().catch(()=>{});
        quietUntil=t+.32;
        clearTimeout(audioTimer);audioTimer=setTimeout(stopAudio,2800);
        const now=ctx.currentTime;
        function shape(node,delay,duration,volume){
          const a=ctx.createGain(),start=now+delay;
          a.gain.setValueAtTime(0,start);
          a.gain.linearRampToValueAtTime(volume,start+.016);
          a.gain.exponentialRampToValueAtTime(.0001,start+duration);
          node.connect(a);a.connect(ctx.destination);
          return [start,start+duration+.01];
        }
        if(kind==='glass'){
          // One glass resonance, with a quiet shimmering overtone.
          for(const [hz,level] of [[784,.043],[1569,.012],[2174,.004]]){
            const o=ctx.createOscillator();o.frequency.value=hz;
            const [a,b]=shape(o,0,1.35,level);o.start(a);o.stop(b);
          }
          return;
        }
        const paper=kind==='paper';
        const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.52),ctx.sampleRate);
        const samples=buffer.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        for(const delay of (paper?[0,.14]:[0,.19])){
          const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
          src.buffer=buffer;filter.type='bandpass';filter.Q.value=paper ? .7:2;
          const [a,b]=shape(filter,delay,paper ? .38:.145,paper ? .105:.073);
          filter.frequency.setValueAtTime(paper?1650:980,a);
          filter.frequency.exponentialRampToValueAtTime(paper?5200:2100,b);
          src.connect(filter);src.start(a);src.stop(b);
        }
      }catch{stopAudio()}
    }
    const target=(id,label,x,y,w,h,fx)=>{
      const el=document.createElement('button');
      el.type='button';el.dataset.bibAmbient=id;
      el.setAttribute('aria-label',label);
      el.style.cssText='position:absolute;pointer-events:auto;background:transparent;border:0;border-radius:35%;padding:0;box-shadow:none;touch-action:manipulation';
      Object.assign(el.style,{left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',height:h/941*100+'%'});
      on(el,'click',()=>{
        if(!active())return;
        touches.set(id,t);sound(fx);request();
      });
      this.append(el);
    };
    // Keep the ten navigation markers, including the rabbit's face and the quill, clear.
    target('orb','Fes girar la galàxia',20,311,170,155,'glass');
    target('lamp','Encén el fanalet',1395,572,109,137);
    target('ears','Fes pessigolles a les orelles',137,696,113,80,'sniff');
    target('stars','Il·lumina les estrelles',937,43,83,86);
    target('ivy','Mou les fulles',1094,140,84,219);
    // Touch browsers can retarget a near miss to a button. Use the actual
    // contact, also for the quill which is mounted after the rest of the room.
    let contact;
    on(room,'pointerdown',e=>{contact={x:e.clientX,y:e.clientY}});
    on(room,'pointercancel',()=>{contact=null});
    room.addEventListener('click',e=>{
      const point=contact;contact=null;
      if(!e.detail||!active())return;
      const x=point?.x??e.clientX,y=point?.y??e.clientY;
      const hit=e.target.closest('circle.hit');
      if(hit){
        const r=hit.getBoundingClientRect();
        if(Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)<=r.width/2)return;
        e.stopPropagation();
      }else if(!e.target.matches('svg.hit-layer'))return;
      // The pane and both plant pots stir the leaves without opening LA FINESTRA.
      const r=canvas.getBoundingClientRect(),px=(x-r.left)*1672/r.width,py=(y-r.top)*941/r.height;
      if(Math.hypot((px-1405)/239,(py-241)/217)<1||
        (px>=1100&&px<1240&&py>95&&py<426)||(px>1570&&py>199&&py<455)){
        touches.set('ivy',t);request();
      }
    },{capture:true,signal:life.signal});
    const spines=[
      {id:'amber',box:[570,101,68,91],pivot:[610,189],sign:-1,d:'M595 121 Q605 116 616 120 L621 189 L600 190Z'},
      {id:'berry',box:[546,313,78,79],pivot:[586,390],sign:1,d:'M579 325 Q589 320 596 326 L593 390 L575 390Z'},
      {id:'rose',box:[867,273,80,103],pivot:[908,378],sign:-1,d:'M895 285 Q906 280 915 285 L919 378 L900 379Z'}
    ];
    spines.forEach((s,i)=>target(s.id,'Desperta el llibre '+(i+1),...s.box,'paper'));
    function glow(x,y,r,rgb,a){
      if(a<=.001)return;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function dot(x,y,r,color){
      c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
    }
    function glint(x,y,r,a,color='#fffee2'){
      if(a<.018||r<.2)return;
      c.save();c.globalAlpha=a;glow(x,y,r*2.35,'255,192,60',.72);
      c.fillStyle=color;c.beginPath();
      for(let k=0;k<8;k++){
        const d=k%2?r*.21:r;c.lineTo(x+d*cos(k*PI/4),y+d*sin(k*PI/4)*1.25);
      }
      c.fill();c.restore();
    }
    function lamps(now){
      const lit=since('lamp'),warm=smooth(lit/.22)*(1-smooth((lit-1.1)/1.45));
      const flicker=.17+.068*sin(now*2.1)+.052*sin(now*3.47)+.035*sin(now*7);
      glow(1448,659,115,'255,193,43',flicker*.82+warm*.16);
      glow(1448,665,51,'255,249,167',flicker*.9+warm*.2);
      glow(512,98,83,'255,203,81',.14+.08*sin(now*2.7+.53)+warm*.12);
      for(const [x,y] of [[1426,649],[1474,653],[1449,683]]){
        glint(x,y,11*warm,.85*warm);
      }
      c.save();c.translate(1432,720);c.scale(1,.26);
      glow(0,0,131,'255,178,42',flicker+.25*warm);c.restore();
      glint(1448,553,5+warm*19,.38+warm*.62);
      if(!reduced.matches&&warm>0){
        for(let j=0;j<7;j++){
          const u=(lit-.09*j)/1.33;
          if(u>=0&&u<1)glint(1448+sin(j*3.4+u*3)*u*55,651-147*u,5+j%3,sin(PI*u));
        }
      }
    }
    function galaxy(now){
      const age=since('orb'),power=smooth(age/.29)*(1-smooth((age-3.1)/1.4));
      glint(86,365,7+4*sin(2*now),.64+.26*sin(now*2));
      if(power<=0)return;
      const spin=reduced.matches?0:age*1.54;
      c.save();c.beginPath();c.arc(103,391,69,0,tau);c.clip();
      c.translate(104,391);c.rotate(-.43);
      glow(0,0,106,'25,10,102',power);
      c.globalAlpha=power*.36;
      dot(0,0,69,'#370661');
      c.scale(1,.74);
      for(let k=0;k<3;k++){
        c.beginPath();
        for(let j=0;j<=60;j++){
          const q=j/60,angle=tau*k/3+spin+q*4.8;
          c.lineTo((5+q*60)*cos(angle),(5+q*60)*sin(angle));
        }
        c.globalAlpha=power*.33;c.lineWidth=7;c.strokeStyle='#c19eff';c.stroke();
        c.globalAlpha=power*.78;c.lineWidth=1.6;c.strokeStyle='#f6dfff';c.stroke();
        for(let j=0;j<45;j++){
          const q=j/45,angle=tau*k/3+spin+q*4.8;
          const d=6+q*57+3.3*sin(j*4);
          const x=d*cos(angle),y=d*sin(angle);
          c.globalAlpha=power*(.58+.35*sin(j*4+spin*5));
          dot(x,y,.75+j%4*.39,['#fff7bd','#fff','#9ffaff','#f8beff'][j%4]);
          if(j%8===0)glow(x,y,11,'194,169,255',.53);
          if(j===34)glint(x,y,6,power);
        }
      }
      c.globalAlpha=power;glow(0,0,32,'255,227,151',.95);
      glint(0,0,14,power);
      c.restore();
      glow(103,391,96,'207,165,255',.18*power);
    }
    function story(now){
      if(reduced.matches)return;
      for(let i=0;i<22;i++){
        const u=(now*(.26+.034*(i%4))+i*.618)%1;
        const x=771+sin(i*4.13)*(23+u*50)+sin(u*6+i)*14;
        const y=743-138*u-17*sin(i*3.71);
        const a=sin(PI*u)**1.5;
        if(i%3===0)glint(x,y,4+4*a,a);
        else{glow(x,y,7,'255,184,39',a*.8);dot(x,y,1.8,'rgba(255,255,215,'+a+')')}
      }
    }
    const route=[[978,85],[714,212],[719,243],[713,370],[746,636],[798,665],[851,706],[1310,538],[1448,553],[1479,648]];
    function stars(now){
      const age=since('stars');
      const phase=age<3?age:(now+1.6)%13;
      route.forEach(([x,y],i)=>{
        const k=reduced.matches?pulse(age,.8):pulse(phase-i*.19,.73);
        glow(x,y,i?30:58,'255,207,67',k*.8);
        glint(x,y,(i?16:24)*k,k);
      });
    }
    // Move only the painted object about its hinge. Paint the narrow gap behind it.
    function move(path,px,py,angle,dx,dy,shade,sx=1,sy=1){
      c.save();
      if(shade){c.fillStyle=shade;c.fill(path)}
      c.translate(px+dx,py+dy);c.rotate(angle);c.scale(sx,sy);c.translate(-px,-py);
      c.clip(path);c.drawImage(art,0,0,1672,941);c.restore();
    }
    for(const spine of spines)spine.path=new Path2D(spine.d);
    function shelves(now){
      spines.forEach(({id,path,pivot:[x,y],sign},i)=>{
        const age=since(id),auto=(now+23-i*8)%25;
        const u=reduced.matches||age<2?age:auto;
        const lift=smooth(u/.48)*(1-smooth((u-1.08)/.7));
        const tapped=age<1.9;
        if(lift<.003)return;
        if(!reduced.matches){
          const k=lift*(tapped?1:.63);
          move(path,x,y,sign*.096*k,1.5*k,-1*k,'#47202a',1+.18*k,1+.145*k);
        }
        glow(x-4,y-56,35,'255,208,83',lift*.37);
        glint(x-6,y-72,11*lift,lift);
        if(tapped&&!reduced.matches){
          for(let n=0;n<4;n++){
            const q=(age-.11*n)/1.14;
            if(q>0&&q<1)glint(x+18*sin(n*3.6+q),y-44-65*q,6,sin(q*PI));
          }
        }
      });
    }
    const leaves=[
      [1164,163,1,'M1164 163 Q1179 149 1188 176 L1180 175 Q1184 185 1178 198 Q1150 188 1152 170 Q1156 158 1164 163Z'],
      [1125,194,-1,'M1133 195 Q1115 181 1108 209 L1115 207 Q1110 214 1118 231 L1136 216 L1139 220 Q1154 193 1133 195Z'],
      [1160,229,1,'M1167 232 Q1185 216 1196 243 L1199 247 Q1195 243 1187 245 Q1170 247 1167 232Z'],
      [1135,251,-1,'M1135 251 Q1145 239 1156 242 Q1159 262 1137 267 Q1135 260 1135 251Z'],
      [1215,377,1,'M1215 377 Q1225 351 1259 363 Q1246 384 1215 377Z'],
      [1590,325,-1,'M1590 325 Q1573 302 1556 326 Q1571 322 1577 335Z'],
      [1603,284,-1,'M1603 284 Q1584 273 1573 291 Q1587 296 1603 284Z'],
      [1646,241,1,'M1646 241 Q1666 232 1669 262 Q1651 261 1646 241Z']
    ].map(([x,y,d,p])=>[x,y,d,new Path2D(p)]);
    // Two faces of a curling leaf, with a midrib and short lateral veins.
    const leafEdge=new Path2D('M-16 0 Q-10 -12 2 -9 Q10 -8 19 -3 C10 1 4 17 -16 0Z');
    const leafFold=new Path2D('M-16 0 Q0 -3 19 -3 C10 1 4 17 -16 0Z');
    const veins=new Path2D('M-21 2 Q-6 -2 17 -3 M-9 0 L-5 -6 M-4 -1 L2 -7 M2 -2 L8 -6 M-9 0 L-3 5 M-3 -1 L4 4 M4 -2 L9 1');
    function fallingLeaf(u,i,gust){
      if(u<=0||u>=1)return;
      const phase=tau*u+i*1.72;
      const fromTop=i%2===1;
      const x=fromTop?1490-212*smooth(u*1.95)+43*sin(phase*1.35):
        1166+144*smooth(u*2.35)+52*sin(phase);
      const y=fromTop?32+385*u+20*sin(phase*1.8):
        172+241*u-66*sin(PI*u)+23*sin(phase*1.65);
      const fade=smooth(u*8)*smooth((1-u)*5);
      const size=(gust?1.26:1.04)*(1+.18*sin(phase));
      const gold=i%3===0;
      c.save();c.globalAlpha=fade;
      c.translate(x,y);c.rotate(.7*sin(phase*1.4)+.42*cos(phase*2));
      c.scale(size,size*(.24+.76*Math.abs(cos(phase*1.4))));
      glow(0,0,26,'255,226,91',.36);
      const color=c.createLinearGradient(-16,0,16,-7);
      color.addColorStop(0,gold?'#e49516':'#57931b');
      color.addColorStop(.63,gold?'#ffcf31':'#b2d53a');
      color.addColorStop(1,'#fff599');
      c.fillStyle=color;c.fill(leafEdge);
      c.fillStyle=gold?'#b7631666':'#31631b77';c.fill(leafFold);
      c.strokeStyle='#ffed93';c.lineWidth=.85;c.stroke(leafEdge);
      c.strokeStyle='#fff7c0';c.lineWidth=.9;c.stroke(veins);
      c.restore();
    }
    function ivy(now){
      const age=since('ivy');
      if(reduced.matches){
        for(const [x,y] of leaves)glow(x,y,42,'255,244,142',pulse(age,.85)*.85);
        return;
      }
      const gust=age<4.2;
      leaves.forEach(([x,y,d,path],i)=>{
        const u=age-i*.083;
        const breeze=.21*sin(now*2.35-i*.54)+.075*cos(now*3.8-i*.8);
        const wave=u>0&&gust ? .62*sin(u*7.7)*exp(-1.05*u):0;
        const angle=d*(breeze+wave);
        c.save();c.globalAlpha=min(1,Math.abs(angle)*12);
        move(path,x,y,angle,0,0,'#512909ad');c.restore();
      });
      // Start on entry, then pause between breezes. A tap adds a faster gust.
      const cycle=(now+.5)%6.8;
      for(let i=0;i<2;i++)fallingLeaf((cycle-i*1.05)/4.3,i,false);
      if(gust)for(let i=0;i<5;i++)fallingLeaf((age-i*.31)/(2.36+i*.13),i+2,true);
    }
    const farEar=new Path2D('M216 775 Q190 719 200 710 Q235 726 229 775Z');
    const nearEar=new Path2D('M197 780 C190 768 171 766 163 751 C154 738 150 707 161 710 Q201 723 213 776Z');
    const behindEars=new Path2D('M196 779 C188 769 172 766 162 751 C154 739 148 704 161 708 Q185 716 195 732 Q191 703 202 708 Q236 726 231 775 L215 776 L202 780Z');
    function rabbit(now){
      const age=since('ears'),u=age<2?age:(now+17)%22;
      if(u>2)return;
      if(reduced.matches){glow(194,755,55,'255,216,132',pulse(age,1));return}
      const strength=age<2?1:.32;
      const wiggle=v=>v<0?0:strength*(pulse(v,.42)-.39*pulse(v-.36,.34)+.65*pulse(v-.78,.5));
      const a=wiggle(u),b=wiggle(u-.16);
      if(Math.abs(a)+Math.abs(b)>.001){
        c.save();c.clip(behindEars);
        c.drawImage(art,150,696,85,11,150,706,85,75);
        c.restore();
        move(farEar,218,775,.21*b,0,0,null);
        move(nearEar,206,777,-.245*a,0,0,null);
      }
      if(age<1.9){
        const q=age/1.9;
        c.save();c.globalAlpha=sin(PI*q);c.translate(247+10*sin(q*PI),755-57*q);c.scale(.7+.4*sin(PI*q),.7+.4*sin(PI*q));
        c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-31,-8,-7,-22,0,-9);
        c.bezierCurveTo(8,-22,30,-8,0,11);c.fillStyle='#ff6387';c.fill();
        c.strokeStyle='#fff4bc';c.lineWidth=2;c.stroke();dot(-7,-8,2,'#fff4dd');c.restore();
      }
    }
    function paint(){
      c.clearRect(0,0,1672,941);
      const now=reduced.matches?0:t;
      if(art.complete&&art.naturalWidth){
        shelves(now);ivy(now);rabbit(now);
      }
      lamps(now);galaxy(now);story(now);stars(now);
    }
    function request(){
      if(!frame&&active())frame=requestAnimationFrame(tick);
    }
    function tick(now){
      frame=0;
      if(!last||now-last>=32){
        if(last)t+=min(90,now-last)/1000;
        last=now;paint();
      }
      if(!reduced.matches||[...touches.values()].some(start=>t-start<4.6))request();
      else last=0;
    }
    function refresh(){
      cancelAnimationFrame(frame);frame=0;last=0;
      if(!active()){stopAudio();return}
      request();
    }
    function fit(){
      const k=min(room.clientWidth/1672,room.clientHeight/941);
      if(!k)return;
      const w=k*1672,h=k*941;
      Object.assign(canvas.parentElement.style,{width:w+'px',height:h+'px',left:(room.clientWidth-w)/2+'px',top:(room.clientHeight-h)/2+'px'});
      const scale=min(1,k*devicePixelRatio);
      canvas.width=Math.round(1672*scale);canvas.height=Math.round(941*scale);
      c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);paint();
    }
    const resize=new ResizeObserver(fit);
    fit();resize.observe(room);
    const overlay=new MutationObserver(refresh);
    for(const el of [room,room.parentElement,room.closest('#app'),document.getElementById('mussol-overlay')]){
      if(el)overlay.observe(el,{attributes:true,attributeFilter:['inert','hidden']});
    }
    on(document,'visibilitychange',refresh);
    on(reduced,'change',refresh);
    on(art,'load',request);
    this.dispose=()=>{
      cancelAnimationFrame(frame);life.abort();resize.disconnect();overlay.disconnect();stopAudio();
    };
    request();
  }
  disconnectedCallback(){this.dispose?.()}
});
