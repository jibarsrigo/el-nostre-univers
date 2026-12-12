'use strict';
// The model is SVG only; no references to canvas, ink, history or storage.
class QuadernGuide {
 constructor(svg,onChange=()=>{}){this.svg=svg;this.onChange=onChange;this.model=null;this.step=0;this.full=false;this.frame=null;this.epoch=0;this.destroyed=false;}
 cancel(){this.epoch++;if(this.frame!==null)cancelAnimationFrame(this.frame);this.frame=null;}
 select(model){this.cancel();this.model=model;this.step=0;this.full=false;this.render();}
 go(n){if(this.destroyed||!this.model||!Number.isInteger(n)||n<0||n>=this.model.strokes.length)return false;this.cancel();this.step=n;this.full=false;this.render();return true;}
 toggleFull(){if(!this.model)return;this.cancel();this.full=!this.full;this.render();}
 node(tag,attrs){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));return el;}
 render(){if(!this.model||this.destroyed)return;this.svg.replaceChildren();let current=null;
  this.model.strokes.forEach(([d],i)=>{if(this.full||i<=this.step){const p=this.node('path',{d,fill:'none',stroke:!this.full&&i===this.step?'#9b5836':'#493b59','stroke-width':!this.full&&i===this.step?9:7,'stroke-linecap':'round','stroke-linejoin':'round','data-stroke':i});this.svg.append(p);if(!this.full&&i===this.step)current=p;}});
  this.current=current;this.marker=null;this.arrow=null;
  if(current){const len=current.getTotalLength(),p=current.getPointAtLength(0);this.length=len;this.marker=this.node('circle',{cx:p.x,cy:p.y,r:12,fill:'#438b70',stroke:'#fffdf8','stroke-width':4,'data-start':''});this.svg.append(this.marker);this.arrow=this.node('path',{d:'M-16 -9 L0 0 L-16 9',fill:'none',stroke:'#438b70','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round','data-direction':''});this.svg.append(this.arrow);this.direction(Math.min(36,len*.3));}
  this.onChange(this.state());
 }
 direction(at){const p=this.current.getPointAtLength(at),a=this.current.getPointAtLength(Math.max(0,at-2)),b=this.current.getPointAtLength(Math.min(this.length,at+2));const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;this.arrow.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`);}
 state(){return {id:this.model?.id,step:this.step,total:this.model?.strokes.length||0,full:this.full,playing:this.frame!==null};}
 replay(){if(!this.model||this.destroyed)return false;this.cancel();this.full=false;this.render();const p=this.current,len=this.length,epoch=this.epoch;const duration=Math.max(1000,Math.min(3400,len*4));p.style.strokeDasharray=`${len} ${len}`;p.style.strokeDashoffset=String(len);this.direction(0);let start=null;
  const tick=t=>{if(epoch!==this.epoch||this.destroyed)return;if(start===null)start=t;const progress=Math.min(1,(t-start)/duration);p.style.strokeDashoffset=String(len*(1-progress));this.direction(len*progress);if(progress<1)this.frame=requestAnimationFrame(tick);else{this.frame=null;p.style.strokeDasharray='';p.style.strokeDashoffset='';this.direction(Math.min(36,len*.3));this.onChange(this.state());}};
  this.frame=requestAnimationFrame(tick);this.onChange(this.state());return true;
 }
 pause(){this.cancel();if(this.model)this.render();}
 destroy(){this.cancel();this.destroyed=true;this.svg.replaceChildren();}
}
