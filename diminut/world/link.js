'use strict';
window.enurl=window.enurl||((v)=>new URL('../../'+v,location.href).href);
window.enframe=window.enframe||((f,v)=>{f.src=window.enurl(v)});
window.enllac=(()=>{
 const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
 const key='enu.diminut.intercanvi.09.v1',art={},names=['GIRA-SOL','MADUIXA','PÈSOL','CAMPANETA','ROSELLA'];
 let backup={seeds:[false,false],boxes:[],delivered:{},seq:0,sail:false},temporary=false;
 function warn(){temporary=true;document.getElementById('warn').hidden=false}
 function state(){
   if(!temporary)try{
     const s=JSON.parse(storage.getItem(key));
     if(s&&Array.isArray(s.seeds)&&s.seeds.length===2&&Array.isArray(s.boxes)&&Number.isSafeInteger(s.seq)&&s.delivered)backup=s
   }catch{warn()}
   return JSON.parse(JSON.stringify(backup))
 }
 function edit(fn){
   const b=state();if(!fn(b))return false;
   backup=b;if(!temporary)try{storage.setItem(key,JSON.stringify(b))}catch{warn()}
   return true
 }
 async function sheet(path,rects){
   const img=new Image();img.src=window.enurl('diminut/'+path+'.webp');await img.decode();
   for(const [name,[x,y,w,h]] of Object.entries(rects)){
    const c=document.createElement('canvas'),s=img.width/1536;
    c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(img,x*s,y*s,w*s,h*s,0,0,c.width,c.height);art[name]=c
   }
 }
 const pending={}
 function background(name){
   return pending[name]??=(async()=>{
    const i=new Image();i.src=window.enurl('diminut/invents/'+name+'.webp')
    await i.decode();art[name]=i;return i
   })().catch(e=>{delete pending[name];throw e})
 }
 let strawberry
 let festaReady;function festa(){return festaReady??=Promise.all([maduixa(),background('placa11'),sheet('llavor-01f/conill',{rabbit13:[0,0,768,768],achoo13:[768,0,768,768]}),sheet('trevol/secret',{eri:[65,7,637,717]})]).catch(e=>{festaReady=null;throw e})}
 function maduixa(){
   return strawberry??=Promise.all([
    ...['camp','taula','festa','port'].map(background),
    (async()=>{const f=new Image();f.src=window.enurl('diminut/mirador-03.webp?v=llavor01fr4');await f.decode();art.panorama09=f})(),
    sheet('trevol/controls',{bell09:[143,835,468,589]}),
    sheet('invents/set1',{berry:[59,9,386,472],carret:[505,159,512,286],push:[1028,21,504,452],girl:[77,499,315,519],worker:[534,515,451,472],leafpile:[1027,596,496,322]}),
    sheet('invents/set2',{granota:[45,18,415,458],ala:[521,76,493,387],pinzell:[1033,5,499,461],galeta:[27,524,460,478],potet:[537,526,455,476],llepa:[1049,511,473,496]}),
    sheet('invents/set3',{cullera:[25,24,476,474],roda:[524,9,482,489],bota:[1032,52,487,438],placa:[9,566,496,381],ratoli:[536,506,410,510],tela:[1016,628,511,277]})
   ]).catch(e=>{strawberry=null;throw e})
 }
 let shared;function ensure(){return shared??=Promise.all([
  sheet('invents/kit08',{
    sail:[27,5,338,324],leaf08:[408,12,333,319],idea:[781,39,354,268],firefly:[1194,12,321,288],
    pod08:[7,418,370,147],pea:[494,415,160,160],bee:[800,351,306,276],helix:[1168,363,353,255],
    listen:[58,641,278,365],catch:[424,642,305,363],hat:[781,697,342,266],mouse:[1156,650,372,355]}),
  sheet('invents/kitB08',{
    cap1:[10,70,372,206],cap2:[394,74,363,197],peg:[795,36,320,286],pot08:[1155,57,370,254],
    nut:[15,412,362,209],fan:[418,351,302,291],dock08:[765,420,386,202],splash:[1165,370,356,252],
    violet:[21,671,353,329],petal:[399,692,356,277],fish:[781,686,350,299],lady:[1159,678,350,315]}),
  sheet('formiguer/art/coses',{gem08:[437,530,261,433]}),
  sheet('llavors07',{bud3:[65,3,259,352],bud4:[415,22,282,334],plant3:[780,3,347,354],plant4:[1173,0,301,357],
    seed3:[105,422,190,204],seed4:[460,427,201,163],flower3:[776,365,319,290],flower4:[1147,361,346,290],
    crate:[18,739,355,247],ant:[407,659,329,342],bag:[750,690,351,295],stall:[1130,664,390,339]}),
  sheet('formiguer/art/estris',{pot:[607,665,302,348],seed0:[148,341,243,318],seed1:[674,361,190,279],seed2:[1150,395,237,229]}),
  sheet('formiguer/art/plantes',{flower0:[93,709,367,313],flower1:[613,717,264,296],flower2:[1003,727,428,248]})
 ]).then(()=>{
   for(let i=0;i<5;i++){
    const c=document.createElement('canvas');c.width=300;c.height=238;
    const g=c.getContext('2d'),box=art.crate,f=art['flower'+i];g.drawImage(box,0,32,300,206);
    for(const [x,y,a,w] of [[85,78,-.32,121],[216,74,.33,123],[148,61,.05,129]]){
     const u=w/Math.max(f.width,f.height);g.save();g.translate(x,y);g.rotate(a);g.drawImage(f,-u*f.width/2,-u*f.height/2,u*f.width,u*f.height);g.restore()
    }
    g.drawImage(box,0,box.height*.397,box.width,box.height*.603,0,32+206*.397,300,206*.603);
    art['box'+i]=c
   }
 }).catch(e=>{shared=null;throw e})}
 let quiet=false
 try{quiet=storage.getItem(key+'.mute')==='1'}catch{warn()}
 const has=(at,k)=>{const a=backup.delivered[at];return !!(a&&(a.kind===k||a.crops?.includes(k)))}
 // Recordam només novetats reals, no totes les collites d'una partida antiga.
 // Les dues llistes tenen com a màxim cinc valors, sense dates ni duplicats.
 const focus=(s,fil)=>{
   if(s.rosset?.fil===fil)return false
   ;(s.rosset??={}).fil=fil
   return true
 }
 const latest=(s,list,k)=>{
   const r=s.rosset??={};
   r[list]=[k,...(Array.isArray(r[list])?r[list].filter(i=>i!==k):[])].slice(0,5)
 }
 const seen=(list,k)=>edit(s=>{
   const a=s.rosset?.[list]
   if(!Array.isArray(a)||!a.includes(k))return false
   s.rosset[list]=a.filter(i=>i!==k);return true
 })
 state();window.addEventListener('storage',state)

 return {state,get ready(){return ensure()},festa,maduixa,background,has,storage,rig:()=>edit(s=>{if(!has(1,4)||s.sail)return false;return s.sail=true}),art:name=>art[name],get quiet(){return quiet},set quiet(x){quiet=!!x;try{storage.setItem(key+'.mute',quiet?'1':'0')}catch{warn()}},names,
   remember:fil=>edit(s=>focus(s,fil)),
   planted:k=>seen('grans',k),visited:k=>seen('noves',k),
   collect:k=>edit(s=>{if((k!==3&&k!==4)||s.seeds[k-3])return false;latest(s,'grans',k);focus(s,'hort');return s.seeds[k-3]=true}),
   pack:k=>edit(s=>{if(!names[k]||s.boxes.some(b=>b.kind===k)||(k>=3&&!s.seeds[k-3]))return false;
     s.boxes.push({id:++s.seq,kind:k,place:'ready'});focus(s,'tren');return true}),
   load:id=>edit(s=>{const b=s.boxes.find(v=>v.id===id&&v.place==='ready');if(!b)return false;b.place='aboard';focus(s,'tren');return true}),
   deliver:(id,at)=>edit(s=>{const i=s.boxes.findIndex(v=>v.id===id&&v.place==='aboard');if(i<0||![1,2,3].includes(at))return false;
     const b=s.boxes.splice(i,1)[0];const old=s.delivered[at],crops=new Set(old?.crops||[]);if(old)crops.add(old.kind);crops.add(b.kind);
     if([2,3,3,2,1][b.kind]===at&&!has(at,b.kind)){latest(s,'noves',b.kind);focus(s,'taller')}
     s.delivered[at]={kind:b.kind,count:(old?.count||0)+1,crops:[...crops]};return true})
 }
})();
