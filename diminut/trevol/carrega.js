/* La collita viatgera. Els seients són dels passatgers.
   Es desa cada moviment abans de la primera espurna. */
const mercaderies=(()=>{
 const link=parent.parent.enllac,art=link.art
 // Durant la recollida d'amics la plaça ja és oberta. Reservam les
 // mercaderies i els tallers per al viatge normal, sense tocar el desat.
 const tour=!!parent.parent.trip13?.train
 const stationOf=[2,3,3,2,1]
 const destination=i=>!tour&&aboard.some(b=>stationOf[b.kind]===i)
 let address=null,seenWorkshop=false
 let paused=false,trip=null,fire=null,boxes=[],home=[],aboard=[],markets={},preferFriend=false
 function sync(){
   const data=link.state();boxes=data.boxes;markets=data.delivered
   home=boxes.filter(o=>o.place==='ready');aboard=boxes.filter(o=>o.place==='aboard')
 }
 sync();window.addEventListener('storage',sync)
 const show=()=>!tour&&!secret12.open&&!secret12.request&&!selecting&&!bag8&&!fork&&!page8&&!late8&&!incident.wait&&magic10.bye<0
 const mix=(x,y,k)=>x+(y-x)*k
 const slot=110,rack=j=>456+j*slot,rackY=173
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
 async function visit(which=at){
   if(tour||paused||!(which>=4?strawberries():earned()))return
   paused=true;seenWorkshop=true
   if(bus){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(0,ctx.currentTime,.018)}
   const who=frameElement;who.inert=true
   let restored=false
   function resumeTrip(quiet){
     if(restored)return
     restored=true;who.inert=false;paused=false;sync()
     muted=parent.bridge.mute10=quiet
     $('sound').textContent=muted?'×♫':'♫'
     if(bus)bus.gain.setTargetAtTime(muted?0:.45,ctx.currentTime,.04)
     last=performance.now();wake=1.5;window.focus()
   }
   try{
     if(!await parent.parent.escena08.open(which,resumeTrip))resumeTrip(muted)
   }catch(error){resumeTrip(muted);console.warn(error)}
 }
 function cheer(k){
   seenWorkshop=false;wake=1.6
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
     if(cue()&&guiaTren.allows('load')){focus(232,297);arrow(321,277,true)}
     else oval(232,297,14,14,'white','#301932',5)
     for(let i=1;i<home.length;i++)picture('flower'+home[i].kind,153+i*36,437,45,.22*sin(t*4+i))
   }else if(at>0&&cue()&&guiaTren.allows('deliver'))arrow(332,287,false)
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
   if(!n||!show()||!peek)return
   const w=n*slot+24,left=rack(0)-slot/2-12,preferred=guiaTren.allows('deliver')?cue()?.[1]:null
   for(const x of [left+14,left+w-14]){
     beam(x,129,x,211,10,'#592b12');beam(x,129,x,211,6,'#f1ae50')
     for(let j=135;j<205;j+=10)beam(x-3,j,x+3,j+4,2.4,'#a25427')
     oval(x,128,8,8,'#ffde87','#713912',3)
   }
   panel(left,212,w,14,7,'#874319')
   for(let j=0;j<n;j++){
     let b=aboard[j],x=rack(j)
     if(trip&&!trip.out&&trip.id===b.id&&trip.at===at)continue
     const match=x===preferred,lift=match?6*abs(sin(t*3)):0
     if(match)light9(x,rackY,slot*.76,77,'#ffde65',.78)
     picture('box'+b.kind,x,rackY+2*sin(4*t+j)-lift,slot*.91)
     if(at>0&&stationOf[b.kind]===at&&!locked()&&!trip){
       if(match)focus(x+slot*.29,158-lift)
       else{oval(x+slot*.29,158,14,14,'white','#301932',5)}
     }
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
   const x=mix(187,trip.x,w),y=mix(322,rackY,w)-88*sin(pi*v)
   for(let j=1;j<=6;j++)glimmer7(x+(trip.out?1:-1)*j*12,y+sin(t*6+j)*13,.81-j*.096)
   picture('box'+trip.kind,x,y,mix(124,trip.w,w),sin(pi*2*v)*.17)
   if(u>=1){
     const a=trip;trip=null
     if(a.out)cheer(a.kind)
     else{note(350,.25,.16,false,680);wake=1.2}
   }
 }
 function side(){
   if(tour||!aboard.length)return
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
   if(at>=0)stall()
   animate();flowers()
   // El regal no es confirma fins que deixa la caixa damunt la parada.
   if(drag?.type==='gift'&&drag.moved){
     const x=drag.x,y=drag.y,over=canGive(drag,x,y)
     light9(185,325,163,122,'#ffec70',over?.98:.56)
     oval(185,325,119,89,null,over?'#fff':'#ffe587',6)
     picture('box'+drag.kind,x,y-46,119)
     guiaTren.caption(over?'AMOLLA-LA':'DU-LA AQUÍ',836,680)
   }else if(address){
     const b=aboard.find(b=>b.id===address.id)
     if(!b||address.at!==at||!peek||t>address.until){address=null;return}
     const i=stationOf[b.kind]
     panel(510,627,652,108,48,'#fff3ce')
     picture('box'+b.kind,578,676,95)
     arrow(664,680,true)
     badge(i,773,679,97)
     label(labels[i],981,694,34)
   }
 }
 // Una etiqueta a cada costat del cartell deixa lliures la fletxa,
 // els retrats i el nom. Només s'hi mostren les collites d'aquest vagó.
 function sign(i,x,n){
   if(tour)return
   let j=0
   for(const b of aboard){
     if(stationOf[b.kind]!==i)continue
     const a=x+(j++?-1:1)*(n?-131:131),y=338+2*sin(3*t)
     oval(a,y,34,34,'#fff8df','#975119',4)
     picture('flower'+b.kind,a,y,55)
   }
 }
 function cue(){
   if(!address&&show()&&!peek&&!trip&&!locked()&&at>0&&aboard.some(o=>stationOf[o.kind]===at))return ['wagon',1170,98,'TOCA EL VAGÓ']
   if(address||!show()||!peek||trip||locked()||preferFriend&&queue[at]&&seats.includes(null))return null
   if(at===0&&home.length)return ['load',189,323,'TOCA LA CAIXA',rack(aboard.length),rackY]
   if(at>0){
     const j=aboard.findIndex(o=>stationOf[o.kind]===at)
     if(j>=0)return ['deliver',rack(j),rackY,'TOCA LA CAIXA',187,322]
   }
   return null
 }
 function workshop(){
   if(!show()||!peek||trip||locked()||at<1||seenWorkshop)return null
   const first=strawberries(),second=earned()
   if(!first&&!second)return null
   const x=first&&second?(markets[at]?.kind===main[at]?243:126):188
   const kind=first&&(!second||x===126)?(at===2?0:1):main[at]
   return ['workshop',x,321,['TOCA EL GIRA-SOL','TOCA LA MADUIXA','TOCA ELS PÈSOLS','TOCA LA CAMPANETA','TOCA LA VELA'][kind]]
 }
 const onStand=(x,y)=>x>=30&&x<=356&&y>178&&y<=482
 const canGive=(d,x,y)=>d.moved&&onStand(x,y)&&d.start-x>85&&y-d.sy>55
 function send(b,j,load){
   const success=load?link.load(b.id):link.deliver(b.id,at)
   sync()
   if(success){
     preferFriend=false
     trip={id:b.id,kind:b.kind,at,start:t,out:!load,x:rack(j),w:slot*.91}
     note(410,.24,.14,false,716);wake=1.22
   }
 }
 function dropGift(e,d){
   if(!e||e.type!=='pointerup'||at!==d.station||!show()||!peek||trip||locked())return
   const j=aboard.findIndex(b=>b.id===d.box)
   if(j<0)return
   const [x,y]=xy(e)
   if(canGive(d,x,y)){
     send(aboard[j],j,false)
   }else address={id:d.box,at,until:Infinity}
 }
 function tap(x,y,e){
   address=null
   if(!show()||!peek||at<0)return false
   const stand=onStand(x,y)
   let j=aboard.findIndex((o,i)=>Math.abs(x-rack(i))<=slot/2&&y>=119&&y<=226)
   const load=stand&&at===0&&home.length>0,unload=at>0&&j>=0
   if(!load&&!unload){
     if(stand&&at>0&&markets[at]){
       if(!locked()&&!trip){if(strawberries()&&!(x<149&&y>371)){
         visit(earned()&&x>185?at:at===2?5:4)
       }else if(!strawberries()&&earned()&&!(x<149&&y>351&&markets[at].kind!==main[at]))visit()
       else cheer(markets[at].kind)}
       return true
     }
     return !!(stand&&trip||j>=0)
   }
   if(trip||locked())return true
   const b=load?home[0]:aboard[j]
   if(unload&&stationOf[b.kind]!==at){
     // Un toc o un frec només recorda el destí. No gastam la collita.
     address={id:b.id,at,until:Infinity}
     drag={type:'gift',box:b.id,kind:b.kind,station:at,id:e.pointerId,x,y,start:x,sy:y,moved:false}
     c.setPointerCapture(e.pointerId)
   }else send(b,load?aboard.length:j,load)
   return true
 }
 return {draw,crates,side,tap,sign,tour,cue,destination,workshop,dropGift,
   clearAddress(){address=null},
   focusFriend(on){preferFriend=on;if(!on){seenWorkshop=false;address=null}},
   get busy(){return !!(trip||fire&&t-fire.start<3.2||address&&address.at===at&&t<address.until)},get paused(){return paused}}
})()

;(()=>{
const tr=parent.parent.trip13;if(!tr?.train)return
const tag=document.createElement('button')
tag.style.cssText='position:fixed;left:36%;top:13%;width:26%;height:10%;font:900 1.53vw system-ui;color:#fff4d1;background:#52203cf5;border:.25vw solid #ffc968;border-radius:4vw;display:flex;align-items:center;justify-content:center;gap:1vw;z-index:500;touch-action:manipulation'
document.body.append(tag)
const names=['MARIETA','RATOLÍ','CUCA DE LLUM','ERIÇÓ'],ids=[5,6,8,4],icons=['lady','ratoli','firefly','eri'],codes=[0,1,5,7]
// El convidat ja ha acceptat quan comença a pujar. Si tornen a la
// plaça durant el salt, no ha de dependre d'un fotograma posterior.
mercaderies.invite=p=>{
 const guest=ids[at]
 if(p.id===codes[at]&&!tr.guests.includes(guest))tr.guests.push(guest)
}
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

// El rellotge de la pista avança només en el mateix pas. Una acció de joc
// té prioritat. Les demostracions mai no injecten gestos al tren.
const guiaTren=(()=>{
 let task=null,key='',start=0,misses=0,age=0,happy=-10,asked=-20,index=0
 const waiting=()=>peek&&at>=0&&queue[at]&&seats.includes(null)
 let repeat=false,askedHere=false,round=-1
 const shown=new Set()
 function choices(){
   if(magic10.bye>=0||secret12.request||secret12.open||page8||bag8||late8||
      flight||mercaderies.busy||mercaderies.paused)return []
   if(fork){
     // Els cartells ja mostren la collita i els passatgers. Quan tots dos
     // duen a un lloc útil, il·luminam tots dos sense decidir per ella.
     const valid=options().map(i=>mercaderies.destination(i)||seats.some(p=>p?.to===i))
     if(fork===2&&valid[0]&&valid[1]&&t-asked<5)return [['fork',532,263,'TOCA EL CARTELL']]
     if(valid[0]===valid[1])return [['both',532,263,'TRIA UN CARTELL']]
     return [['fork',valid[0]?532:1140,263,'TOCA EL CARTELL']]
   }
   if(selecting){
     const [left,gap]=seatGrid13()
     return ids.flatMap((id,i)=>chosen.includes(id)?[]:[['pair',left+gap*i,378,chosen.length?'TRIA UN ALTRE AMIC':'TRIA DOS AMICS']])
   }
   if(incident.wait){
     if(incident.solved>=0||incident.kind===1)return []
     const whistle=incident.kind===0
     return [[whistle?'rope':'bell',inside?(whistle?1445:1130):(offset-(whistle?210:318)),
       inside?(whistle?190:797):419,whistle?'TOCA L’ANELLA':'TOCA LA CAMPANA']]
   }
   if(locked()||blow||bell>.1||t-play11.hit<2.1)return []
   const wipe=inside&&(rain12.on||rain12.wet>.4)&&!rain12.running&&rain12.wiped<0&&
     !isBlocked12()&&['wipe',586,399,'NETEJA EL VIDRE',994,348]
   if(secret12.pause&&secret12.spot){const p=secret12.spot;return [['secret',p.x+79*p.k,p.y-176*p.k,'TOCA LA BANDERA']]}
   if(mode||abs(v)>1||target){
     if(isBlocked12())return []
     const p=secret12.spot
     if(p)return [['secret',p.x+79*p.k,p.y-176*p.k,'TOCA LA BANDERA']]
     const ahead=upcoming(),free=!ahead||Math.abs(ahead[0]-s)>Math.max(860,Math.abs(v)*3)
     if(!free)return []
     if(wipe)return [wipe]
     if(t-asked<5){
       if(play11.item)return [['toy',play11.item.x,play11.item.y,'TOCA AQUÍ']]
       return [['bell',inside?1130:offset-318,inside?797:419,'TOCA LA CAMPANA']]
     }
     return []
   }
   if(magic10.start>=0||magic10.bug>=0)return []
   if(t-asked>9&&(company12.tease>=0||company12.soot>=0))return []
   const seat=seats.indexOf(null)
   const friend=waiting()&&['friend',1111,387,'TOCA L’AMIC',572+213*seat,353]
   const run=inside?['lever',198,618,'TOCA LA PALANCA']:['move',offset-472,671,'ARROSSEGA EL TREN',offset-192,671]
   return [mercaderies.cue(),mercaderies.workshop(),friend,wipe,run].filter(Boolean)
 }
 function tick(request=false){
   if(round!==lap){round=lap;shown.clear()}
   const list=choices()
   const id=list.length?[list.map(a=>a[0]).join(','),at,inside,peek,chosen.length,fork,lap].join('/'):''
   if(id!==key){key=id;start=t;misses=0;index=0;repeat=askedHere=false}
   else if(request&&list.length&&askedHere&&t-asked<12)index=(index+1)%list.length
   task=list[index]
   if(request&&task){start=t-6.1;misses=0;repeat=askedHere=true}
   age=!task||drag?0:t-start
   if(drag&&!repeat)start=t
 }
 function ask(){
   if(magic10.bye>=0||mercaderies.paused||drag)return
   if(secret12.open){excursion13.ask();return}
   if(page8){page8.born=t-6.8;page8.ask=t;return}
   if(late8){lateAsk8=t;return}
   mercaderies.clearAddress()
   if(secret12.spot)secret12.askedLap=lap
   still=0;wake=1.35
   // Deixam acabar la demostració abans de la broma del xiulet.
   if(company12.tease<0)company12.next=Math.max(company12.next,t+9)
   if(!task)asked=t
   tick(true);asked=t
 }
 function foxHit(x,y){
   if(secret12.open||secret12.request||drag)return false
   if(inside)return x>(peek?1320:1280)&&x<1656&&y>490&&y<775
   return !peek&&Math.hypot(x-offset+268,y-487)<43&&y>456
 }
 function attempt(x,y){
   if(foxHit(x,y)){ask();return}
   if(!task)return
   if(fork||selecting||incident.wait||peek&&x>=370&&x<1300&&y<622){
     if(++misses===2){start=t-6.1;repeat=true}
   }
 }
 function celebrate(){happy=t;wake=1.2}
 function pose(){
   if(t-happy<1.18)return 6
   if(age<4||age>9.3||!task||task[0]==='wipe'||stunt==='pair'&&age<7)return -1
   return age<4.64||age>7.12?0:2
 }
 function hand(x,y,u){
   const f=cl(u*5)*cl((1-u)*5)
   g.save();g.globalAlpha*=f
   oval(x,y,16+u*42,16+u*42,null,'#fff6ac',5)
   local(x,y+15*(1-f),.92,()=>{
     path('M-7 52L-31 31Q-43 19-33 13Q-26 8-12 20L-12 0C-12-15 9-16 9 0V12Q21 5 27 17Q39 14 43 23Q57 20 57 37L51 70Q50 78 39 78H16Q7 78 3 67Z','#fff3ce','#693018',4)
     path('M8 11V25M26 16V29M42 22V31',null,'#ad632a',3)
   },-.22)
   g.restore()
 }
 function caption(str,x,y){
   g.save()
   g.font='900 33px system-ui,sans-serif'
   const w=Math.ceil(g.measureText(str).width)+64
   panel(x-w/2,y-35,w,70,34,'#fff3ce')
   g.fillStyle='#55240d';g.textAlign='center';g.textBaseline='middle'
   g.fillText(str,x,y+5);g.restore()
 }
 function trail(x,y,X,Y,u){
   for(let j=0;j<7;j++){
     const a=cl(u-j*.044)
     if(a>0&&a<1)twinkle11(x+(X-x)*a,y+(Y-y)*a-92*sin(pi*a),sin(pi*a)*(1.12-.1*j))
   }
 }
 function paint(){
   if(!task||age<4||drag)return
   const [id,x,y,txt,X,Y]=task
   const u=age-4,hands=age-7
   const swiping=id==='move'||id==='wipe'
   const pick=id==='both'?[[532,263],[1140,263]]:[[x,y]]
   const first=!shown.has(key)||repeat
   g.save()
   for(const [a,b] of pick){
     light9(a,b,116,97,'#ffe267',u<2.15?.32:.17)
     if(id==='both'||id==='fork'){
       g.lineWidth=7;g.strokeStyle='#ffcb32';g.shadowBlur=15;g.shadowColor='#ffbf15'
       g.stroke(signBox11(a>836));g.shadowBlur=0
     }
     if(repeat&&inside&&hands<.45)trail(peek?1330:1290,peek?561:527,a,b,(hands+.9)*1.1)
     else if(u<2.15&&inside&&id!=='wipe')trail(peek?1330:1290,peek?561:527,a,b,(u-.62)*1.02)
     else if(u<2.15||id==='both')twinkle11(a+16,b-43,.94)
   }
   if(X!==undefined&&!swiping&&!repeat&&u>=2&&u<3.6)trail(x,y,X,Y,(u-2)*.91)
   if(first&&id!=='both'&&hands>=0&&hands<2.2){
     const f=cl(hands/2.2)
     if(swiping){
       const z=ease9(cl((f-.13)/.72))
       for(let j=0;j<11;j++)oval(x+(X-x)*j/10,y+(Y-y)*j/10,4,4,'#fff7c0','#6c3510',1.8)
       hand(x+(X-x)*z,y+(Y-y)*z,f)
     }else hand(x,y,f)
   }
   if(age>=9.2&&first){shown.add(key);repeat=false}
   if(age>=9.4&&id!=='pair'&&id!=='toy'&&!secret12.pause)caption(txt,836,peek?680:565)
   g.restore()
 }
 // Quan demana una alternativa, s'apaguen les fletxes de l'anterior.
 const allows=id=>!task||age<4||task[0]===id
 return {tick,paint,attempt,pose,celebrate,hand,caption,ask,allows}
})()
window.ajudaRosset=guiaTren.ask
