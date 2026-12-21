'use strict';
// Una maduixa que no hi cap! · Horts de bolets
window.camp09=({g,art,pic,dot,play,spark,go,state,save})=>{
 const guide=pistaCollita(g,spark)
 const {sin,cos,hypot,abs,PI,max,min,exp}=Math,TAU=PI*2
 const clamp=(a,b=0,c=1)=>max(b,min(c,a)),mix=(a,b,u)=>a+(b-a)*u,smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const near=(a,b,w,h=w)=>(a.x-b.x)**2/w**2+(a.y-b.y)**2/h**2<=1
 const wFor=(key,h)=>art(key).width/art(key).height*h
 const land=x=>492+clamp(x/1300)**1.25*175
 const cart={x:1090,y:536},captain={x:137,y:499},river={x:1388,y:657}
 let t=0,b,fox,girl,leaf,rope,workers,sparks,help,journey,drag,lastHit,ride,jump,closed=false
 const W=min(wFor('berry',363),376),H=W*art('berry').height/art('berry').width
 // Follow the outline of each side of the berry as it rolls. The contact patch
 // and the riders' feet use the same silhouette. Do this once, off the play loop.
 const hull=(()=>{
  const tmp=document.createElement('canvas'),N=136
  tmp.width=tmp.height=N
  let c=tmp.getContext('2d');c.drawImage(art('berry'),0,0,N,N)
  const a=c.getImageData(0,0,N,N).data,edge=[],solid=(i,j)=>a[(i+j*N)*4+3]>158
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(solid(i,j)&&(!i||!j||i===N-1||j===N-1||!solid(i+1,j)||!solid(i-1,j)||!solid(i,j+1)||!solid(i,j-1)))edge.push([(i/N-.5)*W,(j/N-.5)*H])
  const s=[]
  for(let i=0;i<=180;i++){
   let c=cos(i*TAU/180),d=sin(i*TAU/180),bot=0,row=new Float32Array(65)
   for(let [x,y] of edge){
    let u=x*c-y*d,v=x*d+y*c
    bot=max(bot,v-u*.14)
    if(v<0&&abs(u)<130){let bin=Math.round(u/4)+32;row[bin]=min(row[bin],v)}
   }
   for(let k=1;k<64;k++)if(!row[k])row[k]=row[k-1]||row[k+1]
   s.push({bot:bot||H*.49,row})
  }
  return (a,x=null)=>{
   const i=min(179.999,(a%TAU+TAU)%TAU/TAU*180),j=Math.floor(i),k=clamp(Math.round(x/4)+32,1,63)
   if(x===null)return mix(s[j].bot,s[j+1].bot,i-j)
   return mix(s[j].row[k],s[j+1].row[k],i-j)||-H*.43
  }
 })()
 function reset(){
   b={x:548,y:260,a:0,v:0,vy:0,turn:0,held:true,air:true,plucked:-1,bounces:0}
   girl={x:310,y:land(310),h:172,face:1,key:'girl',flip:false}
   fox={x:770,y:land(770),h:118,face:-1,key:'listen',flip:false}
   leaf={x:862,y:land(862),target:862,hop:-4}
   rope={x:240,y:310,amount:0}
   help=ride=jump=lastHit=-10;sparks=[];workers=[];journey=drag=null
 }
 reset()
 function stars(x,y,n=14,col='#fff7bb'){
   for(let i=0;i<n;i++){
     let a=TAU*i/n,v=95+105*sin(i*31.7)**2
     sparks.push({x,y,v:v*cos(a),w:v*sin(a)-111,t:0,d:.58+.38*sin(i*2.7)**2,col})
   }
 }
 const bell=(i=1)=>play(i,.28,.7,'pop')
 function detach(direction=0){
  if(!b.held)return
  b.held=false;b.plucked=t;b.a=-b.a;b.v=clamp(direction+130,20,390);b.vy=30
  if(!state.picked){state.picked=true;save()}
  stars(b.x,b.y-H*.36);play(1,.52,.76,'win')
  rope.amount=0
 }
 function call(){
   help=t;bell(3)
   if(!workers.length)for(let i=0;i<5;i++)workers.push({x:115-i*34,i})
   if(!b.held)b.v=-262
 }
 function mount(p){
   p.riding=!p.riding;p.leap={at:t,x:p.x,y:p.y};play(p===fox?4:2,.34,.64,p===fox?'fox':'pea')
   if(p.riding){ride=t;b.v=b.x>650?-293:298}
 }
 function ferry(to){
   if(b.held||journey)return
   for(let p of [girl,fox])if(p.riding)mount(p)
   journey={to,start:t,x:b.x,y:b.y,a:b.a}
   bell(2)
 }
 function down(x,y){
   if(closed||drag||journey)return
   let p={x,y},what=null
   if(near(p,rope,70,75))what='rope'
   else if(near(p,captain,106,108))what='ant'
   else if(near(p,river,162,100))what='riu'
   else if(near(p,cart,150,99))what='premsa'
   else if(b.held&&near(p,{x:leaf.x,y:leaf.y+18},153,59))what='leaf'
   else if(near(p,{x:girl.x,y:girl.y-girl.h*.49},72,103))what='girl'
   else if(near(p,{x:fox.x,y:fox.y-fox.h*.49},87,90))what='fox'
   else if(near(p,{x:leaf.x,y:leaf.y+18},153,59))what='leaf'
   else if(near(p,b,W*.6,H*.58))what='berry'
   else if(!b.held&&y>104&&y<697)what='walk'
   else if(y>=300&&y<694)what='leaf'
   if(!what){guide.miss(t);return}
   drag={what,x,y,ox:x,oy:y,offX:x-b.x,moved:false,since:t}
   if(what==='berry'||what==='rope')bell(0)
 }
 function move(x,y){
   const h=drag;if(!h)return
   const dx=x-h.ox,dy=y-h.oy
   if(hypot(dx,dy)>19)h.moved=true
   if(!h.moved)return
   if(h.what==='leaf'){leaf.target=clamp(x,305,970)}
   if(h.what==='rope'){
     rope.amount=clamp(dy/91)
     if(b.held)b.turn=clamp(dx*.013,-2,2)
   }
   if(h.what==='berry'){
     if(b.held){
      b.a=clamp(dx*.0021,-.67,.67)
      b.turn=clamp((x-h.x)*.02,-1.7,1.7)
      h.stretch=clamp(dy/111)*52
     }else{
      b.v=clamp((x-b.x-h.offX)*8,-470,470)
     }
   }
   h.x=x;h.y=y
 }
 function up(x,y,cancel){
   if(!drag)return
   if(!cancel)move(x,y)
   const h=drag;drag=null
   if(cancel)return
   const dx=x-h.ox,dy=y-h.oy
   if((h.what==='rope'||h.what==='berry')&&b.held&&h.moved&&dy<=42)guide.miss(t)
   else guide.reset(t)
   switch(h.what){
    case 'rope':
     if(!b.held){reset();play(2,.33,.74,'win');stars(548,266)}
     else if(!h.moved||dy>42)detach(31)
     else b.turn=clamp(dx*.017,-2.5,2.5)
     break
    case 'ant':call();break
    case 'berry':
     if(b.held){
       if(!h.moved||dy>54){
         detach(dx*.4+65*b.turn)
         if(h.moved&&near({x,y},cart,150,99))ferry('premsa')
         if(h.moved&&near({x,y},river,162,100))ferry('riu')
       }
       else {b.turn=clamp(dx*.004,-1,1);play(2,.31,.48,'pea')}
     }else if(h.moved&&x>1245&&y>437)ferry('riu')
     else if(h.moved&&near({x,y},cart,135,118))ferry('premsa')
     else if(h.moved)b.v=clamp(dx*.88,-421,421)
     else{
       if(!girl.riding)mount(girl)
       else{girl.aim=clamp(x-b.x,-75,75);b.v=(x>b.x?1:-1)*283;ride=t;bell(3)}
     }
     break
    case 'girl':case 'fox':
     if(h.what==='fox')guide.ask()
     if(b.held){jump=t;b.turn+=(h.what==='girl'?.93:-.93);play(3,.31,.63,'fox')}
     else mount(h.what==='girl'?girl:fox)
     break
    case 'walk':
     if(!girl.riding)mount(girl)
     girl.aim=clamp(x-b.x,-78,78);b.v=clamp((x-b.x)*2.5,-360,360);ride=t;break
    case 'leaf':
     if(!h.moved)leaf.target=near(h,{x:leaf.x,y:leaf.y},152,75)?(abs(leaf.x-b.x)>96?b.x:856):clamp(x,305,970)
     leaf.hop=t;bell();stars(leaf.target,land(leaf.target)-30,8);break
    case 'riu':case 'premsa':
     if(b.held){call();b.turn=-1.52}
     else ferry(h.what)
   }
 }
 function animate(dt){
  t+=dt
  const support=clamp(1-abs(b.x-leaf.x)/149),team=workers.length&&t-help<4.2
  leaf.x=mix(leaf.x,leaf.target,1-exp(-16*dt))
  leaf.y=land(leaf.x)+11-15*sin(PI*clamp((t-leaf.hop)/.54))
  for(let w of workers){
    const target=team?max(50,b.x-137-w.i*38):80-w.i*25
    w.x+=clamp(target-w.x,-377*dt,377*dt)
  }
  if(!team&&workers.length&&workers[0].x<89)workers=[]
  if(team&&t-help>.92&&b.held)detach(62)
  if(drag?.what!=='rope')rope.amount*=exp(-10*dt)
  rope.y=310+rope.amount*87+5*sin(t*3)
  if(journey){
    const a=journey,r=a.to==='riu',u=clamp((t-a.start)/(r?1.56:1.42)),f=smooth(u)
    b.x=mix(a.x,r?1373:1090,f);b.a=mix(a.a,Math.round(a.a/TAU)*TAU,f)
    const floor=r?660:cart.y+18
    b.y=mix(a.y,floor-hull(b.a),f)-sin(u*PI)*(r?75:157)
    if(u>.84&&!a.arrive){a.arrive=true;stars(b.x,r?634:484,24);play(4,.25,.67,r?'pop':'win')}
    if(u>=1&&!a.sent){a.sent=true;go(a.to)}
  }else if(b.held){
    if(!(drag?.what==='berry'&&drag.moved)){
     b.turn+=dt*(-10.9*sin(b.a)-1.15*b.turn+.3*sin(t*2.46))
     b.a=clamp(b.a+b.turn*dt,-.8,.8)
    }
    const l=342+(drag?.stretch||0)
    b.x=548+l*sin(b.a);b.y=-81+l*cos(b.a)+rope.amount*31
  }else{
    const pushing=team&&workers[0].x>b.x-158
    if(drag?.what==='berry'&&drag.moved)b.v=clamp((drag.x-drag.offX-b.x)*9,-525,525)
    else if(!b.air){
      const acc=clamp((814-b.x)*1.32,-520,177)
      b.v+=dt*(acc-(b.x>785?2.36:.88)*b.v+(pushing&&b.x<725?306:0))
    }
    let old=b.x
    b.x=clamp(b.x+b.v*dt,418,898)
    if(b.x===418&&b.v<0||b.x===898&&b.v>0)b.v*=-.67
    b.a+=(b.x-old)/159
    let floor=land(b.x)-hull(b.a)-support*37
    if(b.air){
      b.vy+=1340*dt;b.y+=b.vy*dt
      if(b.y>=floor){
        b.y=floor
        if(abs(b.vy)>138&&b.bounces<3){
          b.vy*=-.26-support*.44;b.bounces++
          stars(b.x,floor+hull(b.a)-15,10,support?'#e7ffb8':'#fff3cf')
          play(support?4:0,.25,.62,support?'pea':'pop')
          if(b.bounces===1){jump=t;if(support>.42)b.v+=109}
        }else{b.air=false;b.vy=0}
      }
    }else b.y=floor
    if(support>.65&&t-lastHit>.91&&abs(b.v)>110&&!b.air){
      lastHit=t;b.vy=-279;b.air=true;b.bounces=3
      play(3,.23,.55,'pea');stars(b.x,leaf.y-22,7)
    }
  }
  for(const p of [girl,fox]){
   const isFox=p===fox
   const destination=isFox?(girl.riding?57:22):fox.riding?-54:clamp((p.aim||0)+sin((t-ride)*2.1)*12,-79,79)
   const off=p.offset=mix(p.offset??destination,destination,1-exp(-8*dt))
   const target=p.riding?b.x+off:isFox?(b.held?max(762,b.x+195):max(385,b.x-200)):b.held?clamp(b.x-185,232,305):max(255,b.x-336)
   const theta=(t-jump)/.77
   let walk=p.riding&&abs(b.v)>28
   const ground=land(target)+47,st=isFox?1:0
   let y=p.riding?b.y+hull(b.a,off)+5-abs(sin(t*11))*3:ground-(isFox?94:51)*sin(PI*clamp(theta))
   if(p.leap){
     const u=clamp((t-p.leap.at)/.72)
     p.x=mix(p.leap.x,target,smooth(u));p.y=mix(p.leap.y,y,smooth(u))-sin(PI*u)*98
     if(u===1)p.leap=null
   }else{
     let old=p.x;p.x=p.riding?target:mix(p.x,target,1-exp(-8*dt));walk=walk||abs(old-p.x)>dt*93
     p.y=y-(walk?abs(sin(13*t))*6:0)
   }
   if(p.riding)p.y=max(p.y,p.h+5)
   p.angle=p.leap?(isFox?-.33:.17)*sin(PI*clamp((t-p.leap.at)/.72)):(walk?.052*sin(13*t):.019*sin(2.4*t+st))
   if(!p.riding||abs(b.v)>25)p.flip=p.riding?(isFox?b.v>=0:b.v<0):isFox?p.x<b.x:p.x>b.x
   if(isFox)p.key=(!p.riding&&t-jump>.69&&!journey&&abs(abs(p.x-b.x)-204)<31&&t-jump<5)?'push':'listen'
  }
  if(girl.riding&&!girl.leap&&!journey){
   // The pips sparkle exactly where she skates, with a different soft chime
   // every time the surface turns by a wheel span.
   b.distance=(b.distance||0)+abs(b.v)*dt
   if(b.distance>73){
     b.distance-=73;play(Math.floor(b.a*2),.15,.22)
     for(let j=0;j<5;j++)sparks.push({x:girl.x+13*(j-2),y:girl.y,v:-b.v*.12,w:-j*29,t:0,d:.25,col:'#ffed95'})
   }
  }
  for(let s of sparks){s.x+=s.v*dt;s.y+=s.w*dt;s.w+=481*dt;s.t+=dt}
  sparks=sparks.filter(s=>s.t<s.d)
 }
 function shadow(x,y,w,h,alpha=.73){
  g.save();g.translate(x,y);g.scale(w,h)
  const d=g.createRadialGradient(0,0,.01,0,0,1)
  d.addColorStop(0,'rgba(49,16,6,'+alpha+')');d.addColorStop(1,'#48180800')
  g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore()
 }
 function stroked(path,colors){
   g.save();g.lineCap='round';g.lineJoin='round'
   for(let [n,color,a] of colors){
    g.setLineDash(a||[]);g.lineWidth=n;g.strokeStyle=color;g.stroke(path)
   }
   g.restore()
 }
 function tether(){
   const x=b.held?b.x-.36*H*sin(b.a):548,y=b.held?b.y-.36*H*cos(b.a):53
   const stem=new Path2D()
   stem.moveTo(545,-28);stem.quadraticCurveTo(552,31,x,y)
   stroked(stem,[[36,'#49530b'],[28,'#718829'],[17,'#afc838'],[5,'#fff78b']])
   pic('leaf08',534+sin(t)*19,-36,222,-.73)
   const fiber=[[17,'#673000'],[13,'#c07633'],[8,'#ffde84'],[9,'#a96229',[3,10]]]
   let l=new Path2D()
   l.moveTo(rope.x,rope.y-51);l.bezierCurveTo(rope.x,124,201,-75,x-88,43)
   l.quadraticCurveTo(x-16,68,x,y-17)
   stroked(l,fiber)
   let ring=new Path2D()
   ring.arc(rope.x,rope.y,49,0,TAU)
   stroked(ring,[[27,'#6c2a08'],[22,'#bb5d16'],[13,'#dc8325'],[4,'#ffd282']])
   for(let i=0;i<3;i++){
     let k=new Path2D()
     k.moveTo(rope.x-13,rope.y-75+i*11);k.lineTo(rope.x+13,rope.y-77+i*11)
     stroked(k,[[11,'#75340c'],[8,'#f3bb64'],[3,'#ffe7aa']])
   }
   g.save();g.translate(rope.x,rope.y)
   if(b.held){
     g.translate(0,5*sin(t*4))
     let arrow=new Path2D('M-7 -26H7V2H23L0 28L-23 2H-7Z')
     stroked(arrow,[[8,'#58250b']]);g.fillStyle='#ffef9f';g.fill(arrow)
   }else{
     let arrow=new Path2D()
     arrow.arc(0,0,20,.02,5.04);arrow.moveTo(8,-21);arrow.lineTo(-1,-31);arrow.moveTo(9,-21);arrow.lineTo(-2,-11)
     stroked(arrow,[[14,'#71320d'],[8,'#fff0bd']])
   }
   g.restore()
 }
 function cast(){
  const pos=journey?clamp((t-journey.start)/1.4):0,spin=journey?.to==='premsa'?.16*sin(PI*pos):.02*sin(t*3)
  shadow(cart.x+19,cart.y+56,124,20)
  pic('carret',cart.x,cart.y,209,spin+.09)
  for(let i=0;i<3;i++){
    const u=(t*.58+i/3)%1
    g.beginPath();g.ellipse(river.x,river.y+17,80+u*70,23+u*20,0,0,TAU)
    g.lineWidth=3;g.strokeStyle='rgba(255,255,242,'+(.82*(1-u))+')';g.stroke()
  }
  shadow(river.x,river.y+31,115,23,.48)
  pic('nut',river.x,river.y-9+5*sin(2*t),175,.1*sin(t*2))
  if(journey?.to==='riu'&&pos>.8)pic('splash',river.x,river.y-52,188)
  const ready=!journey&&!b.held
  if(ready){
   arrow(cart.x+124,cart.y-19)
   arrow(river.x+100,river.y-30)
  }
  const cover=journey?mix(land(b.x),journey.to==='riu'?655:cart.y+21,pos):land(b.x)
  shadow(b.x,cover+13,191,28,.76-.45*clamp((cover-b.y-152)/207))
  shadow(leaf.x,land(leaf.x)+47,169,25,.66)
  pic('leafpile',leaf.x,leaf.y+6,286,.08+.025*sin(3*t))
  if(drag?.what==='leaf')spark(leaf.x,leaf.y-57,31)
  if(!b.held&&!journey&&!b.air)shadow(b.x,b.y+hull(b.a)+1,129,14,.58)
  if(ride<-5&&b.held&&drag?.what!=='berry'){
    const c=1+(sin(2.4*t)+1)*.025
    for(let i=0;i<6;i++)spark(b.x+W*.48*c*cos(i*TAU/6+t*.28),b.y+H*.47*c*sin(i*TAU/6+t*.28),max(0,12*sin(2*t+i)))
  }
  pic('berry',b.x,b.y,W,b.held?-b.a:b.a)
  for(let w of workers){
    const y=land(w.x)+49+w.i%2*18
    shadow(w.x,y,40,8)
    pic('worker',w.x,y-32-5*abs(sin(t*17+w.i)),67,.15*sin(t*15+w.i),t-help>=4.2)
  }
  for(const p of [girl,fox]){
    let grounded=!p.riding&&p.y>land(p.x)
    if(grounded)shadow(p.x,land(p.x)+47,p.h*.5,16)
    else if(p.riding)shadow(p.x,p.y,p.h*.24,9,.54)
    pic(p.key,p.x,p.y-p.h*.48,wFor(p.key,p.h),p.angle,p.flip)
    if(!b.held&&!journey&&!p.riding){
      const a=p.x+(p===girl?-37:44),q=p.y-p.h+9
      if(!b.air&&t-b.plucked>2&&abs(b.v)<42)dot(a,q,12);else spark(a,q,13+4*sin(3*t))
    }
  }
  const r=t-help
  shadow(captain.x,captain.y+76,84,17)
  pic('ant',captain.x,captain.y-(r<3?30:6)*abs(sin(6*t)),141,.073*sin(t*8))
  if(!journey){
    if(b.held&&!drag)dot(b.x+62,b.y-44,17)
    if(!b.held&&!girl.riding&&!drag)dot(b.x+43,b.y-61,15)
    if(!workers.length)dot(captain.x+42,captain.y-38,13)
    if(b.held&&drag?.what!=='leaf')dot(leaf.x+29,leaf.y-9,14)
    if(ready){dot(cart.x+57,cart.y-31,15);dot(river.x+23,river.y-14,15)}
  }
 }
 function arrow(x,y){
  g.save();g.translate(x+sin(t*3)*6,y)
  const q=new Path2D('M-29 -11H0V-26L32 0L0 26V11H-29Z')
  stroked(q,[[10,'#7c3c0e'],[5,'#ffe4a3']]);g.fillStyle='#ffc541';g.fill(q);g.restore()
 }
 function frame(dt){
   if(closed)return
   for(let r=dt;r>0&&!closed;r-=1/120)animate(min(r,1/120))
   if(closed)return
   g.drawImage(art('camp'),0,0,1536,864)
   tether();cast()
   for(let p of sparks)spark(p.x,p.y,max(0,11*(1-p.t/p.d)),p.col)
   if(!drag&&!journey&&(guide.asked||!girl.riding&&!fox.riding)){
     const from=[fox.x,fox.y-85]
     if(b.held&&guide.again)guide.show(t,'ant','TOCA LA FORMIGA',[captain.x,captain.y],from)
     else if(b.held)guide.show(t,'pull','ESTIRA LA CORDA',[rope.x,rope.y],from,u=>[rope.x,rope.y+100*u],[1030,90])
     else if(guide.asked)guide.show(t,'press','TOCA EL CARRET',[cart.x,cart.y],from)
     else if(!b.air&&abs(b.v)<60){
       const [x,y]=[b.x,b.y]
       guide.show(t,'cart','PORTA-LA AL CARRET',[x,y],from,u=>[x+(cart.x-x)*u,y+(cart.y-y)*u-55*sin(PI*u)])
     }
   }
 }
 return {frame,down,move,up,help:guide.ask,close(){closed=true;drag=null},status(){return {t,b,girl,fox,leaf,rope,ants:workers.length,journey}}}
}
