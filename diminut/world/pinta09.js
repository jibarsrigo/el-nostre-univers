'use strict';
// Pintam amb maduixes. El dibuix es desa separat del pètal i dels visitants.
// Les passes es mesuren al llarg del traç, independentment de la velocitat del dit.
window.pinta09=({g,art,pic,dot,play,spark,go,obra})=>{
 const guide=pistaCollita(g,spark)
 let triedFox=false
 const {PI,sin,cos,min,max,hypot,atan2,round}=Math,TAU=2*PI
 const clamp=(a,b=0,c=1)=>max(b,min(c,a)),frac=a=>a-Math.floor(a)
 const X=232,Y=112,W=1060,H=620
 const colors=['#d81235','#ff87ad','#ffbf01','#419936','#1982d5','#803ac7','#844120']
 const spices=['berry','splash','flower0','leaf08','flower3','violet']
 const critters=['worker','granota','ala','pinzell'],ys=[164,314,456,631]
 const radii=[6,16,30],buttons=[339,430,521,645,738,831,966,1160]
 let t=0,mode=-1,idx=0,second=-1,shade=colors[0],size=1,touch=null,query=false
 let flight=null,old=[],future=[],lastPath=[],bits=[],blink=-3,closed=false
 const paper=new Path2D('M8 116 Q-7 32 102 29 C285 -2 422 25 562 12 Q732 -5 913 22 C993 28 1052 26 1048 112 Q1059 282 1043 423 C1041 528 1060 591 943 594 Q811 614 639 602 C463 594 372 619 174 601 C21 594 19 582 18 501 Q3 307 8 116Z')
 const make=(w=W,h=H)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const image=make(),ink=image.getContext('2d'),wet=make(),wash=wet.getContext('2d')
 const loaded=obra.canvas()
 let available=!!loaded
 if(loaded)ink.drawImage(loaded,0,0,W,H)
 const board=make(1536,864)
 function line(c,x,y,u,v,col,w=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function oval(c,x,y,w,h,col,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=col;c.fill()
 }
 function grad(c,a,b,u,v,cols){
   const f=c.createLinearGradient(a,b,u,v);cols.forEach((s,i)=>f.addColorStop(i/(cols.length-1),s));return f
 }
 function shape(c,path,fill,col,w=1){
   if(typeof path==='string')path=new Path2D(path)
   if(fill){c.fillStyle=fill;c.fill(path)}
   if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(path)}
 }
 function shadow(c,a=8){
   c.shadowColor='#45160ba0';c.shadowBlur=a;c.shadowOffsetY=a*.55
 }
 function underlay(){
   const c=board.getContext('2d')
   const desk=art('taula')||art('port')
   if(desk)c.drawImage(desk,0,0,1536,864)
   c.translate(X,Y)
   c.save();shadow(c,26)
   shape(c,paper,'#b5732d','#ffe799',6);c.restore()
   c.translate(0,-5)
   shape(c,paper,grad(c,0,0,10,H,['#ffde98','#fff7db','#fffdf3','#fffaed','#fff6ce','#f4be73']),'#fffce3',6)
   c.save();c.clip(paper)
   const f=c.createRadialGradient(555,348,140,555,348,550)
   f.addColorStop(0,'#fffdfa');f.addColorStop(.63,'#fffdf3cb');f.addColorStop(1,'#fffaef38')
   c.fillStyle=f;c.fillRect(0,0,W,H)
   for(let i=0;i<42;i++){
     let y=-120+i*22,a=(i%2?.14:.25)
     c.globalAlpha=a;c.beginPath();c.moveTo(6,356+14*sin(i*7))
     c.bezierCurveTo(421,285,522,331+(y-331)*.85,1095,y)
     c.strokeStyle=i%2?'#eec582':'white';c.lineWidth=i%3?1.4:3;c.stroke()
   }
   for(let i=0;i<15800;i++){
     c.globalAlpha=.034+.048*frac(132.37*i)
     c.fillStyle=i%2?'#bd7541':'#fff'
     c.fillRect(W*frac(sin(i)*31245),H*frac(cos(i*7)*26453),1+i%3,.9)
   }
   c.restore()
   shape(c,'M884 602 Q997 585 1045 493 C1048 570 1039 599 884 602',grad(c,986,550,1006,574,['#fffef3','#ffe8a6','#f4ba73']))
   shape(c,'M8 144 Q9 64 145 22 Q-9 24 8 144',grad(c,62,20,68,59,['#f6c784','#fffdf3']))
   for(let i=0;i<13;i++){
     let x=40+982*frac(3.811*i),y=i%2?34:581
     oval(c,x,y+8*sin(i),1+i%4,1+i%4,'#e1aa4c79')
   }
 }
 underlay()
 function snapshot(){
   let c=make();c.getContext('2d').drawImage(image,0,0)
   return {c,path:lastPath}
 }
 function remember(){
   old.push(snapshot());if(old.length>8)old.shift()
   future=[];flight=null
 }
 function restore(from,to){
   if(!from.length)return
   to.push(snapshot());flight=null
   const item=from.pop()
   ink.clearRect(0,0,W,H);ink.drawImage(item.c,0,0);lastPath=item.path
   persist();play(2,.19,.52,'pop')
 }
 function persist(){
   obra.save(image);available=!!obra.canvas()
   if(!available&&mode===4)mode=-1
 }
 function dust(x,y,col=shade){
   for(let j=0;j<9;j++)bits.push({x,y,a:t,dx:sin(j*3.86)*119,dy:-65+cos(j*3.86)*130,col})
   if(bits.length>90)bits.splice(0,bits.length-90)
 }
 // El pinzell conserva les vores d'aquarel·la i algunes fibres de la cua.
 function brush(r,strands){
   const side=Math.ceil(r*3.4),c=make(side,side),z=c.getContext('2d')
   z.translate(side/2,side/2)
   const f=z.createRadialGradient(0,0,1,0,0,r)
   if(mode===4){
     f.addColorStop(0,'#000');f.addColorStop(.94,'#000');f.addColorStop(1,'#0000')
     oval(z,0,0,r,r,f);return c
   }
   for(const [u,a] of [[0,'d7'],[.6,'b7'],[.84,'89'],[.95,'b1'],[1,'03']])f.addColorStop(u,shade+a)
   oval(z,0,0,r,r,f)
   if(strands){
     for(let i=0;i<47;i++){
       let a=i*2.39,b=r*(.78+frac(i*.73)*.57)
       oval(z,sin(a)*b,cos(a)*b,.8+i%4*.52,.9+i%3*.55,shade+'a1')
     }
   }
   return c
 }
 function dab(x,y){
   const a=touch.brush,r=a.width/2
   wash.drawImage(a,x-r,y-r)
 }
 function feet(c,x,y,a,ant,color=shade){
   c.save();c.translate(x,y);c.rotate(a)
   for(const j of [-1,1]){
     const w=ant?2.45:5+size*1.6
     c.save();c.translate(w*.47*j,w*1.25*j)
     c.rotate(.31*j);oval(c,0,0,w,w*.87,color)
     if(!ant)for(let q=-1;q<=1;q++){
       const u=1.74*w*cos(q*.65),v=2.1*w*sin(q*.65)
       line(c,0,0,u,v,shade,w*.31);oval(c,u,v,w*.41,w*.41,shade)
     }
     c.restore()
   }
   c.restore()
 }
 function wings(c,x,y,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(.7+size*.25,.7+size*.25)
   for(const j of [-1,1]){
     c.save();c.scale(j,1)
     const f=grad(c,10,26,49,-35,[shade,shade+'b5',shade])
     shape(c,'M2 3 C25 -61 89 -68 54 -12 Q48 -1 33 4 C64 23 25 63 8 27 Z',f,shade+'95',1.8)
     for(const [u,v,w] of [[41,-22,9],[26,18,8],[42,-38,3],[53,-27,3],[49,-14,3],[23,-11,5],[19,27,3],[33,12,3]])
       oval(c,u,v,w,w,'#fff3d4b8')
     oval(c,41,-22,5,5,shade);oval(c,26,18,4,4,shade)
     shape(c,'M0 -3 Q3 -25 12 -23',null,shade,2.4);oval(c,12,-23,2,2,shade);c.restore()
   }
   oval(c,0,6,3.8,20,shade);c.restore()
 }
 function paint(x,y,a){
   if(mode===0||mode===1)feet(wash,x,y,a,mode===0)
   else if(mode===2)wings(wash,x,y,clamp(sin(a)*.3,-.25,.25))
   else dab(x,y)
 }
 function begin(x,y){
   guide.reset(t);if(mode===3)triedFox=true
   flight=null
   const r=mode===3?19+size*8:mode===4?38:radii[size]
   const spacing=mode===0?13:mode===1?101:mode===2?151:max(2,r*.23)
   touch={type:'stroke',r,brush:brush(r,mode===3),spacing,next:spacing,path:[{x,y,d:0,a:0}],side:x>W*.5?-1:1}
   wash.clearRect(0,0,W,H);wash.save();wash.clip(paper)
   paint(x,y,0);if(mode>=0&&mode<4)play(mode,.16,.47,mode===3?'fox':'pop')
 }
 function extend(x,y){
   let h=touch,p=h.path.at(-1),d=hypot(x-p.x,y-p.y)
   if(d<1)return
   const a=atan2(y-p.y,x-p.x),l=p.d+d
   if(h.path.length===1)p.a=a
   while(h.next<=l){
     let f=(h.next-p.d)/d
     paint(p.x+f*(x-p.x),p.y+f*(y-p.y),a);h.next+=h.spacing
   }
   if(a&&mode===1&&Math.floor(l/h.spacing)>Math.floor(p.d/h.spacing))play(1,.17,.3,'pea')
   if(x<112)h.side=1
   if(x>W-112)h.side=-1
   h.path.push({x,y,d:l,a})
 }
 function composite(c){
   c.save()
   c.globalAlpha=[.71,.96,.83,.88,.68,1][mode+1]
   if(mode===4)c.globalCompositeOperation='destination-out'
   c.drawImage(wet,0,0);c.restore()
 }
 function finish(cancel){
   wash.restore()
   if(!cancel){
     remember()
     composite(ink)
     lastPath=mode===4?[]:touch.path
     if(mode===0||mode===1||mode===2)run(mode,lastPath)
     persist()
   }
   wash.clearRect(0,0,W,H);touch=null
 }
 function run(who,path){
   const d=path.at(-1).d
   flight={who,path,d,start:t,end:clamp(d/365,.69,5.6)}
 }
 function along(path,d){
   if(path.length===1)return path[0]
   let l=1,r=path.length-1
   while(l<r){let i=(l+r)>>1;if(path[i].d<d)l=i+1;else r=i}
   const p=path[l-1],q=path[l],f=clamp((d-p.d)/(q.d-p.d))
   return {x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f,a:q.a}
 }
 function selectAnimal(i){
   if(mode===i){mode=-1;flight=null;play(0,.15,.38,'pop');return}
   mode=i;blink=t;flight=null
   play(i,.22,.52,i===3?'fox':'pop')
   if(i===0&&lastPath.length){
     // Les formigues segueixen el camí que hi havia abans del toc.
     remember()
     const color=idx===6?'#502201':shade
     ink.save();ink.clip(paper);ink.globalAlpha=.84
     for(let q=0;q<=lastPath.at(-1).d;q+=13){
       const p=along(lastPath,q)
       feet(ink,p.x,p.y,p.a,true,color)
     }
     ink.restore();persist();run(i,lastPath)
     // La petjada queda desada encara que sortim abans que les tres arribin.
     flight.trail=make();flight.trail.getContext('2d').drawImage(old.at(-1).c,0,0)
     flight.next=0;flight.color=color
   }
 }
 function actor(i,x,y,w,angle=0,flip=false){
   const f=art(critters[i])||art(['ant','fish','bee','listen'][i])
   if(!f)return
   const scale=min(w/f.width,(i===3?w*1.06:w*1.2)/f.height)
   g.save();shadow(g,6);pic(f,x,y,f.width*scale,angle,flip);g.restore()
 }
 function visitors(){
   if(touch?.type==='stroke'&&mode>=0&&mode<4){
     const p=touch.path.at(-1)
     if(mode===3){
       // El pinzell és la punta de la cua. El cos queda sempre cap al centre.
       const side=touch.side
       const tilt=clamp((p.y-H+172)/130)*-.91*side
       g.save();g.translate(p.x,p.y);g.rotate(tilt+.094*sin(16*t));g.translate(57*side,42)
       actor(3,0,0,144,0,side>0)
       g.restore()
       oval(g,p.x,p.y,11,9,shade+'c2');spark(p.x+5,p.y-5,5)
     }else if(mode===0){
       for(let j=0;j<3;j++){
         const a=along(touch.path,p.d-j*56)
         if(j&&p.d<j*56)continue
         actor(0,a.x,a.y-18+sin(t*22+j)*3,42,.13*sin(t*19+j),cos(a.a)<0)
       }
     }else if(mode===1)actor(1,p.x,p.y-38-39*Math.abs(sin(p.d*.0311)),85)
     else actor(2,p.x,p.y-60,72+15*sin(t*15),.14*sin(9*t))
   }
   if(!flight)return
   const f=flight,age=t-f.start
   if(age>f.end+.65){flight=null;return}
   for(let i=0;i<(f.who===0?3:1);i++){
     const delay=min(.24,55*f.end/max(1,f.d))*i
     let a=(age-delay)/f.end
     if(a<0||age-delay>f.end+.2)continue
     const p=along(f.path,f.d*a)
     let osc=sin((t*22+i)),x=p.x,y=p.y,rot=.075*osc
     if(f.who===0)y+=-17+3*osc
     if(f.who===1)y+=-29-64*Math.abs(sin(a*f.d/101*PI))
     if(f.who===2){x+=22*sin(6*a);y-=31+58*sin(PI*a);rot=.22*sin(12*a)}
     g.save();g.globalAlpha=clamp(a*12+.25)*clamp((1.24-a)*7)*clamp(1-(age-delay-f.end)*5)
     actor(f.who,x,y,[46,79,79+16*sin(t*20)][f.who],rot,cos(p.a)<0)
     g.restore()
   }
 }
 function ring(x,y,r,fill,col,w=2,ry=r){
   g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU)
   if(fill){g.fillStyle=fill;g.fill()}
   if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 }
 function badge(x,y,w,h,fill,edge='#8b4416'){
   g.save();shadow(g,6);g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,h/2)
   g.lineWidth=7;g.strokeStyle=edge;g.stroke();g.fillStyle=fill;g.fill();g.restore()
   g.lineWidth=2;g.strokeStyle='#ffecb3';g.stroke()
 }
 function text(x,y,size,str,col='#57280b'){
   g.fillStyle=col;g.textAlign='center';g.textBaseline='middle'
   g.font='900 '+size+'px system-ui, sans-serif';g.fillText(str,x,y)
 }
 function tools(){
   let brown=grad(g,0,17,0,88,['#6d411f','#49210a','#321007'])
   let gold=grad(g,0,17,0,88,['#fffad4','#ffdc6b','#e9921c'])
   badge(738,53,285,70,brown)
   for(let i=0;i<8;i++){
     let x=buttons[i],y=53
     g.save();g.translate(x,y)
     if(i<2){
       if(![old,future][i].length)g.globalAlpha=.58
       badge(0,0,71,71,brown)
       if(i)g.scale(-1,1)
       shape(g,'M-23 -4 L-3 -23 V-11 Q26 -9 19 18 Q12 0 -3 2 V13 Z','#fff7cc')
     }
     if(!available&&(i===2||i===6))g.globalAlpha=.48
     if(i===2){
       badge(0,0,71,71,mode===4?gold:brown)
       g.rotate(-.8)
       g.beginPath();g.roundRect(-22,-14,44,28,5)
       g.fillStyle='#ffaba3';g.fill();g.strokeStyle='#ffd9b2';g.lineWidth=2;g.stroke()
       g.beginPath();g.roundRect(-4,-14,26,28,[0,4,4,0]);g.fillStyle='#e3eeff';g.fill()
       line(g,-4,-14,-4,14,'#5e418c',2)
     }
     if(i>=3&&i<=5){
       if(size===i-3)ring(0,0,29,'#fff7e2','#f4be56',3)
       ring(0,0,[7,13,22][i-3],shade,'#ffd991',1.8)
     }
     if(i===6){
       badge(0,0,71,71,brown)
       shape(g,'M-16 -9 L-13 18 Q-12 21 -10 21 H10 Q12 21 13 18 L16 -9 Z','#fff5d5')
       for(let j of [-7,0,7])line(g,j,-3,j*.85,14,'#99532b',2.8)
       line(g,-18,-15,18,-15,'#fff2d6',5);line(g,-6,-21,6,-21,'#fff2d6',4)
     }
     if(i===7){
       if(!available)g.globalAlpha=.52
       badge(0,0,219,71,gold)
       shape(g,'M-86 -19 H-44 V24 L-65 13 L-86 24Z','#cb2d33','#74241c',2.6)
       line(g,-91,-20,-39,-20,'#803415',5)
       g.lineJoin='round'
       shape(g,'M-76 -1 L-68 7 L-53 -9',null,'#fff9c9',5)
       text(30,0,28,'PENJA’L')
     }
     g.restore()
   }
 }
 function palette(){
   for(let i=0;i<7;i++){
     let x=126,y=140+i*93,active=idx===i||second===i
     g.save();g.translate(x,y)
     if(active){
       let u=sin(t*3)*2.5
       g.shadowBlur=15;g.shadowColor='#ffd14d'
       ring(0,0,59+u,'#ffec85','#fff6bd',4,43+u)
       g.shadowBlur=0
     }
     g.save();shadow(g,7)
     const wood=grad(g,0,-34,0,42,['#f8bd57','#995624','#68220b','#c4691f'])
     shape(g,'M-54 -3 C-46 60 41 61 54 -3Z',wood,'#65260b',3)
     ring(0,-4,54,'#faca70','#6b300b',3,35)
     g.restore()
     ring(0,-4,48,'#995623','#fff199',2,30)
     let ink=grad(g,0,-29,0,25,['#411422',colors[i],colors[i]])
     ring(0,-1,46,ink,'#692505',1.6,27)
     oval(g,-22,-9,12,4,'#fffde8aa',-.25);oval(g,-6,-12,4,2,'#fffce7ca')
     ring(22,9,6,colors[i],'#fff4d888',2,4)
     g.save();shadow(g,4)
     if(i===6){
       pic('leaf08',-62,-5,62,-.65)
       g.shadowBlur=0;g.shadowOffsetY=0
       for(let j=0;j<52;j++){
         const px=-62+sin(j*3.4)*(22-j*.27)
         const py=7-j*.52+5*sin(j)
         oval(g,px,py,4+j%3,3+j%2,['#7b3710','#59260e','#af602b','#cf8339','#532511'][j%5])
       }
     }else pic(art(spices[i])||art('flower1'),-61,-10,62,-.13+.045*sin(i+t*2))
     g.restore()
     if(active){
       shape(g,'M71 -12 L55 0 L71 12 Z','#fffadb','#7a3409',3.3)
       spark(39,-24,8+sin(t*4)*4)
     }
     g.restore()
   }
   if(second>=0){
     g.save();shadow(g,5);ring(181,(ysColor(idx)+ysColor(second))/2,23,shade,'#fff3b7',5);g.restore()
   }
 }
 function friends(){
   for(let i=0;i<4;i++){
     let y=ys[i],on=mode===i,d=sin(t*3+i*1.6)
     if(on){
       const f=g.createRadialGradient(1415,y,32,1415,y,i===3?115:88)
       f.addColorStop(0,'#fff796');f.addColorStop(1,'#ffba0000')
       oval(g,1415,y,118,111,f)
     }
     oval(g,1415,y+(i===3?78:45),i===3?87:49,10,'#45210366')
     const hop=on?max(0,sin((t-blink)/.48*PI))*(t-blink<.48?25:0):0
     const moving=touch?.type==='stroke'&&on
     // Rosset baixa del cantó quan acompanya el dit.
     if(!moving&&!(flight&&flight.who===i&&i!==0)){
       actor(i,1413,y+3*d-hop,[107,131,125,200][i]+(i===2?d*8:0),d*.055)
     }
     const cx=1355,cy=i===3?552:y-37
     if(on){
       ring(cx,cy,20,shade,'#fcfff0',4)
       shape(g,'M'+(cx-10)+' '+(cy-1)+' l7 7 l13 -14',null,'white',4)
     }else dot(cx,cy,12)
   }
 }
 function confirm(){
   g.fillStyle='#3e150596';g.fillRect(0,0,1536,864)
   g.save();shadow(g,23)
   g.beginPath();g.roundRect(449,278,638,286,63)
   g.fillStyle='#fff5cf';g.fill();g.strokeStyle='#7d4014';g.lineWidth=18;g.stroke()
   g.strokeStyle='#efb338';g.lineWidth=9;g.stroke();g.restore()
   text(768,356,38,'ESBORRAM EL DIBUIX?')
   for(let i=0;i<2;i++){
     let x=i?896:637,y=464
     badge(x,y,204,88,i?'#faca53':'#89539a')
     text(x,y,39,i?'SÍ':'NO',i?'#613006':'white')
   }
 }
 const ysColor=i=>140+i*93
 const cup=(x,y)=>x>13&&x<210&&y>95&&y<745?clamp(round((y-140)/93),0,6):-1
 function mix(a,b){
   let pair=[a,b].sort().join('')
   const fruit={'02':'#f55a01','04':'#913f86','14':'#ab6fc0','24':'#45a247','25':'#a97553','34':'#138f88','03':'#904320'}
   if(fruit[pair])return fruit[pair]
   let A=parseInt(colors[a].slice(1),16),B=parseInt(colors[b].slice(1),16)
   return '#'+[16,8,0].map(n=>round(((A>>n&255)+(B>>n&255))/2).toString(16).padStart(2,'0')).join('')
 }
 function choose(i,drag){
   if(i<0)return
   if(!drag){idx=i;second=-1}else second=i===idx?-1:i
   shade=second<0?colors[idx]:mix(idx,second)
   if(mode===4)mode=-1
   play(i,.22,.52,'pop')
   dust(125,ysColor(i))
 }
 function draw(x,y){return g.isPointInPath(paper,x-X,y-Y)}
 function down(x,y){
   if(closed)return
   guide.reset(t)
   if(query){
     const n=y>=401&&y<=530&&x>515&&x<1020?(x>774?1:0):-1
     if(n>=0){
       query=false
       if(n){
         remember();ink.clearRect(0,0,W,H);lastPath=[];persist()
       }
       play(n,.2,.6,'pop')
     }
     return
   }
   if(y<=101){
     const i=buttons.findIndex((a,k)=>Math.abs(x-a)<(k===7?122:46))
     if(i<0)return
     if(i===0){restore(old,future);return}
     if(i===1){restore(future,old);return}
     if(!available&&(i===2||i===6||i===7)){guide.ask();play(1,.17,.46,'pop');return}
     if(i===2){mode=mode===4?-1:4;flight=null}
     if(i>2&&i<6)size=i-3
     if(i===6)query=true
     if(i===7){go('penja');return}
     play(i,.22,.54,'pop');return
   }
   if(draw(x,y)){begin(x-X,y-Y);return}
   const i=cup(x,y)
   if(i>=0){choose(i,false);touch={type:'cup',i};return}
   if(x>1300&&y<746){
     const n=ys.findIndex((a,i)=>Math.abs(a-y)<(i===3?111:74))
     if(n<0)return
     selectAnimal(n);if(n===3)guide.ask();touch={type:'actor',n}
   }
 }
 function move(x,y){
   if(!touch)return
   if(touch.type==='stroke'){
     extend(clamp(x-X,0,W),clamp(y-Y,0,H))
     return
   }
   if(draw(x,y)){
     if(touch.type==='actor')mode=touch.n
     begin(x-X,y-Y)
   }else if(touch.type==='cup'){
     const n=cup(x,y)
     if(n>=0&&n!==touch.i){choose(n,true);touch.i=n}
   }
 }
 function up(x,y,cancel){
   if(!touch)return
   if(!cancel)move(x,y)
   if(touch?.type==='stroke')finish(cancel)
   else touch=null
 }
 function frame(dt){
   if(closed)return
   t+=dt
   g.drawImage(board,0,0)
   g.save();g.translate(X,Y)
   if(touch?.type==='stroke'&&mode===4){
     // La goma esborra únicament la tinta, no el fons de fusta.
     const c=touch.preview||(touch.preview=make()),z=c.getContext('2d')
     z.clearRect(0,0,W,H);z.drawImage(image,0,0);composite(z);g.drawImage(c,0,0)
   }else{
     if(flight?.trail&&(t-flight.start)<flight.end){
       const c=flight.trail.getContext('2d')
       c.save();c.clip(paper);c.globalAlpha=.84
       while(flight.next<=flight.d*(t-flight.start)/flight.end){
         const p=along(flight.path,flight.next)
         feet(c,p.x,p.y,p.a,true,flight.color);flight.next+=13
       }
       c.restore();g.drawImage(flight.trail,0,0)
     }else g.drawImage(image,0,0)
     if(touch?.type==='stroke')composite(g)
   }
   visitors()
   g.restore()
   tools();palette();friends()
   for(let q of bits){
     const a=t-q.a
     if(a<.58)oval(g,q.x+q.dx*a,q.y+q.dy*a+220*a*a,5*(1-a/.58),5*(1-a/.58),q.col)
   }
   bits=bits.filter(q=>t-q.a<.58)
   if(query){confirm();if(guide.asked){dot(557,464,11);dot(976,464,11)}}
   else if(!touch&&!flight){
     const from=[1371,593],band=[768,165]
     if(mode===4){
       if(guide.asked)guide.show(t,'colour','TRIA UN COLOR',[123,ysColor(idx)],from,null,band)
     }else if(!available||mode===3&&!triedFox)guide.show(t,'paint','PINTA AMB EL DIT',[485,478],from,u=>[485+557*u,478-156*sin(u*PI)],band)
     else if(mode<0&&!triedFox&&!guide.asked)guide.show(t,'fox','',[1416,637],[1078,475])
     else if(old.length||guide.asked)guide.show(t,'hang','PENJA’L',[1160,52],from,null,band)
   }
 }
 return {frame,down,move,up,help:guide.ask,back(){if(query){query=false;guide.reset(t);return true}return false},close(){if(touch?.type==='stroke')finish(true);closed=true;old=[];future=[]},
    state:()=>({shade,mode,size,undo:old.length,redo:future.length,query,flight:flight?.who,distance:lastPath.at(-1)?.d||0})}
}
