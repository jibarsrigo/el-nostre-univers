/* El laboratori màgic. One disposable renderer per board, game rules stay in CPEngine. */
(function(root){
 'use strict';
 const titles=['','LA DANSA DEL VENT','LA FESTA DE LES BOMBOLLES','EL CEL DE SABÓ',
  'EL BALL DELS BOLETS','ELS BOLETS VOLADORS','ELS BOLETS DE SABÓ','EL BOSC DELS NÚVOLS',
  'LA PLUJA D’ESTRELLES','LES ALES DE LLUM','LES PERLES DE LLUM','LA VIA LÀCTIA',
  'EL BOSC ESTRELLAT','EL BALL DE LES COMETES','EL JARDÍ DE CRISTALL','L’AURORA DEL CASTELL'];
 const hues=['#dbc7ff','#4deaff','#f079df','#ffca53'];
 const {sin,cos,PI}=Math,turn=PI*2;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const fract=x=>x-Math.floor(x);
 const images=new Map();
 function sprite(src){
  if(!images.has(src)){const im=new Image();im.src=src;images.set(src,im);}
  return images.get(src);
 }
 function mount(board,game,art,items,bindTap){
  const phase=game?.phase||board.dataset.cpScreen;
  if(!['hub','dose','mixing','apply','result'].includes(phase))return;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  if(!c)return;
  const find=s=>board.querySelector(s),label=find('.cp-cartela'),initial=label.textContent;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const mix=phase==='mixing',result=phase==='result',recipe=game?.recipe;
  const icons=items.map(sprite),pic={};
  for(const name of ['nuvol','bolet','tetera','paraigues','fanalet','fanaletOpen','peix'])pic[name]=sprite(art[name]);
  let amounts=game?.amounts||[0,0,0,0],flights=[],tilt=0,stirAt=-1,epoch=0;
  let live=true,frame=0,last=-100,eye,button,summary;
  const units=amounts.flatMap((n,i)=>Array(n).fill(i));
  const mask=amounts.reduce((m,n,i)=>n?m|(1<<i):m,0);
  canvas.className='cp-elixirs';canvas.setAttribute('aria-hidden','true');
  function locate(){
   const b=board.getBoundingClientRect();
   if(!b.width)return;
   const box=el=>{
    const v=el.getBoundingClientRect();
    return [(v.x+v.width/2-b.x)*1200/b.width,(v.y+v.height/2-b.y)*675/b.height];
   };
   canvas.width=Math.min(1800,Math.round(b.width*devicePixelRatio));
   canvas.height=Math.round(canvas.width*9/16);
   c.setTransform(canvas.width/1200,0,0,canvas.height/675,0,0);
   const lip=find('.cp-liquid');
   if(lip){
    const r=lip.getBoundingClientRect();
    eye={pos:box(lip),rx:r.width*600/b.width,ry:r.height*337.5/b.height,
     sources:Array.from(board.querySelectorAll('.cp-ingredient img'),box)};
   }
  }
  function oval(x,y,w,h,fill,line=0){
   c.beginPath();c.ellipse(x,y,w,h,0,0,turn);
   if(line){c.lineWidth=line;c.strokeStyle=fill;c.stroke();}
   else{c.fillStyle=fill;c.fill();}
  }
  function glow(x,y,r,color,a=1){
   if(r<=0||a<=0)return;
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.save();c.globalAlpha*=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function star(x,y,r,t,color='#fff9bb'){
   c.save();c.translate(x,y);c.rotate(t);c.fillStyle=color;c.beginPath();c.moveTo(0,-r);
   for(let j=0;j<4;j++){c.quadraticCurveTo(0,0,r,0);c.rotate(PI/2);}
   c.fill();c.restore();
  }
  function draw(im,x,y,w,h,angle=0,opacity=1){
   if(opacity<=0||!im.naturalWidth)return;
   c.save();c.globalAlpha*=clamp(opacity);c.translate(x,y);c.rotate(angle);
   const factor=Math.min(w/im.naturalWidth,h/im.naturalHeight);
   const a=im.naturalWidth*factor,b=im.naturalHeight*factor;
   c.drawImage(im,-a/2,-b/2,a,b);c.restore();
  }
  function bubble(x,y,r,alpha=1){
   if(r<1)return;
   c.save();c.globalAlpha*=clamp(alpha);
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#6dcfff15');g.addColorStop(.72,'#3fe2ff45');g.addColorStop(.92,'#ffb6f588');g.addColorStop(1,'#fbffffe6');
   oval(x,y,r,r,g);oval(x,y,r*.97,r*.97,'#c7ffff',Math.max(1,r*.044));
   c.strokeStyle='white';c.lineWidth=r*.11;c.lineCap='round';c.beginPath();c.arc(x,y,r*.77,3.55,4.52);c.stroke();
   oval(x+r*.36,y+r*.54,r*.09,r*.09,'#fff5b9');c.restore();
  }
  function sparks(x,y,t,count,color,span=135){
   if(t<0||t>=1)return;
   for(let i=0;i<count;i++){
    const a=2.4*i,r=(.46+.54*fract(i*.618))*span*(1-(1-t)**2);
    const u=x+r*cos(a),v=y+r*sin(a)+65*t*t;
    glow(u,v,16*(1-t),color,.75);
    star(u,v,(5+6*fract(i*.72))*(1-t),a+t*2);
   }
  }
  function hub(t){
   for(let i=0;i<4;i++){
    const x=143+6*sin(1.3*t+i),y=118+100*i+4*sin(2*t+i);
    glow(x,y,74,hues[i],.44);draw(icons[i],x,y,104,75,.09*sin(t+i));
   }
   for(let i=0;i<16;i++){
    const f=fract(t*.39+i*.31),x=(i%2?731:476)+sin(14*i+f*3)*68,y=(i%2?373:285)-f*80;
    star(x,y,9*sin(PI*f),i+t);glow(x,y,14,'#ffcd5b',sin(f*PI));
   }
  }
  function liquid(t){
   if(!eye||!amounts.some(Boolean))return;
   const {pos:[x,y],rx,ry}=eye;
   const colors=amounts.flatMap((n,i)=>Array(n).fill(hues[i]));
   const speed=mix?7:1.55,spin=t*speed+tilt;
   const energy=mix?1:clamp(1-(t-stirAt)*1.8);
   glow(x,y,rx*1.35,colors[0],.25+.25*energy);
   c.save();c.translate(x,y);c.scale(1,ry/rx);
   const depths=c.createRadialGradient(0,0,1,0,0,rx);
   depths.addColorStop(0,'#fffada');depths.addColorStop(.52,colors.at(-1));depths.addColorStop(1,'#371351');
   oval(0,0,rx,rx,depths);c.clip();c.lineCap='round';
   for(let j=0;j<8;j++){
    c.strokeStyle=colors[j%colors.length];c.lineWidth=rx*.17;c.globalAlpha=.72;c.beginPath();
    for(let i=0;i<42;i++){
     const v=i/41,r=v*rx,a=spin+j*PI/4+v*(3+energy*1.5);
     c.lineTo(r*cos(a),r*sin(a));
    }
    c.stroke();c.strokeStyle='#fffdd4';c.lineWidth=2;c.stroke();
   }
   c.restore();
   for(let i=0;i<13;i++){
    const f=fract(t*(.45+i%3*.13+energy*.32)+.33*i);
    const bx=x+sin(i*8+spin*.6)*rx*.82,by=y-f*f*(42+84*energy);
    bubble(bx,by,(4+i%6+3*energy)*sin(f*PI),.9);
   }
   if(mix){
    units.forEach((v,i)=>{
     const p=clamp((t-.53*i/units.length)/1.07);
     if(p===1)return;
     const a=turn*i/units.length+p*5.2;
     const bx=x+cos(a)*(178-143*p),by=y+(sin(a)*40-146)*(1-p*p);
     const size=(73-units.length*2)*(1-p**4);
     glow(bx,by,size,hues[v],.7);draw(icons[v],bx,by,size,size,.45*sin(a));
    });
    glow(x,y-25,168,'#fff1a7',.8*ease((t-1.08)*2.1));
    sparks(x,y-12,(t-1.39)*1.55,32,colors[0],190);
   }
   flights=flights.filter(f=>t-f.start<.92);
   for(const f of flights){
    const p=(t-f.start)/.53,[sx,sy]=eye.sources[f.i],ex=x+rx*(f.i-1.5)*.24;
    if(p>=1){sparks(ex,y,(p-1)*1.36,12,hues[f.i],61);continue;}
    for(let j=6;j>=0;j--){
     const q=p-j*.032;
     if(q<0)continue;
     const u=sx+(ex-sx)*q,v=sy+(y-sy)*q-118*sin(PI*q);
     glow(u,v,j?17:52,hues[f.i],.95-j*.11);
     if(j)star(u,v,10-j,t+j);else draw(icons[f.i],u,v,72-46*p*p,72-46*p*p,p*1.4);
    }
   }
  }
  function apply(t){
   const f=fract(t*.63),x=875+sin(t*1.7)*56,y=176+f*f*135;
   glow(x,y,56,'#e4faff',.66);
   draw(icons[1],x,y,40,58,0,sin(f*PI));
   for(let i=0;i<8;i++){
    const a=turn*i/8+t*.6;
    star(870+cos(a)*208,366+sin(a)*163,10+5*cos(3*t+i),a);
   }
  }
  function rainbow(t,x,y,r){
   glow(x,y-r*.71,r,'#ffd7fa',.29);
   const palette=['#ff8da2','#ffb56e','#fff591','#75ffc4','#79dbff','#c6a0ff'];
   c.save();c.lineWidth=7.6;c.lineCap='round';c.globalAlpha=.78;
   palette.forEach((h,i)=>{
    const end=PI+.05+ease(t)*(PI-.1);
    const band=c.createLinearGradient(0,y-r,0,y);
    band.addColorStop(0,h);band.addColorStop(.63,h+'dc');band.addColorStop(1,h+'00');
    c.strokeStyle=band;c.beginPath();c.arc(x,y,r-7*i,PI+.05,end);c.stroke();
    if(t<1)star(x+(r-7*i)*cos(end),y+(r-7*i)*sin(end),10,t*3);
   });
   c.restore();
  }
  function danced(x,y,size,t){
   const f=fract(t),h=4*f*(1-f);
   const impact=Math.exp(-18*Math.min(f,1-f));
   const width=1+impact*.22;
   c.save();c.translate(x,y-size*.5-h*size*.48+impact*size*.085);
   c.scale(width,1/width);draw(pic.bolet,0,0,size,size,.29*sin(PI*t)*h);c.restore();
   if(f<.55){
    oval(x,y,size*(.21+f*.79),size*(.04+f*.1),'#ffedb9',2.4*(1-f/.55));
    sparks(x,y-12,f/.55,12,'#ffc980',size*.46);
   }
  }
  function clouds(t){
   const f=ease(t*.95),x=870+112*f*sin(t*1.42),y=433-f*(133+35*sin(t*2.7));
   rainbow(t*.75,867,441,201);
   for(let i=1;i<=16;i++){
    const k=t-i*.047;if(k<=0)continue;
    const dx=870+112*ease(k*.95)*sin(k*1.42),dy=433-ease(k*.95)*(133+35*sin(k*2.7));
    star(dx-21*cos(i*4),dy+54+19*sin(i*4),11-i*.61,i+k);
   }
   draw(pic.nuvol,x,y,311,235,-.12*sin(t*2.7));
  }
  function tea(t){
   const a=-.04+.17*sin(t*2.5),x=914,y=409+7*sin(3*t);
   draw(pic.tetera,x,y,368,250,a);
   for(let i=0;i<15;i++){
    const u=t-i*.18;
    if(u<0)break;
    const p=fract(u/2.7),v=t-p*2.7,b=-.04+.17*sin(v*2.5);
    const bx=x-148*cos(b)+61*sin(b)-85*sin(PI*p)+p*(-44+410*fract(i*.618));
    const by=409+7*sin(3*v)-61*cos(b)-148*sin(b)-165*p-18*sin(PI*p);
    if(p<.88)bubble(bx,by,(16+22*fract(i*.71))*ease(p*10));
    else sparks(bx,by,(p-.88)/.12,6,'#adfaff',47);
   }
  }
  function rain(t){
   const done=ease(t/.96);
   const x=863+35*sin(t*1.45),y=357+13*cos(t*2.8);
   for(let j=0;j<42;j++){
    const p=fract(t*(1.06+j%4*.13)+j*.427),dx=436*fract(j*.618)-218;
    const hit=done>.91&&dx>-144&&dx<150;
    // The asymmetric canopy slopes down to the left. Droplets follow its tilt.
    const height=hit?y-127+dx*dx*.0037+dx*(.12*sin(5*t)-.31):509;
    const u=x+dx,v=148+(height-148)*p;
    if(hit&&p>.8){
     const f=(p-.8)*5;
     const bounce=u+Math.sign(dx-31)*47*f;
     bubble(bounce,height-34*sin(f*PI),5-4*f);
     star(u,height,8*(1-f),f,'#ebffff');
    }else{
     const tip=hit?148+(height-148)*p/.8:v;
     c.strokeStyle='#b9f4ffce';c.lineWidth=2.2;c.lineCap='round';
     c.beginPath();c.moveTo(u-2,tip-13);c.lineTo(u,tip);c.stroke();
     oval(u,tip,1.8,2.7,'#ebffff');
    }
   }
   draw(pic.paraigues,x,y,418,308,PI*(1-done)+.12*sin(5*t)*done);
  }
  function lantern(t){
   const open=ease((t-.3)*1.25),y=390-47*open+11*sin(t*2.4);
   glow(870,y,265,'#ffb438',.8*open);
   for(let i=0;i<22;i++){
    const k=t*.75+i*2.4,r=(110+118*fract(i*.67))*open;
    const x=870+cos(k)*r,v=y+sin(k)*r*.77;
    glow(x,v,25,'#ffc63e',open);star(x,v,(7+4*sin(5*t+i))*open,k);
   }
   draw(pic.fanalet,870,y,333,288,0,1-open);
   draw(pic.fanaletOpen,870,y,333,288,0,open);
   glow(870,y,89,'#fffcae',open*(.52+.22*sin(t*3)));
  }
  function swim(t){
   const born=ease(t*1.4),a=t*1.49-.88,dir=cos(a)>0?1:-1;
   const x=856+129*sin(a)*born,y=356+65*cos(a*1.9)*born;
   const depth=.87+.13*cos(a),turning=1-ease(Math.abs(cos(a))/.32);
   draw(pic.nuvol,856,369,320,220,0,1-born);
   for(let i=1;i<17;i++){
    const f=fract(i*.618+t*.42),u=a-f*1.93;
    bubble(856+129*sin(u)-68*cos(u)+sin(i*7)*15,356+65*cos(u*1.9)-102*f+18*sin(i*2),13*(1-f),born);
   }
   // Turn inside a puff of cloud, with the return leg farther back.
   c.save();c.translate(x,y);c.scale(dir*depth,depth);
   draw(pic.peix,0,0,252,216,-.23*sin(a*1.9),born*(1-turning));c.restore();
   if(turning>0){
    glow(x,y,152,'#fff2cd',turning);
    draw(pic.nuvol,x,y,218,156,0,turning);
    for(let i=0;i<9;i++)bubble(x+93*cos(7*i),y+68*sin(7*i),16*turning);
   }
  }
  // Every unit contributes to the scene. The four families combine in 15 ways.
  function free(t){
   const [air,water,earth,light]=amounts;
   const born=ease(t*1.6);
   if(mask===15)rainbow(t*.9,867,421,196);
   if(light){
    for(let i=0;i<light;i++){
     const a=i*turn/light+t*.9,r=light===1?98:163;
     for(let j=12;j>=0;j--){
      const k=a-j*.042,x=870+r*cos(k),y=321+(earth?82:119)*sin(k);
      glow(x,y,j?13:82,'#ffc347',1-j/14);
      if(j)star(x,y,10-j*.7,k);else draw(icons[3],x,y,89,89,k*.5);
     }
    }
   }
   if(air){
    for(let i=0;i<air;i++){
     const a=t*1.38+turn*i/air;
     const x=867+170*cos(a),y=321+99*sin(a);
     const r=air===1?137:104;
     glow(x,y,r*.76,'#acddff',.7);draw(icons[0],x,y,r,r,.62*sin(2*a)-.28);
     for(let j=0;j<7;j++)star(867+170*cos(a-j*.08),334+99*sin(a-j*.08),8-j,t);
    }
   }
   if(!earth&&!water){
    if(air&&light)draw(pic.nuvol,868,393+17*sin(t*2),224,147);
    else if(light)draw(pic.fanaletOpen,867,352,226,188);
    else draw(pic.nuvol,870,366+17*sin(t*2),253,205);
   }
   if(water)pearls(t,water,earth);
   if(earth){
    const size=Math.min(197,424/earth);
    for(let i=0;i<earth;i++){
     const x=870+(i-(earth-1)*.5)*size,y=497-(air?41+27*sin(t*2.7+i):0);
     if(air)draw(pic.nuvol,x,y+9,size*.97,size*.45);
     danced(x,y,size,t*1.2+i*.34);
    }
   }
   glow(870,359,176,'#fff6b8',1-born);
  }
  function pearls(t,water,earth){
    for(let i=0;i<water*3;i++){
     const p=fract(i*.618+t*.44),x=870+sin(i*4.06+t*.98)*192;
     const y=504-321*p,r=(i%3===0?47:23)*sin(PI*p)**.45;
     if(i%3===0)draw(earth?icons[2]:pic.peix,x,y,r*1.68,r*1.47,-.15);
     bubble(x,y,r);
    }
  }
function rigBolet(c,ingredient,dancer){
 const paths={
  cap:'M0 0H920V576H523Q504 527 508 481L384 452Q372 516 351 574H0Z',
  front:'M0 0H920V596L794 511Q780 442 674 456C592 469 538 493 422 453S215 467 164 481Q120 499 149 526L0 578Z',
  body:'M338 285L481 273L513 336L545 398L578 419L568 457Q520 515 541 572Q549 620 509 663Q459 720 352 716Q250 684 291 609L366 562Q381 545 392 532Q391 517 370 506L356 502L345 453L338 412Z',
  left:'M174 469L329 482L358 508Q414 502 410 532Q408 555 368 551L153 580Z',
  right:'M532 524Q527 489 562 460L603 404L619 386L619 362L648 358L665 351L695 355L728 382L719 444L569 548L534 529Z',
  leg:'M356 702L424 703L455 848L301 848Z',
  kick:'M479 633Q502 607 551 589L679 600L670 729L544 731L532 648Q466 672 479 633Z',
  stem:'M387 438L454 456L505 464L512 540L531 595L656 900H213L336 606L359 548Z'
 };
 for(const k in paths)paths[k]=new Path2D(paths[k]);
 function piece(k){
  const cap=k==='cap'||k==='front'||k==='stem',w=cap?920:850;
  c.save();c.clip(paths[k]);c.drawImage(cap?ingredient:dancer,0,0,w,w);c.restore();
 }
 function part(k,x,y,a,z=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.translate(-x,-y);piece(k);c.restore();
 }
 function pose(x,y,q){
  const {crouch=0,nod=0,tilt=0,armL=0,armR=0,kick=0,lean=0,birth=1,open=1,feet=1}=q;
  c.save();c.translate(x,y);c.scale(.287,.287);c.translate(-392,-841);
  const fold=66*(1-feet),bend=76*crouch+fold;
  const hat=(k)=>{
   c.save();c.translate(411+10*nod-18*(1-open),295+nod*64+220*(1-open)-fold);c.rotate(-.29+tilt*.76);
   c.scale(.842+.15*(1-open),.785-.05*nod+.085*(1-open));c.translate(-454,-454);piece(k);c.restore();
  };
  c.save();c.translate(392,841);c.scale(1,1-bend/140);c.translate(-392,-841);piece('leg');c.restore();
  c.translate(389,705+bend);c.rotate(lean);c.translate(-389,-705);
  hat('cap');
  part('right',535,503,armR,birth);
  part('kick',507,632,kick,feet);
  piece('body');
  part('left',389,530,armL,birth);
  hat('front');
  c.restore();
 }
 return {piece,pose};
}

  let actor;
  function wakeBolet(t){
   const E=(a,b)=>ease((t-a)/(b-a));
   const rig=actor||(actor=rigBolet(c,icons[2],pic.bolet));
   const rise=E(.635,1.09),step=E(.725,1.165),face=E(.74,1.01);
   const press=E(.3,.636);
   const k=E(0,.26),x=870-2*k,y=550-50*k;
   const h=137+96*(t/.31)**2;
   if(t<.31){
    glow(x,h,35,'#8ce6ff',.65);
    draw(icons[1],x,h,47,54);
   }
   if(t<.635){
    const w=372-97*k-13*press;
    oval(x,y,54,10,'#3619308c');
    const bottom=(y-175+51*k+49*press);
    c.save();c.translate(x-16*w/920+4.8*press,y);const turn=E(.455,.658);c.transform(w/920*(1-.23*turn),0,-.035*turn,(y-bottom)/432,0,0);c.translate(-444,-886);
    rig.piece('stem');c.restore();
    c.save();c.translate(x-16*w/920+4.8*press,bottom);c.scale(w/920,(w/920)*(1-.145*press));c.translate(-444,-454);
    rig.piece('cap');c.restore();
    if(t>.26)glow(x,y-238+82*press,58,'#ffeb9f',.4*sin(PI*E(.26,.63)));
    return;
   }
   // Pas de costat, bot llarg i tornada al centre. El peu queda quiet durant els canvis de pes.
   const u=clamp((t-1.21)/.655),v=clamp((t-2.61)/.49);
   const w=clamp((t-3.315)/.825),z=clamp((t-4.65)/.71);
   const arch=a=>4*a*(1-a),pulse=(a,b)=>sin(PI*E(a,b));
   const hop=arch(u),bounce=arch(v),high=arch(w),home=arch(z);
   const dx=-64*u+61*v+102*w-99*z;
   const dy=82*hop+52*bounce+108*high+79*home;
   const land=pulse(1.865,2.17),l2=pulse(3.10,3.315),l3=pulse(4.14,4.43),l4=pulse(5.36,5.61);
   const leap=E(1.08,1.35),fall=E(1.55,1.955),wave=E(2.025,2.35);
   const prep=pulse(2.35,2.68)+pulse(4.36,4.73);
   const bow=pulse(5.60,6.48),salute=E(6.10,6.5),flourish=pulse(6.45,7.27);
   const landings=land+l2+l3+l4;
   // Les mans segueixen el desplaçament amb un retard curt, el capell abaixa la visera en saludar.
   const left=-1.12+.79*step+.53*leap-.95*fall+.55*wave
    -.68*prep+.38*bounce-.56*l2+.39*high-.45*l3+.25*home-.45*l4-.91*bow+.22*salute;
   const right=1.60-.89*step-.77*leap+1.16*fall-1.15*wave
    +.79*prep+.48*bounce+.9*l2-.04*high+1.13*l3+.63*home+.69*l4+1.26*bow
    +flourish*(.15+.21*cos((t-6.45)*16));
   const kick=1.26-.31*step-1.11*leap+1.4*fall-.87*wave+.65*prep-.51*bounce
    +.87*l2-.63*high+.86*l3-.55*home+.83*l4+.68*bow-.26*salute;
   oval(x+dx,y,51-20*dy/110,8-4*dy/110,'rgba(40,14,42,'+(.57-.34*dy/110)+')');
   rig.pose(x+dx,y-dy,{
    birth:step,open:rise,feet:E(.635,.83),
    crouch:.86*(1-step)+.38*E(1.05,1.18)*(1-leap)+.78*landings+.61*prep+.41*bow,
    tilt:.38*(1-face)+.28*landings-.1*hop+.17*bounce+.17*high-.11*home+.46*bow+.045*flourish,
    lean:-.03*step-.11*hop+.12*land+.085*bounce+.115*high-.105*home-.13*bow+.06*salute,
    nod:.08*step+.51*landings+.26*prep-.12*high+.93*bow,
    armL:left,armR:right,kick
   });
  }

  function reveal(t){
   const action=Math.max(0,t-.45);
   const id=recipe?.id;
   const x=868,y=500;
   glow(866,358,308,'#572b8d',.87);
   oval(x,y,191,28,'#48224d77');
   for(let i=0;i<3;i++)oval(x,y,198-i*12,32-i*3,i===1?'#fffbd9':'#ffc34d',i===1?2:1);
   for(let i=0;i<18;i++){
    const a=turn*i/18+t*.43;
    star(x+190*cos(a),y+30*sin(a),6+3*sin(a*4),a);
   }
   if(id==='bolet'&&!reduce.matches){wakeBolet(t);return;}
   if(t<.45&&id){
    const im=id==='peix'?pic.nuvol:id==='bolet'?icons[2]:pic[id];
    draw(im,868,374,342,274,id==='paraigues'?PI:0);
    const v=151+186*(t/.45)**2;
    glow(868,v,65,'#71e6ff');draw(icons[1],868,v,57,65);
   }else if(!id)free(action);
   else if(id==='nuvol')clouds(action);
   else if(id==='bolet'){
    if(action<.23)draw(icons[2],870,375,242,250,0,1-action/.23);
    danced(868,500,219,action*1.16);
   }else if(id==='tetera')tea(action);
   else if(id==='paraigues')rain(action);
   else if(id==='fanalet')lantern(action);
   else if(id==='peix')swim(action);
   if(t>.39){
    glow(868,350,236,'#fff7bb',1-ease(action*2.3));
    sparks(868,340,action*1.32,34,'#fff2bb',246);
   }
  }
  function replay(){
   if(reduce.matches)return;
   epoch=performance.now();last=-100;wake();
  }
  function changed(){
   if(!recipe||phase!=='dose')return;
   board.querySelectorAll('[data-goal]').forEach(item=>{
    const i=+item.dataset.goal;
    item.classList.toggle('is-ready',amounts[i]===recipe.goal[i]);
   });
   label.textContent=root.CPEngine.correct(amounts,recipe.goal)?'JA HO TENIM! ARA REMENA!':initial;
  }
  function controls(){
   if(!recipe){
    label.textContent=titles[mask]+'!';
    summary=document.createElement('div');summary.className='cp-brew-list';
    amounts.forEach((n,i)=>{
     if(!n)return;
     const row=document.createElement('div'),icon=icons[i].cloneNode();
     icon.alt=n===1?root.CPData.ingredients[i].one:root.CPData.ingredients[i].many;
     row.append(String(n),icon);summary.append(row);
    });
    board.append(summary);
   }
   button=document.createElement('button');button.className='cp-show-again';
   button.innerHTML='<span>↻ TORNA A VEURE LA MÀGIA</span>';
   bindTap(button,replay);board.append(button);
  }
  function wake(){
   if(live&&!frame&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  function paint(now){
   frame=0;
   if(!live||!board.isConnected||document.hidden)return;
   if(!reduce.matches&&now-last<22){wake();return;}
   last=now;
   const t=reduce.matches?2.45:Math.max(0,(now-epoch)/1000);
   try{
    c.clearRect(0,0,1200,675);
    if(phase==='hub')hub(t);
    else if(result){button.hidden=reduce.matches;reveal(t);}
    else if(phase==='apply')apply(t);
    else liquid(t);
    if(!reduce.matches&&(!result||t<7.6)&&(phase!=='dose'||amounts.some(Boolean)))wake();
   }catch{dispose();}
  }
  function resize(){locate();last=-100;wake();}
  function dispose(){
   live=false;cancelAnimationFrame(frame);watch?.disconnect();
   document.removeEventListener('visibilitychange',wake);
   reduce.removeEventListener('change',resize);
   canvas.remove();button?.remove();summary?.remove();
   board.classList.remove('cp-lit');label.textContent=initial;
  }
  let watch;
  function start(){
   if(!live||!board.isConnected)return;
   try{
    board.append(canvas);
    if(result)controls();
    if('ResizeObserver' in root){watch=new ResizeObserver(resize);watch.observe(board);}
    reduce.addEventListener('change',resize);
    document.addEventListener('visibilitychange',wake);
    board.classList.add('cp-lit');
    epoch=performance.now();resize();
   }catch{dispose();}
  }
  changed();
  const required=[...icons,...Object.values(pic)];
  if(required.every(i=>i.complete&&i.naturalWidth))start();
  else Promise.all(required.map(i=>i.decode())).then(start,dispose);
  return {
   dispose,
   update(next){
    if(!live)return;
    const i=next.findIndex((n,j)=>n>amounts[j]);
    flights=flights.filter(f=>next[f.i]>=amounts[f.i]);
    if(!next.some(Boolean))flights=[];
    else if(i>=0&&!reduce.matches)flights.push({i,start:(performance.now()-epoch)/1000});
    amounts=next;changed();last=-100;wake();
   },
   swirl(angle){if(!reduce.matches){tilt=angle;stirAt=(performance.now()-epoch)/1000;}}
  };
 }
 root.CPElixirs=Object.freeze({mount});
})(window);
