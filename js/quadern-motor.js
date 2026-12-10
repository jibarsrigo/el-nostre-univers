'use strict';
/* QUADERN01B — motor compartit. Tinta RGBA, paper independent, capa temporal per traç.
   No depèn de navegació, galeria ni localStorage. API 01A conservada. */
(function(global){
  const W=800,H=480, PAPERS=['#fffdf8','#fff9e8','#25212c'];
  const TOOLS=['pencil','brush','marker','crayon','watercolor','eraser'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const HISTORY_BYTES=32*1024*1024,HISTORY_COUNT=24;
  const DRAFT=Symbol('QuadernMotor.session');
  const surface=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  class QuadernMotor {
    constructor(canvas,options={}){
      this.canvas=canvas;this.scale=clamp(Number(global.devicePixelRatio)||1,1,2);
      canvas.width=Math.round(W*this.scale);canvas.height=Math.round(H*this.scale);
      this.ink=surface(canvas.width,canvas.height);this.layer=surface(canvas.width,canvas.height);
      this.ctx=this.ink.getContext('2d',{willReadFrequently:true});this.strokeCtx=this.layer.getContext('2d');this.view=canvas.getContext('2d');
      if(!this.ctx||!this.strokeCtx||!this.view)throw Error('Canvas 2D no disponible');
      this.paper=PAPERS[1];this.color='#7652c8';this.size=8;this.tool='pencil';this.eraser=false;this.penOnly=false;this.pressure=true;
      this.active=null;this.frame=null;this.past=[];this.future=[];this.limit=HISTORY_COUNT;this.destroyed=false;
      this.onChange=options.onChange||(()=>{});this.listeners=[];this.oldTouchAction=canvas.style.touchAction;canvas.style.touchAction='none';
      const listen=(target,type,fn)=>{target.addEventListener(type,fn,{passive:false});this.listeners.push([target,type,fn]);};
      listen(canvas,'pointerdown',e=>this.start(e));listen(canvas,'pointermove',e=>this.move(e));
      listen(canvas,'pointerup',e=>this.end(e,true));listen(canvas,'pointercancel',e=>this.end(e,false));listen(canvas,'lostpointercapture',e=>this.end(e,false));
      listen(global,'pointerup',e=>this.end(e,false));listen(global,'pointercancel',e=>this.end(e,false));listen(global,'blur',()=>this.finish());
      listen(document,'visibilitychange',()=>{if(document.hidden)this.finish();});this.paint();
    }
    state(){return {canUndo:!!this.past.length,canRedo:!!this.future.length,active:!!this.active,paper:this.paper,tool:this.tool,color:this.color,size:this.size,penOnly:this.penOnly,pressure:this.pressure};}
    changed(){this.onChange(this.state());}
    configure({color,size,tool,eraser,penOnly,pressure}={}){
      if(this.destroyed||this.active)return false;
      if(typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color))this.color=color;
      if(Number.isFinite(size))this.size=clamp(size,1,80);
      if(TOOLS.includes(tool))this.tool=tool;
      if(typeof eraser==='boolean')this.tool=eraser?'eraser':(this.tool==='eraser'?'pencil':this.tool);
      this.eraser=this.tool==='eraser';
      if(typeof penOnly==='boolean')this.penOnly=penOnly;if(typeof pressure==='boolean')this.pressure=pressure;
      this.changed();return true;
    }
    historyBytes(){return [...this.past,...this.future].reduce((n,s)=>n+(s.pixels?.data.byteLength||0),0);}
    trim(){while(this.past.length>this.limit||this.historyBytes()>HISTORY_BYTES){if(!this.past.length)break;this.past.shift();}}
    capture(rect){return {paper:this.paper,rect,pixels:rect?this.ctx.getImageData(rect.x,rect.y,rect.w,rect.h):null};}
    remember(rect){this.future.length=0;this.past.push(this.capture(rect));this.trim();}
    swap(from,to){if(this.active||this.destroyed||!from.length)return false;const entry=from.pop();to.push(this.capture(entry.rect));if(entry.pixels)this.ctx.putImageData(entry.pixels,entry.rect.x,entry.rect.y);this.paper=entry.paper;this.trim();this.paint();this.changed();return true;}
    undo(){return this.swap(this.past,this.future);}
    redo(){return this.swap(this.future,this.past);}
    clear(){if(this.active||this.destroyed)return false;this.remember({x:0,y:0,w:this.ink.width,h:this.ink.height});this.ctx.clearRect(0,0,this.ink.width,this.ink.height);this.paint();this.changed();return true;}
    setPaper(paper){if(this.active||this.destroyed||!PAPERS.includes(paper)||paper===this.paper)return false;this.remember(null);this.paper=paper;this.paint();this.changed();return true;}
    // Rotulador i aquarel·la es componen una sola vegada per traç; no depenen de la freqüència d'events.
    composite(ctx,tool){ctx.save();ctx.globalCompositeOperation=tool.tool==='eraser'?'destination-out':'source-over';ctx.globalAlpha=tool.tool==='marker'?.48:tool.tool==='watercolor'?.68:1;ctx.drawImage(this.layer,0,0);ctx.restore();}
    paint(){const c=this.view;c.clearRect(0,0,this.canvas.width,this.canvas.height);c.drawImage(this.ink,0,0);if(this.active)this.composite(c,this.active);c.save();c.globalCompositeOperation='destination-over';c.fillStyle=this.paper;c.fillRect(0,0,this.canvas.width,this.canvas.height);c.restore();}
    requestPaint(){if(this.frame===null)this.frame=global.requestAnimationFrame(()=>{this.frame=null;if(!this.destroyed)this.paint();});}
    cancelPaint(){if(this.frame!==null){global.cancelAnimationFrame(this.frame);this.frame=null;}}
    point(e){const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return null;const p=Number(e.pressure);const force=this.active.pressure&&e.pointerType==='pen'&&p>0&&p<=1?.45+1.1*p:1;const margin=100*this.scale;return {x:clamp((e.clientX-r.left)*this.canvas.width/r.width,-margin,this.canvas.width+margin),y:clamp((e.clientY-r.top)*this.canvas.height/r.height,-margin,this.canvas.height+margin),force};}
    width(p){const a=this.active;return a.size*this.scale*p.force*({pencil:.72,brush:1.05,marker:1.6,crayon:1.25,watercolor:2,eraser:1.5}[a.tool]);}
    dirty(p,r){const b=this.active.bounds;b.x0=Math.min(b.x0,p.x-r-2);b.y0=Math.min(b.y0,p.y-r-2);b.x1=Math.max(b.x1,p.x+r+2);b.y1=Math.max(b.y1,p.y+r+2);}
    rect(){const b=this.active.bounds,x=clamp(Math.floor(b.x0),0,this.ink.width),y=clamp(Math.floor(b.y0),0,this.ink.height),right=clamp(Math.ceil(b.x1),0,this.ink.width),bottom=clamp(Math.ceil(b.y1),0,this.ink.height);return right>x&&bottom>y?{x,y,w:right-x,h:bottom-y}:null;}
    random(){const a=this.active;a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;return a.seed/4294967296;}
    dot(p){const a=this.active,c=this.strokeCtx,w=this.width(p),r=w/2;this.dirty(p,r*1.3);c.save();c.fillStyle=a.color;
      if(a.tool==='watercolor'){
        const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,a.color+'55');g.addColorStop(.65,a.color+'32');g.addColorStop(.85,a.color+'42');g.addColorStop(1,a.color+'00');c.fillStyle=g;c.fillRect(p.x-r,p.y-r,2*r,2*r);
      }else if(a.tool==='crayon'){
        // Gra de cera: patró pseudoaleatori per distància, no per event.
        for(let i=0;i<24;i++){const angle=this.random()*Math.PI*2,dist=Math.sqrt(this.random())*r;const rr=Math.max(.45*this.scale,r*(.07+.16*this.random()));c.globalAlpha=.35+.55*this.random();c.beginPath();c.arc(p.x+Math.cos(angle)*dist,p.y+Math.sin(angle)*dist,rr,0,Math.PI*2);c.fill();}
      }else{
        c.beginPath();if(a.tool==='marker')c.ellipse(p.x,p.y,r,r*.60,-.65,0,Math.PI*2);else c.arc(p.x,p.y,r,0,Math.PI*2);c.fill();
      }c.restore();
    }
    segment(a,b){const t=this.active,dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(!d)return;
      // Pas fix en unitats del paper; evita més pigment quan el dispositiu emet més mostres.
      const step=t.step;let s=t.next;
      for(;s<=d;s+=step){const q=s/d;this.dot({x:a.x+dx*q,y:a.y+dy*q,force:a.force+(b.force-a.force)*q});}
      t.next=s-d;
    }
    start(e){if(this.destroyed||this.active||e.button!==0||(this.penOnly&&e.pointerType!=='pen'))return;
      const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height)return;
      e.preventDefault();this.active={id:e.pointerId,tool:this.tool,color:this.color,size:this.size,pressure:this.pressure,last:null,seed:0x91a234ef,bounds:{x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity},step:Math.max(.35*this.scale,Math.min(3*this.scale,this.size*this.scale*.16)),next:0};
      const p=this.point(e);if(!p){this.active=null;return;}this.active.last=p;this.active.next=this.active.step;this.dot(p);try{this.canvas.setPointerCapture(e.pointerId);}catch(_){}this.paint();this.changed();}
    move(e){if(!this.active||e.pointerId!==this.active.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){this.finish();return;}e.preventDefault();const samples=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];for(const sample of samples.length?samples:[e]){const p=this.point(sample);if(!p)continue;this.segment(this.active.last,p);this.active.last=p;}this.requestPaint();}
    end(e,finalPoint){if(!this.active||e.pointerId!==this.active.id)return;if(finalPoint){const p=this.point(e),last=this.active.last;if(p&&(p.x!==last.x||p.y!==last.y)){p.force=last.force;this.segment(last,p);this.active.last=p;}}this.finish();}
    finish(){this.cancelPaint();if(!this.active)return;const a=this.active,rect=this.rect();if(rect){this.remember(rect);this.composite(this.ctx,a);}this.strokeCtx.clearRect(0,0,this.layer.width,this.layer.height);this.active=null;try{if(this.canvas.hasPointerCapture(a.id))this.canvas.releasePointerCapture(a.id);}catch(_){}this.paint();this.changed();}
    // Borrador de sessió en RAM, per a remuntar el canvas sense perdre tinta ni historial.
    // No és un format d'importació ni un mecanisme de persistència.
    captureDraft(){if(this.destroyed)return null;this.finish();return {[DRAFT]:true,pixels:this.ctx.getImageData(0,0,this.ink.width,this.ink.height),paper:this.paper,settings:{tool:this.tool,color:this.color,size:this.size,penOnly:this.penOnly,pressure:this.pressure},past:this.past.slice(),future:this.future.slice()};}
    restoreDraft(draft){if(this.destroyed||this.active||!draft||draft[DRAFT]!==true||!(draft.pixels instanceof ImageData)||!PAPERS.includes(draft.paper))return false;
      const same=draft.pixels.width===this.ink.width&&draft.pixels.height===this.ink.height;
      this.ctx.clearRect(0,0,this.ink.width,this.ink.height);
      if(same){this.ctx.putImageData(draft.pixels,0,0);this.past=draft.past.slice();this.future=draft.future.slice();this.trim();}
      else{const tmp=surface(draft.pixels.width,draft.pixels.height);tmp.getContext('2d').putImageData(draft.pixels,0,0);this.ctx.drawImage(tmp,0,0,this.ink.width,this.ink.height);this.past=[];this.future=[];}
      this.paper=draft.paper;this.configure(draft.settings);this.paint();this.changed();return true;
    }
    exportJPEG(quality=.78){this.finish();const out=surface(W,H);out.getContext('2d').drawImage(this.canvas,0,0,W,H);return out.toDataURL('image/jpeg',quality);}
    destroy(){if(this.destroyed)return;this.finish();this.destroyed=true;for(const [target,type,fn] of this.listeners)target.removeEventListener(type,fn);this.listeners.length=0;this.past.length=this.future.length=0;this.canvas.style.touchAction=this.oldTouchAction;}
  }
  global.QuadernMotor=QuadernMotor;
})(window);
