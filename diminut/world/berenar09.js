'use strict';
// EL BERENAR. Every biscuit is a little painting. Each diner gets the actual
// biscuit just decorated by the child. No order, score or timer.
window.berenar09=(()=>{
 const picnics=new WeakMap()
 return ({g,art,pic,dot,play,spark,state})=>{
 const guide=pistaCollita(g,spark)
 const {PI,sin,cos,min,max,hypot,abs}=Math,tau=2*PI
 const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n)),ease=f=>clamp(f)**2*(3-2*clamp(f))
 const X=768,Y=515,R=185,S=404,K=202
 const friends=['granota','lady','worker','llepa','mouse','bee','firefly']
 const spots=[250,542,901,1180],sizes=[216,206,132,232,193,186,178]
 const menu=[['potet',251,498],['petal',1145,464],['berry',1364,464],['seed0',1145,647],['leaf08',1364,647]]
 
 const plates=[],times=Array(7).fill(-10),cookies=Array(7).fill(null),crumbs=[],undo=[],redo=[]
 let t=0,choice=0,serve=null,gift=-9,wipe=-8,dirty=false,toolBlink=-4
 let dough,base,sauce,hand=null,bell=-8,first=true,after=-5,number=0,all=-20,tease=-8
 const idAt=i=>i===3||first?i:i+4
 function surface(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 function oval(c,x,y,w,h,fill,border,r=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=r;c.stroke()}
 }
 function glare(x,y,r,light='#ffdd70'){
   const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,light);a.addColorStop(1,light+'00')
   oval(g,x,y,r,r,a)
 }
 function local(x,y,a,fn){g.save();g.translate(x,y);if(a)g.rotate(a);fn();g.restore()}
 function heart(x,y,r){
   local(x,y,0,()=>{
     g.scale(r/20,r/20)
     let color=g.createLinearGradient(-7,-12,7,18);color.addColorStop(0,'#ff8380');color.addColorStop(.4,'#ff2248');color.addColorStop(1,'#b20f29')
     g.beginPath();g.moveTo(0,17);g.bezierCurveTo(-31,-3,-12,-22,0,-10);g.bezierCurveTo(13,-22,31,-3,0,17)
     g.fillStyle=color;g.fill();g.lineWidth=2;g.strokeStyle='#ffefb0';g.stroke()
     oval(g,-7,-7,4,2,'#ffddca')
   })
 }
 function confetti(x,y,w=1){
   for(let j=0;j<12;j++)crumbs.push({x,y,vx:260*w*(Math.random()-.5),vy:-129*w-130*Math.random(),at:t,d:.51+.53*Math.random()})
   if(crumbs.length>75)crumbs.splice(0,crumbs.length-75)
 }
 function drop(c,x,y,r){
   const h=c.createRadialGradient(x-r*.28,y-r*.6,0,x,y,r)
   h.addColorStop(0,'#ff9b72');h.addColorStop(.38,'#ff2333');h.addColorStop(.77,'#d30627');h.addColorStop(1,'#97051a')
   oval(c,x,y,r,.96*r,h,'#7c180a78',1.35)
   oval(c,x-r*.29,y-r*.54,.26*r,.13*r,'#fff2dc')
   oval(c,x+.32*r,y+.55*r,.16*r,.09*r,'#ffbd7577')
 }
 function dish(w){
   const r=w*.465,c=surface(w),q=c.getContext('2d')
   q.translate(w/2,w/2)
   let a=q.createLinearGradient(0,-r,0,r)
   ;['#6f3519','#c98633','#ffdd77','#ffeb94','#b66724','#824211'].forEach((v,i)=>a.addColorStop(i/5,v))
   oval(q,0,r*.04,r*.99,r*.99,'#723111')
   oval(q,0,0,r,r,a,'#964317',w*.006)
   oval(q,0,0,r*.969,r*.969,'#fff5d5','#ffeb99',.009*w)
   oval(q,0,0,r*.909,r*.909,'#f9e6be','#b56821',.004*w)
   let b=q.createRadialGradient(0,-r*.09,0,0,0,.91*r)
   b.addColorStop(0,'#fffdfa');b.addColorStop(.65,'#fff4d5');b.addColorStop(.88,'#f9d79c');b.addColorStop(1,'#cd8957')
   oval(q,0,0,.87*r,.87*r,b)
   for(let i=0;i<36;i++){q.rotate(tau/36);oval(q,0,r*.938,r*.033,r*.015,i%3?'#ac5d1d':'#b42d1f')}
   return c
 }
 function shadow(x,y,w,h,opacity=.56){
  g.save();g.translate(x,y);g.scale(w,h)
  let a=g.createRadialGradient(0,0,.25,0,0,1);a.addColorStop(0,'#411208');a.addColorStop(1,'#40200900');g.globalAlpha*=opacity
  oval(g,0,0,1,1,a);g.restore()
 }
 function snap(c){let b=surface(S);b.getContext('2d').drawImage(c,0,0);return b}
 function reset(){
   dough=snap(base);number=0;undo.length=redo.length=0;choice=0
 }
 ;(()=>{
   plates.push(dish(470),dish(215))
   const b=art('galeta');base=surface(S);let q=base.getContext('2d')
   q.drawImage(b,2,2,S-4,S-4)
   // Tiny fruit fibres, air bubbles and a hint of glistening syrup. A single
   // tile in pastry coordinates avoids noise flickering as the finger moves.
   const jam=surface(S),j=jam.getContext('2d')
   j.fillStyle='#d90e19';j.fillRect(0,0,S,S)
   let r=38761
   function next(){r=r*16807%2147483647;return r/2147483647}
   for(let i=0;i<4800;i++){
      const x=next()*S,y=next()*S,h=next()*5.5+.4
      oval(j,x,y,h*1.35,h,['#a4022050','#dc260060','#ff401a55','#87011b38','#ff865933'][i%5])
      if(i%11===5){
        oval(j,x,y,2.4,1.35,'#9b0119');oval(j,x,y-1,1.8,.85,'#ffc251c7')
      }else if(i%16===0)oval(j,x,y-2,3.8,1.5,'#fff2e099')
   }
   sauce=q.createPattern(jam,'repeat')
   reset()
   // Carry the current biscuit between rooms for the duration of this visit.
   const m=picnics.get(state)
   if(m){
      first=m.first;dirty=m.dirty;choice=m.choice;dough=m.dough;number=m.number
      m.cookies.forEach((v,i)=>cookies[i]=v)
      undo.push(...m.undo);redo.push(...m.redo)
   }
 })()
 function remember(){
   if(undo.length>=10)undo.shift()
   undo.push({image:snap(dough),number})
   redo.length=0
 }
 function restore(from,to){
   if(!from.length)return
   to.push({image:dough,number});const old=from.pop()
   dough=old.image;number=old.number;play(1,.17,.48,'pop')
 }
 function decorate(c,key,x,y,w,a){
   c.save();c.translate(x,y);c.rotate(a)
   const f=art(key),h=w*f.height/f.width
   c.shadowColor='#600f008e';c.shadowBlur=4;c.shadowOffsetY=3
   c.drawImage(f,-w/2,-h/2,w,h);c.restore()
 }
 // All brush strokes are composed against a texture at the biscuit's own resolution.
 function paint(gesture){
   const pts=gesture.pts
   if(!pts.length)return
   const c=dough.getContext('2d')
   c.save();c.clearRect(0,0,S,S);c.drawImage(gesture.before,0,0)
   c.translate(K-X,K-Y)
   c.beginPath();c.arc(X,Y,R-8,0,tau);c.clip()
   if(gesture.k===0){
    c.lineJoin=c.lineCap='round'
    for(const [w,dy,col] of [[47,3,'#7c110886'],[45,1,'#a20c13eb'],[41,0,'#da0c23eb'],[37,-2,sauce],[5,-15,'#ffb16b65']]){
      c.beginPath();c.moveTo(pts[0].x,pts[0].y+dy)
      for(let j=1;j<pts.length;j++)c.lineTo(pts[j].x,pts[j].y+dy)
      c.lineTo(pts.at(-1).x+.1,pts.at(-1).y+dy);c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    const p=pts.at(-1)
    if(pts.length<3){
       oval(c,p.x,p.y,28,25,sauce,'#a304116e',2)
       oval(c,p.x-7,p.y-10,9,3,'#ffe5cfaa')
    }
    for(let i=0;i<pts.length;i+=4){
      const o=pts[i],xx=o.x+13*sin(i*85),yy=o.y+11*cos(i*7)
      oval(c,xx,yy,2.4,1.3,i%8?'#ffd176b5':'#92082677')
      if(i%16===0)oval(c,xx+9,yy-6,4,1.8,'#ffeff3b9')
    }
   }else{
    const k=gesture.k
    pts.forEach((v,i)=>{
      const w=[0,51,53,27,42][k],a=(i+gesture.n)*2.39996
      if(k===3){
        for(let j=-1;j<2;j++)decorate(c,'seed0',v.x+j*16,v.y+abs(j)*11,19,j*.66+a*.1)
      }else decorate(c,menu[k][0],v.x,v.y,w,k===2?.32*sin(a):a)
    })
   }
   c.restore()
 }
 function addPoint(h,x,y){
   const d=hypot(x-X,y-Y),last=h.pts.at(-1)
   if(d>R+13)return
   if(!h.pts.length){
     remember();h.before=undo.at(-1).image;h.n=number++
     play(h.k,.22,.52,'pop')
   }
   const v=min(1,(h.k===0?161:148)/max(1,d))
   x=X+(x-X)*v;y=Y+(y-Y)*v
   if(last&&hypot(last.x-x,last.y-y)<(h.k?56:4))return
   if(h.pts.length>480||h.k&&h.pts.length>66)return
   h.pts.push({x,y});paint(h)
 }
 function deliver(i){
   if(serve)return
   const id=idAt(i)
   const image=dough
   serve={i,id,at:t,image,friend:false}
   gift=t;play(i,.28,.7,'pea');reset()
 }
 function advance(dt){
   t+=dt
   if(serve){
     const n=serve,age=t-n.at
     if(!n.friend&&age>.53){
       n.friend=true
       const c=surface(212),q=c.getContext('2d');q.drawImage(n.image,0,0,212,212)
       cookies[n.id]=c;times[n.id]=t;confetti(spots[n.i],266,1.15)
       if(n.id===3){dirty=true;tease=t}
       play(n.i,.51,.78,n.id===3?'fox':'win')
       if(cookies.every(Boolean)&&all<0)all=t
     }
     if(age>.57)serve=null
   }
   for(let i=crumbs.length-1;i>=0;i--){
      const p=crumbs[i];p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*421
      if(t-p.at>p.d)crumbs.splice(i,1)
   }
 }
 function guest(i){
   const x=spots[i],id=idAt(i),key=friends[id],size=sizes[id],f=art(key)
   const age=t-times[id],s=clamp((t-bell)/.78),slide=i===3?0:1-ease(s)
   const phase=sin(i*4.12+t*2.6),flutter=sin(i*2.04+13*t),p=clamp(age/1.76)
   const fed=age<1.76,cheer=clamp((t-all)/2),isFox=id===3,fly=id===5||id===6
   const jump=sin(PI*p)*(id===0?67:26)*(.76+.24*flutter)
   let dy=2*phase-jump-abs(sin(t*11))*28*sin(PI*cheer)
   if(fly)dy-=16+10*phase
   if(id===2)dy+=15*sin(PI*p)*sin(21*p)
   const tilt=.023*phase+(id===2?.22:.11)*sin(PI*p)*sin(4*PI*p)
   const w=min(size,(isFox?253:198)*f.width/f.height),h=w*f.height/f.width
   const y=336-h*.5+dy
   shadow(x,331,id===2?84:120,17,.47)
   g.save();g.globalAlpha=1-slide
   g.translate((i-1)*78*slide,18*slide)
   pic(key,x+(isFox?39:0),y,w,tilt,id===1||id===6)
   // Each little place setting belongs to its guest, even after changing tables.
   if(id===0&&fed){
    const u=clamp(age/1.17),length=sin(PI*u)**.7
    const a=x+.3*w,b=y-.145*h,end=a+125*length
    g.lineCap='round'
    for(const [width,col] of [[15,'#8e3031'],[11,'#ff7899'],[4,'#ffb1b8']]){
       g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+49*length,b+20*length,end,b-59*length);g.stroke()
    }
    if(u<.94)drop(g,u<.5?a+125:end,u<.5?b-95+72*u:b-59*length,14)
   }
   if(id===1&&fed){
     const dx=12*sin(age*21)
     local(x+w*.34+dx,y+h*.126+7*cos(age*22),-.37+.25*phase,()=>{
       const f=g.createLinearGradient(-22,-16,15,20);f.addColorStop(0,'#fffef7');f.addColorStop(1,'#e1c592')
       g.beginPath();g.roundRect(-26,-22,52,44,8);g.fillStyle=f;g.fill();g.lineWidth=2;g.strokeStyle='#b17741';g.stroke()
       g.beginPath();g.moveTo(-14,-18);g.lineTo(-14,18);g.lineTo(16,18);g.strokeStyle='#d75944';g.stroke()
     })
     spark(x+w*.38+21,y-20,13*sin(PI*p))
   }
   if(isFox){
     const nx=x+39-w*.20,ny=y-.145*h
     if(dirty){
       const a=clamp((t-tease)/.28)
       const f=sin(a*PI/2)
       if(f>0){
        drop(g,nx,ny,17*f);drop(g,nx+21,ny+6,10*f);drop(g,nx-19,ny+11,8*f)
       }
       if(t-tease>.6){spark(nx+19,ny-19,9+4*sin(5*t));dot(nx+44,ny+29,11)}
     }
     if(t-wipe<.76)for(let a=-1;a<=1;a++)spark(nx+50*a,ny-23-(t-wipe)*64,22*sin(PI*(t-wipe)/.76))
   }
   const ready=cookies[id],cx=x+(id===2?51:0)
   if(ready){
     let a=id===2?clamp(age/2.5):1
     const lift=sin(PI*a)**.72
     if(id===2&&a<1){
       const z=clamp((a-.13)/.16),height=lift*225*(.86+.14*sin(a*22))
       const size=123+51*lift,tx=cx+(43-111*z)*lift
       pic(ready,tx,310-height,size,sin(a*23)*.23)
     }else{
       shadow(cx,366,66,14,.32);pic(ready,cx,325+2*phase,105,.023*phase)
     }
   }
   if(fed)heart(x-74,178-62*p,23*sin(p*PI)**.46)
   if(id===6&&fed)glare(x-34,y+19,32+26*abs(flutter),'#fcf79f')
   if(id===5&&fed)for(let j=0;j<8;j++)spark(x+92*cos(t*4+j*.79),y+77*sin(t*4+j*.79),9*abs(flutter))
   if(id===4&&fed)for(let j=1;j<4;j++)pic('seed0',x+62+24*j,280-sin(PI*clamp(p*2.3-.35*j))*104,13,p*12)
   if(!(isFox&&dirty)&&!fed)dot(x+(i%2===0?-1:1)*(.49*w+6),210,12)
   g.restore()
 }
 function invite(){
    g.save();g.fillStyle='#55271b';g.fillRect(1415,0,12,145)
    for(let i=0;i<15;i++){
      local(1421,10*i,-.41,()=>oval(g,0,0,8,7,'#e4ad55','#7e4420',2))
    }
    g.restore()
    local(1421,115,.28*sin(23*t)*clamp(1.05-t+bell)+.057*sin(2*t),()=>{
       let f=art('bell09')
       if(f)pic(f,0,85,114)
       else {pic('cap2',0,80,138);oval(g,0,116,14,14,'#ffb937')}
       dot(57,106,12)
    })
 }
 function tools(){
   for(let j=0;j<5;j++){
     const [item,x,y]=menu[j],selected=choice===j
     const w=selected?208:191,b=selected?sin(PI*clamp((t-toolBlink)/.5)):0
     if(selected){
       glare(x,y,j?151:200)
       for(let i=0;i<5;i++){
         const a=i/5*tau+t*.55
         spark(x+(j?106:143)*cos(a),y+(j?83:123)*sin(a),8+4*sin(4*t+i))
       }
     }
     if(j===0){
       shadow(x,y+100,176,35)
       const f=art(item)
       const w=min(265,248*f.width/f.height)+9*b
       pic(item,x,y,w,.024*b)
       pic('cullera',395,509,169,.055*sin(t*3)*Number(selected))
       if(!selected||!number)dot(x-89,y-44)
       continue
     }
     shadow(x,y+27,w*.58,w*.36)
     g.save();g.translate(x,y);g.scale(1,.79)
     pic(plates[1],0,0,w)
     g.restore()
     const scale=1+b*.16
     if(j===1)for(let k=0;k<5;k++){
       let a=k*tau/5
       pic(item,x+37*sin(a),y-37*cos(a),61*scale,a-.7)
     }
     if(j===2)for(let [u,v,a] of [[-29,-12,-.33],[24,-14,.2],[0,20,.16]])pic(item,x+u,y+v,63*scale,a)
     if(j===3)for(let k=0;k<8;k++){
       const a=2.4*k,r=k**.5*20
       pic(item,x+r*cos(a),y+.69*r*sin(a),31*scale,a)
     }
     if(j===4)for(let j of [-1,0,1])pic(item,x+23*j,y,76*scale,-.64+j*.77)
     if(!selected)dot(x+66,y-41,10)
   }
   for(let i of [0,1]){
     const running=i?redo.length:undo.length
     g.save();g.globalAlpha=running?1:.46
     local(164+145*i,692,0,()=>{
       const h=g.createLinearGradient(0,-51,0,51);h.addColorStop(0,'#84552e');h.addColorStop(1,'#44190f')
       oval(g,0,0,50,50,h,'#ffe9a7',4)
       if(i)g.scale(-1,1)
       g.strokeStyle=g.fillStyle='#ffefc1';g.lineCap='round';g.lineWidth=7
       g.beginPath();g.moveTo(-16,-11);g.bezierCurveTo(25,-21,31,20,5,21);g.stroke()
       g.beginPath();g.moveTo(-26,-13);g.lineTo(-5,-28);g.lineTo(-4,1);g.closePath();g.fill()
     });g.restore()
   }
 }
 function frame(dt){
   advance(dt)
   const kitchen=art('festa'),h=kitchen.height,w=kitchen.width
   g.drawImage(kitchen,0,h*.21,w,h*.365,0,0,1536,303)
   g.drawImage(kitchen,0,h*.575,w,h*.425,0,303,1536,561)
   invite()
   shadow(X,Y+103,241,140)
   pic(plates[0],X,Y,470)
   const appear=ease((t-gift-.11)/.34)
   if(appear>0)pic(dough,X,Y+8*(1-appear),S*(.83+.17*appear),-.14*(1-appear))
   if(!hand&&!number&&!serve&&!dirty&&!guide.asked&&t-after<3.7){
     dot(X+111,Y-103,14)
     for(let i=0;i<4;i++){
       let u=(t*.42+i*.061)%1
       if(u>.57)continue
       u/=.57;spark(363+265*u,488-38*sin(u*PI),sin(PI*u)*11)
     }
   }
   for(let i=0;i<4;i++)guest(i)
   tools()
   if(serve){
      const f=clamp((t-serve.at)/.54)
      pic(serve.image,X+(spots[serve.i]-X)*ease(f),Y+(303-Y)*f-96*sin(f*PI),S-(S-110)*ease(f),sin(PI*f)*.18)
   }
   if(hand?.type==='brush'&&!hand.pts.length){
     if(hand.k)pic(menu[hand.k][0],hand.x,hand.y-35,65,.2)
     else drop(g,hand.x,hand.y-20,21)
   }
   if(!hand&&number&&!dirty&&!guide.asked&&t-after>1.3&&t-after<3.7){
     const n=(t-after-1.3)/2.4
     const i=spots.findIndex((x,j)=>!cookies[idAt(j)]),u=n%1
     if(i>=0&&u<.5){
       const f=u*2
       heart(X+(spots[i]-X)*f,Y-131-164*f-29*sin(PI*f),17*sin(PI*f))
     }
   }
   for(let p of crumbs)spark(p.x,p.y,11*clamp((1-(t-p.at)/p.d)*2))
   if(t-all<2.8)for(let j=0;j<16;j++){
     const f=clamp((t-all-j*.07)/1.53)
     heart(175+j*78+26*sin(t*3+j),356-290*f,21*sin(PI*f))
   }
   if(!serve&&!hand){
      const from=[1178,188],next=spots.findIndex((x,i)=>!cookies[idAt(i)])
      if(dirty)guide.show(t,'nose','NETEJA EL MORRO',[1178,174],null,u=>[1178+54*sin(4*PI*u),174+13*sin(2*PI*u)])
      else if(next<0&&cookies.some(v=>!v))guide.show(t,'bell','TOCA LA CAMPANA',[1422,204],from)
      else if(!number&&guide.again)guide.show(t,'berry','TOCA LA MADUIXA',[1364,464],from)
      else if(!number&&(next>=0||guide.asked))guide.show(t,'paint','DECORA LA GALETA',[287,480],from,u=>[287+480*u,480+36*u-44*sin(PI*u)])
      else if(number)guide.show(t,'give','TOCA UN AMIC',[spots[next<0?3:next],223],[764,458])
   }
 }
 function target(x,y){
   if(y<90||y>329)return -1
   return spots.findIndex((u,i)=>abs(u-x)<(i===3?149:137))
 }
 function ingredient(x,y){
   if(x>88&&x<477&&y>351&&y<624)return 0
   return menu.findIndex(([,u,v],k)=>k&&abs(x-u)<106&&abs(y-v)<88)
 }
 function down(x,y){
   if(serve||hand)return
   if(hypot(x-1423,y-199)<96){hand={type:'bell'};return}
   if(y>630&&y<753&&x>97&&x<376){hand={type:'undo',redo:x>236};return}
   const i=target(x,y)
   if(i>=0){hand={type:'give',i,x,y};return}
   const k=ingredient(x,y)
   if(k!==-1){
     choice=k;toolBlink=t;play(k,.22,.46)
     hand={type:'brush',source:true,x,y,k,pts:[]}
   }else if(hypot(x-X,y-Y)<R+20){
     hand={type:'brush',x,y,k:choice,pts:[]}
     addPoint(hand,x,y)
   }else guide.miss(t)
 }
 function move(x,y){
   if(!hand)return
   const h=hand
   if(h.type==='brush'){
     if(!h.source||!h.k)addPoint(h,x,y)
     h.x=x;h.y=y
   }else if(h.type==='give'&&h.i===3&&dirty&&hypot(h.x-x,h.y-y)>19&&target(x,y)===3){
     wipe=t;dirty=false;h.clean=true;play(4,.25,.6,'pop')
   }
 }
 function up(x,y,cancel=false){
   if(!hand)return
   guide.reset(t)
   if(!cancel)move(x,y)
   const h=hand;hand=null
   if(cancel){
     if(h.pts?.length){const old=undo.pop();dough=old.image;number=old.number}
     return
   }
   if(h.type==='bell'&&hypot(x-1423,y-199)<110){
     bell=t;first=!first;play(4,.82,.87,'win');confetti(1424,191,.73);return
   }
   if(h.type==='undo'&&y>616&&x<405){
     if(h.redo)restore(redo,undo);else restore(undo,redo)
     return
   }
   if(h.type==='give'){
      if(h.i!==target(x,y)||h.clean)return
      if(h.i===3)guide.ask()
      if(h.i===3&&dirty&&!number){dirty=false;wipe=t;play(4,.29,.69,'pop');return}
      if(h.i===3&&!number&&cookies[3]){dirty=true;tease=t;play(3,.23,.69,'fox');return}
      deliver(h.i);return
   }
   if(h.type==='brush'){
     if(h.source&&h.k===0&&target(x,y)===3&&!h.pts.length){
       dirty=true;tease=t;play(3,.27,.54,'fox');return
     }
     if(h.source&&h.k)addPoint(h,x,y)
     if(h.source&&ingredient(x,y)===h.k&&!h.pts.length){
       const r=number?91+42*sin(4*number):0,a=2.4*number
       addPoint(h,X+r*cos(a),Y+r*sin(a))
     }
     after=t
   }
 }
 return {frame,down,move,up,help:guide.ask,close(){
   if(state){
     if(serve&&!serve.friend){cookies[serve.id]=serve.image;if(serve.id===3)dirty=true}
     picnics.set(state,{first,dirty,choice,dough,number,cookies,undo:undo.slice(-4),redo:redo.slice(-4)})
   }
   hand=serve=null;crumbs.length=undo.length=redo.length=0
 }, 
   status:()=>({number,dirty,first,choice,serving:!!serve,undo:undo.length,redo:redo.length,fed:cookies.map(Boolean),t})}
}
})()
