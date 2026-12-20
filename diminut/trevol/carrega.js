/* La collita viatgera. Els seients són dels passatgers.
   Es desa cada moviment abans de la primera espurna. */
const mercaderies=(()=>{
 const link=parent.parent.enllac,art=link.art
 let paused=false,trip=null,fire=null,boxes=[],home=[],aboard=[],markets={}
 function sync(){
   const data=link.state();boxes=data.boxes;markets=data.delivered
   home=boxes.filter(o=>o.place==='ready');aboard=boxes.filter(o=>o.place==='aboard')
 }
 sync();window.addEventListener('storage',sync)
 const show=()=>!secret12.open&&!secret12.request&&!selecting&&!bag8&&!fork&&!page8&&!late8&&!incident.wait&&magic10.bye<0
 const mix=(x,y,k)=>x+(y-x)*k
 const rack=(j,n)=>670+(j-(n-1)*.5)*Math.min(127,510/n)
 function picture(key,x,y,w,a=0){
   const f=art(key),h=w*f.height/f.width
   local(x,y,1,()=>g.drawImage(f,-w/2,-h/2,w,h),a)
 }
 function focus(x,y){
   g.save();g.shadowColor='#ffbf33';g.shadowBlur=14
   oval(x,y,19,19,'#fffae4','#fff4c9',5)
   oval(x,y,16,16,'white','#301932',5)
   g.restore();oval(x,y,24+sin(4*t)*3,24+sin(4*t)*3,null,'#fff6bcbd',2.4)
 }
 function arrow(x,y,right){
   local(x+sin(t*5)*9,y,.9,()=>{if(!right)g.scale(-1,1);path('M-34 -11H0V-29L36 0L0 29V11H-34Z','#ffeb94','#622908',6)})
 }
 const main=[null,4,3,2],badges=['','sail','violet','pod08']
 const earned=()=>at>0&&link.has(at,main[at])
 const strawberries=()=>(at===3&&link.has(3,1)||at===2&&link.has(2,0))
 function visit(which=at){
   if(paused||!(which>=4?strawberries():earned()))return
   paused=true
   if(bus){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(0,ctx.currentTime,.018)}
   const who=frameElement;who.inert=true
   parent.parent.escena08.open(which,quiet=>{
     who.inert=false;paused=false;sync()
     muted=parent.bridge.mute10=quiet
     $('sound').textContent=muted?'×♫':'♫'
     if(bus)bus.gain.setTargetAtTime(muted?0:.45,ctx.currentTime,.04)
     last=performance.now();wake=1.5;window.focus()
   })
 }
 function cheer(k){
   wake=1.6
   note(550,.32,.13,false,825);note(k===3?1108:830,.67,.085,false,k===3?1175:990)
   fire={start:t,k,at}
 }
 function stall(){
   const gift=markets[at],fresh=at===0&&home.length
   if(!fresh&&!gift&&!(at>0&&aboard.length)&&!(trip&&trip.at===at))return
   g.save()
   // Un andana contigua al vagó, amb taulell de fusta i reblons.
   const planks=g.createLinearGradient(0,456,0,509)
   ;['#fde79f','#be6932','#78421a','#47210c'].forEach((v,i)=>planks.addColorStop(i/3,v))
   g.save();g.shadowColor='#210d0ad9';g.shadowBlur=14;g.shadowOffsetY=7
   panel(35,453,337,51,17,planks);g.restore()
   beam(49,477,360,477,3,'#562207')
   for(const x of [54,351])oval(x,487,6,6,'#ffd262','#66310b',2)
   oval(189,461,147,10,'#2e130e6e')
   g.shadowColor='#361901ad';g.shadowOffsetY=5;g.shadowBlur=8
   picture('stall',192,333,315)
   const filled=gift&&!(trip?.out&&at===trip.at)
   if(filled){
     for(let i=0;i<5;i++){
       let x=91+i*46,y=251+14*sin(i*.88)
       picture('flower'+gift.kind,x,y,i%2?38:51,.24*sin(t*3+i))
     }
     picture('box'+gift.kind,187,322,115)
   }
   if(fresh){
     picture('box'+home[0].kind,187,321+sin(t*3)*3,124)
   }
   g.restore()
   const happy=fire&&at===fire.at&&t-fire.start<2.9
   picture('ant',99,428-(happy?30*abs(sin(t*7)):4*sin(t*4)),144,.06*sin(t*6))
   if(fresh){
     focus(232,297);arrow(321,277,true)
     for(let i=1;i<home.length;i++)picture('flower'+home[i].kind,153+i*36,437,45,.22*sin(t*4+i))
   }else if(at>0&&aboard.length)arrow(332,287,false)
   if(strawberries()&&filled&&!trip&&!locked()){
     g.save()
     const both=earned()
     for(const [x,kind,sz] of (both?[[126,at===2?"flower0":"flower1",80],[243,at===2?badges[2]:"pod08",104]]:[[188,at===2?"flower0":"flower1",96]])){
       oval(x,321,58,50,'#552816ed','#ffdf89',4)
       picture(kind,x,324+4*sin(3*t),sz,.075*sin(t*4))
       focus(x+39,286)
     }
     g.restore()
     if(![1,2].includes(gift.kind)&&!happy)glimmer7(94,396,1+.3*sin(4*t))
   }else if(earned()&&filled&&!trip&&!locked()){
     picture(badges[at],174,314+5*sin(3*t),at===3?121:95,.08*sin(4*t))
     focus(236,294)
     if(gift.kind!==main[at]&&!happy)glimmer7(94,396,1+.3*sin(4*t))
   }else if(gift&&filled&&!aboard.length&&!happy)glimmer7(233,306,.8+.32*sin(t*4))
 }
 function crates(){
   const n=aboard.length
   if(!n)return
   const gap=Math.min(127,510/n),w=n*gap+24
   for(const x of [670-w*.5+14,670+w*.5-14]){
     beam(x,129,x,249,10,'#592b12');beam(x,129,x,249,6,'#f1ae50')
     for(let j=135;j<241;j+=10)beam(x-3,j,x+3,j+4,2.4,'#a25427')
     oval(x,128,8,8,'#ffde87','#713912',3)
   }
   panel(670-w*.5,246,w,19,9,'#874319')
   for(let j=0;j<n;j++){
     let b=aboard[j],x=rack(j,n)
     if(trip&&!trip.out&&trip.id===b.id&&trip.at===at)continue
     picture('box'+b.kind,x,246-gap*.38+2*sin(4*t+j),gap*.95)
     if(at>0&&!flight&&!trip)focus(x+gap*.32,171)
   }
 }
 // Cada estació aprofita la collita d'una altra manera. Els tres invents
 // principals queden disponibles encara que més tard hi arribi una altra caixa.
 function showGift(k,u){
   if(main[at]===k)return
   const x=304+110*sin(u*pi),y=227+18*sin(5*pi*u),b=sin(2*pi*u),v=abs(sin(pi*u*3)),z=sin(pi*u)
   g.save()
   g.globalAlpha=cl(u*8)*cl((1-u)*7)
   g.shadowColor='#43200b88';g.shadowBlur=7;g.shadowOffsetY=4
   if(at===1){
     if(k===0){
       for(let j=0;j<3;j++){
         const X=215+299*u-j*74,Y=185+j*29+12*sin(14*u+j)
         picture('seed0',X,Y,43,-1.23)
         beam(X,Y-2,X,Y-48,3,'#86441e')
         picture('leaf08',X+9,Y-36,47,1.3+.14*b)
       }
     }else if(k===1){
       const Y=358-201*z
       if(u<.27||u>.74)picture('splash',x,Y+53,124,b)
       picture('fish',x,Y,166,-.61*b)
       picture('flower1',x-73,Y-38-v*44,58,.28*b)
     }else if(k===2){
       const X=225+203*u,Y=210+11*sin(u*pi*5)
       picture('lady',X,Y-29,83,.12*b)
       picture('pod08',X,Y+12,177,.09*b)
       beam(X+57,Y-47,X+62+26*b,Y+69,6,'#7d4725')
       picture('leaf08',X+62+26*b,Y+60,45,.4*b)
       if(v>.7)picture('splash',X+73,Y+73,54)
     }else{
       picture('flower3',x,y,136,b*.5)
       for(let j=0;j<3;j++)picture('splash',x-58+j*66,y+84+22*sin(14*u+j),47,.42*j)
       glimmer7(x,y+59,1.1+v)
     }
   }else if(at===2){
     function light(X,Y,r){
       const l=g.createRadialGradient(X,Y,0,X,Y,r)
       l.addColorStop(0,'#fffeca');l.addColorStop(1,'#ffb93800');oval(X,Y,r,r,l)
     }
     if(k===0){
       const a=pi*3*u,X=x+63*sin(a),Y=y-63*Math.cos(a)
       picture('flower0',x,y,177,a);light(X,Y,77);picture('firefly',X,Y,71,-.2*b)
     }else if(k===1){
       picture('flower1',x,y+22,125,.2*b)
       const X=x+110*b,Y=y-50-47*z
       light(X,Y,68);picture('bee',X,Y,92,.42*b)
       for(let j=1;j<5;j++)glimmer7(x+98*sin(2*pi*u-.25*j),Y+13*j,.99-.13*j)
     }else if(k===2){
       for(let j=-1;j<2;j++){
         const X=x+73*j,Y=277-140*abs(sin(9*u+.72*j))
         light(X,Y,81);picture('pea',X,Y,64)
       }
     }else{
       const a=.27*b
       beam(x,y-112,x,y-43,4,'#a04717')
       picture('petal',x,y+13,148,a);light(x,y+32,135+19*v)
       picture('firefly',x+28*b,y+37,87,-a)
     }
   }else if(at===3){
     if(k===0){
       picture('idea',x,287,156)
       for(let j=-1;j<2;j++)picture('seed0',x+45*j,261-148*abs(sin(7*u+.64*j)),43,5*u+j)
     }else if(k===1){
       picture('flower1',x,y-8-79*v,90,.32*b)
       picture('pot08',x,y+55,160)
       picture('lady',x-86,y+16,83,-.2*b)
       for(let i=0;i<5;i++)oval(x+41*sin(4*i+u),y-23*i+38-20*v,6,6,'#fa476f','#fff7bf')
     }else if(k===3){
       picture('violet',x,y-55,125,.35*b)
       picture('cap2',x,309,167,.13*b)
       picture('lady',x+52*b,243-36*v,88,.19*b)
       glimmer7(x+54,y-43,.8+.7*v)
     }else{
       const Y=146+161*u,X=x+40*b
       for(let j of [-1,1])beam(X+j*13,Y+79,X+j*65,Y+6,3,'#70411b')
       picture('lady',X,Y+87,89,.35*b)
       picture('petal',X,Y,163,.18*b)
     }
   }
   g.restore()
 }
 function flowers(){
   if(!fire||at!==fire.at)return
   const u=cl((t-fire.start)/3.2)
   if(u===1){fire=null;return}
   g.save()
   for(let i=0;i<15;i++){
     let v=cl((u-i*.014)/.79),x=178+v*(194+(i%6)*233),y=332+v*(94+(i%5)*61)-sin(pi*v)*(185+38*(i%4))
     g.globalAlpha=cl(v*8)*cl((1-v)*4)
     if(i%3===0)glimmer7(x,y,1.3)
     else picture('flower'+fire.k,x,y,(i%2?52:39)*(1-.3*v),v*(i%2?-6:6))
   }
   g.restore()
   showGift(fire.k,u)
 }
 function animate(){
   if(!trip)return
   const u=cl((t-trip.start)/1.07),v=u*u*(3-2*u),w=trip.out?1-v:v
   const x=mix(187,trip.x,w),y=mix(322,203,w)-132*sin(pi*v)
   for(let j=1;j<=6;j++)glimmer7(x+(trip.out?1:-1)*j*12,y+sin(t*6+j)*13,.81-j*.096)
   picture('box'+trip.kind,x,y,mix(124,trip.w,w),sin(pi*2*v)*.17)
   if(u>=1){
     const a=trip;trip=null
     if(a.out)cheer(a.kind)
     else{note(350,.25,.16,false,680);wake=1.2}
   }
 }
 function side(){
   if(!aboard.length)return
   const n=Math.min(3,aboard.length)
   for(let i=0;i<n;i++)picture('box'+aboard[i].kind,121+(i-(n-1)*.5)*65,552+2*sin(phase),n===1?101:75)
 }
 function draw(){
   if(trip&&(at!==trip.at||!peek||!show()))trip=null
   if(!show())return
   if(aboard.length){
     picture('box'+aboard[0].kind,1576,68+sin(t*4)*2,109)
     if(aboard.length>1)for(let i=1;i<aboard.length;i++)picture('flower'+aboard[i].kind,1606-i*22,105,32)
   }
   if(!peek)return
   crates()
   if(at>=0)stall()
   animate();flowers()
   if(at===0&&aboard.length&&!home.length&&!trip&&!flight&&inside){
     let a=t%4
     if(a<2.1){g.save();g.globalAlpha*=sin(pi*a/2.1);arrow(270,630,true);g.restore()}
   }
 }
 function tap(x,y){
   if(!show()||!peek||at<0)return false
   const onStand=x>=30&&x<=356&&y>178&&y<=482
   let j=aboard.findIndex((o,i)=>Math.abs(x-rack(i,aboard.length))<=Math.min(64,254/aboard.length)&&y>=119&&y<=268)
   const load=onStand&&at===0&&home.length>0,unload=at>0&&j>=0
   if(!load&&!unload){
     if(onStand&&at>0&&markets[at]){
       if(!locked()&&!trip){if(strawberries()&&!(x<149&&y>371)){
         visit(earned()&&x>185?at:at===2?5:4)
       }else if(!strawberries()&&earned()&&!(x<149&&y>351&&markets[at].kind!==main[at]))visit()
       else cheer(markets[at].kind)}
       return true
     }
     return !!(onStand&&trip||j>=0)
   }
   if(trip||locked())return true
   const b=load?home[0]:aboard[j],n=aboard.length+(load?1:0)
   if(load)j=n-1
   const success=load?link.load(b.id):link.deliver(b.id,at)
   sync()
   if(success){
     const size=Math.min(127,510/n)
     trip={id:b.id,kind:b.kind,at,start:t,out:!load,x:rack(j,n),w:size*.95}
     note(410,.24,.14,false,716);wake=1.22
   }
   return true
 }
 return {draw,side,tap,get paused(){return paused}}
})()

;(()=>{
const tr=parent.parent.trip13;if(!tr?.train)return
const tag=document.createElement('button')
tag.style.cssText='position:fixed;left:36%;top:13%;width:26%;height:10%;font:900 1.53vw system-ui;color:#fff4d1;background:#52203cf5;border:.25vw solid #ffc968;border-radius:4vw;display:flex;align-items:center;justify-content:center;gap:1vw;z-index:500;touch-action:manipulation'
document.body.append(tag)
const names=['MARIETA','RATOLÍ','CUCA DE LLUM','ERIÇÓ'],ids=[5,6,8,4],icons=['lady','ratoli','firefly','eri'],codes=[0,1,5,7]
let last='',id,station,stop=-1
function update(){
 if(!tag.isConnected)return
 try{
 station=at;id=ids[station]
 const visible=peek&&station>=0&&!fork&&!incident.wait&&!secret12.open&&!selecting&&!locked()
 tag.style.display=visible?'flex':'none'
 if(station!==stop&&visible){
 stop=station
 let code=codes[station]
 if(!tr.guests.includes(id)&&!seats.some(o=>o?.id===code)&&seats.includes(null)){
 for(let i=0;i<queue.length;i++)if(queue[i]?.id===code)queue[i]=null
 queue[station]={id:code,to:station?0:3}
 }}
 if(station<0)stop=-1
 if(visible&&seats.some(o=>o?.id===codes[station])&&!tr.guests.includes(id))tr.guests.push(id)
 let label=tr.guests.includes(id)||!seats.includes(null)?'TORNAM A LA FESTA':names[station]+' +'
 if(visible&&last!==label){last=label;let img=new Image();img.src=parent.parent.enllac.art(icons[station]).toDataURL();img.style.height='95%';tag.replaceChildren(img,document.createTextNode(label))}
 }catch{}
 requestAnimationFrame(update)
}
tag.onclick=()=>{if(at!==station||!peek||locked())return
 if(tr.guests.includes(id)||!seats.includes(null)){parent.bridge.exit();return}
 if(at===0)duo=[];queue[at]={id:codes[at],to:at?0:3};board()
 /* The update loop records the guest after the seat is occupied. */}
requestAnimationFrame(update)
})()
