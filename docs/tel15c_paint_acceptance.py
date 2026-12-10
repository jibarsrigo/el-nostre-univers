"""TEL15E continuous sky paint transition regression: full site + original artwork, real touch coordinates.
Usage: python docs/tel15c_paint_acceptance.py http://127.0.0.1:8006/ --out /path/to/evidence
Add --reduced for reduced motion. Requires Playwright Chromium.
This test does not alter production files or storage outside its fresh browser context.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, json, traceback, sys
p=argparse.ArgumentParser();p.add_argument('url');p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1280);p.add_argument('--height',type=int,default=800);p.add_argument('--reduced',action='store_true');p.add_argument('--chromium',default=None);a=p.parse_args()
variant='tel15e-paint-http';mode='reduced' if a.reduced else 'normal';size=(a.width,a.height)
out=a.out;out.mkdir(parents=True,exist_ok=True)
result={'variant':variant,'mode':mode,'viewport':size,'scope':'full clone HTTP with original assets','checks':[],'errors':[],'samples':[],'http_errors':[]}
def ok(name):result['checks'].append({'name':name,'ok':True});print('OK',name,flush=True)
def wait(expr,timeout=5000):page.wait_for_function(expr,timeout=timeout)
def tap(sel):
 box=page.locator(sel).bounding_box();assert box,sel
 page.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
def act(id):tap(f'[data-action="{id}"]')
def shift(dir,i):act('tel-'+dir);wait(f'tel.index==={i}&&!tel.shiftBusy');wait("document.querySelector('.tel-view .tel-sprite')?.naturalWidth>0")
def fx(kind):wait(f"document.querySelector('.tel-secrets')?.dataset.tel7Fx==='{kind}'")
def observe(n):act('tel-observe');wait(f'tel.found.size==={n}');assert page.locator('.tel-count').inner_text()==f'{n}/6'
def start():
 if page.evaluate("state.place==='welcome'"):act('start')
 if page.evaluate("state.place!=='map'"):act('home')
 wait("state.place==='map'");page.locator('[data-hotspot="tower"]').tap();wait("state.place==='tower'");page.locator('[data-hotspot="telescope"]').tap();wait("state.place==='telescope'&&tel.phase==='prep'");act('tel-prep-begin');wait("tel.phase==='explore'&&document.querySelector('.tel-sprite')?.naturalWidth>0");assert page.locator('.tel-count').inner_text()=='0/6'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'] if a.chromium else [])
 context=browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce' if mode=='reduced' else 'no-preference')
 page=context.new_page();page.on('pageerror',lambda e:result['errors'].append(str(e)))
 page.on('response',lambda r:result['http_errors'].append({'url':r.url,'status':r.status}) if r.status>=400 and '/imagenes/telescopi/' in r.url else None)
 try:
  page.goto(a.url,wait_until='load');assert page.evaluate('telPaintShiftEnabled()');start()
  from PIL import Image,ImageChops
  from io import BytesIO
  def geom(sel):
   b=page.locator(sel).bounding_box();assert b,sel;return [round(b[k],3) for k in ('x','y','width','height')]
  def frame():return Image.open(BytesIO(page.screenshot())).convert('RGB')
  def regions(im,b):
   x,y,w,h=b
   pts=[(x+20,y+h*f) for f in (.13,.30,.70,.87)]+[(x+w-20,y+h*f) for f in (.13,.30,.70,.87)]
   return [rgb for px,py in pts for pix in im.crop((round(px)-3,round(py)-3,round(px)+4,round(py)+4)).getdata() for rgb in pix]
  # Validate the actual DOM and geometry, not just a CSS string or a pseudo-element.
  shield=page.locator('.scene.tel-panel-scene > .tel-panel-shield')
  result['shield_count']=shield.count()
  result['scene_styles']=page.locator('.scene').evaluate("el=>{const c=getComputedStyle(el),a=getComputedStyle(el,'::after');return {display:c.display,gridTemplateRows:c.gridTemplateRows,gridTemplateColumns:c.gridTemplateColumns,isolation:c.isolation,afterContent:a.content,afterDisplay:a.display}}")
  assert result['shield_count']==1, 'one physical backing required'
  styles=shield.evaluate("el=>{const c=getComputedStyle(el);return {backgroundColor:c.backgroundColor,backgroundImage:c.backgroundImage,display:c.display,visibility:c.visibility,opacity:c.opacity,pointerEvents:c.pointerEvents,position:c.position,zIndex:c.zIndex,animationName:c.animationName,transform:c.transform,ariaHidden:el.getAttribute('aria-hidden'),sibling:el.nextElementSibling?.classList.contains('stage')}}")
  result['shield_styles']=styles
  assert styles['backgroundColor']=='rgb(32, 21, 55)' and styles['backgroundImage'].startswith('radial-gradient('),styles
  assert styles['display']=='block' and styles['visibility']=='visible' and styles['opacity']=='1' and styles['pointerEvents']=='none' and styles['animationName']=='none' and styles['transform']=='none' and styles['ariaHidden']=='true' and styles['sibling'],styles
  b=geom('.stage');ring=geom('.tel-ring');backing=geom('.tel-panel-shield')
  result['stage']=b;result['ring']=ring;result['shield']=backing
  assert max(abs(x-y) for x,y in zip(b,backing))<=.1,(b,backing)
  assert all(0<=v for v in b[:2]);assert b[0]+b[2]<=size[0]+1 and b[1]+b[3]<=size[1]+1,b
  ok('physical backing exists, stationary, opaque, non-interactive and aligned with stage')
  orig=frame();ref=regions(orig,b)
  orig.save(out/f'fons-{variant}-{mode}-{size[0]}-normal.png')
  # Suppress the primary paint AND generated ::after content, reproducing the
  # failure seen in the real TEL15 screenshots. No production DOM persists.
  injected=page.add_style_tag(content='.stage:has(.tel-game) {background: transparent !important;} .scene.tel-panel-scene::after {content:none!important;display:none!important;}')
  lost=frame();lost.save(out/f'fons-{variant}-{mode}-{size[0]}-primary-background-disabled.png')
  delta=[abs(a-b) for a,b in zip(regions(lost,b),ref)];result['simulated_primary_loss_max_delta']=max(delta);result['simulated_primary_loss_mean_delta']=sum(delta)/len(delta)
  assert max(delta)<=3,(max(delta),sum(delta)/len(delta));ok('physical shield preserves lilac with primary paint and pseudo-element suppressed')
  # Vary the room underneath to prove no scene pixels can leak through the shield.
  sentinel=page.add_style_tag(content='.scene.tel-panel-scene {background-image:linear-gradient(90deg,#ff00ff,#00ff00)!important;}')
  contrast=frame();contrast.save(out/f'fons-{variant}-{mode}-{size[0]}-contrasting-room.png')
  changes=[abs(a-b) for a,b in zip(regions(contrast,b),ref)];result['contrasting_room_max_delta']=max(changes)
  assert max(changes)<=3,changes;ok('contrasting room cannot bleed through the panel with primary paint disabled')
  # Negative control: ensure our sampled pixels really would detect a leak.
  removed=page.add_style_tag(content='.scene.tel-panel-scene > .tel-panel-shield {visibility:hidden!important;}')
  broken=frame();broken.save(out/f'fons-{variant}-{mode}-{size[0]}-negative-control.png')
  changes=[abs(a-b) for a,b in zip(regions(broken,b),ref)];result['negative_control_max_delta']=max(changes);result['negative_control_mean_delta']=sum(changes)/len(changes)
  assert max(changes)>30 and sum(changes)/len(changes)>5,result;ok('negative control detects leak when both physical and primary backing are absent')
  removed.evaluate('el=>el.remove()');sentinel.evaluate('el=>el.remove()');injected.evaluate('el=>el.remove()');assert geom('.stage')==b and geom('.tel-panel-shield')==backing
  # Real-time samples of the diagnostic paint path (no clock pause).
  # Measure the actual DOM geometry and gradient, not a reported success flag.
  for dir,next_index in ([('next',i) for i in (1,2,3,4,5,0)]+[('prev',i) for i in (5,4,3,2,1,0)]):
   old_sky=page.evaluate('telCfg().discovers[tel.index].sky');new_sky=page.evaluate('i=>telCfg().discovers[i].sky',next_index)
   page.evaluate(r"""() => {
    window.__tel15cRows=[]; window.__tel15cDone=false;
    window.__tel15bShield=document.querySelector('.tel-panel-shield');
    const deadline=performance.now()+2200;let seen=false;
    const frame=()=>{const l=document.querySelector('.tel-shift-layer'),o=document.querySelector('.tel-opening'),r=l?.querySelector('.tel-paint-reflection');
      if(l&&r){seen=true;const a=l.querySelector('.tel-shift-pane--out'),b=l.querySelector('.tel-shift-pane--in'),s=l.querySelector(':scope > .tel-shift-sky .tel-panorama'),c=getComputedStyle(r),or=o.getBoundingClientRect(),ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();const alpha=c.backgroundImage.match(/rgba\([^)]*,\s*([\d.]+)\)/);window.__tel15cRows.push({t:+l.dataset.telPaintProgress,x:(ar.x-or.x)/or.width,inX:(br.x-or.x)/or.width,width:ar.width/or.width,inWidth:br.width/or.width,skyCount:l.querySelectorAll('.tel-panorama').length,skyInPanes:l.querySelectorAll('.tel-shift-pane .tel-panorama').length,skyPosition:s?parseFloat(getComputedStyle(s).objectPosition):null,skyDecoded:!!s&&s.naturalWidth>0,skyFull:!!s&&Math.abs(s.parentElement.getBoundingClientRect().width-or.width)<.1&&Math.abs(s.parentElement.getBoundingClientRect().height-or.height)<.1&&Math.abs(s.parentElement.getBoundingClientRect().x-or.x)<.1&&Math.abs(s.parentElement.getBoundingClientRect().y-or.y)<.1,paneTransform:getComputedStyle(a).transform,reflection:c.backgroundImage,alpha:alpha?+alpha[1]:0,anim:o.getAnimations({subtree:true}).length,shield:window.__tel15bShield===document.querySelector('.tel-panel-shield')});}
      if((seen&&!l)||performance.now()>deadline){window.__tel15cDone=true;return;}requestAnimationFrame(frame);
    };requestAnimationFrame(frame);
   }""")
   act('tel-'+dir)
   current_ring=geom('.tel-ring');result.setdefault('view_geometry',[]).append({'index':next_index,'stage':geom('.stage'),'ring':current_ring})
   if mode=='normal':
    wait('tel.shiftBusy&&!!document.querySelector(".tel-paint-reflection")');
    # Take a rendered screenshot while the transition is active. The rAF
    # recorder independently measures the full motion even during screenshot.
    if (dir,next_index) in [('next',4),('prev',3)]:
     wait('Number(document.querySelector(".tel-shift-layer")?.dataset.telPaintProgress)>=.35')
    img=frame();change=max(abs(a-b) for a,b in zip(regions(img,b),ref));assert change<=3,(dir,change)
    img.save(out/f'paint-{variant}-{size[0]}-{dir}-{next_index}.png')
    assert geom('.tel-ring')==current_ring
    wait('window.__tel15cDone');rows=page.evaluate('window.__tel15cRows');assert len(rows)>=4,rows
    sign=1 if dir=='next' else -1
    assert all(r['anim']==0 and r['paneTransform']=='none' and abs(r['width']-1)<.01 and abs(r['inWidth']-1)<.01 and r['shield'] for r in rows),rows
    assert all(abs(r['inX']-r['x']-sign)<.01 for r in rows),rows
    assert all(r['skyCount']==1 and r['skyInPanes']==0 and r['skyDecoded'] and r['skyFull'] and r['skyPosition'] is not None and min(old_sky,new_sky)-.01<=r['skyPosition']<=max(old_sky,new_sky)+.01 for r in rows),rows
    assert all((new_sky-old_sky)*(q['skyPosition']-p['skyPosition'])>=-.02 for p,q in zip(rows,rows[1:])),rows
    assert sign*(rows[0]['x']-rows[-1]['x'])>.70,rows
    assert all(sign*(a['x']-b['x'])>=-.005 for a,b in zip(rows,rows[1:])),rows
    assert max(r['alpha'] for r in rows)>.23 and all('radial-gradient' in r['reflection'] for r in rows),rows
    result['samples'].append({'dir':dir,'index':next_index,'panel_delta':change,'frames':rows})
   else:
    assert page.locator('.tel-paint-reflection').count()==0
   wait(f'tel.index==={next_index}&&!tel.shiftBusy');assert page.locator('.tel-shift-layer').count()==0
   assert page.locator('.tel-opening .tel-panorama').count()==1
   assert abs(page.locator('.tel-opening .tel-panorama').evaluate('e=>parseFloat(getComputedStyle(e).objectPosition)')-new_sky)<.01
   assert geom('.stage')==b;assert geom('.tel-ring')==current_ring
   assert page.evaluate("tel.shiftFrame===null&&window.__tel15bShield===document.querySelector('.tel-panel-shield')");assert geom('.tel-panel-shield')==backing
  ok('paint shifts both directions, unchanged pane widths, monotonic movement and visible reflection without compositor animations; reduced skips motion')
  ok('one continuous decoded panorama across each of the 12 shifts, exact destination framing; no double-sky seam')
  assert page.locator('.tel-count').inner_text()=='0/6';observe(1);ok('discovery and progress remain unchanged')
  if mode=='normal':
   act('tel-next');wait('tel.shiftBusy');act('home');wait("state.place==='map'");page.wait_for_timeout(500);assert page.locator('.tel-shift-layer').count()==0;assert page.locator('.tel-panel-shield').count()==0;assert page.evaluate('tel.shiftFrame===null');start();assert page.locator('.tel-count').inner_text()=='0/6';ok('exit during transition cancels old view; re-entry works')
  assert not result['errors'] and not result['http_errors'],result;ok('no uncaught JavaScript errors or missing telescope assets')
  result['ok']=True
 except Exception as e:
  result['ok']=False;result['failure']=traceback.format_exc();page.screenshot(path=str(out/f'{variant}-{mode}-{size[0]}-failure.png'));print('FAIL',traceback.format_exc(),flush=True)
 finally:
  browser.close();(out/f'{variant}-{mode}-{size[0]}.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(0 if result.get('ok') else 1)
