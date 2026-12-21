'use strict';
// Each destination keeps the image it was given. Painting another leaf
// does not overwrite the exhibits. No image ever leaves the browser.
window.obra09=(()=>{
 const key='enu.diminut.pintura.09.',L=enllac.storage,spots=['vela','cau','tren','estacio'],gifts={},colors={},previous={}
 function make(w,h){const o=document.createElement('canvas');o.width=w;o.height=h;return o}
 function opaque(p){
   const f=make(p.width,p.height),c=f.getContext('2d')
   c.fillStyle='#fffae7';c.fillRect(0,0,f.width,f.height);c.drawImage(p,0,0);return f
 }
 function warn(){document.getElementById('warn').hidden=false}
 function store(dest,img){
   gifts[dest]=img;colors[dest]=img&&opaque(img)
   try{
    let data=img?img.toDataURL('image/webp',.9):''
    if(data.length>550000){
      const o=make(600,351);o.getContext('2d').drawImage(img,0,0,600,351)
      data=o.toDataURL('image/webp',.8)
    }
    L.setItem(key+dest,data)
   }catch{warn()}
 }
 async function load(dest){
   try{
    const src=L.getItem(key+dest)
    if(!src||!/^data:image\/(webp|png);base64,/.test(src))return
    const a=new Image();a.src=src;await a.decode()
    if(gifts[dest]!==undefined)return
    const img=make(a.width,a.height);img.getContext('2d').drawImage(a,0,0);gifts[dest]=img;colors[dest]=opaque(img)
   }catch{warn()}
 }
 const ready=Promise.all([...spots,'leaf'].map(load))
 function save(source){
   if(!source)return store('leaf',null)
   const f=make(900,526),c=f.getContext('2d',{willReadFrequently:true});c.drawImage(source,0,0,f.width,f.height)
   const data=c.getImageData(0,0,f.width,f.height).data
   for(let i=3;i<data.length;i+=4)if(data[i]>5)return store('leaf',f)
   store('leaf',null)
 }
 // Una passa enrere per expositor, només durant la visita. Conservam
 // els bytes anteriors per poder-los restituir sense tornar a comprimir.
 function give(dest){
   if(!spots.includes(dest)||!gifts.leaf)return false
   if(gifts[dest]===gifts.leaf)return true
   if(gifts[dest]){
     let raw
     try{raw=L.getItem(key+dest)}catch{warn()}
     previous[dest]={raw,image:gifts[dest],thumb:colors[dest]}
   }
   store(dest,gifts.leaf);return true
 }
 function undo(dest){
   if(!spots.includes(dest)||!previous[dest])return false
   const {raw,image,thumb}=previous[dest]
   if(raw){
     try{L.setItem(key+dest,raw)}catch{warn();return false}
     gifts[dest]=image;colors[dest]=thumb
   }else store(dest,image)
   delete previous[dest];return true
 }
 function draw(g,dest,x,y,w,h,ang=0){
   const f=colors[dest];if(!f)return false
   g.save();g.translate(x,y);g.rotate(ang)
   const drape=dest==='tren'||dest==='estacio',r=drape?h*.055:0
   function outline(m){
    g.beginPath();g.moveTo(-w/2-m,-h/2-m);g.bezierCurveTo(-w/7,-h/2+r*3-m,w/5,-h/2-3*r-m,w/2+m,-h/2-m)
    g.lineTo(w/2+m,h/2+m);g.bezierCurveTo(w/5,h/2-3*r+m,-w/7,h/2+3*r+m,-w/2-m,h/2+m);g.closePath()
   }
   outline(w*.025);g.lineWidth=Math.max(.9,w*.019);g.strokeStyle='#7d391b';g.fillStyle='#ffcc63';g.stroke();g.fill()
   outline(0);g.clip()
   if(r){
    const n=20
    for(let i=0;i<n;i++)g.drawImage(f,i*f.width/n,0,f.width/n,f.height,i*w/n-w/2,-h*.55+r*Math.sin(6.28*i/n),w/n+1,h*1.1)
    const gl=g.createLinearGradient(-w/2,0,w/2,0)
    ;['#6f220929','#fff8e548','#2709001c','#fff0cb44'].forEach((col,i)=>gl.addColorStop(i/3,col))
    g.fillStyle=gl;g.fill()
   }else g.drawImage(f,-w/2,-h/2,w,h)
   g.restore();return true
 }
 return {ready,canvas:()=>gifts.leaf||null,save,give,undo,previous:d=>previous[d]?.thumb,draw,img:d=>colors[d]||null,spots}
})();
