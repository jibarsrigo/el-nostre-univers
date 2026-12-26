'use strict';
// Cada locomotora queda ancorada a les rodes de les sis il·lustracions.
window.Fugida = (() => {
  const who = ['llamp','bunyol'];
  const assets = () => [...who.flatMap(id=>Array.from({length:6},(_,i)=>'tren-'+id+'-'+i)),
    'bunyol-peu','llamp-sorpresa','obj-snowman','obj-hat'];
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  function play(layer,{end,art,fx,reduce,done}){
    let raf=0,t=0,last=0,stopped=false,sound=-1;
    const pine=end==='pi';
    const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
    canvas.width=1600;canvas.height=1000;
    canvas.style.cssText='width:100%;height:100%;display:block';
    layer.append(canvas);
    const imgs={};
    const decode=assets().map(id=>{
      const i=imgs[id]=new Image();i.src=art(id);return i.decode();
    });
    function draw(id,x,y,h,angle=0,ax=.5,ay=1){
      const i=imgs[id];if(!i.naturalWidth)return;
      const w=h*i.naturalWidth/i.naturalHeight;
      c.save();c.translate(x,y);c.rotate(angle);
      c.drawImage(i,-w*ax,-h*ay,w,h);c.restore();
    }
    const p=(a,b)=>clamp((t-a)/(b-a));
    function ellipse(x,y,w,h,fill){
      c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
    }
    function drift(x,y,w,h){
      const grad=c.createLinearGradient(x,y-h,x,y+h);
      grad.addColorStop(0,'#fffef1');grad.addColorStop(.24,'#eef5ff');
      grad.addColorStop(.82,'#a9c2e6');grad.addColorStop(1,'#7898c2');
      ellipse(x,y,w,h,grad);
    }
    const snow=Array.from({length:175},()=>[Math.random(),Math.random(),Math.random()]);
    function ride(id,j) {
      const dt=t-j*.52;
      if(dt<0)return;
      const v=clamp(dt/3.2);
      const n=v<.16?0:v<.31?1:v<.48?2:v<.60?3:v<.76?4:5;
      const x=412+v*v*722+118*v-j*445;
      const h=487+130*Math.sin(v*Math.PI)-52*j;
      const y=817+63*Math.sin(v*Math.PI*1.3)-35*j-(pine?120:0)*v*v;
      const jump=n===3?Math.sin((v-.48)/.12*Math.PI)*23:0;
      ellipse(x-92,y,237,19,'#37243e5c');
      for(const [a,b,r] of snow.slice(0,35)){
        const q=(a+dt*.85)%1;
        c.globalAlpha=(1-q)*.8;
        ellipse(x+124-q*346,y-h*.28-q*283+b*37,12+r*30*q,12+r*36*q,'#fff7e6');
      }
      c.globalAlpha=1;
      draw('tren-'+id+'-'+n,x,y-jump,h,.016*Math.sin(dt*24),815/1100,920/950);
    }
    // El perfil ondulat i els grumolls petits eviten que la neu sembli una fila de bolles.
    function mound(x,y,w,h,seed){
      if(h<1)return;
      const grad=c.createLinearGradient(x,y-h,x+15,y+h);
      grad.addColorStop(0,'#fff8e4');grad.addColorStop(.21,'#f9f7fe');
      grad.addColorStop(.62,'#d9e7fa');grad.addColorStop(1,'#96acd8');
      c.beginPath();
      for(let j=0;j<=96;j++){
        const a=j*Math.PI/48, wave=1+.044*Math.sin(a*7+seed)+.035*Math.sin(a*11);
        const X=x+w*Math.cos(a)*wave,Y=y+h*Math.sin(a)*wave;
        if(!j)c.moveTo(X,Y);else c.lineTo(X,Y);
      }
      c.closePath();c.fillStyle=grad;c.fill();c.save();c.clip();
      for(const [a,b,r] of snow.slice(0,95)){
        ellipse(x+(a*2-1)*w,y+(b*2-1)*h,1+3*r,1+2*r,b>.56?'#768abb3a':'#fffdf7bb');
      }
      c.restore();
    }
    function tableau() {
      const land=ease(p(3.8,4.55)), pop=ease(p(4.35,4.76));
      if(pine){
        draw('llamp-sorpresa',692,803,530,.075);
        draw('bunyol-peu',1050,859,405,-.07);
        for(let i=0;i<15;i++){
          const base=532+i%5*148;
          const floor=705+(i%3)*28+Math.sin(i*2.7)*31+(i>9?85:0);
          const u=p(3.78+.03*i,4.48+.034*i);
          mound(base,-170+(floor+170)*u*u,128+9*(i%4),80,i);
        }
        if(pop>0){
          mound(694,303,79*pop,28*pop,4);mound(973,490,80*pop,31*pop,8);
          draw('obj-hat',1140,725,114*pop,.42);
        }
      } else {
        draw('llamp-sorpresa',696,875,560,-.15);
        draw('bunyol-peu',1100,836,401,.15);
        mound(729,742,195*land,116*land,2);mound(734,620,151*land,104*land,5);
        mound(1036,770,211*land,88*land,8);
        if(land>.12){
          for(let i=0;i<3;i++)ellipse(729,593+64*i,12*land,12*land,'#372340');
          draw('obj-snowman',1103,570-100*pop,196,-.25);
        }
      }
    }
    function tick(ms){
      if(stopped)return;
      if(last)t+=Math.min(.07,(ms-last)/1000);
      last=ms;
      const elapsed=t;
      if(reduce)t=5.8;
      c.clearRect(0,0,1600,1000);
      const phase=t<1.6?0:t<3.65?1:2;
      if(phase!==sound){
        sound=phase;
        fx(phase===0?'train-llamp':phase===1?'train-bunyol':pine?['snow','llamp-crit']:['snowman','bunyol-crit']);
      }
      if(t<3.86){
        c.save();
        if(!pine){c.translate(1600,0);c.scale(-1,1)}
        ride('llamp',0);ride('bunyol',1);
        c.restore();
      } else tableau();
      const puff=p(3.2,3.83)*(1-p(3.96,4.74));
      if(puff>0){
        c.globalAlpha=puff;
        for(const [a,b,r] of snow.slice(0,83)){
          const size=(83+124*r)*puff;
          ellipse(868+(a-.5)*812*puff,823-b*624*puff,size,size,'#edf5ff');
        }
        c.globalAlpha=1;
      }
      if(t>3.32){
        for(const [a,b,r] of snow){
          const u=t-3.32-b*.53;
          if(u<0)continue;
          const x=914+(a-.5)*u*1260, y=679-u*(480+r*880)+640*u*u;
          drift(x,y,5+19*b,5+18*b);
        }
      }
      if(reduce)t=elapsed;
      if(t<(reduce ? .48 : 5.85))raf=requestAnimationFrame(tick);
      else done();
    }

    Promise.allSettled(decode).then(()=>{if(!stopped)raf=requestAnimationFrame(tick)});
    return ()=>{stopped=true;cancelAnimationFrame(raf);canvas.remove();canvas.width=canvas.height=0};
  }
  return {play,assets};
})();
