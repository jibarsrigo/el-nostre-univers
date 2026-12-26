'use strict';
// Sis bancades contigües. Al final de cada una hi ha 144 unitats de via
// fins a la següent. Les dues boques comparteixen alçada i tangent.
const itineraris=[
 ['ones','cascada','badies','molls','bosc','turons'],
 ['badies','turons','bosc','ones','molls','cascada'],
 ['cascada','molls','ones','bosc','turons','badies'],
 ['turons','bosc','molls','badies','cascada','ones'],
 ['molls','ones','cascada','turons','badies','bosc'],
 ['bosc','badies','turons','cascada','ones','molls']
];
function tracat(i,alt){
 const tipus=itineraris[num-19][i],v=(num-19)*7+i;
 const vies=[],agulles=[],rodes=[],suports=[],fites=[];
 let previ=[],punt=[72,alt],sentit=alt===180?1:-1;
 const altura=y=>sentit===1?y:720-y;
 function enllaca(r){
  for(const tram of previ)tram.next=r.id;
  previ=[r];punt=r.end;
 }
 function crea(d,mat,extra={}){
  const r=rail('t'+i+'v'+vies.length,'M'+punt+d,null,mat,{limit:396,...extra});
  vies.push(r);return r;
 }
 function via(d,mat,extra){const r=crea(d,mat,extra);enllaca(r);return r}
 function desvia(ds,fraccions){
  const idx=agulles.length,key=claus[2*i+idx];
  const a={idx,key,x:punt[0],y:punt[1],opcions:[]};
  const branques=ds.map((d,j)=>{
   const r=crea(d,(idx+j+v)%2?'glass':'wood',{active:()=>cfg[key]===j});
   const s=r.len*fraccions[j],[x,y]=at(r,s),p=at(r,39);
   r.trigger={idx,key,s,j,x,y};
   a.opcions.push({r,x,y,angle:Math.atan2(p[1]-a.y,p[0]-a.x)});
   return r;
  });
  for(const r of previ)r.next=()=>branques[cfg[key]].id;
  agulles.push(a);previ=branques;punt=branques[0].end;
 }
 function balisa(r,t,tipus){
  const s=r.len*t,[x,y]=at(r,s);
  const a=at(r,s-2),b=at(r,s+2);
  const marca={s,x,y,angle:Math.atan2(b[1]-a[1],b[0]-a[0]),tipus,id:'pas'+fites.length};
  fites.push(marca);(r.fites??=[]).push(marca);
 }
 // Mitja volta al voltant d'un tambor. La posició del braç es calcula
 // amb el recorregut real de la canica i no amb un segon temporitzador.
 function volta(z,dx,dy,roda){
  const [x,y]=punt,rad=dist(punt,z)/2;
  const r=via('C'+[x+dx*rad*1.335,y+dy*rad*1.335,z[0]+dx*rad*1.335,z[1]+dy*rad*1.335,...z],'glass');
  if(roda){
   const centre=[(x+z[0])/2,(y+z[1])/2];
   rodes.push({r,centre,rad});r.roda=true;
  }
 }
 // Corbes locals en coordenades longitudinals i transversals.
 function ona(p,llarg,estil,amplitud){
  const n=2+estil%3,d=llarg/n;
  let traç='';
  for(let k=0;k<n;k++){
   let f=(k+estil)%2?1:-1;
   let h=f*amplitud*(k===1?1:.76);
   traç+='C'+[...p(d*(k+.30),h),...p(d*(k+.68),estil%3===0?-h*.7:h),...p((k+1)*d,0)];
  }
  return traç;
 }
 function tria(p,l,radi,estil){
  const llarg=l>600,arc=llarg?110:65;
  const ramals=[-1,1].map((d,j)=>{
   const h=d*radi,f=(estil+j)%2?1:-1;
   const puja='C'+[...p(.36*arc,h*1.13),...p(arc*.55,h),...p(arc,h)];
   const baixa='C'+[...p(l-arc*.50,h),...p(l-arc*.30,h*.32),...p(l,0)];
   // Una escletxa ondulant i un balcó exterior, amb retorn suau.
   const m=l/2,u=l-2*arc;
   let cos='C'+[...p(arc+u*.16,h+25*f),...p(m-u*.18,h-24*f),...p(m,h)];
   cos+='C'+[...p(m+u*.23,h+22*f),...p(l-arc-u*.12,h-19*f),...p(l-arc,h)];
   if(llarg&&(estil+j)%3===0){
    cos='C'+[...p(arc+93,h-14*d),...p(m-118,h+16*d),...p(m-77,h)] +
     'C'+[...p(m+14,h-39*d),...p(m-38,h+33*d),...p(m+73,h+9*d)] +
     'S'+[...p(l-arc-60,h+20*d),...p(l-arc,h)];
   }
   return puja+cos+baixa;
  });
  const a=[.30,.43,.58,.67][estil%4];
  desvia(ramals,llarg?[a,1-a]:[.40,.61]);
 }
 function riba(x0,x1,y0,y1,tries,seed,curt=false){
  const pas=(y1-y0)/(4+tries.length),l=x1-x0;
  let fila=0;
  for(let k=0;k<5;k++){
   const doble=tries.includes(k),dir=k%2?-1:1;
   const x=dir>0?x0:x1,y=y0+(fila+(doble?.5:0))*pas;
   const q=(s,a)=>[x+dir*s,y+a];
   if(k===0)via('C'+[punt[0]+40,punt[1],x-45,y,x,y],'wood');
   else volta([x,y],-dir,0,k===(seed%3)+1);
   if(doble)tria(q,l,Math.abs(pas)*.59,seed+k);
   else{
    const h=curt?26:19;
    const r=via(ona(q,l,seed+k,h),k%2?'wood':'glass');
    balisa(r,.32+.14*((seed+k)%3),(seed+k)%3);
    if(!curt)balisa(r,.79,3);
   }
   suports.push([x,y],[x+dir*l,y]);
   fila+=doble?2:1;
  }
 }
 function cascada(x0,x1,y0,y1,n,tries,seed){
  const pas=(x1-x0)/(n-1+tries.length);
  const d=Math.sign(y1-y0),l=Math.abs(y1-y0);
  let fila=0;
  for(let k=0;k<n;k++){
   const doble=tries.includes(k),dir=k%2?-d:d;
   const y=k%2?y1:y0,x=x0+pas*(fila+(doble?.5:0));
   const q=(s,a)=>[x+a,y+dir*s];
   if(k===0)via('C'+[punt[0]+55,punt[1],x,y-22*d,x,y],'wood');
   else volta([x,y],0,-dir,k===2||k===n-2);
   if(doble)tria(q,l,pas*.54,seed+k);
   else{
    const r=via(ona(q,l,seed+k,27),k%2?'glass':'wood');
    if(k%2===0)balisa(r,.51,(seed+k)%4);
   }
   if(k%2===0)suports.push([x,Math.max(y0,y1)]);
   fila+=doble?2:1;
  }
 }
 // El pont central té dos replans. Cada objecte i la canica viatgen
 // amb la mateixa posició interpolada sobre el rail central.
 let central;
 function pont(kind){
  const roda=kind==='sinia',llaç=kind==='llaç';
  const y=altura(roda?489:510),z=720-y;
  const x=roda?665:640;
  if(llaç){
   via('C'+[punt[0],altura(569),550,altura(576),575,y],'wood');
   const a=altura;
   const r=via('C'+[612,a(455),727,a(520),733,a(456)]+
    'C'+[741,a(375),530,a(458),554,a(363)]+
    'C'+[577,a(288),741,a(398),740,a(302)]+
    'C'+[738,a(234),596,a(315),640,z],'glass');
   for(const u of [.22,.52,.79])balisa(r,u,2);
   return;
  }
  via('C'+[punt[0]+82,punt[1],x-103,y,x,y],'wood');
  const r=via(roda?'A129 129 0 0 '+(alt===180?1:0)+' '+[x,z]:'L'+[x,z],'air',{portador:true,limit:190});
  central={kind,r,x,y,z};
 }
 const banda=(n,m)=>[1+n%2,m];

 switch(tipus){
  case 'ones':
   riba(198,1082,altura(152),altura(569),[0,3],v);break;
  case 'turons':
   riba(176,1104,altura(151),altura(568),[1,4],v+2);break;
  case 'cascada':
   cascada(131,1149,altura(210),altura(508),9,banda(v,6+v%2),v);break;
  case 'badies':
   riba(150,466,altura(155),altura(562),[1+v%3],v,true);
   pont('cabina');
   riba(814,1130,altura(155),altura(562),[3-v%3],v+3,true);
   break;
  case 'molls':
   riba(146,416,altura(153),altura(564),[1+v%3],v,true);
   pont('sinia');
   cascada(857,1155,altura(210),altura(510),3,[1],v+1);
   break;
  case 'bosc':
   cascada(124,454,altura(210),altura(510),3,[1],v);
   pont('llaç');
   riba(838,1138,altura(153),altura(564),[3-v%3],v+5,true);
   break;
 }
 const y=720-alt,vertical=tipus==='cascada'||tipus==='molls';
 const fi=via('C'+[punt[0]+(vertical?0:44),punt[1]+(vertical?Math.sign(y-360)*25:0),1169,y,1208,y],'wood');
 fi.next=arribada;
 // En una corba estreta, desplaçam el medalló al llarg de la mateixa
 // via fins que quedi prou aire per tocar-lo sense tapar-ne una altra.
 for(const a of agulles)for(const o of a.opcions){
  const {r}=o,t=r.trigger;
  let millor=-1;
  for(let k=0;k<=24;k++){
   const s=r.len*(.26+.02*k),[x,y]=at(r,s);
   let lliure=Math.min(y-96,636-y,dist([a.x,a.y],[x,y])-24);
   for(const altre of vies)if(altre!==r)for(let j=0;j<altre.p.length;j+=4){
    const p=altre.p[j],dx=x-p[0],dy=y-p[1]-8;
    if(Math.abs(dx)<lliure&&Math.abs(dy)<lliure)lliure=Math.min(lliure,Math.sqrt(dx*dx+dy*dy));
   }
   const altre=a.opcions[0];
   const toc=o!==altre?dist([x,y],[altre.x,altre.y]):100;
   const pes=Math.min(lliure,58,toc-34)-Math.abs(s-t.s)*.037;
   if(pes>millor){millor=pes;o.x=x;o.y=y;o.s=s}
  }
  t.x=o.x;t.y=o.y;t.s=o.s;
 }
 return {tipus,central,vies,agulles,suports,fites,rodes,inici:vies[0].first,final:fi.end};
}
