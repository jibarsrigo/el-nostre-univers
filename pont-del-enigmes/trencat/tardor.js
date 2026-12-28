/* L'hort de tardor. El rellotge local comença al contacte. Els efectes es poden
   repetir o interrompre sense moure cap peça de la construcció. */
function drawLeaves(d,ride,clock=0){
 if(d.id!==7)return;
 const hit=ride?.end?.type==='leaves', t=reduced.matches?2:Math.max(0,clock);
 const squeeze=hit?Math.max(0,1-t/.48)*Math.sin(8*t):0;
 const w=(hit?168:137)+22*squeeze,h=(hit?50:60)-17*squeeze;
 c.save();
 oval(1568,541,w*.49,7,'#71330a63');
 picture('fulles',1568-w/2,544-h,w,h);
 if(hit){
  // La mateixa ventada cada vegada, amb caigudes i girs desfasats.
  if(t<1.6)for(let i=0;i<16;i++){
   const k=(i*7%16)/15;
   const u=(t-.018*(i%5))/(.83+.54*((i*11%16)/15));
   if(u<0||u>=1)continue;
   const x0=1536+(i*19%62);
   const x=x0+(1278+k*374-x0)*u+Math.sin(2*i+9*u)*13*u;
   const y=504+u*(31+9*Math.sin(i))-(410+(i*89%570))*u*(1-u);
   const size=21+(i*13%21);
   c.save();c.translate(x,y);c.rotate(i+u*(i%2?5:-5));
   c.scale(1,.34+.66*Math.abs(Math.cos(i+u*5.2)));
   c.globalAlpha*=Math.min(1,(1-u)*5);
   picture('fulla',-size/2,-size*.47,size);c.restore();
  }
  // Una darrera fulla li queda posada com un capell.
  const u=Math.min(1,t/1.49);
  const x=1555-145*u+Math.sin(Math.PI*u)*24*Math.sin(10*u);
  const y=493-104*u-526*u*(1-u);
  const settle=Math.max(0,Math.min(1,(t-1.49)/.26));
  c.save();c.translate(x,y-5*Math.sin(Math.PI*settle));
  c.rotate(3.91-3.42*u+Math.sin(15*u)*(1-u)*.64);
  c.shadowColor='#9b361e';c.shadowBlur=5;picture('fulla',-34,-31,68);c.restore();
 }
 c.restore()
}

function drawSpill(d,ride,clock=0){
 if(d.id!==7||ride?.end?.type!=='spill')return;
 const x=ride.x, f=q=>ride.floor(q);
 const left=f(x-43), right=f(x+43);
 const tilt=Math.atan2(right-left,86),cs=Math.cos(tilt),sn=Math.sin(tilt);
 const t=reduced.matches?2:Math.max(clock,0);
 c.save();
 // Sortida des dels punts reals de la cistella. La velocitat inicial
 // i la posició del tauló determinen l'altura de cada bot.
 for(let i=0;i<3;i++){
  const a=[0,-25,22][i], b=i===0?-98:-74;
  const startX=x+a*cs-b*sn, startY=(left+right)*.5+a*sn+b*cs;
  const dist=[392,284,341][i], dest=Math.min(x+dist,1600-[0,101,50][i]);
  const delay=[0,.1,.047][i], age=Math.max(0,t-delay);
  const g=1200, radius=22;
  const launch=[445,314,366][i];
  const landX=startX+(dest-startX)*.78, landY=f(landX)-radius;
  const duration=(launch+Math.sqrt(Math.max(0,launch*launch+2*g*(landY-startY))))/g;
  const u=Math.min(1,age/duration), after=Math.max(0,age-duration);
  const roll=Math.min(1,after/.59);
  const px=startX+(dest-startX)*(.78*u+.22*roll*(2-roll));
  const floorY=f(px), ground=floorY-radius;
  let py=startY+(landY-startY)*u-.5*g*duration*duration*u*(1-u);
  if(u>=1){
   // Dos bots. A cada impacte es perd velocitat i disminueix l'altura.
   const first=.34+.031*i, second=.156;
   const p=after<first?after:Math.min(second,after-first);
   py=ground-.5*g*p*((after<first?first:second)-p)
  }
  py=Math.min(py,ground);
  const contact=Math.max(0,1-(ground-py)/85);
  if(contact)oval(px,floorY,17*contact,3.8,'rgba(77,31,9,'+contact*.36+')');
  c.save();c.translate(px,py);
  c.rotate(tilt+[.19,.16,-.32][i]+(px-startX)/radius*.63);
  picture('poma',-22,-24,44,48);c.restore()
 }
 c.restore()
}

function drawSkid(d,ride){
 if(!ride||ride.end||!(ride.v< -22)||reduced.matches)return;
 const power=Math.min(1,(-ride.v-22)/80);
 c.save();
 for(const offset of [-43,43]){
  const x=ride.x+offset;
  for(let i=0;i<4;i++){
   const u=((now*2.7+.25*i+(offset>0 ? .15 : 0))%1+1)%1;
   const px=x+2+u*(24+10*power), py=ride.floor(px)-2-u*(8+i*2);
   c.globalAlpha=.42*power*(1-u);
   oval(px,py,4+u*7,3+u*5,'#fff5cf')
  }
 }
 c.restore()
}
