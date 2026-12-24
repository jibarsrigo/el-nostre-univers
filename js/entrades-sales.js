'use strict';
/* Les tres entrades · Dibuix sobre les il·lustracions del mapa i de cada sala. */
(()=>{
const {sin,cos,hypot,min,max,floor,abs,random,sqrt,PI,exp}=Math,tau=2*PI;
const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,S=t=>t*t*(3-2*t);
const norm=(a,b,t)=>clamp((t-a)/(b-a)),smooth=(a,b,t)=>S(norm(a,b,t));
const peak=(a,b,c,t)=>smooth(a,b,t)*(1-smooth(b,c,t));
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function seeded(start){return ()=>((start=(Math.imul(start,1664525)+1013904223)>>>0)/4294967296)}
/* LLEGIM! · El món dins un conte. Projecció cilíndrica d'un full de paper. */
function makeBook(map,room){
 let ctx;
 const W=1672,H=941,R=seeded(549681);
 function lens(inner,mid,outer,soft=false){
 const a=layer(144,144),c=a.getContext('2d'),g=c.createRadialGradient(72,72,0,72,72,72);
 g.addColorStop(0,inner);g.addColorStop(soft ? .42 : .13,mid);g.addColorStop(soft ? .68 : .49,outer);
 g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,144,144);return a;
}
const honey=lens('#fff8c7','#ffbb48bd','#f1691935'), blush=lens('#ffd18c','#ff846270','#be306731'),
 ivory=lens('#fffffa','#fffbd6cf','#ffc76836'),lensWarm=lens('#fff9dcaa','#ffcd88bd','#fc8d3955',true),
 lensPink=lens('#ffcab0bc','#ff998198','#d95f8f45',true);
function light(x,y,r,a,src=honey){
 if(a<.003||r<=0)return;ctx.globalAlpha=min(1,a);ctx.drawImage(src,x-r,y-r,2*r,2*r)
}
function diamond(x,y,r,a,angle=0,s=1,color='#fff9c4'){
 if(r<.1||a<.01)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r*s);ctx.globalAlpha=min(1,a);ctx.fillStyle=color;
 ctx.beginPath();ctx.moveTo(0,-1);
 ctx.bezierCurveTo(.075,-.12,.11,-.08,1,0);ctx.bezierCurveTo(.11,.08,.075,.12,0,1);
 ctx.bezierCurveTo(-.075,.12,-.11,.08,-1,0);ctx.bezierCurveTo(-.11,-.08,-.075,-.12,0,-1);
 ctx.fill();ctx.restore()
}
function jewel(x,y,r,a,rotation=0){
 if(a<.002)return;
 light(x,y,r*3.3,a*.68,blush);light(x,y,r*1.66,a*.92);light(x,y,r*.79,a,ivory);
 diamond(x,y,r*.62,a*.94,rotation+PI/4,1,'#ffd262');
 diamond(x,y,r,a,rotation,1.08,'#fff7c0');diamond(x,y,r*.77,a,rotation,1.05,'#ffffff');
 ctx.globalAlpha=1;
}
function shine(x,y,r,a,ang=0){
 if(a<=.001)return;
 light(x,y,4.2*r,.54*a);light(x,y,1.3*r,.66*a,ivory);
 diamond(x,y,r*2.2,a*.58,ang,.07,'#ffb341');jewel(x,y,r,a,ang)
}
function bezier(p,q,r,s,u){
 const a=1-u,b=a*a,d=u*u;
 return [p[0]*b*a+3*q[0]*u*b+3*r[0]*d*a+s[0]*u*d,p[1]*b*a+3*q[1]*u*b+3*r[1]*d*a+s[1]*u*d]
}

 const th=.322,C=cos(th),D=sin(th),off=W*D,L=W*C+H*D,V=H*C+off;
 const tex=()=>{let x=layer(Math.ceil(L)+3,Math.ceil(V)+3).getContext('2d');x.setTransform(C,-D,D,C,1,1+off);return x};
 const front=tex(),back=tex();
 front.drawImage(map,0,0);
 function ink(b){
   b.beginPath();b.rect(0,0,W,H);b.clip();
   const g=b.createLinearGradient(0,0,W*.35,H);
   for(const [a,co] of [[0,'#efd198'],[.46,'#fff6d6'],[.75,'#ffe6b5'],[1,'#edc586']])g.addColorStop(a,co);
   b.fillStyle=g;b.fillRect(0,0,W,H);
   const tile=layer(144,144),p=tile.getContext('2d'),noise=p.createImageData(144,144);
   for(let i=0;i<noise.data.length;i+=4){noise.data.set(R()<.51?[135,65,41,21*R()]:[255,255,255,55*R()],i)}
   p.putImageData(noise,0,0);b.fillStyle=b.createPattern(tile,'repeat');b.fillRect(0,0,W,H);
   const gold='#b26a32',h='#ce8e46';
   b.strokeStyle=h;b.fillStyle=gold;b.lineWidth=3;
   for(let i of [25,32,49]){b.lineWidth=i===32?3:1.4;b.strokeRect(i,i,W-2*i,H-2*i)}
   b.save();b.globalAlpha=.6;
   for(let i=0;i<4;i++){
    b.save();b.translate((i&1)?W:0,(i&2)?H:0);b.scale((i&1)?-1:1,(i&2)?-1:1);
    for(let j=0;j<2;j++){
     b.beginPath();b.moveTo(42,43);b.bezierCurveTo(100,114,148,34,322,49);b.quadraticCurveTo(430,79,470,49);b.stroke();
     for(let k=0;k<8;k++){
      let x=89+k*32;b.save();b.translate(x,75-k*3.1);b.rotate(.48-.018*k);
      b.fillStyle=k%2?gold:h;b.beginPath();b.moveTo(0,0);b.quadraticCurveTo(23,-17,41,0);b.quadraticCurveTo(20,14,0,0);b.fill();
      b.fillStyle='#ffedb9';b.fillRect(0,-1,30,1.4);b.restore()
     }
     b.transform(0,1,1,0,0,0)
    }
    b.restore()
   }
   for(let i=0;i<165;i++){
    const x=75+R()*(W-150),y=75+R()*(H-150);
    let r=1+R()*3;
    b.fillStyle=h;b.globalAlpha=.15+R()*.38;b.beginPath();b.arc(x,y,r,0,tau);b.fill();
    if(i%4===0){b.save();b.translate(x,y);b.rotate(R());b.scale(r*3,r*4);b.fill(new Path2D('M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1'));b.restore()}
   }
   b.globalAlpha=.45;b.translate(W/2,H/2);b.strokeStyle=gold;
   for(let r of [230,244,251,300]){b.lineWidth=r===244?3:1.5;b.beginPath();b.arc(0,0,r,0,tau);b.stroke()}
   b.fillStyle=h;
   for(let i=0;i<48;i++){
    b.rotate(tau/48);b.fillRect(-1,233,2,7);
    if(i%6===0){b.beginPath();b.moveTo(0,22);b.quadraticCurveTo(6,122,30,140);b.lineTo(0,208);b.lineTo(-30,140);b.quadraticCurveTo(-6,122,0,22);b.fill();
     b.beginPath();b.moveTo(0,251);b.lineTo(12,285);b.lineTo(0,325);b.lineTo(-12,285);b.fill()}
   }
   b.restore()
 }
 ink(back);
 const sheet=layer(W,H),q=sheet.getContext('2d'),haze=layer(418,236),soft=layer(418,236),shadow=soft.getContext('2d'),blur=haze.getContext('2d');
 function turn(t){
   const f=smooth(.09,.82,t);
   if(f<.001){ctx.drawImage(map,0,0);return}
   if(t>.845)return;
   const arc=sin(f*PI), rad=21+arc*147, d=(L+3)*(1-f)-PI*rad*f;
   const shrink=smooth(.315,.817,t),ease=smooth(.26,.763,t);
   const a=mix(1,.138,shrink), b=-.012*shrink, c=.051*shrink, e=mix(1,.065,shrink);
   q.clearRect(0,0,W,H);q.save();
   q.setTransform(a,b,c,e,788*shrink,706*shrink);
   q.rotate(th*(1-2*ease));
   function strip(tex,u,v,x,y,extra){
    if(v<=u||u>L||v<0)return;
    const A=max(0,u),B=min(L,v);if(B-A<.001)return;
    const k=(y-x)/(v-u);let p=x+k*(A-u),w=abs((B-A)*k);
    if(k<0){q.save();q.scale(-1,1);p=-p}
    q.drawImage(tex.canvas,1+A,1,B-A,V,p,-off,w+extra,V);
    if(k<0)q.restore()
   }
   const n=28,extra=.88/a;
   strip(front,0,d,0,d,extra);
   for(let i=0;i<n;++i){
    const j=i*PI/n,k=(i+1)*PI/n;
    strip(i<n/2?front:back,d+rad*j,d+rad*k,d+rad*sin(j),d+rad*sin(k),extra)
   }
   strip(back,d+PI*rad,L,d,2*d+PI*rad-L,0);
   q.globalCompositeOperation='source-atop';
   const z=q.createLinearGradient(d-rad*3,0,d+rad*1.03,0);
   for(let [k,u] of [[0,'#77331e00'],[.4,'#853b2027'],[.64,'#54173068'],[.74,'#6a202d57'],[.84,'#f3a3473a'],[.92,'#fffae39f'],[.958,'#fffbedf0'],[.979,'#fbe2aa97'],[.989,'#b5764cb3'],[1,'#9b421e17']])z.addColorStop(k,u);
   q.fillStyle=z;q.fillRect(-2*L,-V,4*L,2*V);q.restore();
   const alpha=1-smooth(.722,.842,t);
   if(arc>.01){
    shadow.clearRect(0,0,418,236);shadow.drawImage(sheet,0,0,418,236);
    shadow.globalCompositeOperation='source-in';shadow.fillStyle='#1f091f';shadow.fillRect(0,0,418,236);
    shadow.globalCompositeOperation='source-over';
    ctx.save();ctx.globalAlpha=.56*alpha*min(1,arc*5);
    blur.clearRect(0,0,418,236);blur.filter='blur('+Math.round(1+4*arc)+'px)';blur.drawImage(soft,0,0);
    ctx.drawImage(haze,12*arc,6+22*arc,W,H);ctx.restore()
   }
   ctx.globalAlpha=alpha;ctx.drawImage(sheet,0,0);ctx.globalAlpha=1
 }
 const castle=layer(236,186),p=castle.getContext('2d');
 p.translate(-1188,0);
 p.clip(new Path2D('M1210 146Q1208 124 1222 121L1224 110L1229 112L1231 118L1238 113L1239 102L1236 102L1246 79L1254 101L1258 96L1264 98L1265 78L1261 77L1273 50L1282 75L1293 77L1295 59L1289 58L1302 29L1302 16L1321 23L1305 29L1318 59L1314 60L1316 78L1322 78L1330 51L1341 83L1337 83L1339 94L1349 97L1351 88L1358 74L1368 108L1364 108L1366 124Q1387 128 1396 144Q1393 159 1371 163Q1325 176 1295 167Q1259 180 1210 146Z'));
 p.drawImage(map,0,0);p.globalCompositeOperation='destination-in';
 const fall=p.createLinearGradient(0,110,0,170);
 fall.addColorStop(0,'#fff');fall.addColorStop(.52,'#ffffffed');fall.addColorStop(1,'#ffffff00');
 p.fillStyle=fall;p.fillRect(1188,0,236,186);
 const dust=Array.from({length:94},()=>[R(),R(),R(),R(),R()]),leaves=Array.from({length:14},()=>[R(),R(),R(),R()]);
 const cloud=layer(220,172),cc=cloud.getContext('2d');
 cc.translate(-657,-568);
 function puff(x,y,r,col,a){
    const g=cc.createRadialGradient(x-.1*r,y-.32*r,.1*r,x,y,r);
    for(let [k,u] of [[0,'#fffbee'],[.47,col],[.81,col+'ec'],[1,col+'00']]) g.addColorStop(k,u);
    cc.fillStyle=g;cc.globalAlpha=a;cc.fillRect(x-1.1*r,y-1.1*r,r*2.2,r*2.2)
 }
 for(let [x,y,r] of [[735,690,40],[755,654,37],[782,654,37],[808,689,34],[762,692,46],[781,688,36],[720,706,19],[817,705,20]]) puff(x,y,r,'#ffd57a',1);
 for(let i=0;i<34;i++){
   let x=712+107*R(),y=661+47*R()+abs(x-766)*.1;
   puff(x,y,11+14*R(),i%3?'#ffe89a':'#ffc769',.48);
 }
 function prepare(t){
  if(t>.77||t<.299)return;
  ctx.save();
  ctx.globalAlpha=1-smooth(.714,.77,t);
  ctx.drawImage(cloud,657,568);
  ctx.restore()
 }
 const flight=u=>bezier([1304,130],[1236,416],[826,265],[765,727],u);
 function magic(t){
   let u=smooth(.293,.822,t), [x,y]=flight(u),h=sin(PI*u);
   const glow=peak(.11,.29,.45,t),lightOn=peak(.66,.794,.974,t);
   ctx.save();ctx.globalCompositeOperation='screen';
   light(431,405,235,peak(0,.085,.202,t),lensWarm);
   light(432,261,116,peak(.037,.135,.26,t),honey);
   shine(432,264,31,peak(.039,.145,.264,t));
   light(1304,116,185,.84*glow,lensWarm);
   shine(1305,34,23,glow);
   let trail=norm(.052,.274,t);
   for(let i=0;i<43;i++){
    const v=trail-i*.007;if(v<=0)continue;
    const [X,Y]=bezier([432,259],[678,20],[936,233],[1305,89],v);
    light(X,Y+sin(v*20)*6,12-i*.18,.52*(1-i/43)*(1-smooth(.245,.32,t)),ivory)
   }
   if(t>.052&&t<.31)shine(...bezier([432,259],[678,20],[936,233],[1305,89],trail),16,peak(.05,.134,.31,t),-t*3);
   for(const [k,v,l,w,z] of dust){
    const f=u-.34*k;
    if(f<0)continue;const [X,Y]=flight(f);
    let A=smooth(.24,.34,t)*(1-smooth(.72,.93,t))*(1-k);
    jewel(X+(v-.5)*215,Y-27+(w-.5)*147-64*k,2+l*10,A*(.78+.22*sin(t*53+z*25)),z+t);
   }
   let scale=.98+.59*h-.157*u;
   const visibility=smooth(.189,.266,t)*(1-smooth(.727,.825,t));
   light(x,y-38*scale,199*scale,visibility*.91,lensWarm);ctx.restore();
   if(visibility>.001){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(-.083*sin(u*PI*2));
    ctx.globalAlpha=visibility;ctx.drawImage(castle,-116,-130);ctx.globalCompositeOperation='screen';
    light(0,1,88,visibility*.9,honey);light(0,-60,92,visibility*.36,lensWarm);
    for(let i=0;i<6;i++)shine(66*sin(i*26.7+u*1.85),-23+17*cos(i*27+u*3.7),7,visibility*(.6+.4*cos(i*13+t*35)),u);
    ctx.restore()
   }
   ctx.save();ctx.globalCompositeOperation='screen';
   light(763,710,177,.76*lightOn,lensWarm);light(762,702,75,lightOn*.84,ivory);shine(760,714,41,lightOn,.28);
   for(const [k,v,l,w,z] of dust){
    const a=norm(.688+l*.123,.907+.093*k,t);if(a===0||a===1)continue;
    const px=765+(k-.5)*355*(.33+a*.76),py=712-a*(70+123*w);
    jewel(px,py,2+8*v+6*v**10,sin(PI*a)*(.42+.51*z),.3+v+a*1.6)
   }
   ctx.restore();
   for(const [k,v,l,w] of leaves){
    const a=norm(.052+.27*k,.491+.336*l,t);if(!a||a>=1)continue;
    const [X,Y]=bezier([433+115*(v-.5),255],[348+548*w,-350*v],[1167+567*(v-.5),482-300*w],[750+112*(k-.5),732],a);
    ctx.save();ctx.translate(X+30*sin(a*12+k),Y+29*cos(a*12+w));ctx.rotate(-a*7+6*w);
    const r=(.48+v*.63)*sin(a*PI)**.6;
    ctx.scale(r,r*(.1+.94*abs(cos(a*11+k))));ctx.globalAlpha=.965;
    ctx.fillStyle=v>.32?'#f7ac39':'#e6853f';ctx.beginPath();ctx.moveTo(-20,0);ctx.bezierCurveTo(-1,-16,11,-4,20,0);ctx.bezierCurveTo(1,17,-12,7,-20,0);ctx.fill();
    ctx.fillStyle='#ffdc70';ctx.beginPath();ctx.moveTo(-20,0);ctx.bezierCurveTo(-1,-16,11,-4,20,0);ctx.quadraticCurveTo(-6,3,-20,0);ctx.fill();ctx.restore()
   }
 }
 return (target,t)=>{
  ctx=target;ctx.save();
  if(t===0)ctx.drawImage(map,0,0);
  else if(t>=1)ctx.drawImage(room,0,0);
  else{if(t>.09){ctx.drawImage(room,0,0);prepare(t)}turn(t);magic(t)}
  ctx.restore()
 }
}
/* INVESTIGUEM! · On ha anat el drac?  Coordenades de les dues pintures, 1672 × 941. */
function makeTelescope(map,room){
 const {max,min,sin,cos,pow,PI,sqrt,floor,abs,exp}=Math,turn=PI*2,W=1672,H=941;
 const lerp=(a,b,t)=>a+(b-a)*t, unit=t=>min(1,max(0,t)),norm=(a,b,t)=>unit((t-a)/(b-a)),smooth=t=>t*t*(3-2*t);
 const ease=(a,b,t)=>smooth(norm(a,b,t)), fade=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t));
 let seed=38127;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function layer(w,h){let b=document.createElement('canvas');b.width=w;b.height=h;return b}
 function stops(g,a){for(let [n,color] of a)g.addColorStop(n,color);return g}
 function lens(color){
  const b=layer(128,128),c=b.getContext('2d');
  c.fillStyle=stops(c.createRadialGradient(64,64,0,64,64,64),[[0,'#fffef3'],[.11,color+'e2'],[.29,color+'72'],[.57,color+'21'],[1,color+'00']]);
  c.fillRect(0,0,128,128);return b
 }
 const warm=lens('#ffbc4c'),cool=lens('#5bd6ff'),pearl=lens('#f5c5fd');
 function glow(c,b,x,y,r,o){if(o<.002)return;c.globalAlpha=o;c.drawImage(b,x-r,y-r,2*r,2*r)}
 const gleam=new Path2D('M0-1Q.049-.04 1 0Q.049.04 0 1Q-.049.04-1 0Q-.049-.04 0-1Z');
 function star(c,x,y,r,o,angle=0,k=1){
  if(o<.006||r<.2)return;
  c.save();c.globalAlpha=o;c.translate(x,y);c.rotate(angle);c.scale(r,r*k);c.fillStyle='#fffbda';c.fill(gleam);c.restore()
 }
 // Núvols de pols i gas, calculats una vegada. Es mouen més a poc a poc que les estrelles.
 function nebula(){
  const w=420,h=244,b=layer(w,h),c=b.getContext('2d'),img=c.createImageData(w,h),D=img.data;
  const noise=Float32Array.from({length:65536},rand);
  function n(x,y){
   const X=floor(x),Y=floor(y),u=smooth(x-X),v=smooth(y-Y),i=X+Y*256;
   return lerp(lerp(noise[i&65535],noise[(i+1)&65535],u),lerp(noise[(i+256)&65535],noise[(i+257)&65535],u),v)-.5
  }
  function fb(x,y){
   let a=.57,v=0;
   for(let j=0;j<6;j++){
    v+=a*n(x,y);
    const q=x; x=1.78*x-1.11*y+64; y=1.78*y+1.11*q+91; a*=.576
   }
   return v
  }
  for(let i=0,k=0;i<w*h;i++,k+=4){
   let x=(i%w)/w-.5,y=(i/w|0)/h-.5;
   let a=fb(x*3+12,y*3+21),z=fb(x*5.2+1.7*a,y*3-1.27*a+4.4);
   let g=fb(x*5+z*2+19,y*5-1.75*z+3);
   let d=y+x*.42-.03*cos(x*8)+.39*z+.18*g;
   let core=exp(-19*d*d-3.1*x*x);
   let violet=exp(-((d+.17)**2)*14-10*(x-.12)**2)*(.73+.87*g);
   let blue=exp(-((d-.11)**2)*36-11*(x+.10)**2)*(.75+z*.25+g);
   let silk=exp(-90*(d+.064*z)**2-7*x*x);
   let light=core*(.78+.55*g+z*.47)+.4*silk;
   let haze=exp(-5.3*x*x-10*y*y);
   let edge=1.02-.78*(x*x+y*y),dust=rand()*6;
   D[k]=edge*(17+22*z+53*haze+151*violet+70*light+18*silk)+dust;
   D[k+1]=edge*(15+18*z+46*haze+112*blue+93*light+34*silk)+dust;
   D[k+2]=edge*(57+32*z+116*violet+145*blue+102*light+5*haze)+dust;
   D[k+3]=255
  }
  c.putImageData(img,0,0);
  return b
 }
 const sky=nebula();
 seed=192172;
 const field=Array.from({length:805},(_,i)=>({x:W*(rand()-.5),y:H*(rand()-.5),phase:rand()*turn,r:rand()**3*1.65+.43,z:rand(),rgb:[warm,cool,pearl][i%3],flare:i<38}));
 // Cristall i metall amb bisell, una anella gravada i reflexos de les dues llums.
 function ring(c,x,y,r,ratio,rot,t){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r*ratio,r);
  const a=unit((r-24)/240),w=lerp(.205,.095,a);
  function band(radius,width,style){
   c.lineWidth=width;c.strokeStyle=style;c.beginPath();c.arc(0,0,radius,0,turn);c.stroke()
  }
  function grad(u,v,colors){return stops(c.createLinearGradient(-u,-v,u,v),colors)}
  const sn=sin(1.35*t-.38),cs=cos(1.35*t-.38);
  band(1+w*.5,w+.069,'#2c1633d2');
  band(1+w*.52,w+.036,grad(-.51,.91,[[0,'#fff9b8'],[.23,'#ffd869'],[.43,'#a54513'],[.58,'#682413'],[.91,'#de7620'],[1,'#ffb949']]));
  band(1+w*.56,w*.84,grad(cs,sn,[[0,'#79331b'],[.08,'#dd7416'],[.14,'#ffd991'],[.172,'#fffbd3'],[.2,'#ffd16a'],[.26,'#d67520'],[.48,'#fbba44'],[.58,'#fffad0'],[.59,'#ffdf95'],[.63,'#e8942b'],[.76,'#b65509'],[.92,'#ffcd56'],[1,'#803218']]));
  band(1+w*.8,w*.17,'#8636109e');
  band(1+w*.695,w*.036,'#ffe383');band(1+w*.32,w*.04,'#fff2a1');
  band(.992,.031,grad(.3,1,[[0,'#170b2a'],[.38,'#62352a'],[.70,'#271b30'],[1,'#fff4b1']]));
  band(.972,.016,'#140c2f');
  band(.960,.006,'#70bcff');
  if(r>76){
   c.save();c.globalAlpha*=ease(76,178,r)*.79;c.rotate(t*.57);c.fillStyle='#783519';c.strokeStyle='#7d3213';c.lineWidth=.004;c.beginPath();
   for(let j=0;j<96;j++){
    if(j%8===0){c.save();c.translate(1+w*.52,0);c.scale(.024,.022);c.fill(gleam);c.restore()}
    else{c.moveTo(1+w*.42,0);c.lineTo(1+w*(j%4===0?.655:.545),0)}
    c.rotate(turn/96);
   }
   c.stroke();c.restore()
  }
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha*=1-ease(285,1024,r);
  c.strokeStyle=grad(-.13,-1,[[0,'#54eaffaa'],[.2,'#38dafa18'],[.34,'#0c25f600'],[.64,'#2f6dff00'],[.92,'#b5ecff6c'],[1,'#b4fbff00']]);
  c.lineWidth=.024;c.beginPath();c.arc(0,0,.919,0,turn);c.stroke();
  c.lineCap='round';c.lineWidth=.053;c.strokeStyle='#e3ffff83';c.beginPath();c.arc(0,0,.856,-2.61+t*.18,-1.92+t*.18);c.stroke();
  c.lineWidth=.021;c.strokeStyle='#fffffcce';c.beginPath();c.arc(0,0,.89,-2.49+t*.18,-2.09+t*.18);c.stroke();
  c.lineWidth=.058;c.strokeStyle='#88cdff62';c.beginPath();c.arc(0,0,.846,.31,.89);c.stroke();c.restore();
  c.restore()
 }
 // Silueta inspirada en el drac del cel del mapa. Ala llunyana, cua, potes i ala pròxima.
 function drac(c,t){
  const u=norm(.184,.766,t),x=1290-580*u-2450*u**4;
  const beat=turn*(t-.486)*4.27;
  const y=228+298*sin(PI*u)+18*sin(beat-.8);
  const k=.29+3.15*u*u;
  c.save();c.translate(x,y);c.rotate(.28*sin(PI*(u-.375))-.075+.03*sin(beat));c.scale(k,k);
  c.lineCap='round';c.lineJoin='round';
  function paint(d,fill,stroke,width=1.6){
   const path=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(path)}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
  }
  function grad(x,y,X,Y,colors){return stops(c.createLinearGradient(x,y,X,Y),colors)}
  const ink='#19224b',light='#a0e9fa';
  function wing(near){
   const v=beat+(near?0:.19),b=cos(v)*.5+.5,up=1-pow(1-b,1.48);
   const sweep=sin(v-.34);
   const hx=27+up*61+11*sin(v), hy=35-173*up;
   const tip=1-pow(1-(.5+.5*cos(v-.52)),1.44);
   const tx=155+99*tip+sweep*9, ty=142-310*tip;
   const ex=84+66*up+47*tip,ey=171-253*tip;
   const fx=51+80*up-3*sweep,fy=123-148*up;
   const gx=29+47*up-4*sweep,gy=69-70*up;
   c.save();c.translate(near?-22:-36,near?-4:-12);
   if(!near){c.scale(-.385-.185*up,.82);c.rotate(-.27)}
   const membrane=grad(5,hy,tx-18,ty+113,near?[[0,'#223b73'],[.33,'#4850a3'],[.64,'#7764b2'],[.91,'#9379c2'],[1,'#f3accb']]:[[0,'#294c8c'],[.58,'#3b4e8c'],[1,'#7775c2']]);
   let outer='M0 0Q'+(hx*.7)+' '+(hy*.33-25*up)+' '+hx+' '+hy+'Q'+(tx*.62)+' '+(ty-29*tip-68*(1-tip))+' '+tx+' '+ty;
   let d=outer+'Q'+(ex+25-38*up)+' '+(ty+55-57*(1-tip))+' '+ex+' '+ey+'Q'+(fx+7)+' '+(ey-12*up)+' '+fx+' '+fy+'Q'+(gx+14)+' '+(fy-20)+' '+gx+' '+gy+'Q17 '+(10-17*up)+' 0 0Z';
   paint(d,membrane,ink,2.8);
   c.save();c.clip(new Path2D(d));
   for(const [px,py] of [[ex,ey],[fx,fy],[gx,gy]]){
    const cx=hx+(px-hx)*.74+12,cy=hy+(py-hy)*.38;
    paint('M'+hx+' '+hy+' Q'+cx+' '+cy+' '+px+' '+py+' Q'+(cx-24)+' '+(cy+4)+' '+hx+' '+hy,'#2127685e');
    paint('M'+hx+' '+hy+' Q'+cx+' '+cy+' '+px+' '+py,null,near?'#2a357c':'#2e3c73',2.8);
    paint('M'+hx+' '+hy+' Q'+(cx+4)+' '+(cy-3)+' '+(px+1)+' '+py,null,'#d1b3f19a',1)
   }
   paint(outer,null,'#a4aaff67',19);
   c.restore();
   paint(outer,null,ink,7);
   paint(outer,null,'#3e5a9d',4);
   c.save();c.translate(0,-2.3);paint(outer,null,near?'#95d4ef':'#4770aa',1.8);c.restore();
   c.translate(hx,hy);c.rotate(.32-.55*up);
   paint('M-3 -1Q-9 -16 7 -20Q0 -13 5 -2Z',near?'#7197d5':'#3f6391',ink,2);
   c.restore()
  }
  wing(false);
  const curl=sin(beat*.66-.43),tailY=45-23*curl;
  const tail='M14 -12 C86 -35 74 '+(tailY+8)+' 120 '+(tailY+11)+' Q155 '+(tailY+15)+' 177 '+(tailY-24)+' Q157 '+(tailY+21)+' 119 '+(tailY+19)+' C58 '+(tailY+14)+' 81 0 18 19Z';
  paint(tail,grad(21,8,172,tailY,[[0,'#202e65'],[.4,'#38599f'],[1,'#5489cc']]),ink,2);
  paint('M40 -14 C91 -23 78 '+(tailY+24)+' 134 '+(tailY+10),null,light,1.5);
  c.save();c.translate(176,tailY-23);c.rotate(.2+.21*curl);
  paint('M-4 0Q-9 -10 3 -23Q3 -15 12 -14Q11 -5 0 1Z','#5688c1',ink);
  c.restore();
  function paw(x,y,a,s,tint){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
   paint('M-8 -9Q-14 3 -3 13Q-9 23 -6 33Q-4 39 5 41L4 36L12 40L11 35L15 35Q13 30 3 28C2 20 13 14 12 9L10 -8Z',tint,ink,2);
   paint('M3 32L5 38M8 32L11 36',null,ink,1.3);c.restore()
  }
  paw(-40,11,.48+.19*sin(beat),.84,'#253264');paw(24,7,-.38,.8,'#243461');
  paint('M-85 -41L-88 -57Q-78 -55 -71 -42L-65 -47L-66 -32L-54 -34L-55 -23L-41 -27L-34 -11L-77 -19Z','#395595',ink,2);
  const body='M-119 -42 Q-95 -74 -66 -38C-54 -24 -54 -14 -31 -16Q12 -30 39 -5L22 15Q-27 53 -58 8C-74 -13 -79 -35 -100 -29Z';
  paint(body,grad(-40,-39,-53,18,[[0,'#538bcf'],[.5,'#304d90'],[1,'#1b2b61']]),ink,2.6);
  paint('M-101 -34 C-60 -29 -79 27 -17 30 Q-51 28 -63 -13Q-82 -48 -101 -34','#8dafdb');
  paint('M-119 -53C-117 -65 -100 -60 -87 -65L-78 -71Q-79 -63 -90 -53L-85 -51L-70 -55Q-72 -43 -88 -41Q-100 -24 -118 -27Q-147 -13 -151 -25L-147 -34L-130 -39Z',grad(-104,-52,-112,-24,[[0,'#3d64a8'],[1,'#253978']]),ink,2.8);
  paint('M-116 -55Q-114 -65 -104 -70L-98 -75Q-98 -68 -102 -62M-139 -33L-141 -40L-132 -36','#6fa9db',ink,2);
  paint('M-119 -47Q-107 -50 -105 -46Q-112 -34 -119 -47','#fff1a3',ink,1.4);
  paint('M-115 -47L-113 -41L-111 -47Z',ink);
  paint('M-147 -26Q-138 -22 -121 -30M-142 -32L-140 -32',null,'#10173e',2);
  paint('M-127 -44Q-119 -59 -110 -58L-84 -62M-105 -41L-92 -45',null,light,2.1);
  paw(-48,9,.93+.15*sin(beat),.99,'#2a407b');paw(7,15,-.23+.16*sin(beat),.98,'#233a75');
  wing(true);
  c.restore()
 }
 function cosmos(c,t,r){
  c.save();c.translate(W*.5,H*.5);
  const travel=norm(.19,.85,t),s=1.23+.14*travel;
  c.rotate((t-.5)*.064);c.drawImage(sky,-W*s*.5+145*(.51-t),-H*s*.5-12,W*s,H*s);
  const pace=fade(.12,.34,.62,.86,t);
  c.globalCompositeOperation='lighter';
  for(let a of field){
   let scale=.98+a.z*a.z*travel*.97,x=a.x*scale+27*cos(a.phase)*travel,y=a.y*scale;
   if(abs(x)>870||abs(y)>514)continue;
   let B=.58+.33*cos(a.phase+14*t),rad=a.r*scale;
   if(a.flare){
    glow(c,a.rgb,x,y,rad*13,.68*B);
    star(c,x,y,rad*5.8,B,t*.24+a.phase*.067,1.41)
   }else if(a.z>.91){
    c.globalAlpha=B*.71;c.strokeStyle='#c9d4fb';c.lineWidth=rad*.75;c.beginPath();c.moveTo(x,y);c.lineTo(x*(1+pace*.02)+1,y*(1+pace*.02));c.stroke();
   }else{
    c.globalAlpha=B;c.fillStyle='#ffeee0';c.fillRect(x,y,rad,rad)
   }
  }
  c.restore();if(t>.18&&t<.77)drac(c,t)
 }
 return function draw(ctx,t){
  if(t<=0||t>=1){ctx.drawImage(t<=0?map:room,0,0,W,H);return}
  const into=t<.5,X=into?1079.5:650.3,Y=into?50.3:299.2;
  const progress=into?ease(.069,.407,t):1-ease(.57,.905,t);
  const q=progress*progress;
  const blend=fade(.032,.132,.846,.932,t);
  let r=lerp(into?24:26,1090,q);
  let v=1-(1-q)**1.62,x=lerp(X,836,v),y=lerp(Y,470.5,v);
  let squash=lerp(.626,1,ease(.083,.56,progress)),tilt=lerp(-.514,0,v);
  ctx.save();
  if(r<1020){
   const zoom=1+.096*progress;ctx.drawImage(into?map:room,X*(1-zoom),Y*(1-zoom),W*zoom,H*zoom);
   ctx.fillStyle='rgba(20,12,56,'+(.34*ease(.06,.68,progress))+')';ctx.fillRect(0,0,W,H)
  }
  if(blend>.0001){
   ctx.save();ctx.globalAlpha=blend;
   const g=stops(ctx.createRadialGradient(x,y,0,x,y,r*1.27),[[0,'#11092d00'],[.6,'#11092d21'],[.78,'#14082c93'],[1,'#10063000']]);
   ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   ctx.beginPath();ctx.ellipse(x,y,r*squash,r,tilt,0,turn);ctx.clip();
   cosmos(ctx,t,r);
   ctx.globalAlpha=blend;
   ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(squash,1);
   const shade=stops(ctx.createRadialGradient(0,0,0,0,0,r),[[0,'#06073000'],[.53,'#0d0e4200'],[.835,'#08194137'],[.92,'#17286595'],[1,'#1b1243fa']]);
   ctx.fillStyle=shade;ctx.fillRect(-r,-r,2*r,2*r);
   ctx.restore();
   if(r<1088){ctx.save();ctx.globalAlpha=blend*(1-ease(982,1088,r));ring(ctx,x,y,r,squash,tilt,t);ctx.restore()}
  }
  ctx.globalCompositeOperation='lighter';
  const power=fade(0,.098,.106,.23,t)+.8*fade(.793,.877,.887,.955,t);
  if(power>0){
   let u=-2.2+2.7*(into?t-.06:t-.87),px=x+cos(tilt)*cos(u)*squash*r-sin(tilt)*sin(u)*r,py=y+sin(tilt)*cos(u)*squash*r+cos(tilt)*sin(u)*r;
   glow(ctx,cool,px,py,167,power*.61);glow(ctx,warm,px,py,60,power*.72);
   star(ctx,px,py,136*power,power,-.12,.065);star(ctx,px,py,53*power,power,.07,1.4);
  }
  let pulse=fade(.841,.925,.934,1,t);
  if(pulse>0){
   const X=742,Y=485;
   glow(ctx,pearl,X,Y,169,.42*pulse);glow(ctx,warm,X,Y,63,pulse*.32);
   star(ctx,X,Y,59*pulse,pulse,.03,1.14);
   for(let j=0;j<9;j++){
    const a=turn*j/9+.14+j*.007,d=67+125*(t-.815)*(1+j%4);
    star(ctx,X+cos(a)*d,Y+sin(a)*d,10*pulse,pulse,.12,1.34)
   }
  }
  ctx.restore()
 }
}
// Inventem! · El botó que s’ha escapat
function makeButton(map,room){
 const W=1672,H=941,{PI,cos,sin,abs,min,max,sqrt,floor,exp,pow}=Math,turn=PI*2;
 const clip=t=>max(0,min(1,t)),ease=t=>t*t*(3-2*t);
 const ratio=(a,b,t)=>clip((t-a)/(b-a)),smooth=(a,b,t)=>ease(ratio(a,b,t));
 const lerp=(a,b,t)=>a+(b-a)*t, pulse=(a,b,c,t)=>smooth(a,b,t)*(1-smooth(b,c,t));
 let seed=873257;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function layer(w,h){const can=document.createElement('canvas');can.width=w;can.height=h;return can.getContext('2d')}
 const hits=[[.257,1173,666],[.488,614,650],[.655,345,616]];
 const pigments=[
  [[255,242,88],[252,139,17],[255,253,214],[191,67,13]],
  [[255,115,171],[220,30,119],[255,226,217],[166,15,101]],
  [[52,233,221],[12,149,201],[199,255,247],[6,95,147]]
 ];
 // Es reserva el botó de la pintura fins que arriba la gota.
 function behind(c,t){
  c.drawImage(room,0,0,W,H);
  if(t>=.922)return;
  c.save();
  c.globalAlpha=1-smooth(.905,.922,t);
  const g=c.createLinearGradient(711,544,746,540);
  g.addColorStop(0,'#ba9b7f');g.addColorStop(.64,'#b89f82');g.addColorStop(1,'#b3a17b');
  c.fillStyle=g;
  c.beginPath();c.moveTo(709.4,531.7);c.bezierCurveTo(718,516,744,519,747.5,541.4);
  c.quadraticCurveTo(749,549.5,739.9,559.6);c.lineTo(740.5,565);c.lineTo(715,565);
  c.bezierCurveTo(714.9,558,711.8,552.3,710.8,551);
  c.bezierCurveTo(721.2,552,723.6,542,709.4,531.7);
  c.fill();c.restore();
 }
 // Fronts de pigment. El gra, la capil·laritat de la vora i el temps
 // d'arribada de cada taca queden fixats sobre el paper.
 const nx=482,ny=271,N=nx*ny;
 const stencil=layer(nx,ny),colour=layer(nx,ny);
 const mask=stencil.createImageData(nx,ny),dye=colour.createImageData(nx,ny);
 const paper=layer(W,H);
 const arrival=new Float32Array(N),sweep=new Float32Array(N),splat=new Uint8Array(N);
 const speck=new Uint8Array(N),grain=Float32Array.from({length:16384},()=>rand()-.5);
 function noise(x,y){
  let a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b),i=(b*128+a)&16383;
  return lerp(lerp(grain[i],grain[(i+1)&16383],u),lerp(grain[(i+128)&16383],grain[(i+129)&16383],u),v)
 }
 for(let i=0;i<N;i++){
  const x=i%nx*W/nx,y=floor(i/nx)*H/ny;
  const n=noise(x*.017,y*.017),small=noise(x*.043,y*.043),gran=noise(x*.127,y*.127),fibre=rand()-.5;
  const p=noise(x*.0033,y*.0033),q=noise(x*.0049+8,y*.0064-2);
  const k=.26*p+.168*n+.079*small+.036*gran+.015*fibre;
  const X=x-hits[0][1],Y=y-hits[0][2],U=x-hits[1][1],V=y-hits[1][2];
  const a=sqrt(X*X*1.22+Y*Y*.72+X*Y*.29)/655*(1+k+q*.17);
  const b=sqrt(U*U*.93+V*V*1.18-U*V*.27)/578*(1+k-q*.18);
  const first=.257+.110*a+.288*a*a*a,second=.488+.099*b+.145*b*b*b;
  const K=(x-345)/1327,L=(y-616+200*K+167*sin(4*K))/734;
  const along=noise(x*.005+15,y*.17+K*28+22*sin(4*K));
  const tail=sqrt(.96*K*K+L*L*.435)*(1+k*.76+along*.101);
  const third=.655+.122*tail+.023*tail*tail;
  arrival[i]=min(first,second,third);
  sweep[i]=third;
  splat[i]=first<second?0:1;
  speck[i]=floor(clip(.52+n*.27+small*.24+p*.32+q*.29+gran*.22+fibre*.15)*63);
 }
 const lut=new Uint8ClampedArray(3*256*64*4),rgba=new Uint32Array(lut.buffer);
 for(let kind=0;kind<3;kind++){
  const [ink,shade,cream,tide]=pigments[kind];
  for(let j=0;j<256;j++)for(let s=0;s<64;s++){
   const v=s/63,l=j/255;
   const band=exp(-((l-.23-.18*v)**2)/.008);
   const mixture=clip((1-v)*1.12-.09+band*.32);
   const rim=exp(-((l-.06)**2)/.00081);
   const wet=clip(.23*v+.62*exp(-((l-.125)**2)/.002)+.6*pow(l,1.3));
   const z=((kind*256+j)*64+s)*4;
   for(let h=0;h<3;h++){
    let col=lerp(ink[h],shade[h],mixture);
    lut[z+h]=lerp(lerp(col,cream[h],wet),tide[h],rim*.61);
   }
   lut[z+3]=255*smooth(0,.075,l)*(1-smooth(.37,.84+.16*v,l))*(.96-.19*v+.27*rim);
  }
 }
 const paints=new Uint32Array(dye.data.buffer);
 function washes(c,t){
  if(t<.257){c.drawImage(map,0,0,W,H);return}
  behind(c,t);
  if(t>.912)return;
  const D=mask.data,fade=1-smooth(.813,.912,t);
  for(let i=0;i<N;i++){
   let age=t-arrival[i],u=t-sweep[i];
   D[4*i+3]=255-age*2550;
   if(age<=0){paints[i]=0;continue}
   let j=0,k=0;
   if(u>=0){
    k=2;j=(u*2200)|0;
    if(j<16&&age>u+.005&&age<.13){k=splat[i];j=(age*1860)|0}
   }else{
    k=splat[i];j=(age*1780)|0;
   }
   paints[i]=j>=256?0:rgba[((k*256+j)*64)+speck[i]];
  }
  stencil.putImageData(mask,0,0);colour.putImageData(dye,0,0);
  paper.globalCompositeOperation='copy';paper.drawImage(map,0,0,W,H);
  paper.globalCompositeOperation='destination-in';paper.drawImage(stencil.canvas,0,0,W,H);
  c.globalAlpha=fade;c.drawImage(paper.canvas,0,0,W,H);
  c.drawImage(colour.canvas,0,0,W,H);c.globalAlpha=1;
 }
 function pearl(x,y,r,colour,c){
  if(r<=0)return;c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
 }
 function star(c,x,y,r,alpha,tilt=0){
  if(alpha<.012||r<=0)return;
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r);
  c.globalAlpha=alpha;c.fillStyle='#fffcde';c.beginPath();c.moveTo(0,-1);
  c.bezierCurveTo(.087,-.1,.07,-.12,.76,0);c.bezierCurveTo(.07,.12,.087,.1,0,1);
  c.bezierCurveTo(-.087,.1,-.07,.12,-.76,0);c.bezierCurveTo(-.07,-.12,-.087,-.1,0,-1);c.fill();c.restore();
 }
 const lamp=layer(192,192),lg=lamp.createRadialGradient(96,96,0,96,96,96);
 lg.addColorStop(0,'#fffceb');lg.addColorStop(.13,'#fff4c2ed');lg.addColorStop(.47,'#ffa22677');lg.addColorStop(1,'#ffb32000');
 lamp.fillStyle=lg;lamp.fillRect(0,0,192,192);
 function glint(c,x,y,r,a){
  if(a<.01)return;
  c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';c.drawImage(lamp.canvas,x-r,y-r,2*r,2*r);c.restore();
 }
 const sprays=hits.map((h,k)=>Array.from({length:85},(_,i)=>{
  const d=rand()*turn,range=115+360*rand(),wide=k===2?1.52:1;
  return {d,dx:wide*range*cos(d),dy:range*sin(d)*.78-120,r:(i<12?12:2)+12*rand()**2,phase:rand()*.028,l:.083+.134*rand(),part:i%4}
 }));
 function spatter(c,t){
  hits.forEach(([at,x,y],k)=>{
   const d=t-at;
   if(d<0||d>.27)return;
   const cl=hits[k][0];
   const pal=pigments[k];
   c.save();
   for(const p of sprays[k]){
    const f=(t-cl-p.phase)/p.l;
    if(f<0||f>1)continue;
    const g=f*(1.60-.60*f);
    const dx=p.dx*g,dy=p.dy*g+204*f*f;
    const r=p.r*pulse(0,.16,1,f);
    c.globalAlpha=(1-smooth(.56,1,f))*.9;
    if(p.part===3){star(c,x+dx,y+dy,1.4*r,c.globalAlpha,.7*f);continue}
    const shade=pal[p.part];
    c.save();c.translate(x+dx,y+dy);c.rotate(p.d);
    c.scale(1+1.85*(1-f),.79+.18*f);
    pearl(0,0,r,'rgb('+shade.join(',')+')',c);
    if(p.r>=6)pearl(.26*r,-.42*r,.234*r,'#fff6dd',c);
    c.restore()
   }
   c.restore();
   glint(c,x,y,145,pulse(-.004,.016,.105,d)*.78);
  })
 }
 function pos(t){
  let x,y;
  function hop(x1,y1,x2,y2,start,stop,height){
   const f=ratio(start,stop,t);
   x=lerp(x1,x2,f);y=lerp(y1,y2,f)-4*height*f*(1-f);
  }
  if(t<.257)hop(1417,301,1173,666,.049,.257,288);
  else if(t<.488)hop(1173,666,614,650,.257,.488,390);
  else if(t<.655)hop(614,650,345,616,.488,.655,221);
  else {
   hop(345,616,726.3,543.5,.655,.915,295);
   // La darrera volta descriu una corba per fora de la mirada de la nina.
   const f=ratio(.655,.915,t);
   x+=109*sin(PI*f)-24*sin(turn*f);
  }
  const squish=hits.reduce((a,[at])=>a+exp(-(((t-at)/.013)**2)),0);
  const twist=pulse(.648,.765,.903,t);
  const r=(5+35*smooth(.018,.155,t)+7*smooth(.291,.408,t)+12*twist-28.0*smooth(.789,.916,t));
  return {x,y:y+14*squish,r,squish}
 }
 const motes=Array.from({length:169},(_,i)=>({t:.061+.838*(i+rand())/169,d:rand()*turn,r:1.55+5.2*rand()**2,l:.052+.125*rand(),g:rand(),p:rand()}));
 function tail(c,t){
  c.save();c.lineCap='round';
  for(let j=0;j<4;j++){
   c.strokeStyle=['#03648d','#17aada','#6afff4','#fff4ba'][j];
   for(let k=0;k<29;k++){
    const u=t-.094*k/29;if(u<.056||u>.909)continue;
    const a=pos(u),b=pos(u-.094/29),w=(1-k/29);
    c.globalAlpha=(.15+j*.15)*w*smooth(.048,.15,u)*(1-smooth(.808,.896,t));
    c.lineWidth=.25+[1.33,.81,.39,.051][j]*a.r*w*w;
    const o=j===3?sin(k*.37+t*17)*11:0;
    c.beginPath();c.moveTo(a.x+o,a.y);c.lineTo(b.x+o,b.y);c.stroke()
   }
  }
  for(const p of motes){
   const f=(t-p.t)/p.l;if(f<0||f>1)continue;
   const o=pos(p.t),r=p.r*pulse(0,.22,1,f);
   const D=12+(32+95*p.p)*(2*f-f*f);
   const x=o.x+cos(p.d)*D,y=o.y+sin(p.d)*D+58*f*f;
   c.globalAlpha=1-smooth(.3,1,f);
   if(p.g>.57){glint(c,x,y,4.4*r,c.globalAlpha*.54);star(c,x,y,r*1.8,c.globalAlpha,.33+.5*f)}
   else{pearl(x,y,r,p.g>.26?'#fdffff':'#52e9ff',c)}
  }
  c.restore()
 }
 function sphere(c,t,x,y,r,squish){
  const b=smooth(.676,.748,t),float=sin(PI*smooth(.662,.889,t)),intensity=c.globalAlpha;
  const omega=smooth(.674,.889,t);
  c.save();c.translate(x,y);c.rotate(-.27*(1-b)+omega*turn);
  const stretch=pulse(.18,.24,.257,t)+pulse(.257,.278,.327,t)+pulse(.431,.476,.488,t)+pulse(.49,.514,.54,t)+pulse(.622,.641,.655,t);
  c.scale(r*(1+.4*squish-.14*stretch)*(1-.53*float),r*(1-.39*squish+.19*stretch));
  if(b>0){
   c.save();c.globalAlpha=intensity*b;
   const bevel=c.createLinearGradient(0,-1,0,1);
   bevel.addColorStop(0,'#0064a0');bevel.addColorStop(.24,'#65f7ff');
   bevel.addColorStop(.49,'#10a6de');bevel.addColorStop(1,'#0e3578');
   pearl(-.24*float,0,1,bevel,c);c.restore();
  }
  c.lineWidth=.054;c.strokeStyle='#fff9d8';
  const base=c.createRadialGradient(-.26,-.21,.08,0,0,1);
  base.addColorStop(0,'#b3ffff');base.addColorStop(.4,'#16dfff');base.addColorStop(.7,'#009fe6');base.addColorStop(.91,'#015fb2');base.addColorStop(1,'#1b397b');
  pearl(0,0,1,base,c);c.stroke();
  if(b>0){
   c.globalAlpha=intensity*b;
   pearl(0,0,.834,'#0873b9',c);
   const face=c.createLinearGradient(-.3,-1,.3,1);
   face.addColorStop(0,'#13c5f6');face.addColorStop(.38,'#30d8ff');face.addColorStop(1,'#1482d5');
   pearl(0,.065,.818,face,c);
   c.strokeStyle='#3df9fc';c.lineWidth=.023;c.beginPath();c.arc(0,0,.907,.015,2.24);c.stroke();
   for(const i of [-1,1])for(const j of [-1,1]){
    pearl(.23*i,.23*j+.067,.153,'#6be4ff',c);
    pearl(.23*i,.23*j,.143,'#133979',c);
    pearl(.23*i,.23*j+.02,.108,'#160d3b',c);
   }
  }
  c.globalAlpha=intensity*(.88-.47*b);c.fillStyle='#f8ffff';
  c.beginPath();c.ellipse(-.40,-.56,.29,.118,-.61,0,turn);c.fill();
  pearl(-.132,-.73,.064,'white',c);
  if(b<1){c.globalAlpha=.72*intensity*(1-b);pearl(.32,.54,.11,'#ceffff',c)}
  c.restore()
 }
 return function draw(c,t){
  if(t<=0||t>=1){c.drawImage(t<=0?map:room,0,0,W,H);return}
  c.save();washes(c,t);
  const a=pulse(0,.045,.147,t);
  glint(c,1417,301,127,.77*a);star(c,1417,301,61*a,a,.24);
  glint(c,1450,477,99,pulse(0,.025,.089,t)*.58);
  spatter(c,t);tail(c,t);
  const o=pos(t),alpha=smooth(0,.029,t)*(1-smooth(.899,.923,t));
  if(alpha>.004){
   glint(c,o.x,o.y,o.r*2.7,.76*alpha);
   c.globalAlpha=alpha;sphere(c,t,o.x,o.y,o.r,o.squish);c.globalAlpha=1;
  }
  let catchLight=pulse(.899,.923,1,t);
  glint(c,725,544,106,.67*catchLight);star(c,728,541,40*catchLight,catchLight,.25);
  for(let j=0;j<11;j++){
   const f=ratio(.894,.981+.013*sin(j*6),t);
   if(f<=0||f>=1)continue;
   const u=j*2.4,d=19+(51+23*sin(5*j))*(2*f-f*f);
   star(c,727+cos(u)*d,542+sin(u)*d,11*sin(PI*f),sin(PI*f),.31*f)
  }
  c.restore()
 }
}

// S'executa només en travessar una de les tres portes del mapa.
// La sala ja està muntada. El moviment és prescindible i mai no fa navegació.
const rooms={
 library:{duration:2500,draw:makeBook,point:[431,405]},
 tower:{duration:2300,draw:makeTelescope,point:[989,333]},
 workshop:{duration:2400,draw:makeButton,point:[1450,477]}
};
let current;
window.entradaSala=function(root,map,id){
 const setting=rooms[id];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const room=root.querySelector('.world:not(.is-map) .art > img');
 if(!setting||!room||!map?.naturalWidth||!map.complete||document.hidden||reduced.matches||
    root.clientWidth<=root.clientHeight||!root.clientHeight)return;
 if(current)current();
 if(root.inert||!('inert' in root))return;
 const skip=document.createElement('button');
 skip.type='button';skip.className='entrada-sala-salta';skip.dataset.sala=id;
 skip.setAttribute('aria-label','Salta la transició');
 const w=1672,h=941,fx=layer(w,h),c=fx.getContext('2d',{alpha:false});
 if(!c||typeof room.decode!=='function')return;
 const life=new AbortController(),opts={signal:life.signal};
 const entered=performance.now();
 let draw=null,first=null,timer,frame,patch,painted,owner=false;
 function finish(){
  if(life.signal.aborted)return;
  life.abort();clearTimeout(timer);cancelAnimationFrame(frame);
  skip.remove();
  if(current===finish){
   current=null;
   if(owner)root.inert=false;
  }
  fx.width=fx.height=1;
  if(painted)painted.width=painted.height=1;
  draw=patch=painted=null;
 }
 function jump(event){
  event.preventDefault();event.stopImmediatePropagation();
  finish()
 }
 function usable(){
  return !life.signal.aborted&&skip.isConnected&&room.isConnected&&!document.hidden&&
    !reduced.matches&&root.clientWidth>root.clientHeight&&root.clientHeight>0
 }
 function step(now){
  try{
   if(!usable())return finish();
   if(!draw){
    // Quan la imatge encara no és a la memòria cau, mantén viu el punt tocat.
    const [x,y]=setting.point,r=30+9*sin((now-entered)/158);
    c.drawImage(map,0,0,w,h);
    const g=c.createRadialGradient(x,y,0,x,y,2*r);
    g.addColorStop(0,'#fff');g.addColorStop(.24,'#fffab6ec');g.addColorStop(1,'#ffb44100');
    c.fillStyle=g;c.fillRect(x-2*r,y-2*r,4*r,4*r)
   }else{
    if(first===null)first=now;
    const t=clamp((now-first)/setting.duration);
    if(t>=1)return finish();
    draw(c,t);
    if(t>.92)skip.style.opacity=String(1-smooth(.92,1,t))
   }
   frame=requestAnimationFrame(step);
  }catch{finish()}
 }
 try{
  c.drawImage(map,0,0,w,h);skip.append(fx);document.body.append(skip);
  // Amb el CSS anterior a la memòria cau, deixa passar directament a la sala.
  if(getComputedStyle(skip).position!=='fixed')return finish();
  current=finish;root.inert=true;owner=true;
  skip.addEventListener('click',jump,opts);
  window.addEventListener('keydown',e=>{
   if(['Enter',' ','Escape'].includes(e.key)&&!e.repeat)jump(e)
  },{...opts,capture:true});
  window.addEventListener('pagehide',finish,opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},opts);
  reduced.addEventListener('change',finish,opts);
  fx.addEventListener('contextlost',finish,opts);
  timer=setTimeout(finish,setting.duration+2300);
  frame=requestAnimationFrame(step);
  const loaded=[room.decode()];
  if(id==='library'){
   const detail=root.querySelector('.hit-layer image');
   if(detail){
    patch=new Image();patch.src=detail.getAttribute('href');
    loaded.push(patch.decode())
   }
  }
  Promise.all(loaded).then(()=>{
   if(!usable()||performance.now()-entered>2100)return finish();
   let source=room;
   if(patch){
    painted=layer(w,h);
    const paper=painted.getContext('2d');
    paper.drawImage(room,0,0,w,h);paper.drawImage(patch,788,692,266,137);
    source=painted
   }
   draw=setting.draw(map,source);
  }).catch(finish);
 }catch{finish()}
};
})();
