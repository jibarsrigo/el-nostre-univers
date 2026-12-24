'use strict';
// Coordinates in the original mapa.webp. Navigation retains the entire SVG hit layer.
let mapNatureOn=true;
customElements.define('enu-ambient-mapa',class extends HTMLElement {
  connectedCallback(){
    const box=this.parentElement, canvas=document.createElement('canvas'), c=canvas.getContext('2d');
    if(!c)return;
    this.style.cssText='position:absolute;pointer-events:none;z-index:2';
    canvas.style.cssText='width:100%;height:100%;display:block';
    this.replaceChildren(canvas);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const {sin,cos,PI,random,abs,min,max,hypot}=Math, tau=2*PI;
    const music=document.getElementById('music'), life=new AbortController();
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:life.signal});
    function sound(file,volume,loop=false){
      const a=new Audio('audio/mapa-expedicions/'+file+'.mp3');
      a.volume=volume;a.loop=loop;return a;
    }
    const brook=sound('aigua-continu',.018,true),bird=sound('bosc',.12),
      splash=sound('aigua',.044);
    const pipa=new Image();
    pipa.src='imagenes/personatges/personatge-pipa.webp';
    const nacar=new Image();
    nacar.src='imagenes/personatges/personatge-nacar.webp';
    let modal=false;
    const active=()=>!modal&&this.isConnected&&!document.hidden&&!this.closest('[inert]')&&!document.querySelector('dialog[open]');
    const toggle=document.createElement('button');
    toggle.type='button';
    toggle.setAttribute('aria-label','Aigua i ocells');
    // Match the shaded parchment and plum ink of the two buttons painted in mapa.webp.
    toggle.style.cssText='position:absolute;z-index:5;left:85.62%;top:5.32%;transform:translate(-50%,-50%);width:max(40px,4.35%);aspect-ratio:1;border:0;border-radius:50%;background:transparent;box-shadow:0 2px 3px #38143042;display:grid;place-items:center;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
    toggle.innerHTML=`<svg viewBox="0 0 72 72" width="100%" style="pointer-events:none;filter:blur(.38px)" aria-hidden="true">
      <defs>
        <linearGradient id="map-dew-paper" x2="0" y2="1">
          <stop stop-color="#c7a781"/><stop offset=".5" stop-color="#d3b692"/><stop offset="1" stop-color="#e2be8b"/>
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r="35" fill="url(#map-dew-paper)" stroke="#8e6044" stroke-width="2"/>
      <circle cx="36" cy="36" r="33" fill="none" stroke="#ffe7bc" stroke-opacity=".34" stroke-width="1.5"/>
      <path d="M36 16C32 26 22 32 22 42a14 14 0 0 0 28 0C50 32 40 26 36 16Z" stroke="#220c23" stroke-width="2.6" stroke-linejoin="round" fill="#50274c"/>
      <path d="M28 42q0 6 6 8" fill="none" stroke="#d7b890" stroke-width="3" stroke-linecap="round"/>
      <g class="map-dew-muted" fill="none" stroke-linecap="round">
        <path d="M16 16l40 40" stroke="#d6b791" stroke-width="8"/>
        <path d="M16 16l40 40" stroke="#220c23" stroke-width="4.5"/>
      </g>
    </svg>`;
    box.append(toggle);
    const audible=()=>active()&&mapNatureOn&&!music.muted&&music.volume>0;
    function play(a){
      if(audible()&&a.paused)a.play().catch(()=>{});
    }
    function hush(){
      for(const a of [brook,bird,splash]){
        a.pause();
        if(!a.loop&&a.currentTime)a.currentTime=0;
      }
    }
    function sync(){
      toggle.setAttribute('aria-pressed',String(mapNatureOn));
      toggle.querySelector('.map-dew-muted').style.display=mapNatureOn?'none':'';
      if(audible())play(brook);else hush();
    }
    on(toggle,'click',()=>{mapNatureOn=!mapNatureOn;sync();if(mapNatureOn)chirp=time+1.6});
    on(box,'pointerdown',()=>play(brook));
    for(const ev of ['play','pause','volumechange','ended'])on(music,ev,sync);
    let time=0,last=0,frame=0,chirp=3+random()*3,fish=null,mermaid=null,dive=null,bunny=-10;
    const events=[];
    function oval(x,y,rx,ry,color,angle=0){
      c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=color;c.fill();
    }
    function halo(x,y,r,color,strength){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+color+','+strength+')');g.addColorStop(1,'rgba('+color+',0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    function star(x,y,r,a){
      if(r<.1)return;
      c.save();c.globalAlpha=a;halo(x,y,r*1.7,'255,221,94',.8);
      c.fillStyle='#fffee0';c.beginPath();
      for(let j=0;j<8;j++){
        const d=j%2?r*.17:r;c.lineTo(x+d*cos(j*PI/4),y+d*sin(j*PI/4));
      }
      c.fill();c.restore();
    }
    const windows=[[191,287,34],[175,393,38],[330,400,38],[451,411,56],[622,321,29],
      [887,141,25],[978,336,39],[1300,454,38],[1395,450,54],[1599,449,35],[1157,687,25]];
    function sky(t){
      windows.forEach(([x,y,r],i)=>{
        const a=.27+.15*sin(t*1.45+i*4)+.04*sin(4*t+i);
        halo(x,y,r*1.7,'255,184,47',a);halo(x,y,r*.85,'255,242,130',a);
      });
      const u=((t+10)%17)/1.45;
      if(u<1){
        const x=896-236*u,y=8+118*u,a=sin(PI*u);
        const g=c.createLinearGradient(x,y,x+87,y-44);
        g.addColorStop(0,'rgba(255,255,235,'+a+')');g.addColorStop(1,'#ffec9900');
        c.fillStyle=g;c.beginPath();c.moveTo(x,y-2);c.lineTo(x+87,y-44);c.lineTo(x,y+2);c.fill();
        star(x,y,10,a);
      }
      const f=max(0,1-abs((t+6)%12-9)/1.1);
      star(1304,29,18*f,f);
      for(const [x,y,k] of [[789,144,1],[1158,112,-1],[1360,160,1]]){
        c.save();c.translate(x+21*sin(.17*t*k+x),y+3*cos(.29*t+x));c.scale(1,.38);
        for(let i=0;i<5;i++)halo(i*23-46,14*sin(i*2),38+i%3*9,'255,244,238',.18);
        c.restore();
      }
    }
    function spray(x,y,t,w,n,h){
      for(let i=0;i<n;i++){
        const u=(t*1.65+i*.618)%1;
        oval(x+w*(.23+u)*sin(i*4),y-4*u*(1-u)*h*(.35+.65*cos(i)**2),1+i%3*.55,2,'rgba(239,254,255,'+.87*sin(PI*u)+')');
      }
    }
    const pools=[[778,533,848,545],[816,548,899,565],[858,562,990,575],[858,597,956,608],
      [879,660,945,678],[924,704,990,722],[893,739,947,758],[572,779,689,797],
      [646,799,876,827],[812,830,867,860],[878,874,1039,899],[921,904,1134,935]];
    function water(t){
      c.lineCap='round';
      for(let i=0;i<44;i++){
        const u=(t*(.94+.23*sin(i))+i*.618)%1, offset=sin(i*5)*29;
        const x=q=>737+offset+27*(1-Math.exp(-5*q)),v=min(1,u+.11+.12*cos(i)**2);
        c.beginPath();c.moveTo(x(u),401+u*119);c.lineTo(x(v),401+v*119);
        c.strokeStyle='rgba(227,252,255,'+.72*sin(PI*u)+')';c.lineWidth=1+i%4;c.stroke();
      }
      halo(765,516,48,'236,252,255',.24+.12*sin(5*t));
      spray(768,522,t,54,30,22);
      pools.forEach(([x,y,r,b],j)=>{
        for(let i=0;i<6;i++){
          const u=(t*(.44+i*.027)+i*.618+j*.29)%1;
          const px=x+(r-x)*(.5+.43*sin(i*37+j*4+u*.44)),py=y+(b-y)*u;
          const a=sin(PI*u);
          oval(px,py,4+12*a,1.3,'rgba(210,254,255,'+.67*a+')',.1*sin(t+i));
          if(i===2&&j%2===0)star(px,py,6*a**5,a);
        }
      });
    }
    const flowers=[[26,771],[302,916],[449,900],[594,484],[626,488],[597,616],[701,865],[774,904],[1357,577],[1390,559],[1443,585],[1625,774]];
    const purpleCrown=x=>x>1538;
    const autumn=['#ed7475','#b55dc2','#884eb5','#ef6596','#cf547e'];
    function petal(x,y,a,s,col,leaf=false,purple=false){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
      const g=c.createLinearGradient(0,-7,0,7);
      g.addColorStop(0,purple?'#ffbac3':leaf?'#ffeb8e':'#fffee6');g.addColorStop(.47,col);
      g.addColorStop(1,purple?'#632875':leaf?'#62631d':'#b8356c');
      c.beginPath();c.moveTo(-12,0);
      c.bezierCurveTo(-4,-9,4,-6,13,-2);
      c.bezierCurveTo(8,4,-3,10,-12,0);
      c.fillStyle=g;c.fill();
      if(leaf){
        c.lineWidth=.85;c.strokeStyle=purple?'#501e65ba':'#764515b0';c.stroke();
        c.beginPath();c.moveTo(-16,1);c.quadraticCurveTo(-1,-1,12,-2);
        for(let i=-6;i<7;i+=5){c.moveTo(i,0);c.lineTo(i+4,-4);c.moveTo(i,0);c.lineTo(i+4,3)}
        c.strokeStyle=purple?'#ffd3e4ad':'#fff0acbc';c.stroke();
      }
      c.restore();
    }
    function garden(t){
      // Catch the light on the painted flowers instead of covering them with new blooms.
      flowers.forEach(([x,y],i)=>{
        const k=max(0,sin(.85*t+i*3))**8;
        if(k>0)halo(x+7*sin(2*t+i),y,17,'255,226,180',.36*k);
      });
      for(const [x,y,span,d,k] of [[653,211,140,9,0],[84,262,177,12,4],[1614,233,110,10,7],[530,131,152,14,6]]){
        const u=((t+k)%d)/5;
        if(u>=1)continue;
        c.globalAlpha=min(1,sin(PI*u)*3);
        petal(x-39*u+26*sin(u*11),y+u*span,2*sin(u*8),1.05+.28*sin(u*12),purpleCrown(x)?autumn[Math.floor((t+k)/d)%autumn.length]:'#a7c543',true,purpleCrown(x));
        c.globalAlpha=1;
      }
    }
    // Shared flower beds in mapa.webp, clear of the footer, rabbit and white dots.
    const perches=[[661,452],[1380,540],[46,732],[591,465],[571,598],
      [1047,748],[1441,566],[1624,746],[55,609],[1172,525]];
    const butterflies=['#ff9c23','#40eafa','#fe71df'].map((color,index)=>({
      color,index,height:0,next:11+index*6,recent:[index]
    }));
    function fly(b,touch){
      const [x,y]=perches[b.index];
      const available=perches.map(([px,py],index)=>({index,d:hypot(px-x,py-y)}))
        .filter(({index})=>!butterflies.some(other=>other.index===index));
      // Prefer a new part of the valley. Reserve the landing spot during flight.
      const far=available.filter(({index,d})=>d>=405&&!b.recent.includes(index));
      const pool=far.length?far:available.sort((a,b)=>b.d-a.d).slice(0,2);
      const target=pool[Math.floor(random()*pool.length)];
      b.from=[b.x??x,b.y??y];b.index=target.index;
      b.recent=[target.index,...b.recent.slice(0,3)];
      b.duration=1.65+target.d/610;
      b.height=85+random()*58;
      b.start=time;b.next=time+b.duration+(touch?24:15)+random()*9;
      b.lit=touch;b.trail=[];
    }
    function wing(color){
      const g=c.createRadialGradient(2,0,1,13,-7,26);
      g.addColorStop(0,'#fff5b9');g.addColorStop(.52,color);g.addColorStop(1,'#602962');
      c.beginPath();c.moveTo(1,-2);c.bezierCurveTo(8,-21,31,-31,28,-19);
      c.bezierCurveTo(27,-7,24,-2,15,0);c.bezierCurveTo(28,6,16,19,10,15);
      c.quadraticCurveTo(4,14,1,-2);c.fillStyle=g;c.fill();
      c.strokeStyle='#492044';c.lineWidth=1.6;c.stroke();
      c.beginPath();c.moveTo(2,-2);c.quadraticCurveTo(13,-6,25,-20);
      c.moveTo(2,-2);c.lineTo(17,0);c.moveTo(3,0);c.lineTo(13,11);
      c.strokeStyle='#76236899';c.lineWidth=1;c.stroke();
      for(const [x,y] of [[24,-17],[22,-12],[19,-8],[15,7],[12,11]])oval(x,y,1.55,1.25,'#fffbd9');
      c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(3,-17,8,-14);c.strokeStyle='#422337';c.stroke();
    }
    function wings(t,still){
      butterflies.forEach((b,i)=>{
        if(!still&&t>=b.next)fly(b,false);
        const [x,y]=perches[b.index],u=still||!b.from?1:min(1,(t-b.start)/b.duration);
        const k=u*u*(3-2*u),lift=sin(PI*u);
        b.x=u===1?x:b.from[0]+(x-b.from[0])*k+lift*10*sin(t*5);
        b.y=u===1?y:b.from[1]+(y-b.from[1])*k-lift*b.height+lift*17*sin(t*5+i);
        if(b.lit&&!still){
          if(u<1)b.trail.push([b.x,b.y,t]);
          b.trail=b.trail.filter(p=>t-p[2]<.76);
          b.trail.forEach(([a,d,start],n)=>{
            const z=1-(t-start)/.76;
            if(n%3===0)star(a+sin(start*28)*12,d+25*(1-z),9*z,z);
            else halo(a,d,13,'255,222,127',z*.79);
          });
        }
        c.save();c.translate(b.x,b.y);c.rotate((i-1)*.52+lift*.28*sin(t*6));
        halo(0,0,36,'255,236,141',.48);
        for(const side of [-1,1]){
          c.save();c.scale(side*(still?1:.7+.29*cos(t*(u<1?23:6)+i)),1);
          wing(b.color);
          c.restore();
        }
        oval(0,0,2.1,10,'#442245');oval(0,-9,3,3,'#46213b');c.restore();
      });
    }
    // Keep faces rigid. The tail bends in two stages, from the hips to the fin.
    function drawNacar(size,bend,fin){
      const width=size,height=width*nacar.naturalHeight/nacar.naturalWidth;
      c.save();
      c.imageSmoothingQuality='high';
      function segment(top,bottom){
        c.save();c.beginPath();c.rect(-width,top,width*2,bottom-top);c.clip();
        c.drawImage(nacar,-width/2,-height/2,width,height);c.restore();
      }
      const y=height*.13,z=height*.31;
      segment(-height/2,y+.65);
      c.translate(0,y);c.rotate(bend);c.translate(0,-y);
      segment(y-.65,z+.65);
      c.translate(-width*.18,z);c.rotate(fin);c.translate(width*.18,-z);
      segment(z-.65,height/2);
      c.restore();
    }
    function diveFromRim(){
      if(dive)return;
      if(reduced.matches||!pipa.naturalWidth){
        burst('foam',772,523);play(splash);return;
      }
      dive={start:time,landed:false};
    }
    function divePipa(t){
      if(!dive)return;
      const age=t-dive.start;
      const takeoff=2.06,flight=1.26;
      if(age>=takeoff+flight){dive=null;return}
      const ease=v=>{const q=max(0,min(1,v));return q*q*(3-2*q)};
      // First look into the pool, then shift back onto the rock and brace.
      const rise=ease(age/.4),peek=ease((age-.45)/.37);
      const back=ease((age-.95)/.48),crouch=ease((age-1.43)/.33);
      const push=max(0,min(1,(age-1.92)/.14))**2;
      const u=max(0,(age-takeoff)/flight);
      const x=718+10*peek-32*back+6*crouch+5*push+90*u;
      // The push ends at the same velocity as the start of the arc.
      const y=431-54*rise+3*peek-5*back+13*crouch-17.5*push-315*u+510.5*u*u;
      const tilt=.32*peek-.46*back+.39*crouch-.62*push+2.25*ease((u-.09)/.68);
      const height=61*pipa.naturalHeight/pipa.naturalWidth;
      c.save();c.beginPath();c.rect(640,265,235,137+124*min(1,u*8));c.clip();
      c.translate(x,y);c.rotate(tilt);
      c.imageSmoothingQuality='high';
      c.drawImage(pipa,-30.5,-height/2,61,height);
      c.restore();
      if(y>=501&&u>0&&!dive.landed){
        dive.landed=true;burst('foam',788,525);play(splash);
      }
    }
    function leapNearFalls(x){
      if(reduced.matches||mermaid||!nacar.naturalWidth)return;
      const dx=x>837?-111:111,from=dx>0?784:895;
      mermaid={start:time,from,dx};
      burst('ripple',from,546);
      burst('ripple',from+dx,546,time+1.23);
    }
    function swimNacar(t){
      if(!mermaid)return;
      const {start,from,dx}=mermaid,u=(t-start)/1.54;
      if(u>=1){mermaid=null;return}
      // Ballistic centre of mass. Lead with the face, then let the fins follow.
      const x=from+dx*u,y=586-4*108*u*(1-u);
      const angle=Math.atan2(432*(2*u-1),abs(dx)+65)+.80;
      c.save();
      c.beginPath();c.rect(725,414,240,133);c.clip();
      c.translate(x,y);c.scale(Math.sign(dx),1);c.rotate(angle);
      drawNacar(62,-.28*sin(tau*u+.45),.34*sin(tau*1.6*u-1));
      c.restore();
      if(u<.34)spray(from+dx*.06,546,u,15,9,20*sin(PI*u/.34));
      if(u>.78)spray(from+dx*.92,546,u,19,11,24*sin(PI*(u-.78)/.22));
    }
    function jump(t){
      if(!fish)return;
      const u=(t-fish.start)/.86;
      if(u>=1){fish=null;return}
      c.save();c.translate(fish.x+u*fish.dx,fish.y-4*48*u*(1-u));
      c.scale(Math.sign(fish.dx),1);c.rotate(Math.atan2(192*(2*u-1),abs(fish.dx)));
      const scale=.62*min(1,u*7,(1-u)*7);c.scale(scale,scale);
      c.fillStyle='#ff7522';c.strokeStyle='#863836';c.lineWidth=2;
      c.beginPath();c.moveTo(-17,0);c.lineTo(-38,-15);c.quadraticCurveTo(-31,0,-38,15);c.closePath();c.fill();c.stroke();
      oval(-5,-12,11,6,'#ed5a28',.3);
      const g=c.createLinearGradient(0,-14,0,14);
      g.addColorStop(0,'#ff5425');g.addColorStop(.52,'#ffa51a');g.addColorStop(1,'#ffeda1');
      oval(0,0,25,15,g);c.stroke();
      oval(-7,1,6,12,'#fff2c9',-.15);oval(-6,7,9,4,'#ff7834',-.6);
      oval(12,-4,6,6,'white');oval(14,-4,4,4,'#402243');oval(15,-6,1.5,1.5,'white');
      c.beginPath();c.arc(19,3,4,.1,2.4);c.stroke();c.restore();
    }
    function burst(kind,x,y,start=time){
      if(events.length>=12)events.shift();
      events.push({kind,x,y,start});
    }
    function effects(t,still){
      for(let i=events.length-1;i>=0;i--){
        const {kind,x,y,start}=events[i],u=(t-start)/(still ? .55 : 1.55);
        if(u>=1){events.splice(i,1);continue}
        if(u<0)continue;
        if(still){halo(x,y,44,'255,244,154',.5);continue}
        if(kind==='ripple'){
          if(u<.36)spray(x,y,u,17,13,16*sin(PI*u/.36));
          c.beginPath();c.ellipse(x,y,38*u,8*u,0,0,tau);
          c.strokeStyle='rgba(224,254,255,'+.85*(1-u)+')';c.lineWidth=2;c.stroke();
        }else if(kind==='water'||kind==='foam'){
          if(kind==='foam'&&u<.44)spray(x,y,u,41,20,45*sin(PI*u/.44));
          for(let n=0;n<3;n++){
            const q=u-n*.12;if(q<=0)continue;
            c.beginPath();c.ellipse(x,y,q*71,q*19,0,0,tau);
            c.strokeStyle='rgba(228,255,255,'+.9*(1-u)+')';c.lineWidth=2.8-1.6*u;c.stroke();
          }
        }else{
          const leaf=kind==='leaf',purple=leaf&&purpleCrown(x);
          c.globalAlpha=min(1,(1-u)*3);
          for(let j=0;j<(leaf?7:3);j++){
            petal(x+sin(j*2.35+u)*u*85,y-42*sin(PI*u)+u*(j*12+37),j+u*5,leaf?1.5:1.12,
              purple?autumn[j%autumn.length]:(leaf?['#cde65d','#f1bc32','#98c934']:['#ffc1ec','#ff80af','#fff1b3'])[j%3],leaf,purple);
          }
          c.globalAlpha=1;
        }
      }
    }
    function rabbit(t){
      const u=(t-bunny)/1.85;
      if(u<0||u>=1)return;
      c.save();
      const f=sin(PI*u);
      halo(659,618,49,'255,239,181',.42*f);
      if(u<.13||u>.32&&u<.42){
        oval(657,616,4,4,'#fff7ef');oval(671,614,3.8,4,'#fff7ef');
        for(const [x,y] of [[657,616],[671,614]]){
          c.beginPath();c.arc(x,y+1,2.7,PI,tau);c.strokeStyle='#433045';c.lineWidth=1.7;c.stroke();
        }
      }
      c.globalAlpha=min(1,f*2.7);c.translate(678+10*sin(7*u),591-63*u);c.scale(.65+f*.42,.65+f*.42);
      c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-31,-8,-7,-22,0,-9);
      c.bezierCurveTo(8,-22,30,-8,0,11);c.fillStyle='#ff5685';c.fill();
      c.strokeStyle='#fff4bc';c.lineWidth=2;c.stroke();oval(-7,-8,3,2,'#fff4dd');
      star(18,-10,6*f,f);star(-16,7,5*f,f);c.restore();
    }
    function touch(e){
      if(!e.target.matches('svg.hit-layer')||!this.isConnected)return;
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1672/r.width,y=(e.clientY-r.top)*941/r.height;
      const near=(a,b,d)=>hypot(x-a,y-b)<d;
      const b=butterflies.find(b=>near(b.x,b.y,max(40,23*1672/r.width)));
      if(near(656,608,41)){
        bunny=time;
        if(reduced.matches)burst('glow',656,608);
      }else if(b){
        fly(b,true);
        if(reduced.matches)burst('glow',...perches[b.index]);
      }else if(x>=701&&x<=804&&y>=368&&y<=433){
        diveFromRim();
      }else if(x>=735&&x<=920&&y>=506&&y<=571){
        leapNearFalls(x);burst('water',x,y);play(splash);
      }else if(x>696&&x<837&&y>389&&y<540){
        burst('foam',766,522);play(splash);
      }else if(pools.some(([l,a,r,b])=>x>=l-16&&x<=r+16&&y>=a-10&&y<=b+10)){
        burst('water',x,y);play(splash);
        if(!reduced.matches&&!fish&&y>757&&y<854&&x>552&&x<925){
          const from=min(865,max(604,x)),dx=from>746?-82:82;
          fish={x:from,y:805,dx,start:time};
          burst('ripple',from+dx,805,time+.79);
        }
      }else if(flowers.some(([a,b])=>near(a,b,67))||near(1060,762,55)||near(655,469,45)){
        burst('petals',x,y);
      }else if((x<735&&y<332)||(purpleCrown(x)&&y>143&&y<374)||near(1136,212,80)||near(1210,333,70)){
        burst('leaf',x,y);
      }
    }
    // Chromium can snap a tap to a nearby button. Honour the actual contact point.
    let contact;
    on(box,'pointerdown',e=>{contact={x:e.clientX,y:e.clientY}});
    box.addEventListener('click',e=>{
      const point=contact;contact=null;
      if(!point||!e.detail||!e.target.matches('circle.hit[data-hotspot]'))return;
      const r=e.target.getBoundingClientRect();
      if(hypot(point.x-r.left-r.width/2,point.y-r.top-r.height/2)<=r.width/2)return;
      e.stopPropagation();
      touch.call(this,{target:e.target.ownerSVGElement,clientX:point.x,clientY:point.y});
    },{capture:true,signal:life.signal});
    on(box,'click',touch.bind(this));
    function paint(){
      c.clearRect(0,0,1672,941);
      const still=reduced.matches;
      if(!still){sky(time);water(time);garden(time);jump(time);divePipa(time);swimNacar(time);rabbit(time)}
      wings(time,still);effects(time,still);
    }
    function tick(now){
      if(!active()){hush();return}
      if(!last||now-last>=32){
        time+=last?min(now-last,90)/1000:0;last=now;
        if(time>=chirp&&audible()){play(bird);chirp=time+19+random()*15}
        if(!reduced.matches||events.length||dirty){paint();dirty=false}
      }
      frame=requestAnimationFrame(tick);
    }
    let dirty=true;
    function resume(){
      cancelAnimationFrame(frame);last=0;dirty=true;sync();
      if(active())frame=requestAnimationFrame(tick);
    }
    const fit=()=>{
      const k=min(box.clientWidth/1672,box.clientHeight/941);
      if(!k)return;
      const w=k*1672,h=k*941;
      // A 40px touch target on tablets. Never extend the circle over the whole scene.
      for(const dot of box.querySelectorAll('circle.hit'))dot.setAttribute('r',max(22,min(45,20/k)));
      Object.assign(this.style,{width:w+'px',height:h+'px',left:(box.clientWidth-w)/2+'px',top:(box.clientHeight-h)/2+'px'});
      const scale=min(1,k*devicePixelRatio);
      canvas.width=Math.round(1672*scale);canvas.height=Math.round(941*scale);
      c.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);paint();
    };
    const observer=new ResizeObserver(fit);
    fit();observer.observe(box);
    const overlay=new MutationObserver(()=>{
      modal=Array.from(document.body.children).some(el=>el.shadowRoot?.querySelector('dialog[open]'));
      resume();
    });
    for(const el of [box,box.parentElement,box.closest('#app')]){
      if(el)overlay.observe(el,{attributes:true,attributeFilter:['inert']});
    }
    overlay.observe(document.body,{childList:true});
    on(document,'visibilitychange',resume);
    document.addEventListener('close',resume,{capture:true,signal:life.signal});
    document.addEventListener('beforetoggle',e=>{
      if(e.target.tagName==='DIALOG')queueMicrotask(resume);
    },{capture:true,signal:life.signal});
    on(reduced,'change',()=>{events.length=0;fish=null;mermaid=null;dive=null;resume()});
    resume();
    this.dispose=()=>{
      toggle.remove();cancelAnimationFrame(frame);observer.disconnect();overlay.disconnect();life.abort();hush();
      for(const a of [brook,bird,splash]){a.removeAttribute('src');a.load()}
    };
  }
  disconnectedCallback(){this.dispose?.()}
});
