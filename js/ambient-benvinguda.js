'use strict';
// All positions follow the painted 1672 × 941 cover, including object-fit margins.
customElements.define('enu-benvinguda',class extends HTMLElement {
  connectedCallback(){
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    if(!ctx)return;
    const fox=document.createElement('button');
    fox.type='button';
    fox.setAttribute('aria-label','Fes pessigolles a en Rosset');
    this.style.cssText='position:absolute;pointer-events:none;z-index:2';
    canvas.style.cssText='display:block;width:100%;height:100%';
    fox.style.cssText='position:absolute;pointer-events:auto;left:22.6%;top:44%;width:16%;height:49%;cursor:pointer;border:none;background:transparent;box-shadow:none;padding:0;touch-action:manipulation;border-radius:48%;outline-offset:-3px';
    this.replaceChildren(canvas,fox);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const {sin,cos,PI}=Math, tau=2*PI;
    const lamps=[[104,172,46],[218,96,46],[261,671,72]];
    const tips=[[908,171],[935,188],[950,215],[936,243],[908,262],[880,244],[865,215],[880,188]];
    const gems=[
      [[1606,599],[1652,665],[1646,746],[1621,769],[1624,677]],
      [[1554,661],[1606,599],[1581,675],[1580,772],[1554,746]],
      [[1581,675],[1624,677],[1620,765],[1595,797],[1580,768]],
      [[1504,694],[1535,724],[1548,783],[1519,801],[1486,735]],
      [[685,699],[698,717],[687,747],[667,740],[674,709]]
    ];
    // Lip, landing centre, width, vertical drop. Keep the rock gaps unpainted.
    const falls=[[1526,175,1508,43,78],[1245,216,1239,28,92],
      [1264,410,1251,13,39],[1228,558,1227,26,34],[1193,612,1176,35,70],[1149,699,1141,48,15]];
    function glow(x,y,r,rgb,a){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+rgb+','+a+')');
      g.addColorStop(1,'rgba('+rgb+',0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function spark(x,y,r,a){
      if(a<=0||r<=0)return;
      glow(x,y,r*2.4,'255,182,43',a*.7);
      ctx.fillStyle='rgba(255,253,211,'+a+')';
      ctx.beginPath();
      for(let k=0;k<8;k++){
        const d=k%2?r*.18:r;
        ctx.lineTo(x+d*cos(k*PI/4),y+d*sin(k*PI/4));
      }
      ctx.closePath();ctx.fill();
    }
    function lights(t){
      lamps.forEach(([x,y,r],i)=>{
        const v=.31+.11*sin(t*2.6+i*3)+.06*sin(t*5.7+i)+.035*sin(t*9.1-i);
        glow(x,y,r*1.6,'255,157,31',v*.68);
        glow(x,y,r*.79,'255,242,141',v);
      });
      const beat=(t+.25)%7.8;
      tips.forEach(([x,y],i)=>{
        const f=Math.max(0,1-Math.abs(beat-.4-i*.29)/.48);
        spark(x,y,11*f,f);
      });
      glow(908,215,48,'255,218,87',.21+.15*sin(t*1.8));
      const u=((t+9)%15)/1.45;
      if(u<1){
        const x=1000-245*u,y=6+75*u,a=sin(PI*u);
        const g=ctx.createLinearGradient(x,y,x+109,y-33);
        g.addColorStop(0,'rgba(255,255,225,'+a+')');g.addColorStop(1,'rgba(255,202,134,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y-2);ctx.lineTo(x+109,y-33);ctx.lineTo(x,y+2);ctx.fill();
        spark(x,y,7,a);
      }
      gems.forEach((face,i)=>{
        const v=((t+3.8+i*1.38)%8.7)/1.8;
        if(v>1)return;
        const [x,y]=face[0],h=i===4?65:230;
        ctx.save();ctx.beginPath();face.forEach(([a,b])=>ctx.lineTo(a,b));ctx.closePath();ctx.clip();
        const c=y-70+v*(h+100),g=ctx.createLinearGradient(x,c,x+18,c+35);
        g.addColorStop(0,'#fff0');g.addColorStop(.55,'#fffaffae');g.addColorStop(1,'#fff0');
        ctx.fillStyle=g;ctx.fillRect(x-100,y-80,200,h+150);ctx.restore();
        spark(x,y,8,sin(PI*v)**6);
      });
    }
    function water(t){
      ctx.lineCap='round';
      falls.forEach(([x,y,end,w,h],j)=>{
        for(let i=0;i<w*.53;i++){
          const u=(t*(1.15+.45*sin(i)+22/h)+i*.618+j*.29)%1;
          const offset=sin(i*7.31)*w*.45, v=Math.min(1,u+.12+.12*sin(i*3)**2);
          const px=q=>x+offset+(end-x)*q**.72;
          ctx.beginPath();ctx.moveTo(px(u),y+u*h);ctx.lineTo(px(v),y+v*h);
          ctx.strokeStyle='rgba(217,252,255,'+(.63*sin(PI*u))+')';ctx.lineWidth=1.2+i%4*.62;ctx.stroke();
        }
        if(j<3)return;
        for(let i=0;i<15;i++){
          const u=(t*1.82+i*.618)%1;
          ctx.fillStyle='rgba(241,255,255,'+sin(PI*u)*.86+')';
          ctx.beginPath();ctx.arc(end+sin(i*4.4)*w*(.3+.6*u),y+h-4*u*(1-u)*(4+i%10),1+i%3*.45,0,tau);ctx.fill();
        }
        const u=(t*.87+j*.31)%1;
        ctx.strokeStyle='rgba(219,254,255,'+.52*sin(PI*u)+')';ctx.lineWidth=1.7;
        ctx.beginPath();ctx.ellipse(end,y+h+3,(.35+u)*w,1+5*u,0,0,tau);ctx.stroke();
      });
    }
    let frame=0,last=0,clock=0,touch=-10;
    function paint(){
      ctx.clearRect(0,0,1672,941);
      if(!reduce.matches){lights(clock);water(clock)}
      const age=clock-touch;
      if(age>=2)return;
      if(reduce.matches){if(age<.7)glow(530,788,105,'255,197,72',.43);return}
      for(let i=0;i<48;i++){
        const q=i/48,u=(age-q*.76)/1.15;
        if(u<=0||u>=1)continue;
        const x=397+224*q+sin(i*3.9)*47*u;
        const y=779-48*sin(PI*q)+66*q*q+sin(i*5)*17-u*(44+i%7*11);
        spark(x,y,(4+i%6)*sin(PI*u)**.5,sin(PI*u));
      }
    }
    function tick(now){
      frame=0;
      if(!last||now-last>=32){
        clock+=last?Math.min(now-last,80)/1000:0;last=now;paint();
      }
      if(!reduce.matches||clock-touch<.8)frame=requestAnimationFrame(tick);
    }
    function resume(){
      cancelAnimationFrame(frame);last=0;
      if(!document.hidden)frame=requestAnimationFrame(tick);
    }
    fox.onclick=()=>{touch=clock;resume()};
    const box=this.parentElement;
    const fit=()=>{
      const k=Math.min(box.clientWidth/1672,box.clientHeight/941);
      if(!k)return;
      const w=k*1672,h=k*941;
      Object.assign(this.style,{width:w+'px',height:h+'px',left:(box.clientWidth-w)/2+'px',top:(box.clientHeight-h)/2+'px'});
      const scale=Math.min(1,devicePixelRatio*k);
      canvas.width=Math.round(1672*scale);canvas.height=Math.round(941*scale);
      ctx.setTransform(canvas.width/1672,0,0,canvas.height/941,0,0);paint();
    }
    const observer=new ResizeObserver(fit);
    fit();observer.observe(box);
    document.addEventListener('visibilitychange',resume);
    function motion(){touch=-10;resume()}
    reduce.addEventListener('change',motion);
    resume();
    this.dispose=()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      document.removeEventListener('visibilitychange',resume);
      reduce.removeEventListener('change',motion);
    };
  }
  disconnectedCallback(){this.dispose?.()}
});
