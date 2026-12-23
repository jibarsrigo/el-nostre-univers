;window.festa11=ctx=>{
 const {g,art,pic,dot,play,spark}=ctx
 const {sin,cos,abs,hypot,min,max,PI}=Math,cl=(v,l,h)=>max(l,min(h,v)),key='enu.diminut.festa.11',db=enllac.storage
 const actors=['girl','listen','worker','granota','eri','lady','ratoli','bee','firefly','ala'],width=[130,204,106,144,141,108,124,111,101,132]
 const deco=['petal','flower4','leaf08','flower0','violet','ala','fan'],food=['potet','berry','petal','seed0','violet','leaf08','galeta']
 const tools=['pea','flower3','flower0','fan','nut','bell09']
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
 const home=()=>!scene&&!palette&&!serve
 let palette=false,quietSince=0,misses=0,tip=null,looking=false,pointing=false,asked=0
 const tried=new Set(),fed=new Set()
 function action(){quietSince=t;misses=asked=0;looking=pointing=false;tip=null}
 function miss(){if(++misses>=2)quietSince=min(quietSince,t-7)}
 function help(){
   if(scene==='wheel')return wheel.help?.()
   if(drag||moving||sunDrag||tickle||wand||pending||capture||window.trip13)return
   asked++;quietSince=t;misses=0
 }
 function plazaMode(id){
   action();palette=id>=0;m=palette?id:0;choice=m===2?0:-1;serve=false;drag=null
   freeze=0;beat=-100;ants=t+4;sneak=t+7
   if(id===0)tried.add('amics')
   if(id===1)tried.add('decor')
   if(id===2)tried.add('cake')
   if(id===3)tried.add('juga')
 }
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
 p.x=x??[271,1290,419,990,143,1265,698][i-3];p.y=y??[461,430,308,319,620,616,313][i-3]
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
 let u=min(1,a*1.6),X=x+(126-x)*(1-u),Y=y+(322-y)*(1-u)-sin(u*PI)*111
 if(p.i===3){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=11;g.strokeStyle='#eb5274';g.stroke()}
 pic('galeta',X,Y,(p.i===2?145:90)*(1-.65*min(a/2,1)));pic('berry',X,Y-10,32)
 if(p.i===4)pic('berry',x+40,y-66,44)
 if(p.i===2)for(let j of [-1,1])pic('ant',X+j*51,Y+45,47)
 }
 if(p.i===1&&steal>t){let u=sin(PI*(steal-t)/2);x+=(184-x)*u;y+=(328-y)*u;pic('berry',x-59,y+4,58)}
 if(p.i===1&&steal>0&&steal<t){steal=0;dirty=true}
 if(p.i===1&&sneak-t<2&&sneak>t&&S.paint.length&&!serve)rot-=.27
 const help=p.i===1&&looking&&!dirty&&steal<t,face=help?tip.x>x:p.i!==0&&x>768
 let sprite=p.i===1&&dirty?'llepa':help&&pointing&&!p.hat?'catch':actors[p.i],h=w*art(sprite).height/art(sprite).width
 if(help){rot+=(face?1:-1)*cl((tip.y-y)/950,-.15,.22);if(sprite==='catch')y+=11}
 g.save();g.translate(x,y);g.rotate(rot)
 if(p.wings)pic('ala',0,-5,w*1.73,.12*sin(t*9))
 pic(sprite,0,0,w,0,face)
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
 light12();if(S.garland)for(let i=0;i<=26;i++){let x=189+i*44,y=home()?23+27*abs(sin(i*PI/13)):88+89*abs(sin(i*PI/13));pic(i%3?'petal':'flower4',x,y,60,.2*sin(t*2+i))}
 if(S.sail)pic('flower4',1344,164,92,.18*sin(t*2))
 for(let p of S.items)pic(p.k,p.x,p.y,92,.1*sin(t+p.x))
 for(let p of S.pad){pic('leaf08',p.x,p.y+28,164);pic('pea',p.x,p.y+37+8*cos(t*7),80)}
 if(!empty&&home())landmarks()
 if(S.layers>1||S.paint.length||serve||home()){
 const x=126,y=322
 for(let side of [-1,1])box(x+side*54,y+65,22,57,'#5e2715',7)
 disc(x,y+47,106,38,'#622812');disc(x,y+36,105,38,'#e69338')
 g.save();g.translate(x,y+3);g.scale(1,.66);cake(0,0,85,false);g.restore()
 if(!S.paint.length&&S.layers===1&&!serve&&home()){pic('berry',x-24,y-6,43,-.23);pic('berry',x+20,y+4,41,.23);pic('berry',x+4,y-33,49)}
 if(t<ants)for(let j of [-1,0,1])pic('ant',x+j*50,y+94+sin(11*t+j)*6,44)}
 if(stage>t)for(let i=0;i<5;i++)pic('flower0',772+152*cos(i*1.257+2*t),160+75*sin(i*1.257+2*t),90,3*t)
 if(home())rabbitFrame();if(empty){
 for(let j=0;j<4;j++){let x=346+j*287;pic('leaf08',x,542+59*sin(j),173);pic('flower'+j,x,495+59*sin(j),114)}
 return}
 for(let p of [...S.people].sort((a,b)=>a.y-b.y))actor(p)
 if(t-wind<4)for(let i=0;i<24;i++)pic(i%2?'petal':'leaf08',((t-wind)*555+i*123)%1850-130,328+199*sin(t*3+i*56),67,t*4+i)
 if(freeze>t){box(768,131,383,60,'#462042');label(768,131,'QUI ES MOU?')}
 if(serve)for(let p of S.people){let o=pX[p.i];if(!fed.has(p.i))dot(o.x+43,o.y-33,9)}
 if(home()&&t<sneak&&sneak-t<2&&S.paint.length&&!asked)dot(fox().x,fox().y-78)
 if(home()&&S.paint.length&&t>sneak&&!drag&&!rabbit&&!asked){steal=t+2;sneak=t+17;play(1,.17,.35,'pop')}
 if(t>next&&!drag&&!serve&&freeze<t&&t-beat>30){next=t+5;let p=S.people[2+Math.floor(Math.random()*(S.people.length-2))];meet(p,fox())}
 }
 // Els objectes de la plaça són també els accessos. El punt i el dibuix fan el mateix.
 function landmarks(){
   if(!rabbit){
     for(const [i,x,y] of [[0,672,165],[2,778,157],[3,893,161]]){
       disc(x,y+40,51,10,'#4e170b6e');instrument(i,x,y,.25+.25*sin(3*t+i))
     }
     for(let j=0;j<2;j++){g.save();g.translate(722+101*j,99+7*sin(t*3+j));g.rotate(.15*sin(t*3+j));label(0,0,j?'♫':'♪',41);g.restore()}
   }
   // La sínia petita conserva les cistelles de nou de l'atracció.
   const x=1110,y=161
   disc(x,y+96,86,11,'#3b1a1170')
   for(let d of [-1,1]){g.save();g.translate(x+21*d,y+50);g.rotate(-.43*d);box(0,0,13,116,'#784006',7);g.restore()}
   disc(x,y,78,78,'#572506');disc(x,y,72,72,'#ffb233');pic('flower0',x,y,152,t*.19)
   for(let i=0;i<6;i++){let a=t*.19+PI*i/3;pic('nut',x+74*cos(a),y+74*sin(a),44,.06*sin(a*2))}
 }
 function portals(travelOnly=false){
   function site(x,y,w,h,dx,dy,f){
     dot(dx,dy,13);hit.push({x,y,w,h,dx,dy,f})
   }
   site(361,180,302,147,417,135,()=>trip(true))
   site(1331,201,187,209,1359,168,()=>trip(false))
   if(travelOnly)return
   if(!rabbit)site(766,158,357,181,933,117,()=>open12('music'))
   site(1110,163,221,214,1180,113,()=>open12('wheel'))
   site(126,327,215,181,183,276,()=>plazaMode(2))
 }
 function camera(x,y,s=1){
   g.save();g.translate(x,y);g.scale(s,s)
   box(0,-29,53,28,'#8f4323',10);box(0,0,112,68,'#904220',14)
   box(0,0,112,42,'#32162a',9);disc(0,0,34,34,'#f8c963');disc(0,0,29,29,'#442023')
   disc(0,0,23,23,'#4c818f');disc(2,1,16,16,'#192e50')
   disc(-9,-9,7,7,'#ebffff');disc(40,-18,6,6,'#fff5cd');g.restore()
 }
 function albumIcon(x,y){
   g.save();g.translate(x,y);g.rotate(.13);box(9,-3,89,82,'#a54523',7)
   g.rotate(-.31);box(-5,0,90,81,'#ffeebc',6);box(-5,-5,83,67,'#6d3849',5)
   pic('lady',-5,-2,64);g.restore()
 }
 const dockX=i=>173+238*i
 function buttons13(){
   const names=['AMICS','DECORA','JUGA','CONILL','FOTO','RECORDS']
   for(let i=0;i<6;i++){
     const x=dockX(i),y=775
     let c=g.createLinearGradient(0,711,0,855)
     c.addColorStop(0,i===3&&rabbit?'#e6902a':'#854057');c.addColorStop(1,i===3&&rabbit?'#7a350d':'#331a2d')
     box(x,786,215,134,c,40)
     if(i===0){pic('granota',x-24,y-6,82);pic('lady',x+39,y+6,63)}
     if(i===1){pic('ala',x-9,y-12,96);pic('flower4',x+34,y+10,57)}
     if(i===2){pic('fan',x+13,y-12,81,.12*sin(t*2));pic('pea',x-33,y+10+7*sin(t*3),47)}
     if(i===3)pic('rabbit13',x,y-8,100,.04*sin(t*2))
     if(i===4)camera(x,y-7)
     if(i===5)albumIcon(x,y-9)
     label(x,831,names[i],25)
     hit.push({x,y:786,w:218,h:143,f:()=>{
       if(i<3)plazaMode([0,1,3][i])
       if(i===3){tried.add('conill');rabbit=!rabbit;appear=t;rubs=0;achoo=fruit=-10}
       if(i===4)photoStart()
       if(i===5)openAlbum()
     }})
   }
   portals()
 }
 // Una sola pista. Primer la mirada, després la pota i, si encara cal, el text.
 function prepareTip(){
   tip=null;looking=pointing=false
   let age=t-quietSince+(asked?7:0)
   if(age<4||drag||moving||sunDrag||tickle||wand||document.hidden||window.trip13)return
   const suggest=(x,y,text,to)=>{tip={x,y,text,to,age};looking=true;pointing=age>=7}
   // Una altra petició, una altra possibilitat. El temps tot sol no canvia la proposta.
   function offer(...options){
     const available=options.filter(Boolean)
     if(available.length)suggest(...available[max(0,asked-1)%available.length])
   }
   if(scene==='music'){
     const baton=[...stick,'MOU LA BATUTA',[stick[0]+(stick[0]>830?-278:278),stick[1]-102]]
     if(!active.some(Boolean))offer([426,56,''],asked&&baton)
     else if(asked)offer(!running&&[426,56,''],baton,[...place(3),'TOCA LA MARIETA'],[1305,793,'ACABA LA CANÇÓ'])
     else if(!tried.has('batuta')&&finale<t)suggest(...baton)
     return
   }
   if(scene==='pic13'){
     if(preview||album){
       if(!asked||pending||recovering)return
       if(album)offer(album.length>1&&[1155,789,'UNA ALTRA FOTO'],[768,789,'FES UNA FOTO'])
       else suggest(917,789,status==='DESADA!'?'MIRA LA FOTO':'DESA LA FOTO')
       return
     }
     const p=poses.find(q=>q.i===1&&!q.hide)||poses.find(q=>!q.hide)
     if(!p){suggest(portraitX(1),57,'TOCA EN ROSSET');return}
     offer(!tried.has('mouFoto')&&[p.x,p.y,'MOU ELS AMICS',[p.x+(p.x>768?-174:174),cl(p.y-69,200,660)]],
       [635,808,'FES LA FOTO'],asked&&[252,808,target?'FES DE DIA':'FES DE NIT'],asked&&[1098,808,rabbit?'AMAGA EL CONILL':'CRIDA EL CONILL'])
     return
   }
   const r=pX[1]||fox()
   if(serve){
     const p=[fox(),...S.people].find(q=>!fed.has(q.i))
     if(p){const a=pX[p.i]||p;suggest(a.x,a.y,'DONA-LI PASTÍS')}
     else suggest(768,789,'TORNA A LA PLAÇA')
     return
   }
   if(freeze>t){const p=pX[peek];if(p)suggest(p.x,p.y,'');return}
   if(home()){
     if(rabbit){
       offer(achoo<appear&&[770,287,'FES-LI PESSIGOLLES',[841,287]],fruit<appear&&[540,359,'DONA-LI LA MADUIXA'],
         [dockX(3),775,'AMAGA EL CONILL'],asked&&achoo>=appear&&[770,287,'FES-LI PESSIGOLLES',[841,287]])
       return
     }
     const fresh=[],again=[]
     const activity=(id,x,y,text,done=false)=>{
       if(!done&&!tried.has(id))fresh.push([x,y,text])
       else if(asked)again.push([x,y,text])
     }
     activity('amics',dockX(0),775,'CONVIDA UN AMIC',S.people.length>3)
     activity('tren',417,135,'PUJA AL TREN',S.people.length>=5)
     activity('barca',1359,168,'PUJA A LA BARCA',S.people.some(p=>p.i===3))
     activity('cake',183,276,'TOCA EL PASTÍS',S.paint.length||S.layers>1)
     activity('decor',dockX(1),775,'DECORA')
     activity('music',933,117,'TOCA ELS INSTRUMENTS')
     activity('wheel',1180,113,'TOCA LA SÍNIA')
     activity('juga',dockX(2),775,'JUGAM?')
     activity('conill',dockX(3),775,'CRIDA EL CONILL')
     activity('foto',dockX(4),775,'FES UNA FOTO')
     offer(dirty&&[r.x,r.y,'NETEJA EN ROSSET'],...fresh,...again)
     return
   }
   if(choice===99){let p=S.items[0]||S.pad[0]||S.people.find(o=>o.wings||o.hat||o.skirt)||(S.garland&&{x:717,y:174})||(S.sail&&{x:1344,y:164})||S.people[3]
     if(p)suggest(p.x,p.y,'QUÈ VOLS TREURE?');else suggest(1415,797,'TORNA A JUGAR');return}
   if(m===0){
     const i=actors.slice(3).findIndex((_,j)=>!S.people.some(p=>p.i===j+3))
     offer(i!==-1&&[333+i*145,795,'TRIA UN AMIC'],i===-1&&[768,55,'TORNA A LA PLAÇA'],
       asked&&[417,135,'PUJA AL TREN'],asked&&[1359,168,'PUJA A LA BARCA'])
   }
   if(m===1){
     if(choice<0)offer(!fox().wings&&[1058,795,'POSA-LI ALES',[r.x,r.y]],
       !S.people[0].hat&&[478,795,'TRIA UNA FLOR',[S.people[0].x,S.people[0].y]],
       fox().wings&&S.people[0].hat&&[768,55,'TORNA A LA PLAÇA'],
       asked&&!S.garland&&[333,795,'FES UNA GARLANDA',[537,173]])
     else if(deco[choice]==='flower4'&&!S.people[0].hat)suggest(S.people[0].x,S.people[0].y,'POSA-LI LA FLOR')
     else suggest(r.x,r.y,'TOCA UN AMIC')
   }
   if(m===2){
     offer((S.paint.length||S.layers>1)&&[1160,642,'REPARTEIX EL PASTÍS'],
       choice===0?[682,415,'PINTA EL PASTÍS',[861,379]]:[768,403,'TOCA EL PASTÍS'],
       asked&&[478,795,'POSA-HI MADUIXES',[762,323]])
   }
   if(m===3)offer([550,795,t-beat<30?'ATURA EL BALL':'FES-LOS BALLAR'],
     asked&&S.pad.length<8&&[406,795,'FES-LO BOTAR',[r.x,r.y]],asked&&[841,795,'FES VENT'])
 }
 function showTip(){
   if(!tip)return
   let {x,y,text,to,age}=tip
   g.save()
   const still=calmMotion.matches
   let pulse=still||age>10?0:sin(age*4),u=still?1:cl((age-7)/1.8,0,1)
   ray(x,y,105+10*pulse,'#fff5b598')
   function halo(x,y,r){
     g.beginPath();g.arc(x,y,r,0,PI*2)
     g.lineWidth=9;g.strokeStyle='#5e270c9a';g.stroke()
     g.lineWidth=5;g.strokeStyle='#fff9c9';g.stroke()
   }
   if(pointing){
     const p=scene==='pic13'?poses.find(o=>o.i===1&&!o.hide):scene==='music'?{x:178,y:337}:m===2?{x:1263,y:444}:pX[1]
     if(p&&hypot(p.x-x,p.y-y)>168&&!still){
       const j=cl((age-7)/.75,0,1)
       if(j<1)spark(p.x+(x-p.x)*j,p.y+(y-p.y)*j-65*sin(j*PI),17)
     }
     if(to){
       const [a,b]=to
       for(let j=0;j<=9;j++)disc(x+(a-x)*j/9,y+(b-y)*j/9,5,5,'#fff8cc')
       if(rabbit&&home())u=.5-.5*cos(u*PI*7)
       halo(x+(a-x)*u,y+(b-y)*u,21);spark(x+(a-x)*u,y+(b-y)*u,14)
     }else halo(x,y,36+7*pulse)
   }else halo(x,y,46+5*pulse)
   if(text&&(asked||age>=10)){
     const X=cl(x,296,1240),Y=scene==='pic13'?151:y>704?654:y<200?284:y-100
     g.font='900 29px system-ui';const w=g.measureText(text).width+67
     box(X,Y,w,60,'#fff1c9',31)
     g.fillStyle='#55210d';g.textAlign='center';g.fillText(text,X,Y+10)
   }
   g.restore()
 }
 const calmMotion=matchMedia('(prefers-reduced-motion: reduce)')
 function frame(dt){
 t+=dt;hit=[];advance12(dt)
 if(scene==='pic13'){photoFrame();return}
 if(scene==='wheel'){wheel.frame(dt);return}
 prepareTip()
 if(scene==='music'){orchestra();showTip();return}
 if(m===2){g.drawImage(art('taula'),0,0,1536,864);pic('girl',273,442,207);pic(dirty?'llepa':pointing?'catch':'listen',1263,444,284);cake(768,403,233,true);btn(1283,642,324,'REPARTEIX',()=>{plazaMode(-1);fed.clear();serve=true},true);pic('galeta',1160,640,54)}
 else plaza()
 for(let f of fly){let u=t-f.t;if(u<1)spark(f.x+102*u*cos(f.a),f.y+90*u*sin(f.a)-40*u,13*(1-u))}
 fly=fly.filter(f=>t-f.t<1)
 if(m!==2&&!serve&&freeze<t)sun12()
 if(home()){buttons13();showTip();return}
 if(serve){btn(768,789,280,'✓   ACABA',()=>plazaMode(-1),true);showTip();return}
 if(m===0&&choice!==99)portals(true)
 let list=[actors.slice(3),deco,food,tools][m]
 box(768,795,1060,125,'#451c21e6',57)
 list.forEach((k,i)=>{let x=768+(i-(list.length-1)/2)*145
 if(i===choice)disc(x,795,64,61,'#feb330')
 pic(k,x,795,Math.min(104,95*art(k).width/art(k).height),k==='fan'&&t-wind<4?t*9:0)
 hit.push({x,y:795,w:136,h:124,k,i})})
 btn(128,797,188,'↶ DESFÉS',()=>{if(undo.length){S=JSON.parse(undo.pop());save()}})
 if(m!==2)btn(1415,797,203,'TREU',()=>{choice=choice===99?-1:99},choice===99)
 btn(m===2?1415:768,m===2?797:55,200,'✓ PLAÇA',()=>plazaMode(-1),true)
 if(drag?.k&&drag.moved)pic(drag.k,drag.x,drag.y,99)
 showTip()
 }
 function who(x,y){return [...S.people].sort((p,q)=>dist(pX[p.i]||p,{x,y})-dist(pX[q.i]||q,{x,y})).find(p=>dist(pX[p.i]||p,{x,y})<max(width[p.i]*.64,76))}
 function jam(x,y){let u=(x-768)*204/233,v=(y-403)*204/233;if(hypot(u,v)>190||S.paint.length>=2200)return
 let old=S.paint.at(-1),n=drag?.drew&&old?Math.ceil(hypot(u-old.x,v-old.y)/8):1
 for(let i=1;i<=n;i++)S.paint.push({k:'potet',x:n===1?u:old.x+(u-old.x)*i/n,y:n===1?v:old.y+(v-old.y)*i/n})
 drag.drew=true}
 function use(k,x,y,tap){
 let p=who(x,y);play(2,.22,.55,'pop')
 if(m===0){invite(actors.indexOf(k),tap?undefined:x,tap?undefined:y);react(fox(),'jump',.85);return}
 if(m===2){if(k==='galeta')S.layers=S.layers%3+1
 else if(k!=='potet'&&hypot(x-768,y-403)<211)S.paint.push({k,x:(x-768)*.875,y:(y-403)*.875});return}
 if(k==='fan'){wind=t;react(fox());for(let p of S.people)if(p.hat)react(p,'dance');return}
 if(m===3){if(k==='pea'){if(S.pad.length<8)S.pad.push({x,y})}
 if(k==='flower3'){
 if(t-beat<30){beat=-1000;freeze=Infinity;peek=S.people[Math.floor(Math.random()*S.people.length)].i;play(2)}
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
 function down(x,y){if(scene==="pic13"){action();return photoDown(x,y)}
 if(scene==='wheel')return wheel.down(x,y)
 if(scene==='music'){action();return conduct(x,y)}
 if(m!==2&&!serve&&freeze<t&&hypot(x-1446,y-sunY())<62){action();sunDrag={y};return}
 let h=hit.find(o=>abs(o.x-x)<o.w/2&&abs(o.y-y)<o.h/2),p=who(x,y)
 if(h?.f&&(!(p&&h.dx)||hypot(x-h.dx,y-h.dy)<44)){action();h.f();play(1,.13,.5);return}
 if(h?.k){action();choice=h.i;drag={...h,tray:h,start:{x,y}};return}
 if(home()&&rabbitDown(x,y)){action();return}
 if(y<99||y>725){miss();return}
 if(p&&freeze>t){if(p.i===peek){action();freeze=0;react(p);play(4,.46,.88,"win")}else{miss();play(0,.15)}return}
 if(serve){if(p){action();react(p,'eat',2.4);fed.add(p.i);if(p.i===1){dirty=true;steal=0};play(p.i,.34)}else miss();return}
 if(m===2&&hypot(x-1263,y-444)<160&&!dirty){help();return}
 const obj=[...S.items,...S.pad].reverse().find(o=>dist(o,{x,y})<70)
 if(!p&&!obj&&choice<0&&!(y<233&&x>530&&x<1020)&&!(x>1190&&y<245)){miss();return}
 // Primer el joc. Només un toc lliure, sense disfressa triada ni melmelada, demana ajuda.
 const ask=p?.i===1&&choice<0&&!dirty&&steal<t
 const previous=asked
 action()
 if(!ask)remember()
 if(choice===99){
 if(obj){const arr=S.items.includes(obj)?S.items:S.pad;arr.splice(arr.indexOf(obj),1)}
 else if(p){let costume=p.hat||p.wings||p.skirt;delete p.hat;delete p.wings;delete p.skirt;if(!costume&&p.i>=3)S.people.splice(S.people.indexOf(p),1)}
 else if(y<216){if(x>1200)S.sail=false;else S.garland=false}
 else for(let arr of [S.items,S.pad]){let i=arr.findIndex(o=>dist(o,{x,y})<88);if(i>=0)arr.splice(i,1)}
 save();return}
 drag={x,y,start:{x,y},ask,previous}
 if(m===2){if(x>1100&&dirty){dirty=false;play(3);return}if(choice===0)jam(x,y);else if(choice>0)use(food[choice],x,y,false);return}
 if(m===1&&choice>=0){use(deco[choice],x,y,false);choice=-1;return}
 if(p){drag.p=p;drag.dx=p.x-x;drag.dy=p.y-y;if(p.i===1){dirty=false;sneak=t+16;steal=0}return}
 if(y<233&&x>530&&x<1020){beat=t;play(3,.5,1,'win')}
 else if(x>1190&&y<245)S.sail=!S.sail
 else drag.obj=obj
 }
 function move(x,y){if(scene==="pic13")return photoMove(x,y);if(tickle){rub(x,y);return}
 if(scene==='wheel')return wheel.move(x,y)
 if(sunDrag){if(abs(y-sunDrag.y)>6){sunDrag.m=true;target=dusk=cl((y-162)/415,0,1)}return}
 if(scene==='music')return wave(x,y)
 if(!drag)return
 drag.x=x;drag.y=y
 if(!drag.moved&&dist(drag.start,{x,y})>(drag.ask?21:9)){
   if(drag.ask)remember()
   drag.moved=true
 }
 if(drag.k)return
 if(m===2&&choice===0)jam(x,y)
 let p=drag.p||drag.obj;if(p&&drag.moved){p.x=cl(x+(drag.dx||0),99,1437);p.y=cl(y+(drag.dy||0),235,633);delete p.from}}
 function up(x,y,cancel){tickle=null;if(scene==="pic13"){moving=null;return}
 if(scene==='wheel')return wheel.up(x,y,cancel)
 if(sunDrag){if(!sunDrag.m)toggle12();else{target=dusk>.49?1:0;S.lamp=!!target;save()}sunDrag=null;return}
 if(scene==='music'){finishWave();return}
 if(!drag)return
 if(drag.ask&&!drag.moved&&!cancel){
   const p=drag.p,q=S.people.find(o=>p!==o&&dist(o,p)<211)
   asked=drag.previous;drag=null
   if(q)meet(p,q);else{react(p,'jump',.65);play(p.i,.26)}
   help();return
 }
 if(!cancel&&drag.k){
 // Acabar dins el mateix retrat també és un toc, encara que el dit hagi lliscat.
 let tap=!drag.moved||(abs(x-drag.tray.x)<=drag.w/2&&abs(y-drag.tray.y)<=drag.h/2)
 remember()
 if(tap&&m===3){x=346+S.pad.length*126;y=583}
 if(tap||y<723)use(drag.k,cl(x,88,1448),cl(y,113,644),tap)
 if(m===2&&drag.k==='galeta')choice=0; if(m!==2&&(m!==1||!tap||drag.k==='fan'))choice=-1
 }
 if(drag.p){let p=drag.p,q=S.people.find(o=>p!==o&&dist(o,p)<211)
 if(q){if(dist(q,p)<111)p.x=cl(q.x+(q.x>768?-149:149),90,1446);meet(p,q)}
 else{react(p);play(p.i,.26)}}
 drag=null;action();save()}
  let scene='',wheel,dusk=S.lamp?1:0,target=dusk,sunDrag=null,chosen=-1,seats=[],applause=0,watched=false
 const bg=document.createElement('canvas');bg.width=1536;bg.height=864
 function ray(x,y,r,c){let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,'#ffb13a00');disc(x,y,r,r,z)}
 // La llum de l'estació i del moll deixa veure el mateix tren i la mateixa barca de nit.
 const pools=new Map()
 function lit(x,y,w,h){
   let c=pools.get(x)
   if(!c){
     c=document.createElement('canvas');c.width=w;c.height=h
     let q=c.getContext('2d');q.drawImage(art('placa11'),w/2-x,h/2-y,1536,864)
     q.globalCompositeOperation='destination-in';q.scale(w/2,h/2)
     const z=q.createRadialGradient(1,1,.46,1,1,1)
     z.addColorStop(0,'#000');z.addColorStop(1,'#0000')
     q.fillStyle=z;q.fillRect(0,0,2,2);pools.set(x,c)
   }
   g.save();g.globalAlpha*=.78;g.drawImage(c,x-w/2,y-h/2);g.restore()
 }
 function light12(){
 if(!dusk)return
 g.save();g.fillStyle='rgba(255,111,12,'+(.35*sin(PI*dusk))+')';g.fillRect(0,0,1536,864)
 let z=g.createLinearGradient(0,0,0,864);z.addColorStop(0,'#090d50');z.addColorStop(.6,'#251049');z.addColorStop(1,'#131239')
 g.globalAlpha=dusk*.79;g.fillStyle=z;g.fillRect(0,0,1536,864);g.globalAlpha=dusk
 for(let i=0;i<13;i++){let x=570+32*i,y=42+62*abs(sin(i*PI/6));ray(x,y,51,'#ffc347');spark(x,y,9+sin(t*3+i)*3)}
 for(let [x,y] of [[225,170],[426,185],[764,184],[1347,185],[1150,210]])ray(x,y,128,'#ffcf52df')
 lit(356,177,420,236);lit(1356,181,300,286)
 for(let i=0;i<42;i++){let x=774+709*sin(t*.19+i*12),y=386+300*cos(t*.37+i*5),r=4+3*sin(t*3+i);ray(x,y,r*6,'#ffff48');spark(x,y,r)}
 for(let i=0;i<12;i++)disc(1455+39*sin(t+i*28),252+i*5,25+14*sin(t*3+i),1.6,'#ffe9a7aa')
 disc(1254,58,39,39,'#fff6b8');ray(1254,58,80,'#fff9b8')
 if(t%12<5){let x=-185+t%12*362;ray(x,237,85,'#ffde65');pic('firefly',x,237+sin(t*8)*11,53)}
 for(let j=0;j<9;j++){let x=149+j*165,y=680+14*sin(j*2);ray(x,y,60,'#ffb838');pic('flower3',x,y,46);spark(x,y-8,10)}
 
 g.restore()
 }
 const sunY=()=>162+415*dusk
 function skyIcon(x,y,night,r){
   disc(x,y,r,r,'#793119');disc(x,y,r-5,r-5,night?'#302050':'#ffce56')
   if(night){disc(x-3,y,r*.58,r*.58,'#fff6b8');disc(x+8,y-7,r*.46,r*.46,'#302050');spark(x+r*.36,y-r*.24,r*.23)}
   else{disc(x,y,r*.43,r*.43,'#fff7b2')
     for(let i=0;i<10;i++){let a=i*PI/5;disc(x+r*.62*cos(a),y+r*.62*sin(a),r*.087,r*.087,'white')}}
 }
 function sun12(){let y=sunY();g.save();g.strokeStyle='#ffeaad98';g.lineWidth=5;g.setLineDash([6,14]);g.beginPath();g.moveTo(1446,162);g.lineTo(1446,577);g.stroke();g.restore()
 ray(1446,y,94,'#ffdd55');skyIcon(1446,y,dusk>.52,48);dot(1482,y-31,10)}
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
 ctx.nutCabin(x,y+w*.13,w,()=>{
   for(let j=0;j<n;j++){let id=list[j],s=n===1?.59:n===2?.44:.31
   friend(id,x+(j-(n-1)/2)*w*(n===2?.4:.29),y-w*(.08+(id===1?.14*b:0)),w*s*(id===0?.73:1),.065*sin(t*3+id))}
 })
 if(dusk>.35){ray(x,y+w*.22,w*.24,'#ffb931ab');spark(x,y+w*.22,w*.049)}
 if(chosen>=0&&w<200)dot(x,y+47,10)
 }
 function roster(){let a=S.people.map(o=>o.i);return a}
 function pos(j){return [1164+136*(j%3),165+128*Math.floor(j/3)]}
 const party={destination(){if(chosen<0)return -1;let i=seats.findIndex(s=>!s.length);return i>=0?i:seats.findIndex(s=>s.length<3&&!s.includes(chosen))},bg,cabin,night:()=>dusk>.5,toggle:toggle12,
 seats(){box(1300,386,416,601,'#281335cb');roster().forEach((i,j)=>{let [x,y]=pos(j);disc(x,y,60,59,i===chosen?'#f6b732':'#8a5764');friend(i,x,y,i===0?54:87);if(chosen===i)dot(x+37,y-37,10)})
 label(1300,641,chosen<0?'TRIA UN AMIC':'TRIA UNA CISTELLA',26)},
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
 action();tried.add(k)
 scene=k;choice=-1;serve=false;drag=null;freeze=0;beat=-100
 if(k==='wheel'){seats=[[0,1],[],[],[],[],[]];roster().slice(2).forEach((i,j)=>seats[1+j%5].push(i));chosen=-1;wheel=window.sol10({...ctx,party})}
 else{running=active.some(Boolean);step=0;nextNote=0}
 }
 function exit12(){action();scene='';wheel=null;wand=null;sunDrag=null;silence();next=t+5;save()}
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
 pulses[i]=t
 let [ac,bus]=ctx.audioBus();if(!ac||enllac.quiet||ac.state!=='running')return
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
 }
 let audioClock=false
 function score(){
 if(!running||document.hidden){nextNote=0;return}
 // El joc segueix el compàs en silenci i en activar o desactivar el so.
 const [ac]=ctx.audioBus(),audible=ac?.state==='running'&&!enllac.quiet
 const now=audible?ac.currentTime:t
 if(audible!==audioClock){audioClock=audible;nextNote=0}
 let delay=30/bpm
 if(nextNote<now)nextNote=now+.015
 while(nextNote<now+.095){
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
 if(finale>t)label(766,513,'BRAVO!',28)
 friend(0,157,610,131)
 let [x,y]=stick;g.beginPath();g.moveTo(276,686);g.lineTo(x,y);g.strokeStyle='#ffe6a3';g.lineWidth=10;g.stroke();spark(x,y,36);dot(x,y,10)
 if(t<finale)for(let i=0;i<52;i++)spark(760+680*sin(i*31),100+(i*91+(t-finale)*243+900)%540,11)
 btn(472,56,276,running?'Ⅱ   ATURA':'▶   TOCA',()=>{if(running)running=false;else resumeBand()},true)
 btn(781,56,302,'TOTHOM',()=>{active.fill(true);resumeBand()})
 btn(1112,56,318,'SILENCI',()=>{active.fill(false);running=false},!active.some(Boolean))
 btn(190,793,267,'A POC A POC',()=>{bpm=72;resumeBand()})
 btn(496,793,278,'DE PRESSA',()=>{bpm=148;resumeBand()})
 btn(873,793,410,own?'LA MEVA CANÇÓ':'COMENCEM!',()=>{if(personal.length)own=!own;step=0;nextNote=0;resumeBand()})
 btn(1305,793,328,'FINAL ✦',finish12,true);sun12()
 }
 // Només recuperam els músics. El silenci general continua a càrrec de l’escena.
 function resumeBand(){
 if(!active.some(Boolean))active.fill(true)
 if(!running)nextNote=0
 running=true
 }
 function finish12(){running=false;nextNote=0;finale=t+2;let [ac]=ctx.audioBus();for(let i=0;i<7;i++)voice(i,[43,55,62,71,67,74,79][i],(ac?.currentTime||0)+i*.065,1,.96)}
 function conduct(x,y){
 let h=hit.find(o=>abs(o.x-x)<o.w/2&&abs(o.y-y)<o.h/2);if(h){h.f();return}
 if(hypot(x-1446,y-sunY())<76){sunDrag={y};return}
 if(y<495&&hypot(x-stick[0],y-stick[1])>65){let i=cl(Math.round((x-178)/196),0,6);if(hypot(x-place(i)[0],y-place(i)[1])>146)return;active[i]=!active[i];if(active[i]){running=true;let [ac]=ctx.audioBus();voice(i,67,ac?.currentTime||0,.38,.7)}else if(!active.some(Boolean))running=false;return}
 wand={last:t,x,y,dist:0,turn:0,angle:null};resumeBand();stick=[cl(x,215,1322),cl(y,117,709)]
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
 function finishWave(){if(wand&&wand.dist>14){running=false;tried.add('batuta')}wand=null;if(stick[1]<495)stick=[stick[0],571]}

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
 tried.add(train?'tren':'barca')
 save();window.trip13={train,guests:[],finish(){let list=this.guests;window.trip13=null;if(list.some(i=>!S.people.some(p=>p.i===i)))remember()
 for(let i of list){let p=S.people.find(o=>o.i===i);if(!p){invite(i);p=S.people.find(o=>o.i===i)}p.from=t;react(p)}
 action();if(list.length){react(fox(),'jump',1);save();play(4,.47,.8,'win')}}}
 ctx.boat()
 }
 function rabbitFrame(){
 if(!rabbit)return
 let u=cl((t-appear)*1.5,0,1),a=t-achoo
 g.save();g.beginPath();g.rect(0,0,1536,470);g.clip()
 pic(a<.8?'achoo13':'rabbit13',767+sin(28*t)*(a<.8?22:0),240-(1-u)*495+6*sin(3*t),563+sin(3*t)*6,rubs*.008);g.restore()
 if(achoo<appear||fruit>=appear)dot(769,287,11)
 pic('berry',t-fruit<1?540+224*(t-fruit):540,t-fruit<1?359-34*(t-fruit):359,78)
 if(achoo>=appear&&fruit<appear&&a>1.6)dot(582,341,11)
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
 action();tried.add('foto')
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
 const portraitX=j=>768+(j-(poses.length-1)/2)*(poses.length>9?92:98)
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
 if(asked){prepareTip();showTip()}
 return}
 
 if(capture)dusk=target
 plazaPhoto()
 for(let p of [...poses].sort((a,b)=>a.y-b.y))if(!p.hide)friend(p.i,p.x,p.y,p.i===0?135:p.i===1?184:143,.055*sin(t*3+p.i))
 if(capture){capture=false;shot();return}
 for(let j=0;j<poses.length;j++){
 let p=poses[j],x=portraitX(j)
 disc(x,57,45,45,p.hide?'#28122c':'#ffc462');g.save();if(p.hide)g.globalAlpha=.45;pic(actors[p.i],x,57,p.i===0?37:61);g.restore()}
 btn(340,808,262,target?'DE DIA':'DE NIT',toggle12);skyIcon(252,808,!target,31)
 btn(767,808,364,'FES LA FOTO',()=>capture=true,true);camera(635,808,.58)
 btn(1192,808,280,'CONILL',()=>{rabbit=!rabbit;appear=t-2});pic('rabbit13',1098,805,72)
 prepareTip();showTip()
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
 if(y<113){let p=poses.find((_,i)=>abs(x-portraitX(i))<=46);if(p)p.hide=!p.hide;return}
 photoOrigin={x,y};moving=poses.filter(p=>!p.hide&&dist(p,{x,y})<119).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
 }
 let photoOrigin
 function photoMove(x,y){if(moving&&dist(photoOrigin,{x,y})>16){tried.add('mouFoto');moving.x=cl(x,131,1405);moving.y=cl(y,190,694)}}

 restoreDraft()
 return{frame,down,move,up,help,close(){silence();save()},info:()=>({scene,dusk,active,running,bpm,level,seats,turn:wheel?.state(),step}),back(){if(pending)return true;action();capture=false;if(scene==="pic13"&&preview&&!album){if(recovering){preview=null;recordRow=null;recovering=discardArmed=false;exit12()}else preview=null;return true}if(scene){if(scene==='wheel'&&wheel.back())return true;exit12();return true}if(palette||serve){plazaMode(-1);return true}if(rabbit){rabbit=false;tickle=null;return true}},state:()=>S}
}
