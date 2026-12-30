'use strict';
// EL COP DE MITJANIT · Il·lustracions compartides. Escena 1600 × 1000.
// Cada gag té una preparació, un impacte i un últim gest que queda en pantalla.
window.Accio = (() => {
  const props = {
    cake: ['obj-cakeToy', 'obj-plate', 'trampa-cake'],
    bubble: ['obj-bubbler'],
    pillows: ['trampa-pillows', 'obj-basket'],
    hatspider: ['obj-hat', 'trampa-aranya'],
    ghost: ['trampa-ghost','obj-hat'],
    noise: ['trampa-noise','trampa-pillows'],
    duckflight: ['obj-duck', 'obj-balloon'],
    foot: ['trampa-foot','trampa-noise']
  };
  const still = {bubble: 'escena-bombolla-bunyol-cuina', pillows: 'escena-coixins-bunyol-sol'};
  function assets(kind, actor) {
    const list = [...props[kind], actor + '-normal', actor + '-sorpresa'];
    if (actor === 'bunyol' && still[kind]) list.push(still[kind]);
    if (actor === 'bunyol' && kind === 'foot') list.push('bunyol-peu');
    if (kind === 'ghost') list.push(actor + '-fugida');
    return list;
  }
  const cue = {
    cake: [.58, 'cake'], bubble: [.26, 'bubble'], pillows: [.65, 'pillows'],
    hatspider: [.8, 'hatspider'], ghost: [0, 'user-fantasma'], noise: [.53, 'user-pet'],
    duckflight: [.3, 'duckflight'], foot: [.49, 'foot']
  };
  const pi = Math.PI, tau = pi * 2, sin = Math.sin, cos = Math.cos;
  const mix = (x, y, a) => x + (y - x) * a;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const arc = x => 4 * x * (1 - x);
  const seed = i => { const x = sin(17.3 * i + .5) * 317; return x - Math.floor(x); };

  function plus(items,friend){
    return [...items.flatMap(k=>props[k]),'obj-hat',...(friend?[friend+'-normal',friend+'-sorpresa']:[])];
  }
  function play(layer, {kind, actor, art, fx, reduce, done, mixers,partner,paused,offer,preview=false,whole=false,showIndex=()=>{}}) {
    const length=mixers.length===3?5.61:mixers.length===2?4.46:2.19;
    const bun = actor === 'bunyol', height = bun ? 460 : 550;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, Math.max(.5, layer.clientWidth * devicePixelRatio / 1600));
    canvas.width = Math.round(1600 * scale);
    canvas.height = Math.round(1000 * scale);
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    canvas.setAttribute('aria-hidden', 'true');
    const c = canvas.getContext('2d');
    c.scale(canvas.width / 1600, canvas.height / 1000);
    const images = {};
    let cancel = false, frame = 0, t = 0, last = 0, sounded = false;
    const decode = [...new Set([...assets(kind, actor),...plus(mixers,partner)])].map(key => {
      const img = images[key] = new Image();
      img.src = art(key);
      return img.decode();
    });
    function clean() {
      cancel = true;
      cancelAnimationFrame(frame);
      canvas.remove();
      canvas.width = canvas.height = 0;
    }
    function draw(key, x, y, h, angle = 0, flip = false, opacity = 1) {
      const img = images[key];
      if (!img || !img.naturalWidth || h < 1 || opacity <= 0) return;
      const w = h * img.naturalWidth / img.naturalHeight;
      c.save();
      c.globalAlpha *= opacity;
      c.translate(x, y); c.rotate(angle);
      if (flip) c.scale(-1, 1);
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
    }
    const p = (a, b) => clamp((t - a) / (b - a));
    const s = (a, b) => ease(p(a, b));
    function ellipse(x, y, a, b, color, angle = 0) {
      c.beginPath(); c.ellipse(x, y, a, b, angle, 0, tau);
      c.fillStyle = color; c.fill();
    }
    function glow(x, y, r, color, flat = 1) {
      c.save(); c.translate(x, y); c.scale(1, flat);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, color); g.addColorStop(1, 'transparent');
      ellipse(0, 0, r, r, g);
      c.restore();
    }
    function shade(x, span, y = 847) { glow(x, y, span, '#33100bd1', .17); }
    function line(x, y, u, v, color, w = 3) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(u, v);
      c.strokeStyle = color; c.lineWidth = w; c.stroke();
    }
    function thief(x, foot, turn, pose, h = height, flip = false) {
      // Pivotam la figura sencera. La vora de la gorra i el nas viatgen amb el cap.
      const id = pose || 'sorpresa';
      draw(actor + '-' + id, x + sin(turn)*h/2, foot - cos(turn)*h/2, h, turn, flip);
      const head = h * (bun ? .79 : .85);
      return face=[x + sin(turn) * head + (bun ? 27 : 8), foot - cos(turn) * head];
    }
    function star(x, y, r, angle, color = '#ffdb55') {
      c.save(); c.translate(x,y); c.rotate(angle); c.beginPath();
      for (let i=0; i<10; i++) {
        const a = i * pi/5, d = r * (i%2 ? .48 : 1);
        c.lineTo(d * cos(a), d * sin(a));
      }
      c.closePath(); c.strokeStyle = '#bf6322'; c.lineWidth = 3; c.stroke();
      c.fillStyle = color; c.fill(); c.restore();
    }
    function dizzy(x,y,u) {
      if (u < 0) return;
      const z = ease(clamp(u * 3));
      for (let i=0; i<5; i++) {
        const a = i * tau / 5 + 6 * u;
        star(x + 156 * cos(a) * z, y + 34 * sin(a) - 17 * cos(a), z * (22 + 7 * sin(a)), a);
      }
    }
    function flash(x, y, u) {
      const q = clamp(u * 3.2);
      if (q <= 0 || q >= 1) return;
      c.save(); c.globalAlpha = 1 - q;
      glow(x,y,320,'#fffada');
      for (let i=0; i<14; i++) {
        const a = i * tau/14, d = 120 + q * 185;
        line(x + d*cos(a), y + d*sin(a), x + (d+85)*cos(a), y + (d+85)*sin(a),
             i%2 ? '#fbb340' : '#fffad4', 9);
      }
      c.restore();
    }
    // Projecció balística. Les plomes frenen en l'aire. La nata bota una vegada.
    function scatter(type, x, y, age, count) {
      if (age <= 0) return;
      c.save();
      const plume = type === 'feather', sweet = type === 'cream';
      for (let i=0; i<count; i++) {
        const w = seed(i), u = seed(i + 30), v = seed(2*i+7);
        const a = age - v*.18;
        if (a < 0) continue;
        const k = 1 - clamp(a / (plume ? 2.45 : 1.65));
        if (!k) continue;
        const rad = 6 + w * 15;
        let dx = x + (u - .5) * 1550 * (1 - Math.exp(-1.9*a));
        let dy = y + a * ((plume ? 520 : 1280) * a - 340 - v * 850);
        if (plume) { dx += 50 * sin(a*8+w*7); dy = Math.max(40, dy); }
        if (dy > 855) {
          if (!sweet) continue;
          dy = 855 - Math.max(0, sin((dy-855)*.004) * 64 * k);
        }
        c.globalAlpha = clamp(k*3);
        if (sweet) {
          ellipse(dx,dy,rad,rad*.78, i%4 ? '#fff3de' : '#ffafbc', a*5);
          ellipse(dx-2,dy-3,rad*.54,rad*.37,'#ffffff',a*5);
        } else if (plume) {
          const r = sin(6*a + w*7) * 1.4;
          ellipse(dx,dy,rad*1.6,rad*.55,'#fff8dd',r);
          line(dx-rad*2*cos(r),dy-rad*2*sin(r),dx+rad*cos(r),dy+rad*sin(r),'#c78c66',2);
        } else star(dx,dy,rad,a*8, i%3 ? '#ffdb55':'#fff3df');
      }
      c.restore();
    }

    function cake() {
      const launch = p(.36,.88), hit = p(.88,1.35), slide = s(.88,1.45);
      const closer = s(1.48,2.4);
      const x = 576 - 124 * slide + 160*closer, y = 840 - 124 * arc(hit) + 32*closer;
      const tilt = -.31*arc(hit) - .08 * slide + .05*sin(14*t)*arc(slide);
      const h = height + 55*slide + 87*closer;
      shade(x, 210 - 60*arc(hit));
      const [hx, hy] = thief(x,y,tilt, t < .66 ? 'normal' : 'sorpresa', h);
      const start = s(0,.37);
      draw('obj-plate', 1140, 750 - 105 * start + 75*launch, 219*start, 0, false, 1-s(1,1.5));
      if (t < .88) {
        const cx = mix(1140,hx,launch), cy = mix(587,hy,launch) - 290 * arc(launch);
        draw('obj-cakeToy',cx,cy,235*start + 76*launch,-launch*1.2);
      } else {
        const burst = p(.88,1.13);
        draw('trampa-cake',hx,hy,300 + 178*burst, -.33, false, 1-burst);
        // Bigoti de nata, degotissos i una cirera que cau de rebot damunt el barret.
        const drop = s(1.13,2.86);
        const slice = images['trampa-cake'];
        if (slice.naturalWidth) {
          const mx = hx + (bun ? 8:5), my = hy + (bun ? 12:-4);
          for (let i=-2; i<=2; i++) {
            const d = 13 + 74*seed(i)*drop;
            const bx = mx+i*29, by = my+12 + i*i*4;
            if (i%2 === 0) {
              const drip = c.createLinearGradient(bx-13,by,bx+13,by);
              drip.addColorStop(0,'#e69673'); drip.addColorStop(.49,'#fff6dd');
              drip.addColorStop(1,'#e89287');
              ellipse(bx,by+d*.5,12,d*.65,drip);
            }
            c.save(); c.translate(bx,by); c.rotate(.38*i);
            c.beginPath(); c.ellipse(0,0,36,23,0,0,tau); c.clip();
            c.drawImage(slice,121+17*seed(i),173,101,69,-37,-24,74,48);
            c.restore();
          }
          const bounce = p(.96,1.94);
          const bx = hx - (bun ? 92:74) + 144*(1-bounce);
          const by = hy - mix(2,h*(bun ? .20:.15),bounce) - 114*arc(bounce);
          c.save();
          c.translate(bx,by+10);
          c.beginPath(); c.moveTo(-30,-25); c.lineTo(22,-25);
          c.lineTo(22,-57); c.lineTo(53,-57); c.lineTo(53,20); c.lineTo(-30,20);
          c.closePath(); c.clip();
          c.drawImage(slice,361,301,115,106,-30,-57,83,77);
          c.restore();
        }
        scatter('cream',592,444,t-.88,55);
        flash(588,421,t-.88);
      }
    }
    function orb(x,y,r,opacity) {
      if (r<1) return;
      c.save(); c.globalAlpha *= opacity;
      const grad = c.createRadialGradient(x,y,0,x,y,r);
      ['#fefaff13','#85dfff23','#fdaaff4f','#65fffb80','#fff9ffd0']
        .forEach((col,i) => grad.addColorStop([0,.72,.91,.98,1][i],col));
      ellipse(x,y,r,r,grad);
      for (const [a,b,size,col] of [
        [3.53,4.24,.058,'#fff9df'], [4.32,4.48,.051,'white'], [.04,.81,.032,'#ff93ec'],
        [1.18,2.05,.043,'#74f6ff'],[2.62,3.2,.032,'#ffc075']
      ]) {
        c.beginPath(); c.arc(x,y,r*.92,a,b); c.lineWidth = r*size; c.strokeStyle = col; c.stroke();
      }
      c.restore();
    }
    function bubble() {
      const arrive = s(.14,.94), float = s(.92,2.27), puff = arc(p(.79,1.25));
      const x = 576 + 295 * float, y = 840-height*.5 - 139*float + 24 * sin(7*t)*float;
      const turn = -.29*float + .22*sin(6*t)*float;
      shade(x,190 - float*116);
      draw('obj-bubbler',1180,675,222*s(0,.22),-.47*arrive,false,1-s(1.36,2.13));
      thief(x - sin(turn)*height/2, y + cos(turn)*height/2, turn, arrive<.69 ? 'normal':'sorpresa');
      const cx = mix(1110,x,arrive), cy = mix(571,y,arrive) - 137*arc(arrive);
      orb(cx,cy,(height*.65+40*puff)*arrive,1);
      flash(cx,cy,t-.96);
      for (let i=0; i<15; i++) {
        const q = clamp((t-.3-seed(i)*.91)/2.12);
        orb(1090+(seed(i+2)-.76)*1200*q,560-710*q + 33*sin(8*q+i),15+seed(i+4)*58,arc(q));
      }
    }
    function pillows() {
      const toss = s(.08,.51), down = s(.82,1.3), up = s(1.62,2.15);
      const x = 576+126*down;
      shade(x,438);
      thief(x,840+168*down-161*up,-.08*down+.14*up, t<.69?'normal':'sorpresa',height+102*up);
      draw('obj-basket',962, -223+338*toss, 339, -2.57*toss, false, 1-s(.65,1.17));
      for (let i=0; i<6; i++) {
        const a = .35+i*.145, q = p(a,a+.59), bounce = arc(p(a+.59,a+.93));
        const point = [703,507,912,360,985,669][i];
        const py = [656,630,649,783,798,776][i];
        const size = [250,321,358,308,265,341][i];
        let px = mix(955, point,q) - (i%2 ? 110 : -67)*arc(q);
        const y = mix(100,py,q*q) - bounce*73;
        draw('trampa-pillows',px,y, size*(.4 + q*.6)*s(a,a+.08), q*6.28 + (i%2 ? .24:-.18) + .27*bounce,i%2);
      }
      scatter('feather',572,592,t-.89,46);
      scatter('feather',404,633,t-1.42,32);
      flash(562,501,t-.89);
    }
    function hatspider() {
      const toss = s(.04,.77), hop = arc(p(1.34,1.9)), trip = s(1.34,1.95);
      const x = 576-104*trip, tilt = -.14*hop-.06*trip;
      shade(x,201 - 74*hop);
      const [hx,hy] = thief(x,840-98*hop,tilt,t<1.17?'normal':'sorpresa');
      const fly = p(1.41,2.1);
      const q = s(.8,1.44);
      const hatX = mix(1450,hx,toss) + fly*331;
      const hatY = mix(642,hy-87,toss) - 298*arc(toss) + 32*arc(p(.76,1.12)) - 416*arc(fly) - 201*fly;
      if (t<1.91) draw('obj-hat',hatX,hatY,228, -6.28*toss + 7.3*fly);
      if (t > .68) {
        const swing = p(1.48,2.72);
        const sx = mix(hx+22,hx+228,q) + 217*sin(swing*pi*.97) + 127*swing;
        const sy = hy-145+q*141 + 123*arc(swing) + 29*sin(t*9);
        line(912,0,sx,sy,'#784a58',7); line(911,0,sx,sy,'#fffae5',3);
        const web = (146+swing*189) * s(.68,.89);
        draw('trampa-aranya',sx,sy,web,.21*sin(swing*tau));
        if (t>=1.91) {
          const fall = s(1.91,2.27);
          draw('obj-hat',mix(hatX,sx-68,fall),mix(hatY,sy-web*.53,fall),169,-.31+.17*arc(fall));
        }
      }
      flash(579,381,t-.77);
      scatter('star',554,370,t-1.42,19);
    }
    function ghost() {
      const float = s(0,1.13), chase = s(1.23,2.36), jump = arc(p(1.04,1.53));
      const x = 576 - 235*chase, y = 840 - 160*jump - 33*Math.abs(sin(12*t))*chase;
      const gx = 1404 - 517*float - 123*chase, gy = 460+44*sin(5*t)-3*float;
      const size = 51 + 327*float + 207*chase;
      const flare = .72 + .24*sin(t*8);
      c.fillStyle = 'rgba(27,14,55,'+ (partner?.26:.49)*float +')'; c.fillRect(0,0,1600,1000);
      glow(gx,gy,598,'#62ffff83');
      for (let i=4; i>=1; i--) {
        draw('trampa-ghost',gx+i*66,gy + 72*sin(4*t+i*.91),size*(1-i*.119),.13*i,true,(.26-i*.047)*float);
      }
      draw('trampa-ghost',gx,gy,size,-.14 + .18*sin(5*t),true,.78+flare*.22);
      draw('obj-hat',gx+.011*size,gy-.532*size,.315*size,-.13+.13*sin(5*t));
      shade(x,181);
      if (t<1.41) thief(x,y,-.27*jump,t<.88?'normal':'sorpresa');
      else thief(x,y+24,-.06,'fugida',height*1.22,bun);
      flash(754,500,t-1.03);
      for (let i=0; i<17; i++) {
        const a = (t*.55 + seed(i))%1;
        glow(gx+(seed(i+2)-.45)*991,775 - a*690,26*arc(a),'#aaffff');
      }
    }
    function noise() {
      const slide = s(.1,.56), pop = p(.56,1.4), pop2 = p(1.48,2.08);
      const bounce = arc(pop) + .54*arc(pop2), jump = s(.56,1.4)-.36*s(1.48,2.08);
      const x = 576 + 368*jump;
      const y = 840 - bounce*(bun?291:239);
      shade(x,195 - 66*bounce);
      const cushionX = mix(1620,576,slide) + 367*pop - 370*pop2;
      const hurl = p(.46,1.02);
      draw('trampa-pillows',cushionX-33-227*hurl,735-258*arc(hurl),217*slide,1.6*hurl,false,1-hurl);
      draw('trampa-noise',cushionX,808,163 - 73*(arc(p(.46,.79))+arc(p(1.31,1.63))), -2.96*slide+1.6*arc(pop));
      for (let i=0; i<21; i++) {
        const v = seed(i+44);
        const age = clamp((t-(i<12 ? .55 : 1.42)-.29*seed(i))/.99);
        const xx = (i<12 ? 576 : 947) - age*(v+.07)*497;
        const yy = 796 - age*(175+252*seed(i+81));
        c.save(); c.globalAlpha = arc(age) * .68;
        glow(xx,yy,(117 + v*111)*age,'#daff6b');
        c.restore();
      }
      thief(x,y,-.23*arc(pop)+.19*arc(pop2),t<.58?'normal':'sorpresa');
      scatter('star',576,818,t-.57,25);
      scatter('star',943,830,t-1.45,17);
      dizzy(x,795-height,t-2.05);
    }
    function duckflight() {
      const charge = s(.15,.92), takeoff = s(.85,1.69), up = s(1.53,2.62);
      const lift = 118*takeoff + 109*up + 21*sin(7*t)*up;
      const cx = 576 + 338*up - 61*takeoff;
      const cy = 840-lift;
      const bob = 21*sin(t*7);
      const dx = mix(1670,cx-45,charge), dy = mix(483,cy-5,charge) + bob;
      for (let i=0; i<4; i++) {
        const u = s(.26+i*.17,1.69+i*.24);
        draw('obj-duck', mix(1700,239+i*335,u), 730 + 78*sin(t*7+i) - 292*arc(u),
             (i%2 ? 136:175)*u, .2*sin(i+t*6),true);
      }
      const bx = dx-190-76*sin(5*t), by = dy-433;
      const lean = -.34+.23*sin(t*6);
      const knot = bx-107*sin(lean), knotY = by+107*cos(lean);
      line(dx,dy,knot,knotY,'#74453a',6); line(dx-1,dy,knot-1,knotY,'#fffada');
      draw('obj-balloon',bx,by,246,lean);
      shade(cx,220 - 91*takeoff);
      thief(cx,cy-58*arc(p(.82,1.32)),.23*arc(p(.82,1.59)), t < .71 ? 'normal':'sorpresa');
      draw('obj-duck',dx,dy,264 + 52*takeoff, .13*sin(t*7), true);
      flash(560,769,t-.84);
      scatter('feather',562,747,t-.9,27);
    }
    function foot() {
      const reach = s(.26,.79), release = s(.83,1.18), launch = p(.7,1.44);
      const rebound = arc(p(1.44,1.91)), bounce = arc(launch);
      const dx = 1330-548*reach + 312*release;
      const dy = 710 - 92*reach + 58*release;
      const closer = s(1.42,2.3);
      const x = 576 - 167*s(.7,1.44) + 39*rebound + 163*closer;
      const y = 840- (bun ? 307 : 228)*bounce - 83*rebound;
      const contact = 1 - s(1.64,2.15);
      draw('trampa-noise',1320 + 74*reach,759,203 * s(0,.27),.51*reach,true,contact);
      c.save(); c.globalAlpha = contact * s(.1,.3);
      c.beginPath(); c.moveTo(dx + 120,dy+37);
      for (let i=0; i<221; i++) {
        const a = i / 220;
        c.lineTo(mix(dx + 120,1628,a) + 45*sin(a*tau*7), dy+37 + 69*cos(a*tau*7));
      }
      c.lineWidth = 19; c.strokeStyle = '#5c3433'; c.stroke();
      c.lineWidth = 9; c.strokeStyle = '#e9b766'; c.stroke();
      c.restore();
      shade(x,211 - 73*bounce);
      if (bun && launch >= .65) thief(x,y,.06*rebound,'peu',height*.89 + 138*closer);
      else thief(x,y,-.34*bounce-.06*rebound,t<.63?'normal':'sorpresa',height+113*closer);
      draw('trampa-foot',dx,dy,307*s(.03,.29),.14*reach,true,contact);
      scatter('star',596,650,t-.71,34);
      flash(590,645,t-.71);
      flash(x,822,t-1.44);
      dizzy(x, (bun ? 405:251) - (bun ? 138:113)*closer,t-1.72);
    }


    let choose=!!partner&&!preview, awaiting=false, backToFirst=false;
    let face=[576,450], destination=[1232,480], chimed=false, finalChime=false;
    // El segon lladre veu la primera broma. Recula quan li arriba el rebot.
    function friend(){
      if(!partner)return;
      const delayHit=backToFirst?(mixers[2]?1.38:9):0;const big=partner==='llamp', high=big?465:398;
      const peek=arc(p(.3,1.64)),realise=s(1.8,2.51), impact=arc(p(3.06+delayHit,3.82+delayHit));
      const byBalloon=!backToFirst&&mixers[1]==='bubble'?s(3.12,4.15):0;
      const angle=-.116*peek-.09*realise+.32*impact;
      const h=high+62*realise-35*arc(p(2.27,2.63));
      const y=817-108*impact-106*byBalloon+12*sin(t*6)*byBalloon;
      const x=1232+sin(angle)*h*.5;
      shade(1232,170-impact*40,823);
      draw(partner+(t>2.84+delayHit?'-sorpresa':'-normal'),x,y-h*.5*cos(angle),h,angle,true);
      destination=[1232+sin(angle)*h*.83-(big?8:27),y-h*(big?.85:.79)*cos(angle)];
    }
    function decorate(k,u,x,y,h,wave,first){
      const hi=arc(clamp(u*2)),left=first?-1:1;
      if(k==='bubble'){
        for(let i=0;i<6;i++)orb(x+sin(i*2.25)*155*wave,y-18+i*21-wave*112,12+i*5,wave);
        orb(x,y+42,162+44*hi,.95);
      }else if(k==='cake'){
        scatter('cream',x,y,u,31);
        const cream=images['trampa-cake'];
        const mustache=first&&kind==='ghost'?-26:0;
        const lipX=x+mustache,lipY=y+(first?30:21);
        for(let j=-2;j<=2;j++){
          const d=10+wave*(37+14*sin(j*19)),xx=lipX+j*20,yy=lipY+3*j*j;
          if(j%2===0){
            const g=c.createLinearGradient(xx-9,yy,xx+9,yy);
            g.addColorStop(0,'#ae5b5b');g.addColorStop(.4,'#fff6de');g.addColorStop(1,'#ed9788');
            ellipse(xx,yy+.48*d,8,d*.58,g);
          }
          c.save();c.translate(xx,yy);c.rotate(j*.34);
          c.beginPath();c.ellipse(0,0,26,15,0,0,tau);c.clip();
          c.drawImage(cream,121+17*seed(j),173,101,69,-28,-18,56,36);c.restore();
        }
        c.save();c.translate(lipX+43*left,lipY-106-40*hi);
        c.beginPath();c.moveTo(-23,-19);c.lineTo(17,-19);c.lineTo(17,-44);c.lineTo(41,-44);
        c.lineTo(41,16);c.lineTo(-23,16);c.closePath();c.clip();
        c.drawImage(cream,361,301,115,106,-23,-44,64,60);c.restore();
      }else if(k==='noise'){
        const pop=32*hi;
        for(let j=0;j<6;j++)glow(x+left*92+left*j*46,y+59-pop-j*18+20*sin(6*t+j),80*wave,'#dcffa15f');
        draw('trampa-noise',x+left*(kind==='ghost'?-176:157),y+98-pop,117-51*hi,.53*left,left<0);
      }else if(k==='pillows'){
        scatter('feather',x,y,u,21);
        draw('trampa-pillows',x+left*103,y+(kind==='ghost'?228:158)-39*hi,176,left*.51-.6*hi);
      }else if(k==='hatspider'){
        const x1=x+left*(112+44*sin(8*u)),y1=y+63*wave-64*hi;
        line(x,y-80,x1,y1,'#fff7d7',4);
        draw('obj-hat',x,y-91-25*hi,109,.25*left);
        draw('trampa-aranya',x1,y1,111,.25*sin(8*u));
      }else if(k==='duckflight'){
        const dx=x+left*7,dy=y-128-52*hi;
        draw('obj-duck',dx,dy,128,.25*sin(8*u),left>0);
        for(const j of [-1,0,1])line(dx-left*74,dy-4,dx-left*(97+hi*18),dy+20*j,'#ffe679',5);
      }else if(k==='ghost'){
        const x1=x+left*185,y1=y-8+sin(t*8)*22;
        glow(x1,y1,181,'#72d7ff78');
        draw('trampa-ghost',x1,y1,189+48*hi,.23*sin(8*u),left>0);
        if(wave>.01)draw('obj-hat',x1,y1-91,80*wave,.24*left);
      }else if(k==='foot'){
        draw('trampa-foot',x-20,y-106-58*hi,133,.2*left+.18*hi,left>0);
        scatter('star',x,y-96,u,13);
      }
    }
    function relay(k,start,end,back){
      if(!k||t<start)return;
      const b=p(start,end), curve=arc(b), returnToActor=!partner||(back?!backToFirst:backToFirst);
      const from=back?(partner?(backToFirst?face:destination):[1114,533]):[
        {cake:606,ghost:787,bubble:828,pillows:899,noise:576,duckflight:777,hatspider:928,foot:987}[kind],
        {cake:409,ghost:471,bubble:377,pillows:653,noise:774,duckflight:616,hatspider:396,foot:660}[kind]];
      const target=returnToActor?face:destination;
      const x=target[0],y=Math.max(175,target[1]),side=returnToActor?-1:1;
      const bx=mix(from[0],x,b)+curve*(returnToActor&&!back?258:side*44);
      const by=mix(from[1],y,b)-Math.min(205,Math.min(from[1],y)*.5)*curve;
      const h=(111+68*b)*s(start,start+.18),age=t-end;
      if(age<0){
        if(kind==='bubble'&&!back)orb(bx,by,h*.87,1);
        glow(bx,by,h*.77,'#ffe48993');
        if(k==='bubble')orb(bx,by,h*.55,1);
        else draw(Pla.trucs[k].a[0],bx,by,h,side*b*(k==='duckflight'?1:6.29),!returnToActor);
        if(kind==='cake'&&!back)for(let j=0;j<4;j++)
          ellipse(bx+(j-1.5)*.16*h,by-.35*h+6*sin(j),.11*h,.091*h,'#fff7dc');
      }else{
        if(back?!finalChime:!chimed){
          if(back)finalChime=true;else chimed=true;
          if(!reduce)fx(({cake:'cake',ghost:'ghost',pillows:'pillows',foot:'foot',duckflight:'duck',bubble:'bubble',hatspider:'spider',noise:'user-pet'})[k],.78);
        }
        flash(x,y,age);
        decorate(k,age,x,y,h,s(end,end+.38),returnToActor);
      }
    }

    const render = {cake,bubble,pillows,hatspider,ghost,noise,duckflight,foot}[kind];
    const closeUp = null;
    const vignette = c.createRadialGradient(700,491,318,700,491,985);
    vignette.addColorStop(0,'#1b102500'); vignette.addColorStop(1,'#1b102596');
    let shown=-1;
    if(preview&&!whole&&!reduce)t=mixers.length===3?3.36:mixers.length===2?2.12:0;
    function paint() {
      const current=t>=3.52&&mixers[2]?2:t>=2.2&&mixers[1]?1:0;
      if(shown!==current){shown=current;showIndex(current)}
      c.clearRect(0,0,1600,1000);
      c.save(); c.globalAlpha = .79*s(0,.61); c.fillStyle = vignette;
      c.fillRect(0,0,1600,1000); c.restore();
      const cut = closeUp && images[closeUp].naturalWidth ? s(2.06,2.36) : 0;
      friend();
      render();
      relay(mixers[1],2.20,3.13,false);
      relay(mixers[2],3.52,4.51,true);
      if (cut) {
        draw(closeUp,800,500,1000+37*s(2.13,3.06),0,false,cut);
        if (kind === 'pillows') scatter('feather',1135,343,t-2.18,13);
        else orb(1240+87*t,900-620*s(2.07,3.14),49,.67);
      }
      if (!sounded && t >= cue[kind][0]) {
        sounded = true;
        const sound = cue[kind][1];
        fx(kind === 'ghost' ? sound : [sound, 'user-'+actor+'-crit']);
      }
    }
    // El moviment reduït conserva el desenllaç. Cap temporitzador avança el relat.
    function tick(now) {
      if (cancel) return;
      if(paused()||awaiting){last=now;frame=requestAnimationFrame(tick);return}
      if (!last) last = now;
      t = Math.min(length, t + Math.min(.13, (now-last)/1000));
      last = now;
      if(choose&&(reduce||t>=2.2)){
        t=2.2;paint();choose=false;awaiting=true;
        offer(face[0],destination[0],target=>{
          if(cancel||!awaiting)return;
          backToFirst=target==='same';awaiting=false;last=0;
        });
        frame=requestAnimationFrame(tick);return;
      }
      if (reduce) {
        const elapsed = t;
        t=length; paint(); t=elapsed;
      } else paint();
      if (t < (reduce ? .5 : length)) frame = requestAnimationFrame(tick);
      else done();
    }
    Promise.allSettled(decode).then(() => {
      if (cancel) return;
      layer.append(canvas);
      frame = requestAnimationFrame(tick);
    });
    return clean;
  }
  return {assets, play, plus};
})();
