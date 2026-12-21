/* ELS BOLETS · Els pèsols saltarins
   Two moving springboards per ride. Only the next arc is committed at
   take-off so a child can change the second bounce during the first one. */
window.pesols08=function({g,art,pic,dot,play,spark}){
 const clue=pistaCollita(g,spark)
 const {sin,cos,PI,sqrt,exp,min,max,abs,hypot}=Math,TAU=2*PI
 const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n))
 const H=(k,w)=>w*art(k).height/art(k).width
 const G=1300,R=32,tilt=.25
 const cap=(x,y,w,dir,key)=>({x,y,w,dir,key,angle:dir*tilt,turn:0,dx:0,dv:0,hit:-20,moved:-20})
 const caps=[cap(768,265,299,1,'cap1'),cap(406,460,296,-1,'cap2'),cap(1130,460,296,1,'cap2')]
 const outs=[{x:151,y:671},{x:768,y:669},{x:1357,y:454}]
 const pod={x:768,y:94},counts=[0,0,0],arrive=[-20,-20,-20],balls=[],dust=[]
 let s=0,lastDrop=-10,guide=-9,hold=null,closed=false,rebound=-10,bless=-10,hello=-10
 const aim=i=>i===0?caps[i].dir<0?1:2:i===1?caps[1].dir<0?3:4:caps[2].dir<0?4:5
 const point=n=>n<3?{x:caps[n].x,y:caps[n].y-R}:outs[n-3]
 const current=()=>aim(aim(0))-3
 function local(x,y,a,f){g.save();g.translate(x,y);if(a)g.rotate(a);f();g.restore()}
 function oval(x,y,w,h,fill,border,bw=2){
   g.beginPath();g.ellipse(x,y,w,h,0,0,TAU)
   if(fill){g.fillStyle=fill;g.fill()}
   if(border){g.strokeStyle=border;g.lineWidth=bw;g.stroke()}
 }
 function shade(x,y,r,alpha=.58){
   g.save();g.translate(x,y);g.scale(1,.17)
   let h=g.createRadialGradient(0,0,0,0,0,r)
   h.addColorStop(0,'rgba(49,16,6,'+alpha+')');h.addColorStop(.64,'rgba(51,18,6,'+alpha*.72+')');h.addColorStop(1,'#48180800')
   oval(0,0,r,r,h);g.restore()
 }
 function glow(x,y,r,intensity){
   const h=g.createRadialGradient(x,y,0,x,y,r)
   h.addColorStop(0,'rgba(255,255,177,'+intensity+')')
   h.addColorStop(.54,'rgba(255,220,73,'+intensity*.63+')')
   h.addColorStop(1,'#ffb32a00');oval(x,y,r,r,h)
 }
 function burst(x,y,n=13,w=1){
   for(let i=0;i<n;i++)dust.push({x,y,vx:(Math.random()-.5)*410*w,vy:-(86+Math.random()*278)*w,t:0,d:.36+Math.random()*.61,r:4+Math.random()*10})
   if(dust.length>146)dust.splice(0,dust.length-146)
 }
 // Constant gravity. Caps with different amounts of spring return a fixed
 // fraction of incoming vertical energy. A small snap-to assists each fork.
 function arc(x,y,n,vy){
   const p=point(n),dy=p.y-y
   const span=(vy+sqrt(max(.1,vy*vy+2*G*dy)))/G
   return {x,y,n,vy,vx:(p.x-x)/span,span,u:0}
 }
 function release(){
   if(closed||s-lastDrop<.32||balls.length>=6)return
   const x=pod.x,y=pod.y+13
   lastDrop=s;guide=-20;clue.reset(s)
   balls.push({x,y,angle:0,w:1,leg:arc(x,y,0,0),rest:null})
   burst(x,y,7,.55);play(3,.22,.73,'pop')
 }
 function land(n,x,y){
   ++counts[n];arrive[n]=s
   burst(x,y-14,n===2?23:16,n===2?1.3:1)
   if(n===0)play(4,.57,.97,'win')
   if(n===1)play(1,.36,.95,'pop')
   if(n===2){play(2,.54,1,'fox');bless=s;rebound=-20}
 }
 function stepBall(b,dt){
   if(b.rest){
     const m=b.rest,i=m.i,a=caps[i]
     m.time+=dt;b.y=a.y-R+a.dx
     if(m.time<.114)return true
     const vy=clamp(m.speed*(i===0?.81:.59),i===0?361:375,i===0?456:428)
     b.leg=arc(b.x,b.y,aim(i),vy);b.rest=null
   }
   const a=b.leg
   a.u=min(a.span,a.u+dt)
   b.x=a.x+a.vx*a.u;b.y=a.y-a.vy*a.u+.5*G*a.u*a.u;b.angle+=dt*a.vx/R*.53
   if(a.u<a.span)return true
   if(a.n>=3){land(a.n-3,b.x,b.y);return false}
   const plate=caps[a.n]
   plate.hit=s;plate.dv=350
   b.rest={time:0,i:a.n,speed:G*a.span-a.vy}
   burst(b.x,plate.y,12,.77)
   play([1,2,3][a.n],.35,.96,'pea')
   return true
 }
 function tick(dt){
   s+=dt
   for(const c of caps){
     c.turn+=(c.dir*tilt-c.angle)*176*dt;c.turn*=exp(-18*dt);c.angle+=c.turn*dt
     c.dv-=c.dx*225*dt;c.dv*=exp(-9*dt);c.dx+=c.dv*dt
   }
   for(let i=balls.length-1;i>=0;i--)if(!stepBall(balls[i],dt))balls.splice(i,1)
   for(let i=dust.length-1;i>=0;i--){
      const d=dust[i];d.x+=dt*d.vx;d.y+=dt*d.vy;d.t+=dt;d.vy+=dt*552
      if(d.t>d.d)dust.splice(i,1)
   }
   if(s-bless>=1.04&&s-bless<1.8&&rebound<bless){
      rebound=s;play(4,.42,.71,'pop');burst(outs[2].x,outs[2].y,17)
   }
 }
 function pea(x,y,w,a=0){
   g.save();g.shadowBlur=6;g.shadowColor='#572409b8';g.shadowOffsetY=3
   pic('pea',x,y,w,a);g.restore()
 }
 // Stems share the tilt axis with the cap. The tips compress with a bounce.
 function stem(c,i){
   const x=c.x,y=c.y+c.dx+23,h=(i?746:763)-y,w=i?39:45,bend=i===1?19:i===2?-19:0
   shade(x+bend,737,108)
   local(x,y,0,()=>{
     const body=new Path2D()
     body.moveTo(-w*.8,0)
     body.bezierCurveTo(-w*.81,h*.68,-w*2+bend,h*.79,-w*1.1+bend,h*.97)
     body.quadraticCurveTo(bend,h*1.02,w*1.14+bend,h*.97)
     body.bezierCurveTo(w*1.83+bend,h*.78,w*.63,h*.68,w*.77,0);body.closePath()
     let grad=g.createLinearGradient(-1.6*w,0,w*1.6,0)
     ;['#6a330e','#a85719','#f0af4f','#ffdb95','#fff3bf','#ffda7c','#9e5018'].forEach((a,j)=>grad.addColorStop(j/6,a))
     g.fillStyle=grad;g.fill(body);g.lineWidth=3;g.strokeStyle='#71370c';g.stroke(body)
     g.save();g.clip(body)
     for(let j=0;j<29;j++){
       const z=sin(j*3.47)*w
       g.strokeStyle=j%2?'#76300d29':'#ffffc246';g.lineWidth=1+(j%3);g.beginPath();g.moveTo(z,14)
       g.bezierCurveTo(z*.73,h*.57,z*1.79+bend,h*.8,z*1.3+bend,h+13);g.stroke()
     }
     grad=g.createLinearGradient(0,0,0,h)
     grad.addColorStop(0,'#2c1203e8');grad.addColorStop(.31,'#63341409');grad.addColorStop(.8,'#74370703');grad.addColorStop(1,'#542209c3')
     g.fillStyle=grad;g.fillRect(-134,-2,276,h+15);g.restore()
   })
   if(i){
     pic('leaf08',x+bend-40,734,63,-.52,true)
     pic('leaf08',x+bend+46,726,57,.64)
   }
 }
 function mushroom(c,i){
   const x=c.x,y=c.y+c.dx,w=c.w,ht=H(c.key,w)
   const hit=s-c.hit,move=s-c.moved
   if(hit<.6||move<.67)glow(x,y+47,177,.79*clamp(1-min(hit,move)/.67))
   local(x,y,c.angle,()=>{
     g.shadowColor='#5222048c';g.shadowBlur=6;g.shadowOffsetY=6
     pic(c.key,0,ht*.42,w,0,i===2)
   })
   if(hit<.47){
     const a=hit/.47
     g.save();g.globalAlpha=clamp(1-a);oval(x,y-15,44+a*89,12+a*26,null,'#fff6b8',5);g.restore()
   }
   // A polished golden arrow on the cap indicates where the pea will go.
   const ax=x+c.dir*(57+4*sin(4*s)),ay=y+min(78,ht*.57)
   local(ax,ay,.11*c.dir,()=>{
     g.scale(c.dir,1)
     const p=new Path2D('M-28 -9H0V-21Q0 -25 5 -22L33 -3Q37 0 33 3L5 22Q0 25 0 21V9H-28Z')
     g.lineJoin='round';g.lineWidth=8;g.strokeStyle='#66320f';g.stroke(p);g.fillStyle='#ffe67e';g.fill(p)
     g.strokeStyle='#fffbd6';g.lineWidth=3;g.stroke(p)
   })
   dot(x-10*c.dir,ay,12)
 }
 function podArt(){
   const u=clamp((s-lastDrop)/.47),w=316
   glow(pod.x,pod.y,168,.32+.1*sin(s*4))
   pic('pod08',pod.x,pod.y-9*sin(PI*u),w,.036*sin(s*3)-.14*sin(u*TAU))
   dot(pod.x+w*.38,pod.y-31,15)
   if(!balls.length&&s-lastDrop>3.7){
      const f=clamp(((s-lastDrop)%4.65)/1.24)
      if(f>0&&f<1){
         g.save();g.globalAlpha=.92*sin(f*PI)
         for(let j=0;j<3;j++)spark(pod.x,pod.y+81+j*17+29*f,9+j*2,'#fff9aa')
         g.restore()
      }
   }
 }
 function dashedArc(a,tint=false){
   const stop=a.span
   for(let j=1;j<=16;j++){
     let u=(j+((s*5)%1))/18,r=a.u+u*(stop-a.u)
     let x=a.x+a.vx*r,y=a.y-a.vy*r+.5*G*r*r
     const d=sin(u*PI)
     g.save();g.globalAlpha=(tint?.85:.56)*d
     oval(x,y,4.7,4.7,'#fff9b3','#9e5e10',1.8)
     if(j%4===0)spark(x,y,9,'#fffcdd')
     g.restore()
   }
 }
 function guidePath(){
   const n=aim(0)
   if(hold?.kind==='cap'||hold?.kind==='pod'||s-guide<1.82||(!balls.length&&s-lastDrop>5&&s%8<2.1)){
     const i=hold?.kind==='cap'?hold.i:-1
     if(i<=0)dashedArc(arc(caps[0].x,caps[0].y-R,n,409),i===0)
     const b=i>0?i:n
     dashedArc(arc(caps[b].x,caps[b].y-R,aim(b),426),true)
     let p=outs[aim(b)-3];glow(p.x,p.y,95,.35)
   }
 }
 function drawPeas(){
   for(const b of balls){
      const a=b.leg
      for(let j=1;j<=8;j++){
        const d=a.u-j*.024;if(d<0)break
        const x=a.x+a.vx*d,y=a.y-a.vy*d+.5*G*d*d
        g.save();g.globalAlpha=.85-j*.081;spark(x,y,14-j*1.5,'#fff8b2');g.restore()
      }
      glow(b.x,b.y,56,.56)
      pea(b.x,b.y,R*2,b.angle)
   }
 }
 function vine(){
   g.save();g.lineJoin='round';g.lineCap='round'
   let p=new Path2D('M310 -24C412 14 496 112 657 99 M541 81Q535 31 492 12 M447 43Q436 111 398 110Q371 106 388 89Q403 81 403 99')
   for(const [w,col] of [[15,'#503a0e'],[11,'#517416'],[6,'#a4b933'],[2,'#ffec93']]){
     g.lineWidth=w;g.strokeStyle=col;g.stroke(p);g.translate(0,-1.3)
   }
   pic('leaf08',468,81,104,1.22+sin(s*2.7)*.07)
   pic('leaf08',580,33,93,.054*sin(s*2))
   g.restore()
 }
 // The same basket that receives the fresh crop in the anthill.
 function receiver(i){
   const o=outs[i],x=o.x,y=o.y,w=i===0?234:251
   const age=s-arrive[i],u=clamp(age/1.26),n=counts[i]
   const key=i===0?'idea':'pot08',h=H(key,w),rim=i===0?.296:.247
   const a=.11*sin(u*TAU*3)*(1-u),b=sin(PI*u)*17
   shade(x,y+h*(1-rim)-4,w*.61)
   local(x,y-b,a,()=>{
      pic(key,0,h*(.5-rim),w)
      g.save();g.beginPath();g.ellipse(0,-44,93,i===0?76:80,0,0,TAU);g.clip()
      if(n){
        for(let l=0;l<min(n,5);l++){
          const [dx,dy]=[[0,0],[-46,-1],[49,-2],[-24,-37],[24,-38]][l]
          const fall=clamp((age-l*.06)/.71)
          const bounce=i>0?abs(sin(9*s+2*l))*(3+11*(1-u)):0
          pea(dx,dy-bounce-(l===min(n,5)-1?26*sin(fall*PI):0),50,4*l+.19*sin(6*s))
        }
      }
      g.restore()
      if(i===1&&n){
        for(let j=0;j<7;j++){
          let q=(j*.77+s*.78)%1
          g.save();g.globalAlpha=(.28+.58*(1-u))*sin(PI*q)
          const bx=44*cos(j*2.3)+15*sin(7*q+j),by=-14-136*q
          oval(bx,by,7+8*q,7+8*q,'#ffe8a163','#fffde0',2)
          oval(bx-3,by-3,2,2,'white');g.restore()
        }
      }
   })
   if(i===0){
     let z=sin(s*4)*.06+sin(TAU*u*2)*(1-u)*.25
     pic('ant',302,756-68*abs(sin(u*TAU))*(1-u),112,z,true)
   }
 }
 function fox(){
   const p=outs[2],x=p.x,y=p.y,age=s-bless
   const jump=sin(clamp(age/.49)*PI)*32+sin(clamp((age-1.08)/.53)*PI)*59
   const wiggle=sin(clamp(age/1.75)*PI)*sin(age*18)
   const shift=12*wiggle+2*sin(3*s)
   const hh=H('listen',252)
   shade(x+10,807,159)
   local(x+26,806-jump,.068*wiggle+.008*sin(3*s),()=>{
     pic('listen',0,-hh*.5,252)
     const px=-26,py=-(806-y)+26
     const u=clamp(age/1.04)
     const a=sin(PI*u)
     const vy=78*a+11*wiggle+sin(clamp((age-1.05)/.58)*PI)*64+43*sin(clamp((s-hello)/.6)*PI)
     if(age<1.04){
        pea(px+22*wiggle,py-18+21*a,56,age*9)
     }
     pic('hat',px+shift,py+5-vy,151,-.11+.32*wiggle)
   })
   if(age>1.04&&age<2.1){
     let u=clamp((age-1.04)/1.06)
     pea(x-95*u+52*sin(u*PI),y+315*u-314*4*u*(1-u),57*(1-.38*u),u*8)
   }
   if(age>2.1&&age<3.51){
     const u=clamp((age-2.1)/1.41)
     pea(x-95-u*365,y+315-84*abs(sin(u*PI*3))*(1-u)+33*u,35*(1-clamp((u-.82)/.18)),u*-15)
   }
 }
 function touchCap(i,dir){
    let c=caps[i]
    if(dir===c.dir)return
    c.dir=dir;c.moved=s;guide=s;clue.reset(s)
    play(i+1,.18,.52,'pea')
    burst(c.x,c.y+19,7,.55)
 }
 function routeAt(x){
   const n=x<514?0:x>1022?2:1
   if(n!==1)touchCap(0,n===0?-1:1)
   const i=aim(0)
   touchCap(i,n===1?(i===1?1:-1):i===1?-1:1)
   guide=s
 }
 function down(x,y){
   if(closed||hold)return
   if(((x-768)/213)**2+((y-94)/100)**2<=1){
     hold={kind:'pod',x,y,drag:false};return
   }
   const i=caps.findIndex(c=>((x-c.x)/184)**2+((y-c.y-69)/129)**2<=1)
   if(i>=0){hold={kind:'cap',x,y,i,dir:caps[i].dir,drag:false};return}
   const r=hypot(x-302,y-756)<76?0:outs.findIndex(p=>abs(x-p.x)<146&&y>p.y-95&&y<824)
   if(r>=0){hold={kind:'result',x,y,r,drag:false};return}
   clue.miss(s)
 }
 function move(x,y){
   if(!hold)return
   const dx=x-hold.x
   if(!hold.drag&&hypot(dx,y-hold.y)<23)return
   hold.drag=true
   if(hold.kind==='cap'){
     const i=hold.i
     if(abs(dx)>=23)touchCap(i,Math.sign(dx))
   }
   if(hold.kind==='pod'){
     if(y>=544)routeAt(x)
     else if(abs(x-768)>68)touchCap(0,Math.sign(x-768))
   }
 }
 function up(x,y,cancel=false){
   if(!hold)return
   if(!cancel)move(x,y)
   const h=hold;hold=null
   if(cancel)return
   if(h.kind==='pod'){release();return}
   if(h.kind==='cap'&&!h.drag){touchCap(h.i,-h.dir);return}
   if(h.kind==='result'&&!h.drag){
      clue.reset(s)
      routeAt(outs[h.r].x)
      if(h.r!==2)arrive[h.r]=s
      else if(counts[h.r]){bless=s;rebound=-20}
      else hello=s
      if(h.r===2)clue.ask()
      burst(outs[h.r].x,outs[h.r].y-8,8,.7)
      play(h.r===0?4:h.r===1?1:2,.36,.78,h.r===2?'fox':'pop')
   }
 }
 function frame(dt){
   if(closed)return
   const elapsed=clamp(dt||0,0,.2)
   let sub=Math.ceil(elapsed*100)
   for(let i=0;i<sub;i++)tick(elapsed/sub)
   g.save()
   g.drawImage(art('clot'),0,0,1536,864)
   vine()
   for(let i=0;i<3;i++)stem(caps[i],i)
   for(let i=0;i<3;i++)mushroom(caps[i],i)
   receiver(0);receiver(1);fox()
   guidePath();podArt();drawPeas()
   for(const d of dust){
     const v=d.t/d.d
     g.globalAlpha=clamp((1-v)*2.1);spark(d.x,d.y,d.r*(1-v*.65),'#fffabe')
   }
   g.restore()
   if(!hold&&!balls.length){
     const from=[1330,481],band=[355,191]
     if(lastDrop<0||guide>lastDrop||!counts[current()])clue.show(s,'drop','TOCA ELS PÈSOLS',[pod.x,pod.y],from,null,band)
     else if(clue.asked||counts.some(n=>!n)){
       const side=aim(0),c=caps[!counts[1]||!counts[side===1?0:2]?side:0]
       clue.show(s,'tilt','TOCA EL BOLET',[c.x,c.y+67],from,null,band)
     }
   }
 }
 function close(){closed=true;balls.length=dust.length=0;hold=null}
 return {frame,down,move,up,help:clue.ask,close,state:()=>({time:s,route:current(),directions:caps.map(c=>c.dir),counts:counts.slice(),dropping:balls.length})}
}
