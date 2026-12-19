// The pink petal and the lit gap are visible from the lake, even with sound off.
// Both directions share a single camera path. q is linear time in lake→cove order.
const [drawLure,waterDoor]=(()=>{
 const {sin,cos}=Math;
 function bubbles(x,y,scale,phase=0){
  c.save();
  for(let i=0;i<8;i++){
   const k=(t*.42+i*.381966+phase)%1;
   let r=(i%3===0?8:3+i%3)*scale*(1+k*.55);
   c.save();c.globalAlpha*=Math.min(1,6*k,6*(1-k));
   const u=x+scale*(sin(i*3.71+k*5)*12-k*50),v=y-k*116*scale;
   let col=c.createLinearGradient(u-r,v-r,u+r,v+r);
   col.addColorStop(0,'#fffada');col.addColorStop(.24,'#77f8eb');col.addColorStop(.44,'#24829a');col.addColorStop(.76,'#ffbaff');col.addColorStop(1,'#fff7cd');
   dot(u,v,r,'#76e3f33a');c.strokeStyle=col;c.lineWidth=Math.max(1.3,r*.23);c.stroke();
   dot(u-r*.33,v-r*.53,r*.3,'#fff',r*.21);dot(u+r*.34,v+r*.47,r*.14,'#fff7ca');
   c.restore()
  }
  c.restore()
 }
 // The same slightly curled petal accompanies the tadpoles into the water.
 const blade=new Path2D('M-37 -2C-13 -4 -7 -25 36 -30Q34 -19 20 -8 Q31 -13 40 -23 C32 -2 -5 16 -37 -2Z');
 function convoy(x,y,k,face){
  c.save();c.translate(x,y);c.scale(k*face,k);
  ovalLine(-5,5,50+7*sin(t*4),10,'#b3fffdcc',1.8);
  dot(-5,4,30,'#56233473',5);dot(-7,8,19,'#ff918b96',2);
  c.save();c.rotate(.068*sin(t*5));
  const g=c.createLinearGradient(0,-29,6,6);
  g.addColorStop(0,'#ff915f');g.addColorStop(.42,'#ed2478');g.addColorStop(.75,'#ff90b6');g.addColorStop(1,'#fff7c9');
  c.fillStyle=g;c.strokeStyle='#ac295f';c.lineWidth=2;c.stroke(blade);c.fill(blade);
  c.strokeStyle='#fff9bc';c.lineWidth=1.15;c.stroke(blade);
  c.clip(blade);
  for(let j=0;j<4;j++){
   c.strokeStyle='#ffeaca8a';c.lineWidth=.85;
   c.beginPath();c.moveTo(-38,1);c.quadraticCurveTo(-3,6-j*4,35,-28);c.stroke()
  }
  c.restore();
  for(let i=0;i<2;i++){
   let x=-51-21*i+sin(t*8+i*2)*4,y=-7+19*i+3*cos(t*6+i*3);
   ovalLine(x-7,y+6,25,5,'#cfffffa8',1.2);
   tadpole(x,y,1,i,.98);
   for(let j=0;j<6;j++){
    let f=(j*.163+t*1.9)%1;
    dot(x-10-47*f,y+4+5*sin(j*4),2*(1-f),'#e4ffeb')
   }
  }
  c.restore()
 }
 // Air and light spilling out beneath the bottom step.
 function mouth(a){
  const gap=1+.075*cos(2*t);
  c.save();c.translate(1940,375);c.scale(gap,1);
  const seal=new Path2D('M-51 -1 Q-48 -35 10 -77 Q39 -47 43 -1 Q5 -8 -51 -1Z');
  c.save();c.clip(seal);
  c.drawImage(pas,pas.width*0.545,pas.height*.30,pas.width*.21,pas.height*.42,-55,-82,107,86);
  c.restore();
  glow(6,-32,57,'#ffce5363');
  for(let side of [-1,1]){
   for(let i=0;i<8;i++){
    let x=side*(43+3*i)+(side===-1?-6:0);
    c.beginPath();c.moveTo(10+2*i*side,-75+sin(i));
    c.quadraticCurveTo(x*.83,-47+8*sin(i),x+2*sin(t*8+i),0);
    c.strokeStyle=['#ffffff9a','#96ecffa8','#ffedb4ec','#fcffff6c'][i%4];
    c.lineWidth=1+i%3;c.stroke()
   }
   for(let k=0;k<23;k++){
    let u=(k*.61+t*(1.9+.43*(k%3)))%1;
    let x=side*(47+43*u*sin(k*7.9))+(side===-1?-6:0);
    dot(x,2-4*u*(1-u)*(4+k%8*3),1+k%3,'#fffdebd8')
   }
  }
  for(let j=0;j<12;j++){
   let u=(t*.75+j*.618)%1;
   dot(9*sin(j*4+u*5),4+u*34,(1-u)*18+3,'#fffacf9c',.85)
  }
  c.restore();
  bubbles(1957,362,.94);
  if(a<.999){
   c.save();c.globalAlpha*=1-a;point(1940,322);c.restore();
   let u=(t*.227)%1;
   c.save();c.globalAlpha*=(1-a)*ease(u*7)*(1-ease((u-.77)*5));
   convoy(2087-157*ease(u),470-117*ease(u)+5*sin(t*5),1.04-.62*u,-1);c.restore()
  }
 }
 function lure(){
   if(port.cam>485)mouth(0)
 }
 // Highlights accelerate as they fall; the plume of mist rises from the banks.
 function stream(){
  c.save();
  for(let i=0;i<94;i++){
   let f=(t*(.84+.07*(i%7))+i*.38196)%1;
   let side=i%3,base=side===0?890:side===1?830:934;
   let bend=side===0?65:side===1?-150:94;
   let x=base+sin(i*35.39)*37+bend*(2*f-f*f),y=195+296*f*f;
   c.globalAlpha=sin(pi*f)*.68;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+.038*bend*(1-f),y+3+13*f);
   c.strokeStyle=['#ffffff','#fff1ab','#b9efff'][side];c.lineWidth=1+i%3;c.stroke()
  }
  for(let i=0;i<101;i++){
   let f=(t*1.7+i*.618)%1,dx=sin(i*19.312);
   let x=(i%2?731:1014)+dx*(42+f*62),y=486-4*f*(1-f)*(8+i%45)+10*sin(i);
   c.globalAlpha=sin(pi*f)*.92;
   dot(x,y,1+i%4,'#fffedc',2+i%4)
  }
  c.restore();
  bubbles(886,448,1.35);
 }
 // Foreground wall of falling water. A band of suspended spray and sunlit
 // ripples crosses the lens, moving faster than the distant curtain.
 let sheet;
 function waterfallSheet(){
  if(sheet)return sheet;
  sheet=document.createElement('canvas');
  sheet.width=340;sheet.height=570;
  const h=sheet.getContext('2d');
  h.drawImage(pas,pas.width*.465,pas.height*.335,pas.width*.14,pas.height*.288,0,0,340,570);
  h.globalCompositeOperation='destination-in';
  const a=h.createLinearGradient(0,0,340,0);
  a.addColorStop(0,'#0000');a.addColorStop(.28,'#000');a.addColorStop(.72,'#000');a.addColorStop(1,'#0000');
  h.fillStyle=a;h.fillRect(0,0,340,570);
  return sheet
 }
 function curtain(q,mx,reverse){
  let k=(q-.48)/.39;
  if(k<=0||k>=1)return;
  c.save();
  c.translate(mx,0);
  let plume=c.createLinearGradient(-890,0,890,0);
  plume.addColorStop(0,'#defcff00');plume.addColorStop(.21,'#fdfff3c9');
  plume.addColorStop(.44,'#ecffff');plume.addColorStop(.61,'#abe7eb');
  plume.addColorStop(.81,'#ffffe8e0');plume.addColorStop(1,'#fffae100');
  c.fillStyle=plume;c.fillRect(-890,0,1780,720);
  // The flow stays downward even when the boat is leaving the cave.
  c.globalAlpha=.66*sin(k*pi);
  for(let i=0;i<3;i++)c.drawImage(waterfallSheet(),-911+521*i,-350+53*i+211*(reverse?1-k:k),786,1100);
  c.lineCap='round';
  for(let i=0;i<136;i++){
   const v=sin(i*43.3),f=(t*(1+.07*(i%9))+i*.381967)%1;
   let x=-962+14.2*i+9*sin(i+t*9),y=1280*f-376;
   if(x+mx< -80||x+mx>1370)continue;
   c.globalAlpha=.56*(1-(x/997)**4);
   c.strokeStyle=['#f8fffb','#fff4ba','#6bbad36b','#dcffff'][i%4];
   c.beginPath();c.moveTo(x+13,y);c.quadraticCurveTo(x-3+18*v,y+89,x,y+203+126*v);
   c.lineWidth=1+(i%11)*.87;c.stroke();
   dot(x+10,y+334,2+i%6,'#ffffed',10+4*(i%5))
  }
  c.restore();
  const veil=ease((q-.553)/.112)*ease((.8-q)/.111);
  if(veil>0){
   c.save();c.globalAlpha=.48*veil;glow(601,397,1015,'#fffbd9');c.restore()
  }
  // Specks of spray cling briefly to the viewer's side of the water.
  for(let i=0;i<60;i++){
   let s=(i*.38291)%1,u=((reverse?1-k:k)-.43*(reverse?1-s:s))*2.02;
   if(u<=0||u>=1)continue;
   let x=(1-s)*1361-40+12*sin(i+u*5),y=(i*174.78)%693+111*u*u;
   c.save();c.globalAlpha=sin(pi*u)*.8;
   if(i%5===0)beadWater(x,y,4+i%13,1+u*.44);
   else dot(x,y,2+i%5,'#ffffef',2+i%6);
   c.restore()
  }
 }
 function passage(q,reverse){
  if(q<=0){afloat();return}
  if(q>=1){paintCala();return}
  const ramp=(a,b)=>ease((q-a)/(b-a));
  const A=ramp(0,.35),join=ramp(.146,.33),go=ramp(.31,.709);
  const K=.669,mx=mix(2280,-1000,(q-.48)/.39);
  if(mx>0){
   if(join<1){
    const z=1+1.79*A;
    c.save();
    c.translate(mix(1940-port.cam,855,A),375+112*A);c.scale(z,z);c.translate(-1940,-375);
    c.drawImage(shore,0,0,2160,720);waterLife();mouth(ramp(0,.17));
    if(port.snail.y>=port.y)littleCrew();
    drawSpray();c.restore()
   }
   if(join>0){
    const z=1+.8*go+1.89*go**4;
    c.save();
    c.translate(mix(855,605,go),487+102*go);c.scale(z,z);c.translate(-855,-487);
    c.globalAlpha=join;c.drawImage(pas,0,0,1280,720);
    if(join>.98)stream();
    c.restore()
   }
   if(join>0&&join<1){
    c.save();c.globalAlpha=.55*sin(join*pi);glow(875,319,698,'#ffec9a');c.restore()
   }
   if(!reverse&&join>0){
    const m=ramp(.225,.593);
    c.save();c.globalAlpha=ramp(.16,.27)*(1-ramp(.46,.606));
    convoy(mix(678,813,m),mix(599,462,m)+3*sin(6*t),mix(1.38,.68,m),1);c.restore()
   }
   // The camera catches up with the boat on the port side. Keep a single hull
   // and its waterline visible across the change in depth.
   let x=mix(port.x-port.cam,352,A)+119*go,y=mix(port.y,586,A)+12*sin(go*pi)+2.8*sin(3*t);
   let w=mix(boatWidth(port.y),298,A)+88*go**3;
   let a=(1-A)*port.angle+sin(pi*q/K)*(.049*sin(t*4.8)-.05)+.016*sin(t*2.26);
   keepAfloat(nou,x,y,w,w,.941,reverse?-1:1,a,582*sin(pi*q/K));
   if(sky.colors.length||sky.tune.length){
    const notes=sky.colors.length?sky.colors:sky.tune;
    c.save();c.translate(x,y);c.rotate(a);
    notes.forEach((v,i)=>{let b=(i-(notes.length-1)/2)*16;bead(b+(reverse?1:-1)*w*.066,-w*.781+b*b*.0015,v,5)});
    c.restore()
   }
  }
  // Reveal the cove strictly behind the opaque heart of the moving plume.
  if(mx<1280){
   const z=1+.693*(1-ramp(K,1));
   c.save();c.beginPath();c.rect(mx,0,1281-mx,720);c.clip();
   c.translate(0,550);c.scale(z,z);c.translate(0,-550);paintCala();c.restore()
  }
  curtain(q,mx,reverse)
 }
 return [lure,passage]
})();
