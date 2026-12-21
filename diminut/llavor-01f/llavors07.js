// FORMIGUER-07 · La campaneta i la rosella. Coordinates are in each garden's
// own drawing space. A tap steers the existing flight, and only contact counts.
const llavors07=(()=>{
 const places=[
  {kind:3,x:795,y:403,base:514,h:169,glow:'#82ddff'},
  {kind:4,x:1507,y:344,base:474,h:172,glow:'#ffac82'}
 ];
 let link,found,parcel,badge,pickup,fromHort,requested;
 function begin(){
  link=outer && parent.enllac;
  if(!link)return;
  parcel=pickup=null;fromHort=outer.dataset.hort==='1';
  const wish=Number(outer.dataset.desig);
  requested=fromHort&&(wish===3||wish===4)?wish:0;
  found=link.state().seeds.slice();
  if(!badge){
   // The messenger is part of TORNAR. Touching it performs that same action.
   badge=new Image();
   badge.width=176;badge.height=96;
   badge.style.cssText='width:clamp(54px,6.6vw,88px);height:auto;margin:0 -6px 0 -3px;pointer-events:none';
   badge.setAttribute('aria-hidden','true');
   back.append(badge);
  }
  pack();
 }
 function picture(q,name,X,Y,size,a=0){
  const img=link.art(name);
  if(!img)return;
  let k=size/Math.max(img.height,img.width),w=img.width*k,h=img.height*k;
  q.save();q.translate(X,Y);q.rotate(a);
  q.drawImage(img,-w/2,-h/2,w,h);q.restore();
 }
 function pack(){
  badge.hidden=!found.some(Boolean);
  back.setAttribute('aria-label',badge.hidden?'TORNAR':fromHort?'TORNA A L’HORT AMB LES LLAVORS':'TORNA AL MIRADOR AMB LES LLAVORS');
  if(badge.hidden)return;
  const image=document.createElement('canvas');
  image.width=176;image.height=96;
  const q=image.getContext('2d');
  picture(q,'ant',44,52,84);
  picture(q,'bag',125,54,78);
  found.forEach((v,i)=>{if(v)picture(q,'seed'+(i+3),102+i*46,29,51,(i-.5)*.54)});
  badge.src=image.toDataURL();
 }
 function tap(px,py){
  if(!link||sky.trip)return false;
  const f=places[+sky.high];
  if((!sky.high&&px<732)||((px-f.x)/86)**2+((py-f.y-8)/95)**2>1)return false;
  if(found[+sky.high]){
    if(!fromHort||!pickup)return false;
    // The bag, not the last finger-down, determines the gardener's way home.
    guiaDone();
    if(!sky.high)aim=null;
    return true
  }
  // Stop just short of the nest so this trip won't also call the bird.
  if(sky.high)sky.target={x:f.x-81,y:f.y+31,special:'tap',harvest:true};
  else aim={x:f.x-66,y:f.y-7,until:t+2.55,perch:true,harvest:true};
  return true;
 }
 function visit(){
  if(!link||sky.trip||found[+sky.high]||!sky.high&&rest)return;
  const f=places[+sky.high],px=sky.high?sky.X:x,py=sky.high?sky.Y:y;
  if(((px-f.x)/96)**2+((py-f.y-39)/96)**2>1)return;
  const fresh=link.collect(f.kind);
  found[+sky.high]=true;
  pack();
  if(!fresh)return;
  pickup=true;guiaWin();
  parcel={x:f.x-(sky.high?sky.cam:0),y:f.y,f,at:t};
  const notes=sky.high?[659,784,1046,1318]:[523,659,784,1046];
  notes.forEach((n,i)=>note(n,.73,.11-i*.013,i*.12));
  note(notes[3],.62,.07,1.44,notes[3]*1.18);
 }
 function plant(high){
  if(!link)return;
  const f=places[+high],img=link.art('plant'+f.kind);
  if(!img)return;
  const had=found[+high],w=f.h*img.width/img.height,phase=t*2+f.kind;
  c.save();
  c.translate(f.x,f.base);
  dot(0,high?-2:61,high?42:45,'#6234167a',9);
  if(!high){
   const pot=link.art('pot');
   c.drawImage(pot,0,pot.height*.317,pot.width,pot.height*.683,-47,-10,94,74);
  }
  c.rotate(.027*Math.sin(phase));
  const show=!had&&(fromHort||guia.didFlower||guia.didTrain||guia.didHigh||played)
    &&(!requested||requested===f.kind||found[requested-3]);
  if(show)glow(0,f.y-f.base,87,f.glow);
  c.drawImage(img,-w*.5,-f.h,w,f.h);
  if(show){
   c.translate(36,f.y-f.base-16);
   const r=22+4*Math.sin(phase*1.6);
   glow(0,0,41,'#ffe381');
   c.lineWidth=2;c.strokeStyle='#fff5ca';
   dot(0,0,r,'#ffd2673b');c.stroke();
   dot(0,0,17,'#40213a');dot(0,0,13,'#fff');
  }
  c.restore();
 }
 function reward(){
  if(!parcel||mode!=='flight')return;
  const {f,y:Y,at}=parcel,age=t-at;
  if(age>2.1){parcel=null;return}
  if(f.kind===4&&sky.high&&!sky.trip)parcel.x=f.x-sky.cam;
  const X=parcel.x;
  const b=badge.getBoundingClientRect(),r=canvas.getBoundingClientRect();
  const tx=(b.left+.72*b.width-r.left)*1280/r.width,ty=(b.top+.5*b.height-r.top)*720/r.height;
  const k=ease((age-.5)/1.01),scale=ease(age/.24)*(1-ease((age-1.22)/.31));
  const ax=X+(tx-X)*k+38*ease(age/.35)*(1-k),ay=Y+(ty-Y)*k-132*Math.sin(k*pi)-86*ease(age/.55)*(1-k);
  c.save();
  if(scale>0){
   glow(ax,ay,88*scale,'#fff3ad');
   picture(c,'seed'+f.kind,ax,ay,91*scale,.24*Math.sin(age*7));
  }
  const scatter=ease(age/.85),spark=ease((age-1.3)/.8);
  for(let i=0;i<18;i++){
   const a=i*2.4,r=52+i%4*16;
   for(const [u,v,p] of [[X,Y,scatter],[tx,ty,spark]]){
    if(p===0||p===1)continue;
    const dx=u+Math.cos(a)*r*p,dy=v+Math.sin(a)*r*p-22*p,sz=Math.sin(p*pi);
    glow(dx,dy,13*sz,f.glow);dot(dx,dy,3*sz,'#fffbd1');
   }
  }
  c.restore();
 }
 // The same plant can be picked on a free flight, but only a gardener
 // who asked for seeds is guided back to the vegetable patch.
 function guide(zone){
  if(!fromHort||!link||(zone!=='garden'&&zone!=='high'))return;
  if(pickup&&(requested?found[requested-3]:found.every(Boolean))){
   const b=badge.getBoundingClientRect(),r=canvas.getBoundingClientRect();
   return ['TORNA A L’HORT',(b.left+b.width*.66-r.left)*1280/r.width,(b.top+b.height*.5-r.top)*720/r.height];
  }
  if(requested&&found[requested-3])return;
  if(zone==='garden'){
   if(requested!==4&&!found[0])return ['TOCA LA FLOR BLAVA',831,387];
   if(!found[1]){const b=butterfly();return ['TOCA LA PAPALLONA',b.x,b.y]}
  }
  if(zone==='high'&&requested===3)return ['TOCA EL TREN',HOME-sky.cam,639];
  if(zone==='high'&&!found[1]&&(!port.visits||requested===4)){
   if(1543-sky.cam>1212)return ['TOCA LA FLETXA',1226,332];
   return ['TOCA LA ROSELLA',1543-sky.cam,328]
  }
 }
 return {begin,visit,tap,plant,reward,guide};
})();
