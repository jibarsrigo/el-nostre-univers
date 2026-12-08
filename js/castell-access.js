'use strict';
/* Castell de la màgia. Load after all existing deferred scripts. */
(() => {
  const id='castell-magia';
  if(hotspots.map.some(h=>h[0]===id)) return;
  hotspots.map.push([id,'EL CASTELL DE LA MÀGIA','rect',[1200,12,1405,145]]);
  FIREFLY.map[id]=[1300,106];
  const original=hotspot;
  let frame=null, previousFocus=null, previousInert=false;
  function close(){
    if(!frame)return;
    frame.remove(); frame=null; app.inert=previousInert;
    const target=previousFocus;previousFocus=null;
    if(target?.isConnected)requestAnimationFrame(()=>{if(!frame&&target.isConnected)target.focus({preventScroll:true});});
  }
  function open(){
    if(frame)return;
    previousFocus=app.querySelector('[data-hotspot="'+id+'"]');
    previousInert=app.inert;
    frame=document.createElement('iframe');
    frame.title='EL CASTELL DE LA MÀGIA';
    frame.src='castell/index.html?v=castell03';
    frame.setAttribute('allowfullscreen','');
    frame.setAttribute('allow','fullscreen');
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483640;background:#171129;';
    app.inert=true;
    document.body.append(frame);
    frame.focus();
  }
  hotspot=function(idTouched){
    if(state.place==='map'&&idTouched===id)return open();
    return original.apply(this,arguments);
  };
  window.addEventListener('message',e=>{
    if(frame&&e.source===frame.contentWindow&&e.origin===location.origin&&e.data==='nostre-castell-tornar-mapa')close();
  });
  if(state.place==='map')render();
})();
