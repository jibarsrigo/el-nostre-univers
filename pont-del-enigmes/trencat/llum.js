/* Una sola indicació en cada pas. El dit, el material i el reflex viuen dins
   la mateixa escena que les peces. Només les nanses sobreviuen a la pista. */
function capRampa(x,y,active=false){
 c.save();c.translate(x,y);
 if(active){light(0,0,50,.6);c.scale(1.09,1.09)}
 const or=c.createLinearGradient(0,-23,0,24);
 or.addColorStop(0,'#fffada');or.addColorStop(.38,'#ffde67');or.addColorStop(.74,'#f8ae2b');or.addColorStop(1,'#c87318');
 oval(0,3,26,26,'#45182bbf');oval(0,0,25,25,'#693220');oval(0,0,22,22,or);
 oval(0,-.8,20,20,'#fff4b1',2.4);
 c.lineWidth=4.2;c.lineCap='round';
 for(let i=-1;i<=1;i++){
  const h=10-3*Math.abs(i);
  for(const dy of [1.8,0]){
   c.strokeStyle=dy?'#ffffce':'#773c27';c.beginPath();c.moveTo(i*7,-h+dy);c.lineTo(i*7,h+dy);c.stroke()
  }
 }
 c.restore()
}
function senyal(g){
 if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return;
 const {x,y,x2,y2,kind,phase}=g;
 const dest=Number.isFinite(x2)&&Number.isFinite(y2);
 const second=phase==='second'&&dest, trace=phase==='trace'&&dest;
 const quiet=reduced.matches;
 const t=quiet?0:Math.max(0,now-(g.since||0));
 const beat=t%2.1,press=quiet ? .52 : ease(beat/.42)*(1-ease((beat-.56)/.56));
 const len=dest?Math.hypot(x2-x,y2-y):0,sec=clamp(len/310,1.32,2.88);
 const lap=t%(sec+1.66),u=trace?ease((lap-.64)/sec):second?1:0;
 const px=dest?mix(x,x2,u):x,py=dest?mix(y,y2,u):y;
 c.save();c.lineJoin=c.lineCap='round';
 // La imatge ja descodificada del tauló mostra la inclinació futura.
 if(kind==='wood'||second&&kind==='slope'&&len>0){
  const wood=kind==='wood',w=wood?(g.width||208):len;
  c.save();
  if(wood)c.translate(x-w/2,y-25);
  else{
   if(x2<x){c.translate(x2,y2);c.rotate(Math.atan2(y-y2,x-x2))}
   else{c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x))}
   c.translate(0,-15)
  }
  c.beginPath();c.roundRect(2,0,Math.max(w-4,2),51,8);
  c.fillStyle='#ffcf716e';c.fill();
  const n=Math.max(1,Math.round(w/304));
  c.globalAlpha=.54;
  for(let i=0;i<n;i++)picture('taula',i*w/n,0,w/n,51);
  c.globalAlpha=1;c.lineWidth=7;c.strokeStyle='#753914a6';c.stroke();
  c.setLineDash([13,9]);c.lineWidth=4.2;c.strokeStyle='#fff9bf';c.stroke();c.restore()
 }else if(second&&kind==='rope'){
  c.save();c.globalAlpha=.5;rope(x,y,x2,y2,13);
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x2)/2,(y+y2)/2+13,x2,y2);
  c.globalAlpha=1;c.setLineDash([13,15]);
  c.strokeStyle='#622e21';c.lineWidth=12;c.stroke();
  c.strokeStyle='#fff4a8';c.lineWidth=7;c.stroke();c.restore()
 }
 // El traç parteix sempre del punt inicial i s'esvaeix abans de tornar-hi.
 if(trace||second&&kind!=='slope'&&kind!=='rope'){
  c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));
  c.beginPath();c.moveTo(0,0);c.lineTo(len,0);
  c.lineWidth=12;c.strokeStyle='#55202abf';c.stroke();
  c.save();c.setLineDash([12,14]);c.lineWidth=7;c.strokeStyle='#fffdd8';c.stroke();c.restore();
  if(trace&&u>0){
   c.beginPath();c.moveTo(0,0);c.lineTo(len*u,0);c.lineWidth=8;c.strokeStyle='#ffcf3f';c.stroke()
  }
  if(len>53){
   c.beginPath();c.moveTo(len-21,-16);c.lineTo(len,0);c.lineTo(len-21,16);
   c.lineWidth=16;c.strokeStyle='#61301f';c.stroke();c.lineWidth=8;c.strokeStyle='#fff4a8';c.stroke()
  }
  c.restore()
 }
 const hold=trace&&!quiet?ease(lap/.48)*(1-ease((lap-sec-.74)/.38)):press;
 if(trace&&!quiet)c.globalAlpha=(1-ease((lap-sec-1.09)/.34))*ease(lap/.18);
 const r=Math.max(9,g.r||(kind==='pier'?28:36))-hold*2.7;
 // El guant no gira a mig gest, encara que el dit travessi l'eix del pont.
 const sx=(trace||px<W*.5)?1:-1;
 const sota=trace?Math.min(y,y2)<282:py<394||kind==='rope'&&second&&py<550;
 const sy=sota?1:-1;
 light(px,py,r*2.1,.64+hold*.2,'255,200,49');
 oval(px,py+1,r,r,'#5e271abf',12);oval(px,py,r,r,'#ffbe29',8);oval(px,py-1,r-2,r-2,'#ffffe9',4);
 if(!quiet&&!trace&&beat>.43&&beat<1.17){
  const k=(beat-.43)/.74;
  c.save();c.globalAlpha*=.92*(1-k);oval(px,py,r+5+17*k,r+5+17*k,'#fff3af',4);c.restore()
 }
 star(px-sx*r*.72,py-sy*r*.69,10+hold*6);
 if(!senyal.guant)senyal.guant=pintaGuant();
 c.translate(px,py);c.scale(sx,sy);c.rotate(-.30);
 const gap=quiet?13:24-hold*23;
 c.translate(0,gap);c.scale(1-.036*hold,1-.06*hold);
 c.drawImage(senyal.guant,-51,-7,128,137);
 c.restore();

 // Petit guant de conte. Una sola rasterització amb marge per a l'ombra.
 function pintaGuant(){
  const tela=document.createElement('canvas');tela.width=256;tela.height=274;
  const p=tela.getContext('2d');p.scale(2,2);p.translate(51,7);
  p.lineJoin=p.lineCap='round';
  function degradat(a,b,c,d,colors){
   const f=p.createLinearGradient(a,b,c,d);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f
  }
  function tros(path,fill,line,width=3){
   const s=new Path2D(path);
   if(fill){p.fillStyle=fill;p.fill(s)}
   if(line){p.lineWidth=width;p.strokeStyle=line;p.stroke(s)}
  }
  const forma='M-11 55 L-11 12 C-11 -3 10 -4 11 11 L12 33 C17 28 27 30 30 38 C37 33 46 37 47 45 C56 42 63 48 62 58 L60 70 C59 80 54 84 51 92 L7 93 C-4 86 -11 79 -19 74 L-33 62 C-44 51 -33 41 -22 47 Z';
  const puny='M3 90 Q24 85 53 89 C62 90 61 108 54 110 Q28 113 3 111 C-5 110 -6 92 3 90 Z';
  const tinta='#59253b';
  p.shadowColor='#22072a91';p.shadowOffsetY=7;p.shadowBlur=6;
  for(const piece of [forma,puny])tros(piece,'#fff8d8','#fff8d8',8);
  p.shadowColor='transparent';
  tros(forma,degradat(0,7,9,91,['#fffef2','#fffbda','#fff9de','#fbe6bb','#daa471']),tinta,5);
  tros('M-3 65 Q1 47 0 29 L-1 7 Q9 7 8 16 L9 42 Q12 60 26 66 Q11 62 3 69 Z','#f5bd754a');
  tros('M-8 43 L-8 13 Q-8 3 2 4 M-29 51 Q-25 51 -21 54 M17 35 Q21 33 24 36 M35 40 L39 40',null,'#ffffff',3.6);
  tros('M-13 54 Q-8 58 -7 63 M12 33 L13 48 M30 38 L31 50 M47 45 L47 54',null,'#7a3c35',3.4);
  tros('M34 79 Q49 74 52 63 M43 81 Q51 76 53 72',null,'#cc8a575f',3);
  tros(puny,degradat(1,100,57,100,['#ad4e24','#ffb332','#fff49a','#ffc02c','#ac4619']),tinta,5);
  tros('M3 102 Q3 93 9 94 Q25 92 45 93',null,'#fff5b4',3.5);
  tros('M5 107 Q20 109 52 106',null,'#ab541b',2.5);
  tros('M31 89 C43 90 43 109 31 110 C18 110 18 90 31 89Z',degradat(30,90,30,110,['#da8df4','#9d3aad','#612055']),tinta,2.8);
  tros('M31 92 Q32 98 38 99 Q32 100 31 106 Q30 100 24 99 Q30 98 31 92 Z','#fff7cc');
  return tela
 }
}
