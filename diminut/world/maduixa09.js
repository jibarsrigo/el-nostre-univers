'use strict';
window.maduixa09=api=>{
 const {g,art,pic,dot,play,spark,has}=api,obra=window.obra09
 const key='enu.diminut.maduixa.09.v1',storage=enllac.storage
 let state={picked:false,pressed:false}
 try{Object.assign(state,JSON.parse(storage.getItem(key)||'{}'))}catch{}
 function save(){try{storage.setItem(key,JSON.stringify(state))}catch{document.getElementById('warn').hidden=false}}
 const rooms=['camp','riu','premsa','berenar','pinta'],icons=['berry','nut','roda','galeta','ala'],names=['CAMP','RIU','PREMSA','BERENAR','PINTA']
 // The five places share a visit. Returning to the table preserves the
 // biscuit, the selected brush and undo history. CAMP is the way out.
 let page,scene,pressed=-1,t=0,history=[]
 const visited=new Map()
 function go(name,back=false){
   if(name===page)return
   const dest=window[name+'09']
   if(!dest)throw new Error('Unprepared scene '+name)
   if(!back&&page){
     const idx=history.lastIndexOf(name)
     if(idx>=0)history.length=idx
     else history.push(page)
   }
   if(page==='camp'&&scene.status().journey){scene.close();visited.delete(page)}
   if(page==='penja')visited.delete(page)
   pressed=-1;page=name
   if(!visited.has(name))visited.set(name,dest({...api,go,state,save,obra}))
   scene=visited.get(name);document.getElementById('visita').dataset.scene=name
   if(t)play(2,.2,.26,'pop')
 }
 function back(){
   if(scene?.back?.())return true
   if(!history.length)return false
   go(history.pop(),true);return true
 }
 function label(txt,x,y,size,c='#61250e'){
   g.save();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px system-ui';g.fillText(txt,x,y);g.restore()
 }
 function nav(){
   const slot=161
   for(let j=0;j<5;j++){
     let x=768+(j-2)*slot,y=805,sel=page===rooms[j]||page==='penja'&&j===4
     g.save();g.translate(x,y);let grad=g.createLinearGradient(0,-46,0,46)
     grad.addColorStop(0,sel?'#fffbd9':'#72382ceF');grad.addColorStop(1,sel?'#f9b539':'#36172af5')
     g.beginPath();g.roundRect(-76,-46,152,92,32);g.strokeStyle=sel?'#b75314':'#42191b';g.lineWidth=7;g.stroke()
     g.fillStyle=grad;g.fill();g.strokeStyle=sel?'#fff9cc':'#ffda88';g.lineWidth=3.4;g.stroke()
     const f=art(icons[j]);pic(f,0,-12,(pressed===j?45:52)*f.width/f.height,sel?.04*Math.sin(t*4):0)
     label(names[j],0,26,19,sel?'#582014':'#ffeeb8');g.restore()
   }
 }
 go(window.testing09||'camp')
 return {get current(){return scene},get page(){return page},back,help(){scene.help?.()},
   frame(dt){t+=dt;g.save();scene.frame(dt);g.restore();if(!(page==='penja'&&scene.status().choosing))nav()},
   down(x,y){if(y>=753&&x>365&&x<1171&&!(page==='pinta'&&scene.state().query)&&!(page==='penja'&&scene.status().choosing)){pressed=Math.floor((x-365)/161);return}scene.down(x,y)},
   move(x,y){if(pressed===-1)scene.move?.(x,y)},
   up(x,y,cancel){const j=pressed;pressed=-1;if(j!==-1){if(!cancel&&y>=745&&Math.abs(x-(768+(j-2)*161))<90&&rooms[j])go(rooms[j]);return}scene.up?.(x,y,cancel)},
   close(){for(const game of visited.values())game.close?.();visited.clear();document.getElementById('visita').removeAttribute('data-scene')}
 }
}

window.premsa09=({g,art,pic,dot,play,spark,go,state,save})=>{
 const guide=pistaCollita(g,spark)
 let t=0,goal=0,progress=0,hand=null,bump=-10,jar=-20,paw=-10,hit=-22,fx=[],last=0
 const {sin,cos,hypot,PI,max,min,abs,atan2}=Math,turn=PI*2
 const clamp=v=>min(1,max(0,v)),close=(x,y,a,b,r)=>hypot(x-a,y-b)<r
 function oval(x,y,w,h,fill){
   g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fillStyle=fill;g.fill()
 }
 function beam(x,y,w,h,across=false){
   let st=g.createLinearGradient(x,y,x+(across?0:w),y+(across?h:0))
   ;['#591d07','#ad4b19','#e78b38','#ffbd5b','#b85b1b','#762c0b','#411400'].forEach((col,i)=>st.addColorStop(i/6,col))
   g.beginPath();g.roundRect(x,y,w,h,9);g.fillStyle=st;g.strokeStyle='#632a10';g.lineWidth=5;g.fill();g.stroke()
   for(let j=1;j<=6;j++){
     g.beginPath()
     for(let i=0;i<31;i++){
       let v=i/30,r=j/7+.025*sin(i*.64+j*3)+.011*sin(i*.8)
       g.lineTo(x+7+(w-14)*(across?v:r),y+7+(h-14)*(across?r:v))
     }
     g.lineWidth=j%3===0?2:1.6;g.strokeStyle=j%2?'#7b320b73':'#ffe6a566';g.stroke()
   }
 }
 function metal(x,y,w,h){
   let st=g.createLinearGradient(x,y,x+w,y+h*.35)
   ;['#73330c','#db7c21','#fff6a8','#d78026','#ffdb68','#65280b'].forEach((z,i)=>st.addColorStop(i/5,z))
   g.beginPath();g.roundRect(x,y,w,h,h*.29);g.strokeStyle='#6b290a';g.lineWidth=3;g.fillStyle=st;g.fill();g.stroke()
 }
 function drop(x,y,r){
   const f=g.createRadialGradient(x-.33*r,y-.5*r,1,x,y,r*1.1);f.addColorStop(0,'#ffb4a2');f.addColorStop(.24,'#fe2732');f.addColorStop(.7,'#c30027');f.addColorStop(1,'#75001b')
   oval(x,y,r,1.08*r,f);oval(x-r*.35,y-r*.46,r*.2,r*.18,'#fffedb')
 }
 function machine(){
   const p=progress
   oval(774,591,393,31,'#4613027a')
   for(const x of [476,929]){
     beam(x,92,58,493)
     metal(x-10,524,78,27);beam(x-56,555,170,43,true)
     metal(x-4,164,66,21)
   }
   beam(991,319,165,33,true)
   for(let x=1030;x<1130;x+=27)metal(x-11+progress*23,315,14,40)
   const Y=199+155*p
   beam(713,3,44,Y-6)
   for(let y=13+(155*p)%18;y<Y-21;y+=18){
     g.save();g.translate(735,y);g.rotate(-.16);metal(-27,-5,54,10);g.restore()
   }
   beam(441,91,577,66,true);metal(691,83,88,84)
   for(let x of [507,960]){metal(x-21,102,42,42);oval(x-3,119,10,10,'#fff8b6')}
   pic('roda',1150,335,329,p*turn)
   const barrel=art('bota'),w=288,H=w*barrel.height/barrel.width
   const c=505,upper=c-H*.5
   g.drawImage(barrel,591,upper,w,H)
   if(p>.07)oval(735,447,108,27*clamp((p-.07)*4),'#aa0713')
   // The fruit descends into the vat. The front rim masks the crushed part.
   const f=art('berry'),h=260-p*186
   g.drawImage(f,735-104-8*p,447-h,208+16*p,h)
   const z=.475
   g.drawImage(barrel,0,z*barrel.height,barrel.width,(1-z)*barrel.height,591,upper+z*H,w,(1-z)*H)
   const plate=art('placa'),PH=plate.height*231/plate.width
   g.drawImage(plate,619.5,Y-PH+35,231,PH)
   if(p<.999){
     g.beginPath();g.arc(1150,335,183,-.47*PI,.13*PI);g.strokeStyle='#60320a';g.lineWidth=13;g.stroke();g.strokeStyle='#ffe18a';g.lineWidth=7;g.stroke()
     g.save();g.translate(1321,407);g.rotate(.42);g.beginPath();g.moveTo(-22,-7);g.lineTo(22,-7);g.lineTo(0,23);g.closePath();g.fillStyle='#ffec92';g.fill();g.strokeStyle='#6b3104';g.lineWidth=4;g.stroke();g.restore()
     dot(1160+126*cos(.16+p*turn),335+126*sin(.16+p*turn),16)
   }else{
     for(let i=0;i<16;i++)spark(735+190*cos(i*2.39),468+142*sin(i*2.39),max(0,sin(t*4+i)*14))
     g.save();g.translate(1150,338);g.shadowColor='#210d0ada';g.shadowBlur=15
     oval(0,0,69,69,'#753618');g.shadowBlur=0;g.beginPath();g.arc(0,0,39,-1.23,1.28*PI);g.strokeStyle='#fff4c4';g.lineWidth=10;g.stroke()
     g.beginPath();g.moveTo(-9,-16);g.lineTo(-7,-55);g.lineTo(-45,-31);g.fillStyle='#fff4c4';g.fill();g.restore()
   }
 }
 function spurt(n){
   for(let j=0;j<n;j++)fx.push({x:730,y:623,a:0,d:.49+Math.random()*.17,vx:(Math.random()-.5)*208,vy:130+Math.random()*40,r:6+Math.random()*8})
 }
 function add(d){
   let v=goal;goal=clamp(v+d)
   if(Math.floor(goal*14)>Math.floor(v*14))play(Math.round(goal*5),.13,.53,'pop')
   bump=t
 }
 function frame(dt){
   t+=dt
   const old=progress
   progress+=min(dt*1.65,max(0,goal-progress))
   if(old<1&&progress>=1){jar=t;play(2,.62,.75,'win');if(!state.pressed){state.pressed=state.picked=true;save()}}
   
   if(progress>.12&&t-last>.092&&(abs(goal-old)>.002||t-bump<.97||t-hit<.7)){spurt(2);last=t}
   g.drawImage(art('festa'),0,0,1536,864)
   machine()
   const tap=sin(PI*clamp((t-paw)/.78))
   oval(346,654,132,22,'#44140466')
   pic('ratoli',312,510-43*tap,245+.9*sin(t*4),-.07*tap+.022*sin(4*t))
   if(t-hit>.48&&t-hit<3.1){g.save();g.globalAlpha=Math.min(.91,(t-hit-.48)*2,(3.1-t+hit)*2);g.translate(394,488-43*tap);g.rotate(.15);g.beginPath();g.roundRect(-20,-2,40,32,8);g.fillStyle='#be0422';g.fill();oval(-7,9,5,8,'#ffb797');g.restore()}
   g.save();g.translate(732,686);g.fillStyle='#6226186b';oval(0,53,85,11,g.fillStyle)
   g.beginPath();g.roundRect(-62,-33,124,80,22);g.fillStyle='#fff8dc75';g.strokeStyle='#fff3c6';g.lineWidth=5;g.fill();g.stroke();g.clip()
   g.fillStyle='#c61031';g.fillRect(-68,46-progress*76,136,82);oval(0,46-progress*76,64,7,'#f83541');oval(-40,0,6,26,'#ffffff95');g.restore()
   for(const v of fx){v.a+=dt;drop(v.x+v.a*v.vx,v.y+v.vy*v.a+315*v.a*v.a,v.r)}
   fx=fx.filter(v=>v.y+v.vy*v.a+315*v.a*v.a<732-progress*74)
   if(progress>.2)dot(783,636,12)
   const p=jar<0?0:clamp((t-jar)/.54)
   if(p){
     const x=1012+sin(t*3)*6
     pic('galeta',x,660,134*p);pic('cullera',x+31,634,121*p,-1.55)
     pic('ala',1258,632,144*p,sin(t*4)*.1)
     dot(x+57,593);dot(1327,592)
   }
   if(t-hit<.86)pic('cullera',525+130*cos((t-hit)*3.67),576-97*sin((t-hit)*3.67),138,-.3)
   if(t-hit>.68&&t-hit<2.8)drop(391,485-43*tap,9)
   if(progress<.97)dot(233,415,12)
   if(!hand){
     const arc=u=>[1150+127*cos(.16+progress*turn+turn*u),335+127*sin(.16+progress*turn+turn*u)]
     if(progress<1&&guide.again)guide.show(t,'push','TOCA LA RODA',[1150,335],[347,382],null,[1144,97])
     else if(progress<1)guide.show(t,'spin','GIRA LA RODA',arc(0),[347,382],arc,[1144,97])
     else if(guide.again)guide.show(t,'sketch','TOCA LA PAPALLONA',[1258,632],[347,382],null,[1144,97])
     else guide.show(t,'snack','TOCA LA GALETA',[1012,661],[347,382],null,[1144,97])
   }
 }
 function down(x,y){
   if(close(x,y,1150,335,208)||close(x,y,737,303,125)){
     guide.reset(t)
     if(progress>=.999){if(t-jar<2||!close(x,y,737,303,125)){spurt(4);return}progress=goal=0;jar=-20;play(0,.3,.7,'pop');return}
     hand={a:atan2(y-335,x-1150),travel:0,x,y}
   }else if(progress===1&&y>515&&x>890)go(x<1140?'berenar':'pinta')
   else if(x<503&&y>310||close(x,y,726,642,121)){
      guide.reset(t);paw=t;play(3,.3,.6,'pea')
      if(progress>.12){hit=t;spurt(4)}else add(.34)
   }else guide.miss(t)
 }
 function move(x,y){
   if(!hand)return
   const a=atan2(y-335,x-1150),d=abs(atan2(sin(a-hand.a),cos(a-hand.a)))
   hand.travel+=d;hand.a=a;add(d/(turn*.92))
 }
 function up(x,y,cancel){
   if(hand&&!cancel){move(x,y);if(hand.travel<.2)add(.34)}
   hand=null
 }
 return {frame,down,move,up,help:guide.ask,status:()=>({progress,goal})}
}

window.riu09=({g,art,pic,dot,play,spark,go,state,save,has,obra})=>{
 const guide=pistaCollita(g,spark)
 const {sin,cos,hypot,min,max,PI,abs}=Math
 let t=0,aim=null,drag=null,dir=1,ride=0,moored=false,lastSplash=-1,rings=[],flying=-10,water=-10
 const sailed=has(1,4)&&enllac.state().sail
 const hull={x:646,y:605,vx:0,vy:0},fruit={x:292,y:628,vx:0,vy:0},fish={x:1270,y:631}
 function wave(x,y,r=100){rings.push({x,y,r,t})}
 function leap(){flying=t;wave(fish.x,fish.y,125);play(3,.35,.55,'pop')}
 function point(x,y){
   aim={x:max(195,min(x,1407)),y:max(x<700?517:398,min(y,710))}
   if(t-lastSplash>.24){wave(x,y,66);lastSplash=t}
 }
 function down(x,y){
   if(hypot(x-hull.x-48*dir,y-hull.y+79)<62){guide.ask();play(2,.19,.52,'fox');return}
   if(moored&&x<540&&y<475){go('premsa');return}
   if(hypot(x-hull.x,y-hull.y)<100)guide.miss(t);else guide.reset(t)
   if(hypot(x-fish.x,y-fish.y)<89){leap();return}
   drag={x,y};point(x,y);play(1,.22,.46,'pea')
 }
 function move(x,y){if(drag)point(x,y)}
 function up(x,y,cancel){if(cancel)aim=null;else if(drag)point(x,y);drag=null}
 function tick(dt){
   const b=hull,f=fruit,D=hypot(b.x-f.x,b.y-f.y)||.01,nx=(b.x-f.x)/D,ny=(b.y-f.y)/D
   if(aim){
     const u=aim.x-b.x,v=aim.y-b.y,d=hypot(u,v)
     const m=min(2.94,416/(d||1)),q=min(1,dt*6.8)
     b.vx+=(u*m-b.vx)*q;b.vy+=(v*m-b.vy)*q
     if(d<9&&!drag)aim=null
   }else{b.vx*=Math.exp(-dt*5.7);b.vy*=Math.exp(-dt*5.7)}
   const pull=41*max(0,D-339)-74*max(0,296-D),w=Math.exp(-dt*4.5)
   f.vx=(f.vx+(nx*pull-ny*34)*dt)*w;f.vy=(f.vy+(ny*pull+nx*34)*dt)*w
   b.vx-=nx*pull*dt*.36;b.vy-=ny*pull*dt*.36
   for(let p of [b,f]){
     p.x=max(p===b?141:125,min(1404,p.x+dt*p.vx))
     p.y=max(p.x<698?508:379,min(p===b?711:718,p.y+dt*p.vy))
   }
   if(abs(b.vx)>26)dir=Math.sign(b.vx)
   ride+=hypot(b.vx,b.vy)*dt
   if(ride>305&&t-water>.27){wave(f.x,f.y+21,135);wave(b.x,b.y+12,116);water=t}
   if(ride>335&&hypot(fish.x-b.x,fish.y-b.y)<230&&t-flying>3.1)leap()
   if(!moored&&ride>332&&b.x<666&&b.y<568){
     moored=true;play(1,.6,.77,'win');state.towed=true;save()
   }
 }
 function frame(dt){
   t+=dt
   for(let h=dt;h>0;h-=1/100)tick(min(.01,h))
   g.drawImage(art('port'),0,0,1536,864)
   for(let j=0;j<35;j++)spark((j*321+19)%1527,485+(j*191)%321,max(0,sin(j+3*t)*6))
   const b=hull,f=fruit,Y=b.y+5*sin(3.21*t),F=f.y+5*sin(3*t-.6),gap=hypot(f.x-b.x,F-Y)
   g.save()
   for(let r of rings){let u=(t-r.t)/1.4;if(u>=1)continue
     g.strokeStyle='rgba(255,255,225,'+.8*(1-u)+')';g.lineWidth=3.1
     g.beginPath();g.ellipse(r.x,r.y,16+r.r*u,7+r.r*u*.28,0,0,7);g.stroke()
   }
   rings=rings.filter(r=>t-r.t<1.4)
   for(let p of [f,b]){
     g.beginPath();g.ellipse(p.x,p.y+23,128+8*sin(t*4),25,0,0,7);g.fillStyle='#063c4599';g.fill();g.strokeStyle='#c1ffdfc9';g.lineWidth=3;g.stroke()
   }
   let z=min(1,(t-flying)/1.8)
   pic('fish',fish.x+66*sin(2*PI*z),fish.y-198*sin(z*PI),116,.8*sin(2*PI*z))
   if(z===1)dot(fish.x+45,fish.y-42,11)
   if(z<.18||z>.81&&z<1)pic('splash',fish.x,fish.y+30,128)
   g.restore()
   const X=b.x+(f.x-b.x)/max(gap,1)*93
   g.beginPath();g.moveTo(X,Y-25);g.quadraticCurveTo((b.x+f.x)/2,(Y+F)*.5+max(-17,164-gap*.47),f.x,F-92)
   for(const [w,col] of [[9,'#5b260a'],[6,'#e5a749'],[2,'#fff3b9']]){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
   g.save();g.beginPath();g.rect(f.x-171,F-348,342,360);g.clip()
   pic('berry',f.x,F-73,212,-.09+sin(t*3)*.10+min(.3,max(-.3,f.vx*.001)))
   g.restore()
   for(let j=0;j<6;j++)spark(f.x+sin(2.3*j)*86,F+10+sin(t*6+j)*3,8+4*sin(5*t+j))
   g.save();g.translate(b.x,Y);g.rotate(sin(t*3.1)*.025+.00016*b.vy)
   if(sailed){
     g.save();g.scale(dir,1)
     g.fillStyle='#663314';g.fillRect(-94,-205,8,180);pic('sail',-25,-145,145);g.restore()
   }
   const nut=art('nut'),H=238*nut.height/nut.width
   pic(nut,0,-34,238)
   pic('girl',-31*dir,-92,83,0,dir<0);pic('listen',48*dir,-79,87,0,dir>0)
   g.drawImage(nut,0,.423*nut.height,nut.width,nut.height*.577,-119,-34-.077*H,238,H*.577)
   obra.draw(g,'vela',0,-24,87,49)
   g.restore()
   pic('ratoli',371,371+3*sin(t*3),135)
   if(moored){
     pic('roda',221,348,130,.18*sin(t*2));dot(254,298,14)
     for(let j=0;j<10;j++)spark(221+87*sin(j*2.7),352+87*cos(j*2.7),max(0,13*sin(t*4+j)))
   }else if(ride>332){
     dot(481,442,16)
     for(let j=0;j<8;j++){const v=((t*.49+j/8)%1);spark(b.x+(478-b.x)*v,Y+(466-Y)*v,8)}
   }else{
      const tx=1090
      dot(tx,552,15)
      for(let j=0;j<12;j++){const a=(j/12+t*.28)%1;spark(b.x+(tx-b.x)*a,Y+(552-Y)*a-53*sin(PI*a),6+4*a)}
   }
   if(aim&&drag)spark(aim.x,aim.y,20)
   if(!drag){
     const from=[b.x+48*dir,Y-89]
     if(moored)guide.show(t,'wheel','TOCA LA RODA',[222,348],[371,330])
     else if(ride>332)guide.show(t,'pier','TORNA AL MOLL',[481,442],from)
     else guide.show(t,'boat','TOCA L’AIGUA',[1090,552],from)
   }
 }
 return {frame,down,move,up,help:guide.ask,status:()=>({ride,hull,fruit,moored})}
}

window.penja09=({g,art,pic,dot,play,spark,go,state,save,obra})=>{
 const guide=pistaCollita(g,spark)
 const X=[235,590,944,1299],D=['estacio','tren','vela','cau'],N=['ESTACIÓ','TREN','VELA','FORMIGUER']
 const backdrops=[[469,473,254],[563,522,176],[1018,536,316],[422,636,290]]
 let t=0,selected=-1,from=-6,active=-1,touch=null,replace=-1
 const label=(s,x,y,px)=>{g.fillStyle='#48200d';g.textAlign='center';g.textBaseline='middle';g.font='900 '+px+'px system-ui';g.fillText(s,x,y)}
 const map=art('panorama09')
 const prior=()=>selected>=0&&obra.previous(D[selected])
 function card(x,y,w,h,thumb,text){
   g.save();g.translate(x,y)
   g.beginPath();g.roundRect(-w/2,-h/2,w,h,28);g.lineWidth=12;g.strokeStyle='#653615';g.stroke()
   g.fillStyle='#fff4d0';g.fill();g.lineWidth=5;g.strokeStyle='#e7ae4b';g.stroke()
   if(thumb)g.drawImage(thumb,-w/2+16,-h/2+16,w-32,h-75)
   label(text,0,thumb?h/2-29:0,30);g.restore()
 }
 function choose(){
   g.fillStyle='#2e1337b8';g.fillRect(0,0,1536,864)
   card(768,220,570,80,null,'TRIA EL DIBUIX')
   card(516,467,431,307,obra.img(D[replace]),'EL D’ABANS')
   card(1020,467,431,307,obra.img('leaf'),'EL NOU')
   if(guide.asked){dot(696,347,15);dot(1200,347,15)}
 }
 function frame(dt){
   t+=dt
   g.drawImage(art('taula'),0,0,1536,864)
   g.save();g.fillStyle='#61351249';g.fillRect(0,0,1536,864)
   for(let j=0;j<28;j++)spark(65+(j*239)%1435,75+(j*531)%691,Math.max(0,6*Math.sin(t*3+j)))
   g.shadowColor='#43230c97';g.shadowBlur=15;g.shadowOffsetY=9;pic('tela',766,208,715);g.restore()
   const draft=obra.canvas();if(draft)g.drawImage(draft,527,67,477,278)
   pic('worker',361,255+3*Math.sin(t*4),132,.025*Math.sin(t*4))
   if(prior())card(1205,219,251,204,prior(),'↶  DESFÉS')
   else pic('pinzell',1204,237+4*Math.sin(t*4),247,.03*Math.sin(t*3))
   for(let i=0;i<4;i++){
     const x=X[i],y=557,Dst=D[i],old=obra.img(Dst),a=Math.min(1,(t-from)/.56)
     const hot=selected===i||active===i
     g.save();g.translate(x,y);let scale=1+(hot?.036:0);g.scale(scale,scale)
     g.shadowColor='#4b170cc7';g.shadowBlur=14;g.shadowOffsetY=9
     g.beginPath();g.roundRect(-155,-136,310,285,38);g.lineWidth=13;g.strokeStyle='#622908';g.fillStyle='#fff1bf';g.fill();g.shadowBlur=g.shadowOffsetY=0;g.stroke()
     g.strokeStyle=hot?'#ffed50':'#fea832';g.lineWidth=7;g.stroke()
     g.save();g.beginPath();g.roundRect(-147,-128,294,212,[31,31,9,9]);g.clip()
     let [cx,cy,w]=backdrops[i]
     g.drawImage(map,(cx-w*.5)*map.width/1672,(cy-w*.36)*map.height/941,w*map.width/1672,w*.72*map.height/941,-147,-128,294,212)
     g.restore();label(N[i],0,113,28)
     if(old&&(i!==selected||a>=1)){
       obra.draw(g,Dst,-57,32,144,82,-.075)
       g.beginPath();g.arc(117,-106,29,0,7);g.fillStyle='#3f7929';g.fill();g.strokeStyle='#fffcc5';g.lineWidth=4;g.stroke()
       g.beginPath();g.moveTo(101,-104);g.lineTo(114,-94);g.lineTo(132,-119);g.lineJoin=g.lineCap='round';g.lineWidth=8;g.stroke()
     }else dot(111,-99,16)
     g.restore()
     if(i===selected&&a<1&&draft)obra.draw(g,'leaf',768+(x-825)*a,200+389*a-110*Math.sin(Math.PI*a),460-316*a,270-188*a,-.075*a)
     if(i===selected&&t-from<1.38)for(let k=0;k<15;k++)spark(x+157*Math.cos(k*2.4),546+128*Math.sin(k*2.4),12*Math.sin(Math.PI*(t-from)/1.38))
   }
   if(replace>=0)choose()
   else if(!touch&&(selected<0||guide.asked)){
     const i=D.findIndex(k=>!obra.img(k))
     if(i!==-1||selected<0)guide.show(t,'hang','TRIA UN LLOC',[X[Math.max(0,i)],524],[1204,198],null,[768,374])
     else if(guide.asked)guide.show(t,'return','TORNA A PINTAR',[766,211],[1204,198],null,[768,374])
   }
 }
 function hit(x,y){return y>392&&y<725?X.findIndex(v=>Math.abs(x-v)<168):-1}
 function down(x,y){active=hit(x,y);touch=[x,y]}
 function move(x,y){if(touch)active=hit(x,y)}
 function up(x,y,cancel){
    if(!touch)return
    const [a,b]=touch;touch=null;active=-1
    if(cancel)return
    let i=hit(x,y)
    if(replace>=0){
      const inCard=(u,v,cx)=>Math.abs(u-cx)<218&&Math.abs(v-467)<156
      if(inCard(x,y,516)&&inCard(a,b,516)){replace=-1;guide.reset(t);return}
      if(!inCard(x,y,1020)||!inCard(a,b,1020))return
      i=replace;replace=-1
    }else if(i===-1){
      const onUndo=(u,v)=>Math.abs(u-1205)<134&&Math.abs(v-219)<110
      if(prior()&&onUndo(a,b)&&onUndo(x,y)){
        if(obra.undo(D[selected])){play(2);selected=-1;guide.reset(t)}
      }else if(!prior()&&onUndo(a,b)&&onUndo(x,y)){guide.ask();play(2,.2,.6,'fox')}
      else if(b<360&&y<360)go('pinta')
      else guide.miss(t)
      return
    }else if(obra.img(D[i])){
      replace=i;guide.reset(t);play(1);return
    }
    if(obra.give(D[i])){guide.reset(t);from=t;selected=i;play(i,.58,.67,'win')}
 }
 return {frame,down,move,up,help:guide.ask,
   back(){if(replace<0)return false;replace=-1;guide.reset(t);touch=null;active=-1;return true},
   status:()=>({selected,choosing:replace>=0})}
}
