;window.festa11=ctx=>{
 const {g,art,pic,dot,play,spark}=ctx
 const {sin,cos,abs,hypot,min,max,PI}=Math,cl=(v,l,h)=>max(l,min(h,v)),key='enu.diminut.festa.11',db=enllac.storage
 const actors=['girl','listen','worker','granota','eri','lady','ratoli','bee','firefly','ala'],width=[130,204,106,144,141,108,124,111,101,132]
 const deco=['petal','flower4','leaf08','flower0','violet','ala','fan'],food=['potet','berry','petal','seed0','violet','leaf08','galeta']
 const menu=['AMICS','GUARNEIX','PASTÍS','JUGA'],tools=['pea','flower3','flower0','fan','nut','bell09']
 let S={people:[{i:0,x:535,y:490},{i:1,x:800,y:505},{i:2,x:1085,y:524}],items:[],layers:1,paint:[],garland:false,pad:[],lamp:false}
 try{let s=JSON.parse(db.getItem(key));if(s?.people)S=s}catch{}
 let t=0,m=0,choice=-1,drag,hit=[],fly=[],reactions={},next=4,dirty=false,wind=-10,beat=-100,serve=false,undo=[],hint=0,lastJam=0,sneak=8,steal=0,stage=0
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 function save(){try{db.setItem(key,JSON.stringify(S))}catch{document.querySelector('#warn').hidden=false}}
 S.people.forEach(p=>delete p.from)
 let freeze=0,peek=-1,solo=0,ants=0,stolen=false
 function remember(){undo.push(JSON.stringify(S));if(undo.length>24)undo.shift()}
 function box(x,y,w,h,c,r=30){g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fillStyle=c;g.fill();g.strokeStyle='#ffde91';g.lineWidth=4;g.stroke()}
 function label(x,y,l,n=26){g.font='900 '+n+'px system-ui';g.fillStyle='#fff5cf';g.textAlign='center';g.fillText(l,x,y+n*.34)}
 function disc(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function btn(x,y,w,l,f,on=false){box(x,y,w,69,on?'#99400d':'#472139f5',36);label(x,y,l,w<160?22:26);hit.push({x,y,w,h:78,f})}
 const fox=()=>S.people[1]
 function burst(x,y){for(let i=0;i<11;i++)fly.push({x,y,a:6.28*i/11,t})}
 function react(p,k='jump',dur=2){reactions[p.i]={k,start:t,end:t+dur};burst(p.x,p.y-45)}
 function meet(p,q){
 if(!q||q===p)return
 let a=p.i===1?q:p,b=p.i===1?p:q
 if(b.i===1&&a.i===8){react(a,'shine',3);react(b,'nose',3);play(4,.51,.5,'win');return}
 if(b.i===1&&a.i===3){react(a,'jump',3);react(b,'copy',3);play(2,.35,.55,'pop');return}
 let kind=['dance','jump','march','jump','roll','hide','taste','flutter','shine','flutter'][a.i]
 react(a,kind);react(b,kind==='roll'?'jump':kind);play(a.i,.24,.64,'pop')
 }
 function invite(i,x,y){
 let p=S.people.find(o=>o.i===i)
 if(!p){let j=i-3;p={i,x:0,y:0};S.people.push(p);p.from=t}
 p.x=x??[225,1290,386,990,143,1375,698][i-3];p.y=y??[418,430,284,294,620,616,273][i-3]
 react(p);play(i,.41,.8,'win')
 }
 function actor(p){
 let r=reactions[p.i],k=r&&r.end>t?r.k:'',a=k?t-r.start:0,j=abs(sin(a*6)),w=width[p.i],x=p.x,y=p.y,rot=.045*sin(t*2+p.i)
 if(p.from!=null&&t-p.from<1&&drag?.p!==p){let u=max(0,1-t+p.from)**2;x+=( (p.i===3?1360:300)-x)*u;y+=(212-y)*u}
 if(k==='copy')y-=max(0,sin((a-.34)*6))*114
 if(k==='nose')spark(x+(x>768?-1:1)*w*.32,y-23,20+10*sin(t*9))
 if(k==='jump'&&p.i===3)y-=52*j
 if(k==='shine'&&p.i===8){x+=(fox().x+66-x)*sin(PI*a/3);y+=(fox().y-90-y)*sin(PI*a/3)}
 if(k==='taste'&&p.i===6){x+=(768-x)*sin(PI*a/2)*.62}
 if(k==='march'&&p.i===2)for(let i=1;i<4;i++)pic('ant',x+i*41,y+25+6*sin(9*t+i),43)
 if(freeze>t){rot=p.i===peek?.28*sin(t*12):.15;y-=p.i===peek?17*abs(sin(t*7)):0;k='';j=0}
 let pad=S.pad.find(o=>dist(o,p)<95)
 disc(x,y+w*.39,w*.45,14,'#48200649')
 if(pad&&freeze<t)y-=abs(sin(t*(p.i===3?5:3.7)))*(p.i===3?223:p.i===2?65:133)
 if(p.i>=7&&freeze<t)y+=14*sin(3*t+p.i)
 if(k==='jump'||k==='dance'||k==='flutter'||t-beat<30){y-=j*73;rot+=.22*sin(7*(t+p.i));if(!k)y-=25*abs(sin(t*6+p.i))}
 if(k==='roll')rot+=PI*2*a
 if(k==='march')x+=38*sin(a*5)
 if(k==='shine')spark(x,y-48,38*j)
 if(k==='taste')pic('berry',x+45,y+25,56,.3)
 if(k==='hide')y+=j*38
 if(k==='eat'){
 let u=min(1,a*1.6),X=x+(768-x)*(1-u),Y=y+(387-y)*(1-u)-sin(u*PI)*111
 if(p.i===3){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=11;g.strokeStyle='#eb5274';g.stroke()}
 pic('galeta',X,Y,(p.i===2?145:90)*(1-.65*min(a/2,1)));pic('berry',X,Y-10,32)
 if(p.i===4)pic('berry',x+40,y-66,44)
 if(p.i===2)for(let j of [-1,1])pic('ant',X+j*51,Y+45,47)
 }
 if(p.i===1&&steal>t){let u=sin(PI*(steal-t)/2);x+=(768-x)*u*.65;y+=(381-y)*u*.73;pic('berry',x-59,y+4,58)}
 if(p.i===1&&steal>0&&steal<t){steal=0;dirty=true}
 if(p.i===1&&sneak-t<2&&sneak>t&&S.paint.length&&!serve)rot-=.27
 let sprite=p.i===1&&dirty?'llepa':actors[p.i],h=w*art(sprite).height/art(sprite).width
 g.save();g.translate(x,y);g.rotate(rot)
 if(p.wings)pic('ala',0,-5,w*1.73,.12*sin(t*9))
 pic(sprite,0,0,w,0,p.i!==0&&x>768)
 if(k==='hide')pic('berry',0,25,w*.85)
 if(p.skirt)for(let i=-2;i<=2;i++)pic('petal',i*w*.15,h*.22,w*.47,i*-.31+1.5)
 if(p.hat)pic(p.hat,0,-h*.43,w*.65,.12*sin(t*4))
 if(p.i===1&&dirty){disc(0,-12,14,9,'#b20f29');disc(12,2,6,6,'#e81c30');dot(54,0,9)}
 g.restore()
 pX[p.i]={x,y}
 }
 const pX={}
 function cake(x,y,r,edit){
 g.save();g.translate(x,y);g.scale(r/204,r/204)
 for(let i=S.layers-1;i>=0;i--){disc(0,23+i*23,211,183,'#88370d');disc(0,14+i*23,209,182,'#c71d34');pic('galeta',0,i*23,409)}
 g.save();g.beginPath();g.arc(0,0,193,0,7);g.clip()
 for(let p of S.paint){if(p.k==='potet'){disc(p.x,p.y,12,12,'#ba1033');disc(p.x-3,p.y-4,5,3,'#ec4147')}else pic(p.k,p.x,p.y,69,p.x/47)}
 g.restore();g.restore()
 }
 function plaza(empty=false){
 g.drawImage(art('placa11'),0,0,1536,864)
 if(false){g.fillStyle='#20144575';g.fillRect(0,0,1536,864);for(let i=0;i<24;i++)spark(760+707*sin(t*.23+i*11),319+225*cos(t*.62+i*7),6+4*sin(4*t+i))}
 light12();if(S.garland)for(let i=0;i<=26;i++){let x=189+i*44,y=88+89*abs(sin(i*PI/13));pic(i%3?'petal':'flower4',x,y,60,.2*sin(t*2+i))}
 if(S.sail)pic('flower4',1344,164,92,.18*sin(t*2))
 for(let p of S.items)pic(p.k,p.x,p.y,92,.1*sin(t+p.x))
 for(let p of S.pad){pic('leaf08',p.x,p.y+28,164);pic('pea',p.x,p.y+37+8*cos(t*7),80)}
 if(S.layers>1||S.paint.length||serve){for(let side of [-1,1]){box(770+side*66,435,23,59,'#5e2715',7)}
 disc(770,407,125,49,'#622812');disc(770,395,124,44,'#e69338');cake(770,369,82,false)
 if(t<ants)for(let j of [-1,0,1])pic('ant',770+j*62,453+sin(11*t+j)*6,57)}
 if(stage>t)for(let i=0;i<5;i++)pic('flower0',772+152*cos(i*1.257+2*t),160+75*sin(i*1.257+2*t),90,3*t)
 if(!empty)rabbitFrame();if(empty){
 for(let j=0;j<4;j++){let x=346+j*287;pic('leaf08',x,542+59*sin(j),173);pic('flower'+j,x,495+59*sin(j),114)}
 return}
 for(let p of [...S.people].sort((a,b)=>a.y-b.y))actor(p)
 if(t-wind<4)for(let i=0;i<24;i++)pic(i%2?'petal':'leaf08',((t-wind)*555+i*123)%1850-130,328+199*sin(t*3+i*56),67,t*4+i)
 if(freeze>t){box(768,131,383,60,'#462042');label(768,131,'QUI ES MOU?')}
 if(serve)for(let p of S.people){let o=pX[p.i];dot(o.x+43,o.y-33,9)}
 if(!serve&&t<sneak&&sneak-t<2&&S.paint.length)dot(fox().x,fox().y-78)
 if(!serve&&S.paint.length&&t>sneak){steal=t+2;sneak=t+17;play(1,.17,.35,'pop')}
 if(t>next&&!drag&&!serve&&freeze<t&&t-beat>30){next=t+5;let p=S.people[2+Math.floor(Math.random()*(S.people.length-2))];meet(p,fox())}
 }
 function frame(dt){
 t+=dt;hit=[];if(scene==="pic13"){photoFrame();return}advance12(dt);if(scene==="wheel"){wheel.frame(dt);return}if(scene==="music"){orchestra();return}
 if(m===2){g.drawImage(art('taula'),0,0,1536,864);pic('girl',273,442,207);pic(dirty?'llepa':'listen',1263,444,284,0,true);cake(768,403,233,true);btn(1283,642,302,'REPARTEIX',()=>{m=0;choice=-1;serve=true;ants=t+4;freeze=0;beat=-100},true)}
 else plaza()
 for(let f of fly){let u=t-f.t;if(u<1)spark(f.x+102*u*cos(f.a),f.y+90*u*sin(f.a)-40*u,13*(1-u))}
 fly=fly.filter(f=>t-f.t<1)
 let list=[actors.slice(3),deco,food,tools][m]
 box(768,795,1060,125,'#451c21e6',57)
 list.forEach((k,i)=>{let x=768+(i-(list.length-1)/2)*145
 if(i===choice)disc(x,795,64,61,'#feb330')
 pic(k,x,795,Math.min(104,95*art(k).width/art(k).height),k==='fan'&&t-wind<4?t*9:0)
 hit.push({x,y:795,w:136,h:124,k,i})})
 menu.forEach((l,i)=>btn(273+i*154,56,149,l,()=>{m=i;choice=i===2?0:-1;serve=false},i===m))
 btn(928,56,205,'ORQUESTRA',()=>open12('music'),true)
 btn(1128,56,162,'SÍNIA',()=>open12('wheel'),true)
 if(m!==2)sun12()
 btn(128,797,188,'↶ DESFÉS',()=>{if(undo.length){S=JSON.parse(undo.pop());save()}})
 btn(1415,797,203,serve?'ACABA':m===2?'PLAÇA':'TREU',()=>{if(serve||m===2){m=0;serve=false;choice=-1;ants=t+4;sneak=t+7}else choice=choice===99?-1:99},choice===99)
 if(m===0&&!serve)buttons13();if(drag?.k&&drag.moved)pic(drag.k,drag.x,drag.y,99)
 }
 function who(x,y){return [...S.people].sort((p,q)=>dist(pX[p.i]||p,{x,y})-dist(pX[q.i]||q,{x,y})).find(p=>dist(pX[p.i]||p,{x,y})<max(width[p.i]*.64,76))}
 function jam(x,y){let u=(x-768)*204/233,v=(y-403)*204/233;if(hypot(u,v)>190||S.paint.length>=2200)return
 let old=S.paint.at(-1),n=drag?.drew&&old?Math.ceil(hypot(u-old.x,v-old.y)/8):1
 for(let i=1;i<=n;i++)S.paint.push({k:'potet',x:n===1?u:old.x+(u-old.x)*i/n,y:n===1?v:old.y+(v-old.y)*i/n})
 drag.drew=true}
 function use(k,x,y,tap){
 let p=who(x,y);play(2,.22,.55,'pop')
 if(m===0){invite(actors.indexOf(k),tap?undefined:x,tap?undefined:y);return}
 if(m===2){if(k==='galeta')S.layers=S.layers%3+1
 else if(k!=='potet'&&hypot(x-768,y-403)<211)S.paint.push({k,x:(x-768)*.875,y:(y-403)*.875});return}
 if(k==='fan'){wind=t;react(fox());for(let p of S.people)if(p.hat)react(p,'dance');return}
 if(m===3){if(k==='pea'){if(S.pad.length<8)S.pad.push({x,y})}
 if(k==='flower3'){
 if(t-beat<30){beat=-1000;freeze=t+12;peek=S.people[Math.floor(Math.random()*S.people.length)].i;play(2)}
 else{freeze=0;beat=t;play(1,.6,1,'win')}}
 if(k==='flower0')stage=t+8
 if(k==='nut')S.sail=!S.sail
 if(k==='bell09')toggle12()
 return}
 if(tap)return
 if(y<216&&x>1200)S.sail=true
 else if(y<216)S.garland=true
 else if(p){if(k==='ala')p.wings=!p.wings;else if(k==='petal')p.skirt=!p.skirt;else p.hat=k;react(p)}
 else if(S.items.length<60)S.items.push({k,x,y})
 }
 function down(x,y){if(scene==="pic13")return photoDown(x,y);if(!scene&&m===0&&!serve&&rabbitDown(x,y))return;
 if(scene==='wheel')return wheel.down(x,y)
 if(scene==='music')return conduct(x,y)
 if(m!==2&&hypot(x-1446,y-sunY())<72){sunDrag={y};return}
 let h=hit.find(o=>abs(o.x-x)<o.w/2&&abs(o.y-y)<o.h/2)
 if(h?.f){h.f();play(1,.13,.5);return}
 if(h){choice=h.i;drag={...h,start:{x,y}};return}
 if(y<99||y>725)return
 let p=who(x,y)
 if(p&&freeze>t){if(p.i===peek){freeze=0;react(p);play(4,.46,.88,"win")}else play(0,.15);return}
 if(serve&&p){react(p,'eat',2.4);if(p.i===1){dirty=true;steal=0};play(p.i,.34);return}
 remember()
 if(choice===99){
 if(p){let costume=p.hat||p.wings||p.skirt;delete p.hat;delete p.wings;delete p.skirt;if(!costume&&p.i>=3)S.people.splice(S.people.indexOf(p),1)}
 else if(y<216){if(x>1200)S.sail=false;else S.garland=false}
 else for(let arr of [S.items,S.pad]){let i=arr.findIndex(o=>dist(o,{x,y})<88);if(i>=0)arr.splice(i,1)}
 save();return}
 drag={x,y,start:{x,y}}
 if(m===2){if(x>1100&&dirty){dirty=false;play(3);return}if(choice===0)jam(x,y);else if(choice>0)use(food[choice],x,y,false);return}
 if(m===1&&choice>=0){use(deco[choice],x,y,false);choice=-1;return}
 if(p){drag.p=p;drag.dx=p.x-x;drag.dy=p.y-y;if(p.i===1){dirty=false;sneak=t+16;steal=0}return}
 if(y<233&&x>530&&x<1020){beat=t;play(3,.5,1,'win')}
 else if(x>1190&&y<245)S.sail=!S.sail
 else if(hypot(x-770,y-369)<110&&S.paint.length){m=2;choice=0}
 else drag.obj=[...S.items,...S.pad].reverse().find(o=>dist(o,{x,y})<70)
 }
 function move(x,y){if(scene==="pic13")return photoMove(x,y);if(tickle){rub(x,y);return}
 if(scene==='wheel')return wheel.move(x,y)
 if(sunDrag){if(abs(y-sunDrag.y)>6){sunDrag.m=true;target=dusk=cl((y-162)/415,0,1)}return}
 if(scene==='music')return wave(x,y)
 if(!drag)return
 drag.x=x;drag.y=y;if(dist(drag.start,{x,y})>9)drag.moved=true
 if(drag.k)return
 if(m===2&&choice===0)jam(x,y)
 let p=drag.p||drag.obj;if(p&&drag.moved){p.x=cl(x+(drag.dx||0),99,1437);p.y=cl(y+(drag.dy||0),235,633);delete p.from}}
 function up(x,y,cancel){tickle=null;if(scene==="pic13"){moving=null;return}
 if(scene==='wheel')return wheel.up(x,y,cancel)
 if(sunDrag){if(!sunDrag.m)toggle12();else{target=dusk>.49?1:0;S.lamp=!!target;save()}sunDrag=null;return}
 if(scene==='music'){finishWave();return}
 if(!drag)return
 if(!cancel&&drag.k){
 let tap=!drag.moved
 remember()
 if(tap&&m===3){x=346+S.pad.length*126;y=583}
 if(tap||y<723)use(drag.k,cl(x,88,1448),cl(y,113,644),tap)
 if(m===2&&drag.k==='galeta')choice=0; if(m!==2&&(m!==1||!tap||drag.k==='fan'))choice=-1
 }
 if(drag.p){let p=drag.p,q=S.people.find(o=>p!==o&&dist(o,p)<211)
 if(q){if(dist(q,p)<111)p.x=cl(q.x+(q.x>768?-149:149),90,1446);meet(p,q)}
 else{react(p);play(p.i,.26)}}
 drag=null;save()}
  let scene='',wheel,dusk=S.lamp?1:0,target=dusk,sunDrag=null,chosen=-1,seats=[],applause=0,watched=false
 const bg=document.createElement('canvas');bg.width=1536;bg.height=864
 function ray(x,y,r,c){let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,'#ffb13a00');disc(x,y,r,r,z)}
 function light12(){
 if(!dusk)return
 g.save();g.fillStyle='rgba(255,111,12,'+(.35*sin(PI*dusk))+')';g.fillRect(0,0,1536,864)
 let z=g.createLinearGradient(0,0,0,864);z.addColorStop(0,'#090d50');z.addColorStop(.6,'#251049');z.addColorStop(1,'#131239')
 g.globalAlpha=dusk*.79;g.fillStyle=z;g.fillRect(0,0,1536,864);g.globalAlpha=dusk
 for(let i=0;i<13;i++){let x=570+32*i,y=42+62*abs(sin(i*PI/6));ray(x,y,51,'#ffc347');spark(x,y,9+sin(t*3+i)*3)}
 for(let [x,y] of [[225,170],[426,185],[764,184],[1347,185],[1150,210]])ray(x,y,128,'#ffcf52df')
 for(let i=0;i<42;i++){let x=774+709*sin(t*.19+i*12),y=386+300*cos(t*.37+i*5),r=4+3*sin(t*3+i);ray(x,y,r*6,'#ffff48');spark(x,y,r)}
 for(let i=0;i<12;i++)disc(1455+39*sin(t+i*28),252+i*5,25+14*sin(t*3+i),1.6,'#ffe9a7aa')
 disc(1260,131,43,43,'#fff6b8');ray(1260,131,116,'#fff9b8')
 if(t%12<5){let x=-185+t%12*362;ray(x,237,85,'#ffde65');pic('firefly',x,237+sin(t*8)*11,53)}
 for(let j=0;j<9;j++){let x=149+j*165,y=680+14*sin(j*2);ray(x,y,60,'#ffb838');pic('flower3',x,y,46);spark(x,y-8,10)}
 
 g.restore()
 }
 const sunY=()=>162+415*dusk
 function sun12(){let y=sunY();g.save();g.strokeStyle='#ffeaad98';g.lineWidth=5;g.setLineDash([6,14]);g.beginPath();g.moveTo(1446,162);g.lineTo(1446,577);g.stroke();g.restore()
 ray(1446,y,94,'#ffdd55');disc(1446,y,48,48,'#813616');disc(1446,y,43,43,'#ffe58f');label(1446,y,dusk>.52?'☾':'☀',49);dot(1482,y-31,10)}
 function toggle12(){target=target?0:1;S.lamp=!!target;save();play(3,.45,.5)}
 function friend(i,x,y,w,a=0){
 let p=S.people.find(o=>o.i===i)||{},k=actors[i],h=w*art(k).height/art(k).width
 g.save();g.translate(x,y);g.rotate(a)
 if(p.wings)pic('ala',0,0,w*1.53,.1*sin(8*t))
 pic(k,0,0,w,0,i===1||x>850)
 if(p.skirt)for(let j=-2;j<=2;j++)pic('petal',j*w*.15,h*.22,w*.47,j*-.31+1.5)
 if(p.hat)pic(p.hat,0,-h*.43,w*.65,.1*sin(t*4))
 g.restore()}
 function cabin(i,x,y,w,b){
 let list=seats[i],n=list.length
 for(let j=0;j<n;j++){let id=list[j],s=n===1?.59:n===2?.44:.31
 friend(id,x+(j-(n-1)/2)*w*(n===2?.4:.29),y-w*(.15+(id===1?.14*b:0)),w*s*(id===0?.73:1),.065*sin(t*3+id))}
 pic('nut',x,y+w*.13,w)
 if(dusk>.35){ray(x,y+w*.22,w*.24,'#ffb931ab');spark(x,y+w*.22,w*.049)}
 if(chosen>=0&&w<200)dot(x,y+47,10)
 }
 function roster(){let a=S.people.map(o=>o.i);return a}
 function pos(j){return [1110+146*(j%3),165+128*Math.floor(j/3)]}
 const party={bg,cabin,night:()=>dusk>.5,toggle:toggle12,
 seats(){box(1258,386,448,601,'#281335cb');roster().forEach((i,j)=>{let [x,y]=pos(j);disc(x,y,60,59,i===chosen?'#f6b732':'#8a5764');friend(i,x,y,i===0?54:87);if(chosen===i)dot(x+37,y-37,10)})
 label(1258,641,chosen<0?'TRIA UN AMIC':'TRIA UNA CISTELLA',26)},
 pick(x,y){roster().forEach((i,j)=>{let [u,v]=pos(j);if(hypot(x-u,y-v)<68){chosen=chosen===i?-1:i;play(i)}})},
 assign(i){if(chosen<0)return false
 let old=seats.find(s=>s.includes(chosen)),dest=seats[i]
 if(dest!==old){old.splice(old.indexOf(chosen),1);if(dest.length>=3)old.push(dest.shift());dest.push(chosen)}
 chosen=-1;play(i,.28,.7,'win');return true},
 swap(i){if(seats[i].length)[seats[i],seats[0]]=[seats[0],seats[i]]},
 audience(replay,puppets){
 if(!replay&&watched){applause=t+2;play(3,.55,.72,'win')}watched=!!replay
 let people=roster()
 people.forEach((id,j)=>{let x=768+112*(j-(people.length-1)/2),jump=applause>t?abs(sin(11*t+j))*42:replay&&id===3?abs(sin(6*t))*38:4*sin(4*t+j)
 friend(id,x,693-jump,id===0?54:82,.11*sin(t*(replay?6:2)+j));if(applause>t)spark(x,593+18*cos(t*9+j),9)})
 }}
 function open12(k){
 scene=k;choice=-1;serve=false;drag=null;freeze=0;beat=-100
 if(k==='wheel'){seats=[[0,1],[],[],[],[],[]];roster().slice(2).forEach((i,j)=>seats[1+j%5].push(i));chosen=-1;wheel=window.sol10({...ctx,party})}
 else{running=true;step=0;nextNote=0}
 }
 function exit12(){scene='';wheel=null;wand=null;sunDrag=null;silence();next=t+5;save()}
 function advance12(dt){
 dusk+=cl(target-dusk,-dt*.42,dt*.42)
 if(scene==='wheel'){plaza(true);bg.getContext('2d').drawImage(g.canvas,0,0)}
 if(scene==='music'){if(wand&&t-wand.last>.34&&!wand.final)running=false;score()}
 }
 const band=[1,3,2,5,6,4,8],instruments=['nut','splash','leaf08','bell09','helix','seed0','gem08']
 let active=[true,true,true,true,true,true,true],running=false,bpm=102,level=.68,step=0,nextNote=0,wand=null,own=false,finale=-10,master=null,pulses=band.map(()=>-1),stick=[795,568]
 const melody=[67,0,69,69,71,0,69,0,66,0,64,62,62,0,0,0,67,0,71,0,69,69,67,0,72,0,64,0,62,0,0,0]
 const personal=ctx.song.map(i=>[67,69,71,74,76][i])
 function silence(){running=false;if(master){master.disconnect();master=null}}
 function voice(i,n,at,len,power){
 let [ac,bus]=ctx.audioBus();if(!ac||enllac.quiet)return
 if(!master){master=ac.createGain();master.gain.value=.58;master.connect(bus)}
 let hz=440*2**((n-69)/12)
 function partial(freq,ratio,amp,d,type='sine'){
 let osc=ac.createOscillator(),gain=ac.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(freq*ratio,at+d)
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(max(.0002,amp*power*level),at+(i===4?.045:.009));gain.gain.exponentialRampToValueAtTime(.0001,at+d)
 osc.connect(gain).connect(master);osc.start(at);osc.stop(at+d+.02)}
 if(i===0)partial(161,.31,.39,.24)
 if(i===1)partial(hz*.65,2.1,.19,.15)
 if(i===2){partial(hz,1,.21,.31,'triangle');partial(hz*3,1,.05,.09)}
 if(i===3){partial(hz,1,.25,.87);partial(hz*2.01,1,.07,.45)}
 if(i===4){partial(hz,1.004,.17,len);partial(hz*2,1,.034,len)}
 if(i===5)for(let j=0;j<7;j++)partial(2481+327*j,.65,.023,.058,'triangle')
 if(i===6){partial(2*hz,1,.097,1.09);partial(3*hz,1,.04,.61)}
 pulses[i]=t
 }
 function score(){
 let [ac]=ctx.audioBus();if(!ac||!running||document.hidden||enllac.quiet){nextNote=0;return}
 let delay=30/bpm
 if(nextNote<ac.currentTime)nextNote=ac.currentTime+.015
 while(nextNote<ac.currentTime+.095){
 let j=step%32,root=[55,50,52,48][Math.floor(j/8)],n=own?personal[step%personal.length]:melody[j]
 let notes=[j%4===0?40:0,j%4===2?64:0,root+[12,19,24,19][j%4],n,j%4===0?root+12:0,j%2?70:0,j%4===2?root+19:0]
 notes.forEach((note,i)=>{if(active[i]&&note)voice(i,note,nextNote,delay*3.8,1)})
 step++;nextNote+=delay}
 }
 const place=i=>[178+196*i,300+58*cos(i*PI/3)]
 function instrument(i,x,y,u){
 g.save();g.translate(x,y);g.rotate(.05*sin(t*4+i))
 function rod(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,7);g.fill();g.strokeStyle='#6f300e';g.lineWidth=2;g.stroke()}
 if(i===2){for(let j=0;j<6;j++)rod(j*19-55,-20+j*3+((step+j)%6===1?u*8:0),17,60-j*5,['#fd8b41','#fabe56','#fada51','#88c849','#30ac97','#95adeb'][j])}
 else if(i===4){g.rotate(-.43);rod(-73,-11,138,22,'#ffcf74');for(let j=0;j<5;j++)disc(j*19-39,0,5,5,'#502411')}
 else if(i===5){for(let d of [-1,1]){g.save();g.rotate(d*(.54+u*.44));rod(-6,-18,12,65,'#dc9f51');pic('seed0',0,-29,46);g.restore()}}
 else if(i===0){pic('nut',0,8,121);disc(0,-14,54,14,'#ffe6ad');for(let d of [-1,1]){g.save();g.translate(44*d,-36);g.rotate(d*(.65-u*.54));rod(-5,-28,10,57,'#b67a32');disc(0,27,9,9,'#ff964a');g.restore()}}
 else pic(instruments[i],0,0,i===6?57:96,.13*sin(i+t*7))
 g.restore()}
 function orchestra(){
 g.drawImage(art('placa11'),0,0,1536,864);light12()
 box(766,342,1379,373,'#481c21a8',88)
 for(let i=0;i<7;i++){let [x,y]=place(i),u=cl(1-(t-pulses[i])*3.6,0,1)
 if(active[i])ray(x,y,139,'#ffe067');disc(x,y+89,82,21,'#401620a6')
 g.save();g.globalAlpha=active[i]?1:.64;friend(band[i],x,y-27*u,i===0?169:125,.13*u);instrument(i,x,y+62,u);g.restore()
 dot(x+59,y-81,10);if(u)spark(x-60,y-72,27*u)}
 box(774,621,1014,172,'#241239a6',74)
 label(766,513,finale>t?'BRAVO!':running?'MOU LA BATUTA':'TOCA LA BATUTA',25)
 friend(0,157,610,131)
 let [x,y]=stick;g.beginPath();g.moveTo(276,686);g.lineTo(x,y);g.strokeStyle='#ffe6a3';g.lineWidth=10;g.stroke();spark(x,y,36);dot(x,y,10)
 if(t<finale)for(let i=0;i<52;i++)spark(760+680*sin(i*31),100+(i*91+(t-finale)*243+900)%540,11)
 btn(430,56,334,running?'Ⅱ   ATURA':'▶   TOCA',()=>{running=!running;nextNote=0},true)
 btn(781,56,302,'TOTHOM',()=>{active.fill(true);running=true})
 btn(1112,56,318,active.some(Boolean)?'SILENCI':'TOTHOM',()=>{active.fill(!active.some(Boolean));running=true})
 btn(190,793,267,'A POC A POC',()=>{bpm=72;running=true})
 btn(496,793,278,'DE PRESSA',()=>{bpm=148;running=true})
 btn(873,793,410,own?'LA MEVA CANÇÓ':'COMENCEM!',()=>{if(personal.length)own=!own;step=0;running=true;nextNote=0})
 btn(1305,793,328,'FINAL ✦',finish12,true);sun12()
 }
 function finish12(){running=false;nextNote=0;finale=t+2;let [ac]=ctx.audioBus();if(ac)for(let i=0;i<7;i++)voice(i,[43,55,62,71,67,74,79][i],ac.currentTime+i*.065,1,.96)}
 function conduct(x,y){
 let h=hit.find(o=>abs(o.x-x)<o.w/2&&abs(o.y-y)<o.h/2);if(h){h.f();return}
 if(hypot(x-1446,y-sunY())<76){sunDrag={y};return}
 if(y<495){let i=cl(Math.round((x-178)/196),0,6);if(hypot(x-place(i)[0],y-place(i)[1])>146)return;active[i]=!active[i];if(active[i]){running=true;let [ac]=ctx.audioBus();if(ac)voice(i,67,ac.currentTime,.38,.7)}return}
 wand={last:t,x,y,dist:0,turn:0,angle:null};running=true;stick=[x,y]
 }
 function wave(x,y){if(!wand||wand.final)return
 let dx=x-wand.x,dy=y-wand.y,d=hypot(dx,dy);if(d<4)return
 let angle=Math.atan2(dy,dx)
 if(wand.angle!==null)wand.turn+=Math.atan2(sin(angle-wand.angle),cos(angle-wand.angle))
 wand.angle=angle;wand.dist+=d
 bpm=.8*bpm+.2*cl(57+d/max(.018,t-wand.last)*.086,64,159)
 level=cl((752-y)/249,.17,1);stick=[cl(x,215,1322),cl(y,117,709)]
 running=true;Object.assign(wand,{x,y,last:t})
 if(abs(wand.turn)>5&&wand.dist>280){wand.final=true;finish12()}}
 function finishWave(){if(wand&&wand.dist>14)running=false;wand=null}

  let rabbit=false,appear=-5,achoo=-10,tickle=null,rubs=0,fruit=-5,poses=[],moving=null,preview=null,album=null,page=0,status='',pending=false
 const production=window.parent!==window&&typeof window.parent.racopapaRecordDisk==='function'?window.parent:null
 const M=production.InventemModel
 const disk=production.racopapaRecordDisk()
 const recordStorage=production.localStorage
 const draft=production.PD02Mirador.festaDraft
 let recordRow=null,recovering=false,discardArmed=false
 function pendingStatus(d){
   if(d.busy)return 'DESANT…'
   if(d.target==='file')try{const info=disk.info();if(!info.writable||!info.loaded)return 'RECUPERA EL PERMÍS A PAPÀ'}catch{return 'RECUPERA EL PERMÍS A PAPÀ'}
   return d.error==='save'?'NO S’HA POGUT DESAR':'FOTO PENDENT'
 }
 function restoreDraft(){
   const d=draft.state();if(!d.row)return false;
   scene='pic13';album=null;moving=null;capture=false;discardArmed=false;
   recordRow=d.row;recovering=true;preview=new Image();preview.src=recordRow.photo;status=pendingStatus(d);return true
 }
 function recordList14(){
   if(disk.active()){
     if(!disk.info().loaded)throw Error('RECUPERA EL FITXER DE RECORDS')
     return disk.list()
   }
   return M.read(recordStorage).records
 }

 function trip(train){
 if(window.trip13)return
 save();window.trip13={train,guests:[],finish(){let list=this.guests;window.trip13=null
 for(let i of list){let p=S.people.find(o=>o.i===i);if(!p){invite(i);p=S.people.find(o=>o.i===i)}p.from=t;react(p)}
 if(list.length){save();play(4,.47,.8,'win')}}}
 ctx.boat()
 }
 function buttons13(){
 btn(285,137,156,'TREN',()=>trip(true))
 btn(472,137,197,'BARQUETA',()=>trip(false))
 btn(689,137,198,'CONILL',()=>{rabbit=!rabbit;appear=t;rubs=0;achoo=-10},rabbit)
 btn(903,137,189,'FOTO',photoStart,true)
 btn(1142,137,253,'RECORDS',openAlbum)
 }
 function rabbitFrame(){
 if(!rabbit)return
 let u=cl((t-appear)*1.5,0,1),a=t-achoo
 g.save();g.beginPath();g.rect(0,0,1536,470);g.clip()
 pic(a<.8?'achoo13':'rabbit13',767+sin(28*t)*(a<.8?22:0),240-(1-u)*495+6*sin(3*t),563+sin(3*t)*6,rubs*.008);g.restore()
 dot(769,287,11)
 pic('berry',t-fruit<1?540+224*(t-fruit):540,t-fruit<1?359-34*(t-fruit):359,78)
 if(a<1.6){box(768,213,268,67,'#663345');label(768,213,'ATXÍÍÍS!',35);pic('leaf08',fox().x,fox().y-90,121,.3)}
 }
 function rub(x,y){
 if(hypot(x-770,y-288)>122)return
 if(tickle&&hypot(x-tickle.x,y-tickle.y)<7)return
 tickle={x,y};rubs++
 if(rubs>=4){achoo=wind=t;rubs=0;tickle=null;play(2,.5,.9,'pea');react(fox());for(let p of S.people)if(p.i!==1)react(p,'jump')}
 }
 function rabbitDown(x,y){
 if(!rabbit||y<190)return false
 if(hypot(x-540,y-359)<57){fruit=t;play(2,.26);return true}
 if(hypot(x-770,y-287)<103){if(t-achoo>1)rub(x,y);return true}
 return false
 }
 function photoStart(){
 if(restoreDraft())return;
 scene='pic13';preview=album=null;status='';moving=null;recordRow=null;recovering=discardArmed=false;capture=false
 poses=S.people.map((p,j)=>({...p,x:768+((j%5)-(min(S.people.length-5*Math.floor(j/5),5)-1)/2)*254,y:j<5?434:650}))
 }
 function shot(){
 let r=document.createElement('canvas');r.width=1536;r.height=864;r.getContext('2d').drawImage(g.canvas,0,0)
 preview=r;recordRow=null;recovering=discardArmed=false;status='';play(4,.16,.8,'pop')
 }
 function allPhotos(){return recordList14().filter(r=>r.photo).reverse()}
 function viewPage(i){
 if(!album?.length)return
 page=(i+album.length)%album.length;preview=new Image();preview.src=album[page].photo
 status=(page+1)+' / '+album.length
 }
 function openAlbum(){
 scene='pic13';preview=null;moving=null;recovering=discardArmed=false;recordRow=null
 try{album=allPhotos();status=album.length?'':'ENCARA NO HI HA FOTOS';viewPage(0)}catch{album=[];status='NO S’HAN POGUT OBRIR ELS RECORDS'}
 }
 async function keep(){
 if(pending||draft.state().busy||!preview||album||status==='DESADA!')return
 pending=true;discardArmed=false;status='DESANT…'
 try{
 const existing=draft.state().row
 if(existing&&existing.id!==recordRow?.id){restoreDraft();return}
 if(!existing){
 const c=document.createElement('canvas');let photo
 for(let w of [1152,960,800,704,640,576,512,448,384]){
 c.width=w;c.height=w*9/16;c.getContext('2d').drawImage(preview,0,0,c.width,c.height)
 photo=c.toDataURL('image/webp',w>=800?.81:w>=576?.74:.64);if(M.validPhoto(photo))break}
 if(!M.validPhoto(photo))throw Error()
 const name='FESTA DEL JARDÍ',creature={...M.fresh('creature'),id:M.id(),name}
 recordRow=draft.hold({id:M.id(),at:Date.now(),name,scene:'garden',creature,object:null,pos:{x:500,y:420},photo})
 }
 recovering=true
 if(await draft.save(recordRow.id)){recovering=false;status='DESADA!';play(4,.52,.9,'win')}
 else status=pendingStatus(draft.state())
 }catch(e){status='NO S’HA POGUT DESAR';console.error(e)}finally{pending=false}
 }
 function discardPhoto(){
   const d=draft.state();if(pending||d.busy||!recovering||d.row?.id!==recordRow?.id)return
   if(!discardArmed){discardArmed=true;return}
   if(draft.discard(recordRow.id)){recovering=false;photoStart()}
 }
 function photoFrame(){
 if(recovering&&recordRow){
 const d=draft.state()
 if(d.row?.id===recordRow.id)status=pendingStatus(d)
 else if(d.savedId===recordRow.id){recovering=discardArmed=false;status='DESADA!'}
 }
 if(preview||album){
 g.fillStyle='#24132d';g.fillRect(0,0,1536,864);box(768,55,731,66,'#553143');label(768,55,(album?'EL RACÓ DELS RECORDS':'LA FESTA')+'   '+status)
 if(preview?.width){box(768,413,1116,632,'#fff1c8');g.drawImage(preview,216,103,1104,621)}
 if(album){
 btn(381,789,190,'←',()=>viewPage(page-1));btn(768,789,376,'FES UNA FOTO',photoStart,true);btn(1155,789,190,'→',()=>viewPage(page+1))
 }else{
 if(recovering){
 btn(369,789,308,discardArmed?'CONFIRMA':'DESCARTA',discardPhoto)
 }else btn(369,789,308,'REPETEIX',()=>{if(!pending)preview=null})
 btn(917,789,713,status==='DESADA!'?'MIRA ELS RECORDS':recovering?'TORNA A DESAR':'DESA AL RACÓ DELS RECORDS',status==='DESADA!'?openAlbum:keep,true)}
 return}
 
 plazaPhoto()
 for(let p of [...poses].sort((a,b)=>a.y-b.y))if(!p.hide)friend(p.i,p.x,p.y,p.i===0?135:p.i===1?184:143,.055*sin(t*3+p.i))
 if(capture){capture=false;shot();return}
 for(let j=0;j<poses.length;j++){
 let p=poses[j],x=768+(j-(poses.length-1)/2)*98
 disc(x,57,45,45,p.hide?'#28122c':'#ffc462');g.save();if(p.hide)g.globalAlpha=.45;pic(actors[p.i],x,57,p.i===0?37:61);g.restore()}
 btn(340,808,262,dusk>.5?'DE DIA':'DE NIT',toggle12)
 btn(767,808,364,'FES LA FOTO',()=>capture=true,true)
 btn(1192,808,280,'CONILL',()=>{rabbit=!rabbit;appear=t-2})
 }
 let capture=false
 function plazaPhoto(){
 g.drawImage(art('placa11'),0,0,1536,864);light12()
 if(S.garland)for(let i=0;i<27;i++)pic(i%3?'petal':'flower4',189+i*44,88+89*abs(sin(i*PI/13)),60)
 if(S.sail)pic('flower4',1344,164,92)
 for(let p of S.items)pic(p.k,p.x,p.y,92)
 for(let p of S.pad){pic('leaf08',p.x,p.y+28,164);pic('pea',p.x,p.y+37,80)}
 if(rabbit)pic('rabbit13',768,190,420)
 if(S.paint.length||S.layers>1)cake(772,764,71,true)
 }
 function photoDown(x,y){
 if(pending||(recovering&&draft.state().busy))return
 let h=hit.find(o=>abs(o.x-x)<o.w/2&&abs(o.y-y)<o.h/2)
 if(h){h.f();return}
 if(preview||album)return
 if(y<113){let i=Math.round((x-768)/98+(poses.length-1)/2);if(poses[i])poses[i].hide=!poses[i].hide;return}
 moving=poses.filter(p=>!p.hide&&dist(p,{x,y})<119).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
 }
 function photoMove(x,y){if(moving){moving.x=cl(x,131,1405);moving.y=cl(y,190,694)}}

 restoreDraft()
 return{frame,down,move,up,close(){silence();save()},info:()=>({scene,dusk,active,running,bpm,level,seats,turn:wheel?.state(),step}),back(){if(pending)return true;capture=false;if(scene==="pic13"&&preview&&!album){if(recovering){preview=null;recordRow=null;recovering=discardArmed=false;exit12()}else preview=null;return true}if(scene){if(scene==='wheel'&&wheel.back())return true;exit12();return true}if(m||serve){m=0;serve=false;choice=-1;return true}},state:()=>S}
}
