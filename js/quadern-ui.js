'use strict';
/* QUADERN01 — adaptador del quadern al taller existent. Cap persistència pròpia. */
const QuadernUI=(()=>{
const tools=[
 ['pencil','LLAPIS','TRAÇ FI','<path d="M9 29L5 35L12 33L31 14L25 8Z" fill="#edce85" stroke="#63485c" stroke-width="1.7"/><path d="M5 35L8 30L12 33Z" fill="#3d3449"/><path d="M25 8L29 4Q31 3 35 7L37 10L31 14Z" fill="#e6a3b6" stroke="#63485c" stroke-width="1.5"/><path d="M13 28L28 13" stroke="#b59057" stroke-width="1.4"/>'],
 ['brush','PINZELL','COLOR INTENS','<path d="M9 29L30 5Q33 2 36 6Q38 9 35 12L15 34Z" fill="#c79165" stroke="#63485c" stroke-width="1.5"/><path d="M14 23L21 29L14 37L7 29Z" fill="#d5c6e8" stroke="#63485c"/><path d="M7 29Q0 34 3 41Q12 42 17 35Z" fill="#a883d2" stroke="#63485c"/>'],
 ['marker','RETOLADOR','COLOR TRANSLÚCID','<path d="M8 28L25 5Q28 2 32 5L37 9Q39 12 36 15L19 37Z" fill="#e6a1a0" stroke="#63485c" stroke-width="1.7"/><path d="M8 28L19 37L14 40L3 31Z" fill="#efd4c5" stroke="#63485c"/><path d="M3 31L14 40L6 41Z" fill="#b65373"/><path d="M12 23L25 33" stroke="#fff0db" stroke-width="2.5"/>'],
 ['crayon','CERES','TEXTURA DE CERA','<path d="M8 27L27 7L36 16L17 36Z" fill="#81b5a2" stroke="#63485c" stroke-width="1.5"/><path d="M27 7L34 3L40 9L36 16Z" fill="#67a592" stroke="#63485c"/><path d="M8 27L17 36L5 40Z" fill="#67a592" stroke="#63485c"/><path d="M13 22L22 31M22 13L31 22" stroke="#e9d8a1" stroke-width="3"/>'],
 ['watercolor','AQUAREL·LA','COLOR SUAU','<path d="M23 2C17 12 9 21 9 28a14 14 0 0 0 28 0C37 21 29 11 23 2Z" fill="#85b8d5" stroke="#63485c" stroke-width="1.6"/><path d="M15 27Q14 34 22 36" stroke="#f9f0e2" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="29" cy="24" r="4" fill="#c0e0e2" opacity=".8"/>'],
 ['eraser','GOMA','ESBORRA SA PINTURA','<path d="M5 24L22 6Q25 3 29 6L39 16Q42 19 39 22L22 39H13L5 31Q2 28 5 24Z" fill="#e8b3bd" stroke="#63485c" stroke-width="1.7"/><path d="M5 24L16 35L27 23L16 13Z" fill="#ded0ea"/><path d="M22 39H40" stroke="#f2d6a0" stroke-width="2.2" stroke-linecap="round"/>']];
const colors=[['VERMELL','#d84e57'],['CORALL','#ed826f'],['TARONJA','#f39c47'],['GROC','#efd062'],['VERD CLAR','#b7d978'],['VERD','#76b76d'],['VERD FOSC','#35866d'],['TURQUESA','#57b4bf'],['BLAU CLAR','#86c3e8'],['BLAU','#477fd2'],['LILA','#7652c8'],['LILA CLAR','#d5a5df'],['ROSA','#e55f79'],['MARRÓ','#996f4c'],['NEGRE','#2c2835'],['BLANC','#ffffff']];
let mounted=null,draft=null,name='',lastMaterial='pencil';
const btn=(label,attr,content=label)=>`<button type="button" ${attr} aria-label="${label}">${content}</button>`;
const label=t=>`<span class="qm-label">${t}</span>`;
function html(topbar){
 return `<section class="qm-scene" aria-label="EL QUADERN MÀGIC"><header class="qm-header">${topbar}<h2>EL QUADERN MÀGIC</h2></header>
 <div class="qm-workspace"><aside class="qm-tools" aria-label="EINES DE DIBUIX">${label('TRIA UNA EINA')}<div class="qm-tool-grid">${tools.map(([id,text,desc,art])=>btn(text,`data-qm-tool="${id}"`,`<svg viewBox="0 0 44 44" aria-hidden="true">${art}</svg><span>${text}</span>`)).join('')}</div>${label('GRUIX')}<div class="qm-sizes">${[[4,5,'FI'],[8,11,'MITJÀ'],[24,19,'GRUIXAT']].map(([n,d,l])=>btn(l,`data-qm-size="${n}"`,`<i style="--dot:${d}px"></i>`)).join('')}</div><div class="qm-settings">${btn('NOMÉS LLAPIS','data-qm-pen')}${btn('PRESSIÓ','data-qm-pressure')}</div><span class="qm-material" data-qm-note></span></aside>
 <div class="qm-paper-frame"><canvas id="f3-canvas" aria-label="PAPER PER DIBUIXAR"></canvas></div></div>
 <footer class="qm-footer"><div class="qm-palette">${label('COLORS')}<div class="qm-colors">${colors.map(([l,c])=>btn(l,`data-qm-color="${c}" style="--sample:${c}"`,'' )).join('')}</div></div>
 <div class="qm-actions"><div class="qm-papers">${label('PAPER')}${[['BLANC','#fffdf8'],['CREMA','#fff9e8'],['NEGRE','#25212c']].map(([l,c])=>btn(l,`data-qm-paper="${c}" style="--sample:${c}"`,'' )).join('')}</div><div class="qm-history">${btn('DESFER','data-qm-undo','↶ DESFER')}${btn('REFER','data-qm-redo','↷ REFER')}${btn('NETEJA','data-qm-clear')}</div><div class="qm-save"><label class="qm-sr" for="f3-drawing-name">NOM DES DIBUIX</label><input id="f3-drawing-name" maxlength="22" autocomplete="off" placeholder="NOM DES DIBUIX"><button type="button" class="qm-primary" data-f3="save-drawing">✦ DESA</button></div></div><p id="f3-feedback" class="qm-feedback" role="status" aria-live="polite"></p></footer>
 <dialog class="qm-confirm" aria-labelledby="qm-question"><p id="qm-question">VOLS NETEJAR ES DIBUIX?</p><button type="button" data-qm-cancel>NO</button> <button type="button" data-qm-yes class="qm-primary">SÍ, NETEJA</button></dialog></section>`;
}
function mount(root){
 if(!root)return;
 if(mounted?.root===root)return;
 unmount();
 const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
 const input=$('#f3-drawing-name'),dialog=$('.qm-confirm'),save=$('[data-f3="save-drawing"]');
 const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
 function sync(s){
  $$('[data-qm-tool]').forEach(b=>{pressed(b,b.dataset.qmTool===s.tool);b.disabled=s.active});
  $$('[data-qm-color]').forEach(b=>{pressed(b,b.dataset.qmColor===s.color);b.disabled=s.active});
  $$('[data-qm-size]').forEach(b=>{pressed(b,+b.dataset.qmSize===s.size);b.disabled=s.active});
  $$('[data-qm-paper]').forEach(b=>{pressed(b,b.dataset.qmPaper===s.paper);b.disabled=s.active});
  pressed($('[data-qm-pen]'),s.penOnly);pressed($('[data-qm-pressure]'),s.pressure);
  $('[data-qm-pen]').disabled=$('[data-qm-pressure]').disabled=$('[data-qm-clear]').disabled=save.disabled=s.active;
  $('[data-qm-undo]').disabled=!s.canUndo||s.active;$('[data-qm-redo]').disabled=!s.canRedo||s.active;
  const t=tools.find(t=>t[0]===s.tool);$('[data-qm-note]').textContent=`${t[1]} · ${t[2]}`;
 }
 let motor;
 try{motor=new QuadernMotor($('#f3-canvas'),{onChange:sync});if(draft&&!motor.restoreDraft(draft))throw Error('Borrador no recuperat');}
 catch(e){motor?.destroy();save.disabled=true;root.querySelector('#f3-feedback').textContent='NO S’HA POGUT OBRIR ES QUADERN.';console.error(e);return;}
 draft=null;input.value=name;
 // A later navigation module may replace app without delegating to the fase3 render wrapper.
 // Observe only the app child list while this canvas is mounted; disconnect on exit.
 const observer=new MutationObserver(()=>{if(mounted?.root===root&&!root.isConnected)unmount()});
 observer.observe(root.parentElement,{childList:true});mounted={root,motor,input,observer};
 $$('[data-qm-tool]').forEach(b=>b.onclick=()=>{if(b.dataset.qmTool!=='eraser')lastMaterial=b.dataset.qmTool;motor.configure({tool:b.dataset.qmTool})});
 $$('[data-qm-color]').forEach(b=>b.onclick=()=>motor.configure({color:b.dataset.qmColor,tool:motor.eraser?lastMaterial:motor.tool}));
 $$('[data-qm-size]').forEach(b=>b.onclick=()=>motor.configure({size:+b.dataset.qmSize}));
 $$('[data-qm-paper]').forEach(b=>b.onclick=()=>motor.setPaper(b.dataset.qmPaper));
 $('[data-qm-pen]').onclick=()=>motor.configure({penOnly:!motor.penOnly});$('[data-qm-pressure]').onclick=()=>motor.configure({pressure:!motor.pressure});
 $('[data-qm-undo]').onclick=()=>motor.undo();$('[data-qm-redo]').onclick=()=>motor.redo();
 $('[data-qm-clear]').onclick=()=>dialog.showModal();$('[data-qm-cancel]').onclick=()=>dialog.close();$('[data-qm-yes]').onclick=()=>{motor.clear();dialog.close()};sync(motor.state());
}
function unmount(){
 if(!mounted)return;
 const {motor,input,observer}=mounted;observer.disconnect();name=input.value;draft=motor.captureDraft();motor.destroy();mounted=null;
}
function saved(){if(mounted){mounted.observer.disconnect();mounted.motor.destroy();}mounted=null;draft=null;name='';lastMaterial='pencil';}
function ready(){return !!mounted&&!mounted.motor.active&&!mounted.motor.destroyed;}
function exportJPEG(){if(!ready())throw Error('Quadern no disponible');return mounted.motor.exportJPEG(.78);}
return Object.freeze({html,mount,unmount,saved,ready,exportJPEG});
})();
