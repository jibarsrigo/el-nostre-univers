'use strict';
// El viatge de l’estrella · UNIVERS-APP-03E
(()=>{
function creaViatge(lienzo, art){
  const W=1536,H=1024, ctx=lienzo.getContext('2d',{alpha:false}), ratio=lienzo.width/W;
  const {min,max,sin,cos,sqrt,pow,PI,abs}=Math, tau=2*PI;
  function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
  const unit=v=>max(0,min(1,v));
  const ease=v=>v*v*(3-2*v);
  const smooth=(a,b,t)=>ease(unit((t-a)/(b-a)));
  const pulse=(a,b,c,t)=>smooth(a,b,t)*(1-smooth(b,c,t));
  const mix=(a,b,u)=>a+(b-a)*u;
  let seed=327671;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const grit=new Float32Array(65536);
  for(let i=0;i<65536;i++)grit[i]=rand();
  const noise=(x,y)=>{
    let X=Math.floor(x),Y=Math.floor(y),u=ease(x-X),v=ease(y-Y);
    const n=(Y*256+X)&65535;
    return mix(mix(grit[n],grit[(n+1)&65535],u),mix(grit[(n+256)&65535],grit[(n+257)&65535],u),v)
  };
  // Un banc de núvols il·luminats des de darrere. La boira obre primer la superfície de l'aigua.
  const mw=576,mh=384,terrain=new Float32Array(mw*mh);
  const fog=layer(mw,mh), f=fog.getContext('2d'), fogImg=f.createImageData(mw,mh);
  const veil=layer(mw,mh), v=veil.getContext('2d'), image=v.createImageData(mw,mh);
  const cache=layer(lienzo.width,lienzo.height), c=cache.getContext('2d');
  const times=new Float32Array(mw*mh);
  function prepare(){
    for(let i=0;i<times.length;i++){
      const x=(i%mw)/mw,y=Math.floor(i/mw)/mh;
      let a=x*4.8,b=y*5.7;
      const n=noise(a+24,b+10);
      let h=0,amp=.48; a+=1.2*n; b+=.68*noise(a+110,b+100);
      for(let j=0;j<7;j++){
        h+=noise(a+45,b+24)*amp;
        let old=a;a=1.61*a+1.25*b+5.23; b=1.61*b-1.25*old-6.73;amp*=.53;
      }
      const dx=(x-.61),dy=(y-.76);
      const azimuth=Math.atan2(dy,dx);
      const r=sqrt(dx*dx+.64*dy*dy);
      terrain[i]=h;
      const wave=sin(azimuth*2+r*6)*.035+cos(azimuth*5-r*8)*.015;
      times[i]=.79+.90*r+.29*(h-.5)+wave*min(1,r*6);
      const g=i*4;
      image.data[g]=image.data[g+1]=image.data[g+2]=255;
    }
    for(let i=0;i<times.length;i++){
      const h=terrain[i],a=terrain[max(0,i-mw)],b=terrain[max(0,i-1)],j=i*4;
      let light=unit((h-.24)*1.58+(h-a)*4.3+(h-b)*2.8);
      fogImg.data[j]=mix(107,255,smooth(.025,.73,light));
      fogImg.data[j+1]=mix(66,225,light);
      fogImg.data[j+2]=mix(181,242,light)-38*smooth(.42,1,light);
    }
    c.imageSmoothingQuality='high';c.drawImage(art.valley,0,0,cache.width,cache.height);
  }
  prepare();
  // Cel sense l'estrella fins a la seva arribada. Es compon abans de l'obertura dels núvols.
  const finalSky=layer(cache.width,cache.height);
  finalSky.getContext('2d').drawImage(cache,0,0);
  function cel(){
    const x0=Math.floor(774*ratio),y0=Math.floor(227*ratio);
    const sky=c.getImageData(x0,y0,Math.ceil(120*ratio),Math.ceil(98*ratio));
    const steps=[[0,51,67,103],[15,45,65,99],[33,35,55,80],[48,27,48,70],[74,20,47,69],[98,20,47,71]];
    for(let i=0;i<sky.width*sky.height;i++){
      const x=(x0+i%sky.width+.5)/ratio-834.15,y=(y0+Math.floor(i/sky.width)+.5)/ratio-276.75;
      const r=Math.hypot(x,y);
      const capsule=Math.max(Math.abs(x),Math.abs(y));
      const d= Math.min(Math.abs(x),Math.abs(y));
      const a=1-smooth(1,1.31,Math.min((capsule+2.35*d)/46,r/35.8));
      if(a<=0)continue;
      const v=Math.max(Math.min(y+.15*x+49,97.99),0);
      let k=1;while(v>steps[k][0])k++;
      const l=steps[k-1],m=steps[k],u=(v-l[0])/(m[0]-l[0]);
      const grain=(noise(x*.094+46,y*.22+102)-.5)*6+(noise(x*.6+130,y*.55+104)-.5)*2;
      for(let j=0;j<3;j++){
        const rgb=mix(l[j+1],m[j+1],u)+grain;
        sky.data[i*4+j]=mix(sky.data[i*4+j],rgb,a);
      }
    }
    c.putImageData(sky,x0,y0);
    c.save();c.scale(ratio,ratio);
    c.beginPath();c.moveTo(774,277.2);c.quadraticCurveTo(834,273.8,894,277.2);
    c.lineWidth=1.35;c.strokeStyle='#ffcf80bb';c.shadowColor='#ff993c';c.shadowBlur=4;c.stroke();
    c.shadowBlur=0;
    for(let i=0;i<32;i++){
      const x=834+(noise(i+9,13)-.5)*99,y=275+(noise(i,37)-.5)*54;
      const r=.2+.85*noise(i,5);
      c.fillStyle=i%4?'#ffe9b680':'#ffc98aab';c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    }
    c.restore()
  }
  cel();
  const second=layer(cache.width,cache.height), sctx=second.getContext('2d');
  const intro=layer(cache.width,cache.height), first=intro.getContext('2d');
  first.imageSmoothingQuality='high';first.drawImage(art.sky,0,0,intro.width,intro.height);
  function scene(t){
    if(t<.51){ctx.drawImage(intro,0,0,W,H);return}
    if(t>1.92){
      if(t<2.162)ctx.drawImage(cache,0,0,W,H);
      if(t>2.045){
        ctx.globalAlpha=smooth(2.045,2.162,t);
        ctx.drawImage(finalSky,0,0,W,H);ctx.globalAlpha=1;
      }
      return
    }
    let d=image.data, e=fogImg.data;
    for(let i=0,j=3;i<times.length;i++,j+=4){
      const offset=t-times[i];
      const u=unit(.5+offset*4.5);
      d[j]=255*ease(u);
      const fall=unit(1-abs(offset+.015)*4.6);
      e[j]=222*ease(fall);
    }
    f.putImageData(fogImg,0,0); v.putImageData(image,0,0);
    sctx.globalCompositeOperation='copy';sctx.drawImage(cache,0,0);
    sctx.globalCompositeOperation='destination-in';sctx.drawImage(veil,0,0,second.width,second.height);
    ctx.drawImage(intro,0,0,W,H);
    ctx.drawImage(second,0,0,W,H);
    ctx.drawImage(fog,0,0,W,H);
  }
  const yellow='#fff3af',white='#ffffed',gold='#ffae3e',pink='#ee5594',blue='#71cfff';
  // Sprites de llum amb alfa premultiplicada. El centre de cada reflex segueix el dibuix.
  function halo(color){
    const c=layer(144,144),g=c.getContext('2d'),fill=g.createRadialGradient(72,72,0,72,72,72);
    for(const [p,a] of [[0,'ff'],[.11,'e0'],[.27,'92'],[.52,'3b'],[.8,'0e'],[1,'00']])fill.addColorStop(p,color+a);
    g.fillStyle=fill;g.fillRect(0,0,144,144);return c
  }
  const bloom=halo('#ff9a27'),ivory=halo('#fff5b6'),peach=halo('#ff5b50'),cool=halo('#8999ff'),purple=halo('#6742a3');
  function glow(x,y,r,texture,a,ry=r){
    if(a<=.001||r<.1)return;
    const al=ctx.globalAlpha;ctx.globalAlpha=al*min(1,a);
    ctx.drawImage(texture,x-r,y-ry,r*2,ry*2);ctx.globalAlpha=al;
  }
  function spark(x,y,r,alpha,turn=0,style=white,flat=1){
    if(alpha<.005||r<=.1)return;
    const al=ctx.globalAlpha; ctx.globalAlpha=al*min(1,alpha);
    ctx.beginPath();for(let i=0;i<8;i++){
      const th=turn+PI*i/4,len=r*(i%2?.135:1);
      const xx=x+len*cos(th),yy=y+len*sin(th)*flat;
      if(i)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy)
    }
    ctx.closePath();ctx.fillStyle=style;ctx.fill();ctx.globalAlpha=al;
  }
  function dot(x,y,r,color,a){
    if(a<.01||r<.08)return;
    const al=ctx.globalAlpha;ctx.globalAlpha=al*min(a,1);
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.globalAlpha=al;
  }
  function ring(x,y,r,ry,color,width,a){
    if(a<=0||r<.1)return;
    const al=ctx.globalAlpha;ctx.globalAlpha=al*unit(a);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,tau);ctx.stroke();ctx.globalAlpha=al;
  }
  // Claus temporals, posicions i velocitats tangents en el pla de la tauleta.
  const route=[
    [.16,768,889.5,0,0],
    [.34,738,838,-480,-204],
    [.54,607,811,0,-227],
    [.8,834,731,950,-124],
    [.93,938,728,773,105],
    [1.12,1056,777,600,308],
    [1.29,1142,817,395,0],
    [1.43,1182,783,35,-590],
    [1.64,1124,541,-378,-1235],
    [1.82,1081,351,-600,-704],
    [1.98,941,284,-898,-134],
    [2.16,834.15,276.75,0,0]
  ];
  function path(t){
    if(t<=route[0][0])return [768,889.5];
    if(t>=2.16)return [834.15,276.75];
    let j=0;while(route[j+1][0]<t)j++;
    let a=route[j],b=route[j+1],h=b[0]-a[0],u=(t-a[0])/h,m=ease(u),z=h*u*(1-u);
    return [1,2].map(k=>mix(a[k],b[k],m)+z*((1-u)*a[k+2]-u*b[k+2]))
  }
  const sparks=Array.from({length:400},(_,i)=>{
    const start=.17+1.98*(i+rand())/400,[x,y]=path(start),[xx,yy]=path(start+.003);
    const phi=Math.atan2(yy-y,xx-x), speed=(rand()-.5)*223;
    return {start,x,y,dx:-sin(phi)*speed+rand()*53-25,dy:cos(phi)*speed-30-rand()*54,
      life:.23+.39*rand(), phase:rand()*tau,rad:.45+1.75*rand(),big:rand()<.115,col:rand()<.69?yellow:rand()<.8?gold:white}
  });
  const drops=Array.from({length:81},(_,i)=>({a:i*2.39,v:.28+rand()*.72,offset:rand()*.095,size:.8+rand()*1.7,j:rand()*6.28}));
  function burst(x,y,age,dur,R,count,ratio=1){
    if(age<=0||age>dur+.1)return;
    for(let k=0;k<count;k++){
      const p=drops[k],u=(age-p.offset)/dur;if(u<0||u>1)continue;
      const r=(.12+.88*(1-(1-u)**2))*R*p.v,a=p.a+.21*u;
      const cx=x+cos(a)*r,cy=y+sin(a)*r*ratio+u*u*22;
      const b=sin(PI*u)**.9;
      glow(cx,cy,6*p.size,bloom,b*.6);
      if(k%6===0)spark(cx,cy,4*p.size,b,u*.8);
      else dot(cx,cy,p.size*b,white,b)
    }
  }
  function trail(t){
    if(t<.168||t>2.82)return;
    const power=(.84+.16*smooth(.16,.42,t))*(1-smooth(2.07,2.68,t));
    for(let k=0;k<4;k++){
      let next=null;
      for(let i=0;i<33;i++){
        const u=i/32,when=t-u*.395;
        if(when<.16)break;
        const [px,py]=path(when),[qx,qy]=path(when-.008);
        const dir= Math.atan2(py-qy,px-qx);
        let side=k<2?0:(k===2?1:-1)*sin(u*6.8+1.6*t)*u**.6*13;
        const x=px-sin(dir)*side,y=py+cos(dir)*side;
        if(next&&when<2.16){
          ctx.globalAlpha=power*(1-u)**1.35*[.17,.97,.72,.72][k];
          ctx.strokeStyle=['#ff8b21','#ffefaa','#ff9c40','#fff7cc'][k];
          ctx.lineWidth=[17,4.7,2.25,1.45][k]*(1-u)+.18;
          ctx.beginPath();ctx.moveTo(next[0],next[1]);ctx.lineTo(x,y);ctx.stroke();
        }
        next=[x,y];
      }
    }
    ctx.globalAlpha=1;
    for(const p of sparks){
      const age=t-p.start,u=age/p.life;
      if(u<=0||u>=1)continue;
      let a=pulse(0,.1,1,u)*(.73+.27*cos(u*13+p.phase));
      const x=p.x+p.dx*age+sin(p.phase+6*age)*age*20,y=p.y+p.dy*age+78*age*age;
      const r=p.rad*(1.17-.74*u);
      glow(x,y,7*r,bloom,.63*a);
      if(p.big)spark(x,y,r*5.2,a,p.phase*.12+age,white);
      else dot(x,y,r,p.col,a);
    }
  }
  function reflection(t){
    if(t<1.005||t>1.92)return;
    const [x,y]=path(t),r=pulse(1.005,1.265,1.55,t);
    glow(x,826,122,bloom,r*.74,22);
    glow(x,826,26,ivory,r*.95,32);
    for(let j=0;j<20;j++){
      const g=drops[j]; const dx=12*cos(g.j+t*14),width=2+15*g.v;
      glow(x+dx,825+j*1.68,width,ivory,(.78+.22*sin(t*34+g.j))*r*(1-j/21),1.6);
    }
    for(let j=0;j<3;j++){
      let u=unit((t-1.255-.06*j)/.47);
      if(!u||u===1)continue;
      const R=(113-13*j)*(1-(1-u)**2);
      ring(1144,821,R,R*.16,'#ffe79d',1.8-j*.2,.87*(1-u));
      ring(1144,821,R*.98,R*.15,'#ff912a',6,.22*(1-u));
    }
    burst(1144,818,t-1.235,.4,92,42,.49);
    for(let j=0;j<34;j++){
      const p=drops[j],u=unit((t-1.245-p.offset)/.34);
      if(u<=0||u>=1)continue;
      const x=1144+cos(p.a)*p.v*87*u,y=820+sin(p.a)*7*u-4*33*p.v*u*(1-u);
      dot(x,y,p.size,'#ffef9f',sin(PI*u));glow(x,y,p.size*4,bloom,sin(PI*u)*.8);
    }
  }
  // La llum que viatja és sempre el mateix estel. En arribar es fon amb el de la portada.
  function flight(t){
    const [x,y]=path(t);
    const launch=pulse(.005,.18,.43,t),land=pulse(1.95,2.155,2.42,t),bounce=pulse(1.12,1.29,1.5,t);
    const airborne=pulse(.1,.45,2.37,t);
    const sz=144.14+16*launch-50*smooth(.17,.64,t)-2*smooth(.67,1.23,t)+3*bounce+1*smooth(1.83,2.16,t);
    const spin=-.15*sin(PI*smooth(.12,.61,t))+.18*sin(PI*smooth(.61,1.26,t))+PI*.5*smooth(1.27,2.158,t);
    const op=1-smooth(2.105,2.23,t);
    ctx.globalCompositeOperation='lighter';
    if(t>0&&t<.64){
      const u=smooth(.01,.56,t),e=pulse(0,.102,.52,t);
      ring(768,889,45+83*u,45+83*u,'#ffe59c',2*(1-u)+.3,e*.88);
      ring(768,889,45+83*u,45+83*u,'#ff9022',13,.08*e);
      glow(768,889,194,bloom,e*.54);
      burst(768,887,t-.048,.456,145,71,.85);
      glow(768,962,110,bloom,e*.6,14);
    }
    trail(t);reflection(t);
    ctx.globalCompositeOperation='source-over';
    if(t>.18&&t<2.155){
      const shade=pulse(.18,.5,2.28,t)*.38+.53*smooth(.18,.43,t)*(1-smooth(1.97,2.155,t));
      const grad=ctx.createRadialGradient(x,y,0,x,y,sz*.84);
      grad.addColorStop(0,'rgba(87,38,103,'+shade+')');grad.addColorStop(.38,'rgba(84,26,94,'+shade*.73+')');grad.addColorStop(1,'rgba(69,36,102,0)');
      ctx.fillStyle=grad;ctx.fillRect(x-sz,y-sz,sz*2,sz*2);
    }
    ctx.globalCompositeOperation='lighter';
    glow(x,y,sz*1.52,bloom,.46*launch+.18*airborne+.57*land);
    glow(x,y,sz*1.55,peach,.26*launch+.18*airborne);
    if(op>0){
      ctx.save();ctx.translate(x,y);ctx.rotate(spin);
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=op;
      if(t>.16 && t<2.16){
        const z=smooth(.16,.38,t)*(1-smooth(1.99,2.155,t));
        ctx.shadowColor='rgba(62,18,59,'+z*.96+')';ctx.shadowBlur=6*ratio;
      }
      ctx.drawImage(art.star,-.5*sz,-.5*sz,sz,sz);ctx.restore();
    }
    const a=launch*.74+land+.28*airborne+.48*bounce;
    glow(x,y,sz*.32,ivory,a);
    glow(x,y,sz*1.48,ivory,.61*a,sz*.04);
    spark(x,y,sz*.28,a,spin*.3);
    if(t>2.085){
      burst(834,277,t-2.084,.445,103,71,.83);
      glow(834,277,122,bloom,.77*land);
      glow(834,277,200,ivory,.7*land,4);
      glow(834,277,6,ivory,.8*land,94);
      const points=[[834,235],[859,252],[873,277],[860,303],[834,320],[808,303],[795,277],[808,252]];
      points.forEach(([px,py],j)=>{
        const u=t-2.11-.018*j,a=pulse(0,.075,.28,u);
        spark(px,py,12*a,a);glow(px,py,18,bloom,a*.85)
      })
    }
    ctx.globalCompositeOperation='source-over';
  }
  // La resposta d'en Rosset i la llum que acarona les dues vores del botó.
  function arrival(t){
    if(t<2.115||t>=2.8)return;
    ctx.globalCompositeOperation='lighter';
    const flash=(x,y,r,u)=>{
      let e=pulse(0,.128,.39,u);
      if(e<=0)return;
      glow(x,y,r*3.1,bloom,e*.86);glow(x,y,r*1.35,ivory,e*.8);
      glow(x,y,r*3.7,ivory,e*.65,r*.11);
      spark(x,y,r*e,.99*e,0);spark(x,y,r*.58*e,e*.95,PI/4);
    };
    flash(549,681,27,t-2.135);flash(239,696,40,t-2.204);
    for(const side of [-1,1]){
      const arc=[[50,0],[104,-4],[159,-21],[205,-56]];
      arc.forEach(([x,y],j)=>{
        const a=pulse(0,.063,.17,t-2.119-j*.037);
        glow(834+x*side,277-y,22,bloom,a*.7);spark(834+x*side,277-y,a*9,a);
      });
    }
    const move=smooth(2.26,2.762,t);
    if(move>0){
      const e=pulse(2.26,2.427,2.80,t);
      const D=283+46*PI;
      function at(u,side){
        const d=unit(u)*D;
        if(d<=23*PI)return [694-46*cos(d/46),639+side*46*sin(d/46)];
        if(d<23*PI+283)return [694+d-23*PI,639+side*46];
        const a=(d-23*PI-283)/46;
        return [977+46*sin(a),639+side*46*cos(a)];
      }
      for(const side of [-1,1]){
        for(let j=0;j<33;j++){
          const age=j/32,[x,y]=at(move-.24*age,side);
          if(move<=age*.24)break;
          glow(x,y,21-age*12,bloom,.20*(1-age)*e);
          glow(x,y,5,ivory,.57*(1-age)*e);
          if(!j){spark(x,y,14*e,e,.03);glow(x,y,46,ivory,.87*e,4)}
        }
      }
      glow(968,640,66,bloom,pulse(2.54,2.695,2.80,t)*.64);
    }
    ctx.globalCompositeOperation='source-over';
  }
  function valley(t){
    if(t<1.17)return;
    const appear=smooth(1.17,1.56,t);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=appear;
    for(const [x,y,size] of [[96,237,42],[201,168,41],[239,696,52],[1140,506,17]]){
      const a=.27+.055*sin(t*4.4+x)+.039*sin(t*6.7+y);
      glow(x,y,1.45*size,bloom,a);
      glow(x,y,.76*size,ivory,a*.53)
    }
    const falls=[[1402,240,1386,39,71],[1143,278,1138,26,84],[1162,456,1150,12,35],[1128,592,1125,24,31],[1096,642,1080,32,63],[1055,722,1048,44,13]];
    ctx.lineWidth=1.1;ctx.strokeStyle='#cbecfa';
    for(let k=0;k<falls.length;k++){
      const [x,y,end,w,h]=falls[k];
      for(let j=0;j<w*.55;j++){
        const a=(t*(1.14+.41*sin(j)+22/h)+j*.618+k*.29)%1,b=min(1,a+.12+.1*sin(j*3)**2);
        let dx=sin(j*7.31)*w*.446;
        ctx.globalAlpha=.38*appear*sin(a*PI);
        ctx.beginPath();ctx.moveTo(x+dx+(end-x)*pow(a,.72),y+h*a);
        ctx.lineTo(x+dx+(end-x)*pow(b,.72),y+h*b);ctx.stroke()
      }
      if(k>=3){
        const h1=unit((t*1.25+k*.41)%1);
        ctx.globalAlpha=appear;ring(end,y+h,w*.54*h1,.6+h1*2,'#acddff',1.25,.36*sin(PI*h1))
      }
    }
    ctx.globalAlpha=appear;
    for(let j=0;j<43;j++){
      const w=drops[j], x=1070+cos(w.a)*w.v*130,y=785+sin(w.a)*w.v*53;
      const a=max(0,sin(t*4+w.j*6))**4*.62;
      glow(x,y,11*w.size,ivory,a,1.6);
    }
    for(const [i,[x,y]] of [[1016,51],[801,65],[874,54],[838,286],[1469,691],[1393,747],[1295,842],[699,939],[411,893],[1237,77]].entries()){
      if(i===3)continue;
      let a=max(0,sin(t*3+i*8.15))**8;
      spark(x,y,8*a,a*.78);glow(x,y,18,cool,.45*a)
    }
    if(t>=2.16){
      glow(834,277,49,bloom,.3+.1*sin(3*t));
      glow(834,277,15,ivory,.27+.08*sin(4*t));
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  function frame(t){
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    scene(t);
    if(t>=0&&t<.62){
      let a=pulse(.03,.25,.62,t);
      ctx.globalCompositeOperation='lighter';
      glow(754,811,122,bloom,.57*a,58);
      glow(862,735,120,bloom,.49*pulse(.17,.48,.62,t),51);
      ctx.globalCompositeOperation='source-over'
    }
    valley(t);
    flight(t);
    arrival(t);
  }
  return {frame}
}

// Només la primera portada del document pot iniciar un vol automàtic.
// La navegació dins l'univers i la tornada a la pestanya no el tornen a armar.
const origin='imagenes/viatge/origen.webp', star='imagenes/viatge/estrella.webp';
const track='audio/viatge-estrella.mp3';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const html=document.documentElement;
const android=/Android/i.test(navigator.userAgent) || navigator.userAgentData?.platform==='Android';
const installed=(matchMedia('(display-mode: standalone)').matches ||
  (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement)) &&
  (android || matchMedia('(pointer: coarse)').matches);
// El manifest pot indicar fullscreen mentre Chrome encara reserva la barra de dalt.
// Comparam alçades només en horitzontal, a amplada completa i sense zoom.
function margeVertical(){
  const vista=window.visualViewport;
  const altura=Math.min(innerHeight,vista?.height || innerHeight);
  return innerWidth>innerHeight && Math.abs(innerWidth-screen.width)<=3 &&
    Math.abs((vista?.scale ?? 1)-1)<.01 ? screen.height-altura : null;
}
function faltaAltura(){return margeVertical()>4}
function potAmpliar(tocDurantAjust=false){
  return installed && !document.fullscreenElement && document.fullscreenEnabled &&
    typeof html.requestFullscreen==='function' && (tocDurantAjust || faltaAltura());
}

// Chrome pot conservar l'espai de la barra tot i haver-la amagat. Tornam a
// aplicar cover un sol cop. La mida sense cover no és vàlida per iniciar el vol.
let ajustFet=false;
function reajustaViewport(signal,vol){
  if(!android || !matchMedia('(display-mode: fullscreen)').matches)return;
  const meta=document.querySelector('meta[name="viewport"]');
  const original=meta?.content;
  if(!original)return;
  const temporal=original.split(',').filter(x=>!/^\s*viewport-fit\s*=\s*cover\s*$/i.test(x)).join(',');
  if(temporal===original || !temporal.trim())return;
  let pendent=!ajustFet, raf=0, limit=0, estables=0;
  function revisa(){
    if(!pendent && !raf && !signal.aborted)raf=requestAnimationFrame(mesura);
  }
  function mesura(){
    raf=0;
    if(signal.aborted || document.hidden)return;
    const marge=margeVertical();
    estables=marge!==null && Math.abs(marge)<=4 ? estables+1 : 0;
    if(estables===2)return vol();
    // Alguns dispositius recuperen l'altura sense avisar. Després només
    // tornam a mesurar si arriba un resize o s'acaben de carregar les imatges.
    if(estables || performance.now()<limit)revisa();
  }
  function restaura(){
    cancelAnimationFrame(raf);raf=0;clearTimeout(seguretat);
    if(!pendent)return;
    if(meta.content===temporal)meta.content=original;
    pendent=false;
    limit=performance.now()+600;
    revisa();
  }
  const seguretat=pendent?setTimeout(restaura,250):0;
  signal.addEventListener('abort',restaura,{once:true});
  if(pendent){
    ajustFet=true;
    meta.content=temporal;
    raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(restaura)});
  }else revisa();
  return revisa;
}
async function ampliaAbansDelVol(signal){
  try{
    await html.requestFullscreen();
    // A Android el canvi de mida pot arribar després de la promesa.
    const limit=performance.now()+800;
    let estable=0;
    while(!signal.aborted && performance.now()<limit){
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(!document.fullscreenElement || document.hidden)return false;
      estable=faltaAltura()?0:estable+1;
      if(estable===2)return true;
    }
  }catch{}
  return false;
}
let first=installed && !motion.matches && !document.hidden;
const ready=()=>html.classList.remove('enu-pendent');
if(first){
  html.classList.add('enu-pendent');
  // Si el document no arriba a completar l'arrencada, deixa la portada disponible.
  setTimeout(ready,4800);
}
function getImage(url){
  const pic=new Image();pic.src=url;
  return pic.decode().then(()=>pic);
}
// Una sola cançó: el reproductor de la portada continua al mapa.
// El vol només hi afegeix els dos accents i els reflexos sonors.
const music=document.getElementById('music');
let retryAtStart=false, quiet=false, pendingSong=null;
function wantsSong(){
  return music && music.paused && !quiet && !music.muted && music.volume>0 &&
    (music.ended || music.currentTime<.02);
}
async function beginSong(canRetry=true){
  // El reintent de COMENCEM! pot continuar pendent quan el mapa ja és visible.
  const attempt={};
  pendingSong=attempt;
  retryAtStart=canRetry;
  try{
    if(music.ended)music.currentTime=0;
    await music.play();
    if(pendingSong!==attempt)return false;
    retryAtStart=false;
    return true;
  }catch{return false}
  finally{if(pendingSong===attempt)pendingSong=null}
}
document.addEventListener('click',ev=>{
  if(!music)return;
  if(ev.target.closest?.('[data-action="music"]')){
    pendingSong=null;
    quiet=!music.paused&&!music.ended;
    retryAtStart=false;
  }else if(ev.target.closest?.('.welcome-start')&&retryAtStart&&wantsSong()){
    beginSong(false);
  }
},true);
function leaveScreen(){
  if(!music||!document.querySelector('.world.welcome,.world.is-map'))return;
  pendingSong=null;
  if(!music.paused)music.pause();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveScreen()});
window.addEventListener('pagehide',leaveScreen);
function cue(signal){
  const Sound=window.AudioContext || window.webkitAudioContext;
  if(!Sound)return null;
  let ac;
  try{
    ac=new Sound({latencyHint:'interactive'});
    const running=ac.resume().then(()=>true,()=>false);
    const decoded=fetch(track,{signal}).then(res=>{
      if(!res.ok)throw Error('Àudio');
      return res.arrayBuffer()
    }).then(b=>ac.decodeAudioData(b));
    let source=null;
    const stop=()=>{
      if(source){source.onended=null;try{source.stop()}catch{} source.disconnect();source=null}
      if(ac.state!=='closed')ac.close().catch(()=>{});
    };
    signal.addEventListener('abort',stop,{once:true});
    const buffer=Promise.all([running,decoded]).then(([ok,b])=>ok?b:null,()=>null);
    return {ac,buffer,stop,play(b,ended,lead){
      if(signal.aborted||ac.state!=='running')return null;
      source=ac.createBufferSource();source.buffer=b;source.connect(ac.destination);
      const start=ac.currentTime+Math.max(.005,lead);
      source.onended=()=>{source=null;ended()};
      source.start(start);return start
    }};
  }catch{if(ac)ac.close().catch(()=>{});return null}
}
class Viatge extends HTMLElement {
  connectedCallback(){
    const replay=document.createElement('button');
    replay.type='button';replay.className='viatge-estel';
    replay.setAttribute('aria-label','TORNA A VEURE EL VIATGE DE L’ESTRELLA');
    replay.onclick=()=>this.start();
    this.replaceChildren(replay);
    // Si la portada nova no arriba, la pintura anterior conserva els punts de toc.
    const portada=this.parentElement.querySelector('img');
    const fallback=()=>{
      if(!this.isConnected||this.fallback)return;
      this.fallback=true;this.finish?.();this.tail?.();replay.hidden=true;
      portada.src='imagenes/benvinguda.webp';
      ready()
    };
    if(portada){
      if(portada.complete&&!portada.naturalWidth)fallback();
      else portada.addEventListener('error',fallback,{once:true});
    }
    const launch=()=>{
      if(!this.isConnected||!first)return;
      first=false;
      if(!this.fallback&&!motion.matches&&!document.hidden&&html.classList.contains('enu-pendent')){
        if(potAmpliar())this.esperaEstrella();
        else this.start(true);
      }
      ready()
    };
    // El joc munta la portada més d'una vegada durant la càrrega dels mòduls.
    if(first){
      if(document.readyState==='complete')launch();
      else document.addEventListener('DOMContentLoaded',launch,{once:true});
    }
  }
  disconnectedCallback(){this.finish?.();this.tail?.()}
  esperaEstrella(){
    const world=this.parentElement.parentElement;
    const ctl=new AbortController(),{signal}=ctl;
    const boto=document.createElement('button');
    boto.type='button';boto.className='viatge-salta viatge-desperta';
    boto.setAttribute('aria-label','TOCA L’ESTRELLA PER COMENÇAR A PANTALLA COMPLETA');
    this.firstElementChild.hidden=true;this.append(boto);world.classList.add('en-vol');
    const sortir=(vol=false,auto=false)=>{
      if(signal.aborted)return;
      ctl.abort();boto.remove();world.classList.remove('en-vol');
      this.firstElementChild.hidden=false;this.finish=null;
      if(vol)this.start(auto,!auto && !!ajust);
    };
    const atura=()=>sortir();
    this.finish=atura;
    boto.onclick=()=>sortir(true);
    // Si la barra desapareix tota sola, continuam sense demanar cap toc.
    const ajust=reajustaViewport(signal,()=>sortir(true,true));
    const revisa=ajust || (()=>{if(!potAmpliar())sortir(true,true)});
    window.addEventListener('resize',revisa,{signal});
    window.visualViewport?.addEventListener('resize',revisa,{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)atura()},{signal});
    window.addEventListener('pagehide',atura,{signal});
    motion.addEventListener('change',atura,{signal});
    Promise.all([getImage(origin),getImage(star)]).then(revisa,atura);
  }
  async start(auto=false,tocDurantAjust=false){
    if(!this.isConnected||this.finish||this.fallback||document.hidden||motion.matches)return;
    this.tail?.();
    const art=this.parentElement, world=art.parentElement, valley=art.querySelector('img');
    if(!valley)return;
    const skip=document.createElement('button'),canvas=document.createElement('canvas');
    skip.type='button';skip.className='viatge-salta';
    skip.setAttribute('aria-label','ANAR DIRECTAMENT A LA PORTADA');
    canvas.width=1536;canvas.height=1024;
    const ctl=new AbortController(),{signal}=ctl;
    let raf=0,timer=0,wait=0;
    let pending=false;
    function ask(){
      pending=true;
      return beginSong().then(ok=>{pending=false;return ok});
    }
    function bounded(p,ms){
      return Promise.race([p,new Promise(r=>{wait=setTimeout(()=>r(null),ms)})]).finally(()=>clearTimeout(wait));
    }
    function cancelPending(){
      if(!pending)return;
      pending=false;
      if(!music.paused)music.pause();
    }
    const showCover=()=>{
      if(this.finish!==finish)return;
      cancelAnimationFrame(raf);clearTimeout(timer);clearTimeout(wait);
      skip.remove();canvas.width=canvas.height=1;
      world.classList.remove('en-vol');
      this.firstElementChild.hidden=false;
      this.finish=null;
    };
    const finish=()=>{
      if(signal.aborted)return;
      showCover();
      clearTimeout(timer);
      cancelPending();
      if(this.tail===finish)this.tail=null;
      ctl.abort();
    };
    this.finish=finish;
    // La pulsació conserva el gest encara que l'altura sigui transitòria.
    const ampliar=!auto && potAmpliar(tocDurantAjust);
    skip.disabled=ampliar;
    skip.onclick=finish;
    this.firstElementChild.hidden=true;this.append(skip);world.classList.add('en-vol');
    document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},{signal});
    window.addEventListener('pagehide',finish,{signal});
    motion.addEventListener('change',finish,{signal});
    timer=setTimeout(finish,4200);
    try{
      const initial=wantsSong();
      if(initial)retryAtStart=true;
      const audio=initial?cue(signal):null;
      // La petició s'ha de fer durant el toc. La música i el vol esperen la mida final.
      const pantalla=ampliar?ampliaAbansDelVol(signal):true;
      // Precarregam el tema sense avançar-lo mentre es prepara el primer fotograma.
      if(initial && music.readyState===0)music.preload='auto';
      const [sky,icon,,plena]=await Promise.all([getImage(origin),getImage(star),valley.decode(),pantalla]);
      if(signal.aborted)return;
      if(!plena || (ampliar && (!document.fullscreenElement||faltaAltura())))return finish();
      // Els marges també poden aparèixer mentre es carreguen les il·lustracions.
      if(auto && potAmpliar()){finish();this.esperaEstrella();return}
      skip.disabled=false;
      const anim=creaViatge(canvas,{sky,star:icon,valley});
      anim.frame(0);skip.append(canvas);
      let stamp=null,duration=0;
      const buffer=audio?await bounded(audio.buffer,auto?320:400):null;
      if(signal.aborted)return;
      // Si torna la franja mentre preparam el so, encara no hem iniciat la cançó.
      if(auto && ajustFet && potAmpliar()){finish();this.esperaEstrella();return}
      const demana=initial&&wantsSong();
      // La franja pot tornar mentre play() espera dades. Aturam només
      // aquest intent i deixam la cançó a punt per reprendre el vol de zero.
      let vigilant=demana && (auto || ampliar) && android && matchMedia('(display-mode: fullscreen)').matches;
      const tornaSiFaltaAltura=()=>{
        if(!vigilant || signal.aborted || document.hidden || !faltaAltura())return false;
        vigilant=false;
        pendingSong=null;
        retryAtStart=true;
        music.pause();
        if(music.currentTime>0)music.currentTime=0;
        finish();
        this.esperaEstrella();
        return true;
      };
      const mesura=()=>{
        if(!signal.aborted && !tornaSiFaltaAltura())raf=requestAnimationFrame(mesura);
      };
      if(vigilant){
        window.addEventListener('resize',tornaSiFaltaAltura,{signal});
        window.visualViewport?.addEventListener('resize',tornaSiFaltaAltura,{signal});
        raf=requestAnimationFrame(mesura);
      }
      const song=demana?ask():null;
      const playing=song?await bounded(song,auto?480:650):false;
      if(signal.aborted || tornaSiFaltaAltura())return;
      cancelAnimationFrame(raf);
      if(!playing)cancelPending();
      if(audio){
        // El primer re sona als 195 ms. El cop de sortida és als 40 ms del vol.
        if(playing && !music.paused && buffer && music.currentTime<.40){
          try{stamp=audio.play(buffer,finish,.16-music.currentTime);duration=buffer.duration}catch{}
        }
        if(stamp===null)audio.stop();
        else{
          music.addEventListener('pause',finish,{signal});
          music.addEventListener('volumechange',()=>{if(music.muted||!music.volume)finish()},{signal});
        }
      }
      clearTimeout(timer);
      timer=setTimeout(finish,3550);
      const start=performance.now();
      const tick=()=>{
        if(signal.aborted || tornaSiFaltaAltura())return;
        const t=stamp===null?(performance.now()-start)/1000:audio.ac.currentTime-stamp;
        if(t>0)vigilant=false;
        if(!this.isConnected||(stamp!==null&&audio.ac.state!=='running'))return finish();
        if(t>=2.8){
          // La portada ja respon. Deixam que s'apagui l'acord fins a l'esdeveniment ended.
          if(stamp===null||t>=duration)return finish();
          showCover();
          this.tail=finish;
          timer=setTimeout(finish,(duration-t)*1000+650);
          return;
        }
        try{anim.frame(Math.max(0,t))}catch{return finish()}
        raf=requestAnimationFrame(tick)
      };
      raf=requestAnimationFrame(tick);
    }catch{finish()}
  }
}
customElements.define('enu-viatge',Viatge);

})();
