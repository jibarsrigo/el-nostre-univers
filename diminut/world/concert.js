/* FORMIGUER-08 · Les campanetes de les lluernes
   Els cristalls tenen els mateixos colors i la mateixa afinació que a les coves.
   El corn escolta el record de les coves. La formiga repeteix el concert d'ara. */
window.concert08=api=>{
  'use strict';
  const {g,art,pic,dot,play,spark}=api;
  const guide=pistaCollita(g,spark);
  const {PI,sin,cos,min,max,hypot}=Math,turn=PI*2;
  const unit=v=>max(0,min(1,v)),smooth=v=>{v=unit(v);return v*v*(3-2*v)};
  const mix=(a,b,u)=>a+(b-a)*u;
  const hue=['#ff648f','#ffbe52','#71ff97','#5eedff','#de99ff'];
  const cave=Array.from(api.song||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=4).slice(-12);
  const background=art('llum');
  const bells=hue.map((color,i)=>({
    i,x:220+265*i,y:[356,309,270,308,352][i],w:[253,244,238,238,234][i],
    color,angle:0,speed:0,at:-10,seen:false,fly:null
  }));
  const flashes=[],phrase=[],sweep=[];
  let t=0,dead=false,hand=null,echo=null,last=-9,comic=-9,lastBell=-1,repeatAt=-9;
  let joined=false,sang=false,heard=false;
  const inside=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  function spot(x,y,r,color,a){
    if(!(a>0)||!(r>0))return;
    const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,color);
    h.addColorStop(.38,color+'80');h.addColorStop(1,color+'00');
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=unit(a);g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
  }
  function oval(x,y,rx,ry,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,turn);g.fill()
  }
  function line(a,b,c,d,k,color){
    g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineWidth=k;g.strokeStyle=color;g.stroke()
  }
  function pearl(x,y,r,color){
    const l=g.createRadialGradient(x-r*.28,y-r*.46,r*.05,x,y,r);
    l.addColorStop(0,'#ffffff');l.addColorStop(.25,color);l.addColorStop(.66,color);l.addColorStop(.92,'#41215a');l.addColorStop(1,'#ffec93');
    oval(x,y,r,r,l);oval(x-r*.26,y-r*.36,r*.2,r*.18,'#fffee6')
  }
  function musicSign(x,y,k,color){
    g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.16);
    g.strokeStyle='#4b2531';g.lineCap='round';
    for(const [a,w] of [['#552135',12],[color,6]]){
      line(-12,10,-12,-12,w,a);line(13,4,13,-19,w,a);line(-12,-12,13,-19,w+2,a);
      oval(-18,10,w*.55+5,w*.55+2,a);oval(7,4,w*.55+5,w*.55+2,a)
    }
    g.restore()
  }
  function glints(x,y,color,n=13,v=1){
    for(let i=0;i<n;i++){
      const a=i*2.39+t,q=v*(52+23*(i%6));
      flashes.push({x,y,vx:q*cos(a),vy:q*sin(a)-50,size:4+2*(i%5),start:t,age:.6+i%4*.16,color:i%3===0?'#ffffbf':color})
    }
    if(flashes.length>132)flashes.splice(0,flashes.length-132)
  }
  function ring(i,where='hand',direction=0){
    const b=bells[i];if(!b)return;
    const struck=t-b.at;
    b.at=t;b.speed=(direction||((i+phrase.length)%2?1:-1))*min(2.7,1.91+max(0,.8-struck));
    const {x,y}=pivot(b);
    glints(x,y+53,b.color);
    if(where==='hand'){
      guide.reset(t);
      b.seen=true;
      const prev=phrase.at(-1),d=prev?t-prev.at:0;
      phrase.push({n:i,at:t,pause:max(.17,min(.78,d))});if(phrase.length>12)phrase.shift();
      if(!joined&&bells.every(v=>v.seen)){joined=true;repeatAt=t+1.25}
    }
    play(i,.79,where==='fox'?.78:.95,'bell');last=t;lastBell=i
  }
  function emit(i,dir){
    if(i<0)return;
    echo=null;
    const next=max(t,sweep.length?sweep.at(-1).time+.068:last+.068);
    if(next<=t)ring(i,'hand',dir);
    else if(sweep.length<9)sweep.push({i,time:next,dir})
  }
  function replay(source){
    sweep.length=0;repeatAt=-9;
    if(echo?.source===source){echo=null;return}
    const list=source==='corn'?(cave.length?cave:[0,2,4,3,1]).map(n=>({n,pause:.38})):phrase.slice();
    if(!list.length)return;
    guide.reset(t);
    if(source==='corn')heard=true;else sang=true;
    echo={source,list,start:t,next:t+.13,idx:0};
    glints(source==='corn'?200:510,662,'#ffe294',9)
  }
  function prank(){
    if(t-comic<1.53)return;
    echo=null;sweep.length=0;repeatAt=-9;comic=t;guide.reset(t);
    play(2,.27,.54,'fox')
  }
  function advance(dt){
    const before=t;t+=dt;
    while(sweep.length&&sweep[0].time<=t){const a=sweep.shift();ring(a.i,'hand',a.dir)}
    if(echo&&t>=echo.next){
       if(echo.idx===echo.list.length)echo=null;
       else{
          ring(echo.list[echo.idx].n,echo.source,echo.idx%2?-1:1);
          echo.idx++;echo.next=t+(echo.list[echo.idx]?.pause||.46)
       }
    }
    if(repeatAt>0&&t>=repeatAt&&!echo&&!hand&&t-last>1.16)prank();
    if(before-comic<.44&&t-comic>=.44)ring(4,'fox',-1)
    for(const b of bells){
      let step=dt;
      while(step>0){
        const h=min(step,.015);
        b.speed+=(-92*b.angle-4.9*b.speed)*h;b.angle=max(-.244,min(.244,b.angle+b.speed*h));step-=h
      }
    }
  }
  // The swing is about the calyx, keeping the hanging flower attached to its stem.
  function pivot(b){
    const a=sin(1.33*t+b.i*1.17)*.027+b.angle,h=b.w*.39;
    return {a,x:b.x-h*sin(a),y:b.y+h*(cos(a)-1)}
  }
  function vine(b){
    const {x,i,y,w}=b,stop=y-w*.385,k=i%2?1:-1;
    const mid=stop*.48,shift=sin(t*.72+i*.98)*3;
    g.save();g.lineCap='round';
    for(const [o,wid,c] of [[0,14,'#1b281b'],[-1,11,'#3b6927'],[-2,5,'#8baa39'],[-4,1.7,'#fff5b9']]){
      g.beginPath();g.moveTo(x-15*k+o,-15);
      g.bezierCurveTo(x+k*53+o+shift,mid*.42,x-k*46+o+shift,mid*1.19,x+o,stop+6);
      g.strokeStyle=c;g.lineWidth=wid;g.stroke()
    }
    // A curled tendril catches dew above the bell.
    const u=x-6*k,v=stop*.55;
    for(const [col,wd] of [['#254423',6],['#92b632',3],['#fff4ba',.9]]){
      g.strokeStyle=col;g.lineWidth=wd;g.beginPath();g.moveTo(u,v);
      g.bezierCurveTo(u+k*21,v+6,u+k*46,v-10,u+k*47,v-35);
      g.bezierCurveTo(u+k*52,v-62,u+k*11,v-49,u+k*29,v-29);
      g.stroke()
    }
    pearl(u+k*45,v-27,5.9,'#7ee8ff');
    pic('leaf08',x-63*k,stop*.57-17,100,-.49*k+.045*cos(1.6*t+i),k===1);
    g.restore()
  }
  function bloom(b){
    const {w,i,color}=b,u=t-b.at,v=1-unit(u/.94),p=pivot(b);
    const x=p.x,y=p.y,open=sin(unit(u/.44)*PI);
    if(v>0)spot(x,y+30,w,color,.72*v);
    else spot(x,y+w*.25,w*.59,color,.16+.08*sin(t*2+i));
    g.save();
    g.translate(x,y);g.rotate(p.a);
    g.shadowColor='#220b527a';g.shadowOffsetY=6;g.shadowBlur=8;
    pic(i%2&&art('violet')?'violet':'flower3',0,0,w);g.shadowOffsetY=g.shadowBlur=0;
    const clapper=w*.39+open*10;
    line(0,w*.228,0,clapper,5,'#582710');line(0,w*.228,0,clapper,2.4,'#ffe982');
    spot(0,clapper,57,color,.6+.35*v);pearl(0,clapper,15+v*3,color);
    if(v>0){spot(0,clapper-20,w*.54,color,v*.78);spark(0,clapper-4,9+v*15,'#fffee1')}
    g.restore();
    if(!b.seen&&u>1)dot(x+w*.34,y-w*.15,12);
    if(v>0){
      // L'accent segueix el color i el temps de cada toc encara amb el so apagat.
      if(u<.5)musicSign(x+65,y-w*.39-u*100,1.35*sin(PI*u/.5),color);
      const r=unit(u/.86);g.save();g.globalAlpha*=v*.82;g.strokeStyle=color;g.lineWidth=4.2*v;
      g.beginPath();g.ellipse(x,y+clapper+23+r*72,45+r*91,9+r*15,0,0,turn);g.stroke();g.restore()
    }
  }
  function bug(b){
    b.fly=null;
    const age=t-b.at,u=unit(age/2.5);
    if(age<.04||u>=1)return;
    const p=pivot(b),x=p.x,y=p.y+b.w*.39;
    const a=smooth(u/.15),k=sin(PI*u);
    const side=b.i%2?1:-1;
    const bx=x+side*k*(89*sin(5.5*u)+47),by=y+(64+33*sin(8.2*u))*a+61*k;
    const scale=a*(1-smooth((u-.76)/.24)),w=82*scale;
    spot(bx,by,91*scale,b.color,.68);
    if(w>1)pic('firefly',bx,by,w,.19*sin(t*10+b.i),side<0);
    if(w>40)b.fly=[bx,by];
    for(let i=0;i<5;i++){
      const a=2.4*i+u*5;
      spark(bx+cos(a)*(48+i*4),by+sin(a)*38,(i%3+3)*1.47*scale,'#fff4a8')
    }
  }
  function floor(x,y,w){
    g.save();g.globalAlpha=.58;
    for(let i=4;i>0;i--)oval(x,y,w*(.55+i*.13),w*(.06+i*.029),'#13082874');
    g.restore()
  }
  function shell(){
    const a=echo?.source==='corn',u=unit((t-last)/.41),h=a?sin(u*PI):0;
    floor(209,797,127);
    spot(205,711,148,'#67d4ff',a?.8:.21+.09*sin(t*2));
    if(cave.length&&art('gem08'))pic('gem08',136,691,116,.1);
    else{
      const v=644+7*sin(t*3);
      spot(121,v,95,'#ffd966',.72);pic('firefly',121,v,111,.09*sin(t*4))
    }
    pic('helix',232,699-h*11,169,.11*sin(t*(a?12:2.1))*(a?1:.26));
    musicSign(206,621-h*5,1.07,'#fff6b8');
    if(!a)dot(300,660,12);
    else spark(293,612,h*19+5,'#ffffb3')
  }
  function conductor(){
    const a=echo?.source==='ant',u=unit((t-last)/.46),h=sin(u*PI),n=phrase.length;
    const x=502,y=718-h*(a?46:17);
    floor(501,796,67);
    if(n){
      const start=588,end=1001;
      const active=a?echo.idx-1:echo?-1:t-last<.49?n-1:-1;
      // The seeds on the curved twig retain the most recent twelve colours.
      g.save();g.lineCap='round';
      for(const [color,w] of [['#250f19',13],['#773417',10],['#edb746',4]]){
        g.lineWidth=w;g.strokeStyle=color;g.beginPath();g.moveTo(start-26,740);
        g.quadraticCurveTo(777,793,end+18,717);g.stroke()
      }
      for(let j=0;j<n;j++){
        const s=j/11,xx=mix(start,end,s),yy=733+96*s*(1-s)-20*s;
        const col=hue[phrase[j].n],v=active===j?1:0;
        spot(xx,yy-9,24+v*20,col,.51);pearl(xx,yy-9-v*h*19,14+v*2,col)
      }
      g.restore();
      if(a)musicSign(560,609-h*23,1.1,'#fff086')
    }
    pic('ant',x,y,149,.09*sin(t*(a?11.2:3.1)),false);
    if(n&&!a)dot(572,652,12)
  }
  function fox(){
    const u=t-comic,q=unit((u-.14)/.6),jump=4*q*(1-q),lean=sin(unit(u/.14)*PI);
    // Keep his tail tip, rather than his head, against the swinging clapper.
    const h=art('listen'),w=min(293,252*h.width/max(1,h.height)),H=w*h.height/h.width;
    const a=-.91,tilt=a*jump*jump+.044*lean+.019*sin(t*2.8);
    const bell=bells[4],target=pivot(bell);
    const x=mix(1256,target.x-(.448*w*cos(a)-.10*H*sin(a)),jump)-9*lean;
    const y=mix(804-H/2,target.y+bell.w*.39-(.448*w*sin(a)+.10*H*cos(a)),jump)+6*lean;
    floor(1257,799,142-53*jump);
    pic('listen',x,y,w,tilt);
    if(u<1.7&&u>.46){
      const a=unit((u-.46)/1.24);spark(x-88,y-92-28*a,28*sin(a*PI),'#ffffc2');
      musicSign(x+60,y-109-40*a,sin(a*PI),'#fff7b4')
    }
    if(u>2&&t-last>1.2)dot(1152,616,12);
  }
  function dancingLights(){
    for(let i=0;i<23;i++){
      const x=84+1378*((i*.618033)%1)+36*cos(t*.76+i*2.4),y=149+((i*177.43)%594)+24*sin(.84*t+i);
      const n=.49+.47*sin(2.3*t+i*.88),r=2+2*n;
      spot(x,y,19+17*n,'#ffd966',.56*n);oval(x,y,r,r,'#ffffc3')
    }
    for(let i=flashes.length-1;i>=0;i--){
      const b=flashes[i],d=t-b.start,h=d/b.age;
      if(h>=1){flashes.splice(i,1);continue}
      const x=b.x+b.vx*d,y=b.y+b.vy*d+92*d*d;
      spark(x,y,b.size*(1-h),b.color)
    }
  }
  function frame(dt){
    if(dead)return;
    advance(min(.12,max(0,dt||0)));
    g.save();g.drawImage(background,0,0,1536,864);
    for(const b of bells)vine(b);
    const jumping=t-comic>.14&&t-comic<.74;
    for(const b of bells)if(b.i!==4||!jumping)bloom(b);
    shell();conductor();
    fox();if(jumping)bloom(bells[4]);
    for(const b of bells)bug(b);
    dancingLights();
    if(!hand&&!echo&&t-comic>1.8){
      const start=[1194,588]
      const missing=bells.find(b=>!b.seen)
      if(guide.again&&missing)guide.show(t,'more','TOCA LES FLORS',[220,356],start,u=>[220+1060*u,356-86*sin(PI*u)])
      else if(!phrase.length)guide.show(t,'sweep','TOCA LES FLORS',[220,356],start,u=>[220+1060*u,356-86*sin(PI*u)])
      else if(!sang)guide.show(t,'echo','TOCA LA FORMIGA',[506,716],start)
      else if(missing){
        const p=pivot(missing)
        guide.show(t,'bloom'+missing.i,'TOCA AQUESTA FLOR',[p.x,p.y],start)
      }else if(!heard)guide.show(t,'corn','TOCA EL CORN',[225,705],start)
      else if(guide.asked)guide.show(t,'again','TOCA LES FLORS',[1280,352],start,u=>[1280-1060*u,352-84*sin(PI*u)])
    }
    g.restore()
  }
  function hit(x,y){
    for(const b of bells)if(b.fly&&hypot(x-b.fly[0],y-b.fly[1])<52)return b.i;
    return bells.findIndex(b=>{
      const p=pivot(b);return inside(x,y,p.x,p.y+9,130,148)
    })
  }
  function down(x,y){
    if(dead)return;
    const i=hit(x,y);
    if(i>=0){hand={x,y,prev:i};emit(i,0);return}
    if(inside(x,y,208,705,159,139)){replay('corn');return}
    if(inside(x,y,515,697,101,125)||phrase.length&&inside(x,y,780,735,284,83)){
      if(phrase.length)replay('ant');else{glints(543,623,'#ffed86');replay('corn')}return
    }
    if(inside(x,y,1256,691,166,143)){prank();guide.ask();return}
    guide.miss(t);hand={x,y,prev:-1}
  }
  function move(x,y){
    if(!hand||dead)return;
    const n=max(1,Math.ceil(hypot(hand.x-x,hand.y-y)/29));
    for(let j=1;j<=n;j++){
      const i=hit(mix(hand.x,x,j/n),mix(hand.y,y,j/n));
      if(i>=0&&i!==hand.prev){emit(i,Math.sign(hand.x-x));hand.prev=i}
    }
    hand.x=x;hand.y=y
  }
  function up(x,y,cancel){
    if(hand&&!cancel)move(x,y);
    hand=null
  }
  function close(){dead=true;echo=null;hand=null;sweep.length=0;flashes.length=0}
  return {frame,down,move,up,help:guide.ask,close}
}
