#!/usr/bin/env python3
"""TEL9 real touch UI; HTTP default. Explicit offline adapter only in restricted host."""
import argparse, hashlib, importlib.util, json, threading, traceback
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
from io import BytesIO
P=argparse.ArgumentParser();P.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);P.add_argument('--out',type=Path,required=True);P.add_argument('--chromium');P.add_argument('--width',type=int,default=1180);P.add_argument('--height',type=int,default=820);P.add_argument('--reduced',action='store_true');P.add_argument('--offline-castle-adapter',type=Path);a=P.parse_args();root=a.root.resolve();a.out.mkdir(parents=True,exist_ok=True)
paths=['index.html','js/telescopi.js','css/telescopi.css','js/castell-access.js','castell/index.html','castell/js/castell.js','castell/css/castell.css','docs/tel9_journey_acceptance.py']
result={'mode':'offline resource/origin adapter; telescope geometry fixtures; original castle UI/art' if a.offline_castle_adapter else 'HTTP original art','viewport':[a.width,a.height],'touch':True,'reduced':a.reduced,'checks':[],'errors':[],'metrics':{},'files':{f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in paths}}
server=None
if not a.offline_castle_adapter:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/index.html'
def ok(n):result['checks'].append({'name':n,'ok':True});print('OK',n,flush=True)
def wait(expr,timeout=10000):page.wait_for_function(expr,timeout=timeout)
def tap(sel):page.locator(sel).tap(timeout=10000)
def act(id):tap(f'[data-action="{id}"]')
def shot(n):page.wait_for_timeout(180);page.screenshot(path=str(a.out/(n+'.png')))
def control_bounds():
 bad=page.locator('#app button:visible').evaluate_all("es=>es.map(e=>({label:e.getAttribute('aria-label')||e.textContent,r:e.getBoundingClientRect()})).filter(o=>o.r.x< -1||o.r.y< -1||o.r.right>innerWidth+1||o.r.bottom>innerHeight+1).map(o=>[o.label,o.r.x,o.r.y,o.r.right,o.r.bottom])")
 assert not bad,bad
def sky_coverage():
 data=page.locator('.tel9-journey-sky').evaluate("el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();return {width:el.naturalWidth,covered:r.left<=p.left+3&&r.top<=p.top+3&&r.right>=p.right-3&&r.bottom>=p.bottom-3,transform:getComputedStyle(el).transform}}")
 assert data['width']>0 and data['covered'],data
 result['metrics']['sky_coverage']=data

def go(i,d='next'):act('tel-'+d);wait(f'tel.index==={i}&&!tel.shiftBusy');wait("document.querySelector('.tel-view .tel-sprite')?.naturalWidth>0")
def observe(n):act('tel-observe');wait(f'tel.found.size==={n}')
def crop():
 b=page.locator('.tel-opening').bounding_box();return Image.open(BytesIO(page.screenshot(clip={k:round(v) for k,v in b.items()}))).convert('RGB')
def fx_sample(t):
 return page.evaluate('''async t=>{const an=tel.subAnim;await new Promise(resolve=>{const f=()=>{if(an.currentTime>=t||an.playState==='finished')resolve();else requestAnimationFrame(f)};f()});const e=document.querySelector('.tel9-rosset-glow');return {time:an.currentTime,opacity:Number(getComputedStyle(e).opacity),active:document.querySelector('.tel-secrets').dataset.tel7Fx==='rosset'}}''',t)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'] if a.chromium else [])
 page=browser.new_context(viewport={'width':a.width,'height':a.height},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce' if a.reduced else 'no-preference').new_page();page.on('pageerror',lambda e:result['errors'].append(str(e)))
 try:
  if a.offline_castle_adapter:
   spec=importlib.util.spec_from_file_location('adapter',a.offline_castle_adapter);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);m.start(page,root)
  else:page.goto(url,wait_until='load')
  act('start');tap('[data-hotspot="tower"]');tap('[data-hotspot="telescope"]');wait("tel.phase==='prep'&&state.place==='telescope'");wait("[...document.querySelectorAll('.tel9-prep-preview img')].length===3&&[...document.querySelectorAll('.tel9-prep-preview img')].every(i=>i.naturalWidth>0)");control_bounds();shot('01-prep');act('tel-prep-begin');wait("tel.phase==='explore'&&document.querySelector('.tel-sprite')?.naturalWidth>0");control_bounds();assert page.locator('.tel-arrow svg').count()==2;assert all(b['width']>=58 for b in [l.bounding_box() for l in page.locator('.tel-arrow').all()]);shot('02-arrows');ok('new celestial preview decoded, arrow targets visible and large')
  observe(1)
  # The optical reflection is measured on actual frames after normal taps.
  def roll(i,d):
   ring=page.locator('.tel-ring').bounding_box()
   page.evaluate(r"""() => {window.__tel10Roll=[]; const until=performance.now()+850; const f=()=>{const el=document.querySelector('.tel-opening'),r=el?.querySelector('.tel-paint-reflection'); if(r){const c=getComputedStyle(r),gradient=c.backgroundImage,x=gradient.match(/at ([\d.%-]+) /),alpha=gradient.match(/rgba\([^)]*,\s*([\d.]+)\)/);window.__tel10Roll.push({x:x?parseFloat(x[1]):0,opacity:alpha?+alpha[1]:0,anim:el.getAnimations({subtree:true}).length})}if(performance.now()<until)requestAnimationFrame(f)};requestAnimationFrame(f)}""")
   go(i,d);page.wait_for_timeout(450)
   rows=page.evaluate('window.__tel10Roll');assert page.locator('.tel-ring').bounding_box()==ring
   if a.reduced:assert not rows,rows
   else:
    assert len(rows)>=4,rows
    assert max(x['opacity'] for x in rows)>.23 and all(x['anim']==0 for x in rows),rows
    assert rows[-1]['x']-rows[0]['x']>70 if d=='next' else rows[0]['x']-rows[-1]['x']>70,rows
   return rows
  result['metrics']['sphere_roll_next']=roll(1,'next');result['metrics']['sphere_roll_prev']=roll(0,'prev');ok('reflected light rolls both directions, gold ring unchanged, reduced motion respects preference')
  go(5,'prev');observe(2);page.wait_for_timeout(1300 if not a.reduced else 30);act('tel-secret--motor');wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='motor'");assert page.evaluate("tel.phase==='explore'&&tel.found.size===2");assert page.locator('.tel10-nau-invite').count()==0;ok('motor before six discoveries still shows ordinary engine effect, no early trip')
  go(0)
  for i in (1,2):go(i);observe(i+2)
  go(3);before=crop();observe(5);wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='rosset'");assert page.evaluate('tel.secrets.rosset.lit.size===0'), 'global effect must not require eight stars';assert page.evaluate('tel.subAnim.effect.getTiming().duration')==(2200 if a.reduced else 6800)
  if not a.reduced:
   readings=[]
   for i,t in enumerate((1088,2108,3128,4148,5168,6188)):
    x=fx_sample(t);readings.append(x)
    if i==0:peak=crop();shot('03-rosset-first-peak')
    if i==1:low=crop();shot('04-rosset-first-low')
   strengths=[r['opacity'] for r in readings];assert all(readings[i]['active'] and strengths[i]>.88 and strengths[i]-strengths[i+1]>.65 for i in (0,2,4)),readings
   result['metrics']['rosset_first_touch_global']=readings
   changed=sum(max(rgb)>28 for rgb in ImageChops.difference(peak,low).getdata());assert changed>1500,changed;result['metrics']['peak_low_pixel_change']=changed
  else:
   assert page.locator('.tel9-rosset-glow').evaluate("el=>getComputedStyle(el).animationName==='none'&&Number(getComputedStyle(el).opacity)>.8");shot('03-rosset-reduced-static')
  wait("!document.querySelector('[data-tel7-fx]')");hit=page.locator('[data-action="tel-secret--s0"]');b=hit.bounding_box();page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2);wait("tel.secrets.rosset.lit.has('s0')&&document.querySelector('.tel-secrets')?.dataset.tel7Fx==='rosset'");assert page.evaluate('tel.secrets.rosset.lit.size===1');ok('Rosset global pulse first ordinary touch, three measured strong peaks or static; individual star still works')
  go(4);observe(6);go(5);assert page.locator('.tel-count').inner_text()=='6/6';assert 'HEM REBUT UN MISSATGE!' in page.locator('.tel-caption').inner_text();assert 'ENS DURÀ AL CASTELL' not in page.locator('.tel-caption').inner_text();assert page.locator('.tel10-nau-invite').count()==0;act('tel-secret--antenna');wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='radio'");assert page.evaluate('tel.secrets.nau.messageReceived');assert 'TOCA ES MOTOR PER PARTIR!' in page.locator('.tel-caption').inner_text();control_bounds();shot('05a-ship-invite');act('tel-secret--motor');wait("tel.phase==='journey'&&tel.journeyOrigin==='ship'&&tel.journeyStep===0");control_bounds();sky_coverage();wait("document.querySelector('.tel10-launch-ship')?.naturalWidth>0");assert page.locator('.tel10-launch-flame').evaluate("el=>Number(getComputedStyle(el).opacity)>0");shot('05b-ship-launch');page.wait_for_timeout(3400);assert page.evaluate("tel.journeyStep===0 && tel.phase==='journey'");act('back');wait("tel.phase==='explore'&&tel.index===5&&tel.found.size===6");assert page.evaluate('tel.secrets.nau.messageReceived');assert page.locator('.tel10-nau-invite').is_visible();ok('six discoveries: antenna message then engine starts journey; return restores ship invite without castle spoiler')
  assert page.locator('[data-action="tel-castle"]').count()==0;act('tel-secret--motor');wait("tel.phase==='journey'&&tel.journeyStep===0");control_bounds();sky_coverage();shot('06-journey-start');assert page.locator('.tel9-journey-rays path').count()==28;page.wait_for_timeout(1500);assert page.evaluate('tel.journeyStep===0');ok('ship is sole path; discovery recorded; journey stays put')
  act('back');wait("tel.phase==='explore'&&tel.index===5");act('tel-secret--motor');wait("tel.phase==='journey'&&tel.journeyStep===0");page.wait_for_timeout(450);b=page.locator('[data-action="tel-journey-next-0"]').bounding_box();page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2);page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2);wait("tel.journeyStep===1");assert page.evaluate('tel.journeyStep===1');control_bounds();sky_coverage();shot('07-journey-stars');page.wait_for_timeout(900);assert page.evaluate('tel.journeyStep===1');act('back');wait("tel.journeyStep===0");page.wait_for_timeout(450);act('tel-journey-next-0');wait("tel.journeyStep===1");page.wait_for_timeout(450);act('tel-journey-next-1');wait("tel.journeyStep===2");control_bounds();page.locator('.tel-porta-hit').wait_for(state='visible');page.wait_for_timeout(280);shot('08-journey-arrival');page.wait_for_timeout(900);assert page.evaluate('tel.journeyStep===2');assert page.locator('iframe[title="EL CASTELL DE LA MÀGIA"]').count()==0
  # Arrival artwork occupies the viewport, proportion preserved; no clipped CTA.
  for w,h in [(1307,1184),(800,450),(1920,1080),(a.width,a.height)]:
   page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(80);control_bounds();b=page.locator('.tel9-journey-art').bounding_box();assert abs(b['width']-w)<2 and abs(b['height']-h)<2,b
   assert page.locator('.tel9-journey-castle').evaluate("el=>getComputedStyle(el).objectFit==='cover'");assert page.locator('.tel-porta-caption').evaluate("el=>el.tagName==='P'&&!el.dataset.action&&!el.querySelector('span')");assert page.locator('.tel-porta-art').evaluate("el=>{const r=el.getBoundingClientRect();return Math.abs(r.width/r.height-1920/1080)<.002&&document.elementFromPoint(r.left+r.width*1244/1920,r.top+r.height*520/1080)?.dataset.action==='tel-journey-enter'}")
  # Zoom keeps the original castle region visible. A normal viewport receives a closer shot.
  page.wait_for_timeout(1500 if not a.reduced else 30)
  arrival=page.locator('.tel9-journey-castle').evaluate("el=>{const r=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();const m=new DOMMatrixReadOnly(getComputedStyle(el).transform);return {scale:m.a,covered:r.left<=p.left+2&&r.top<=p.top+2&&r.right>=p.right-2&&r.bottom>=p.bottom-2}}")
  assert arrival['scale']>=1.07 and arrival['covered'],arrival;result['metrics']['arrival_zoom']=arrival;shot('08b-arrival-approach');ok('arrival uses full viewport, proportional approach, no clipping after tall or short desktop resize')
  if a.reduced:assert page.locator('.tel9-journey-castle').evaluate("el=>getComputedStyle(el).animationName==='none'")
  ok('three manual scenes, no automatic progress, double touch cannot skip, immediate back')
  iframe='iframe[title="EL CASTELL DE LA MÀGIA"]';page.locator('.tel-porta-caption').tap();assert page.locator(iframe).count()==0;xy=page.locator('.tel-porta-art').evaluate("el=>{const r=el.getBoundingClientRect();return [r.left+r.width*1244/1920,r.top+r.height*520/1080]}");page.touchscreen.tap(*xy);page.locator(iframe).wait_for(state='attached');frame=page.frame_locator(iframe);frame.locator('.world.castell .hit-layer').wait_for(timeout=30000);wait("document.querySelector('iframe')._castellLoad?.presented && !document.querySelector('iframe')._castellLoad.loadTimer");assert page.locator('.tel-castell-veil').count()==0;assert page.evaluate('app.inert');assert frame.locator('[data-hotspot]').count()==4;frame.locator('.castell-welcome-bubble').wait_for(timeout=15000);assert frame.locator('.castell-welcome-overlay img').count()==0;ar=frame.locator('.art').bounding_box();page.touchscreen.tap(ar['x']+ar['width']*.14,ar['y']+ar['height']*.27);assert 'JA SOM' in frame.locator('.castell-welcome-bubble').inner_text();shot('09a-welcome-nena');frame.locator('.castell-welcome-bubble').tap();frame.locator('.castell-welcome-bubble').filter(has_text='EXPLORAM').wait_for(timeout=10000);shot('09b-welcome-rosset');frame.locator('.castell-welcome-bubble').tap();frame.locator('.castell-welcome-overlay').wait_for(state='detached',timeout=10000);assert frame.locator('.world.castell .hit-layer[inert]').count()==0;assert frame.locator('.world.castell').count()==1;ok('PORTA02 veil reveal and two-step welcome before hub play');frame.locator('.world.castell .art > img').evaluate('el=>el.decode()');shot('09-real-castle-hub');assert 'rgb(52, 78, 128)' in frame.locator('.world.castell').evaluate('el=>getComputedStyle(el).backgroundImage');frame.locator('[data-hotspot="encanteris"]').tap();frame.locator('.cm-school-welcome').wait_for(timeout=15000);assert 'NA NURA' in frame.locator('.cm-welcome-lines').inner_text();ok('ENCANTERIS Na Nura welcome coexists with telescope salon welcome');frame.locator('[data-open-book]').tap();frame.locator('.cm-book-board').wait_for(timeout=15000);frame.locator('[data-back]').tap();frame.locator('.world.castell .hit-layer').wait_for(timeout=15000);assert frame.locator('.castell-welcome-overlay').count()==0;ok('blue castle interface, spell school welcome, book opens and returns to hub');  frame.locator('[data-home]').tap();wait("!document.querySelector('iframe[title=\"EL CASTELL DE LA MÀGIA\"]') && !app.inert && state.place==='map' && state.history.length===0",15000);ok('TORNAR returns to map')
  assert page.locator('[data-hotspot="castell-magia"]').count()==0;layer=page.locator('.hit-layer');xy=layer.evaluate("(e,p)=>{const a=e.createSVGPoint();a.x=p[0];a.y=p[1];const b=a.matrixTransform(e.getScreenCTM());return [b.x,b.y]}",[1300,106]);page.touchscreen.tap(*xy);page.wait_for_timeout(400);assert page.locator(iframe).count()==0;ok('map has no castle hotspot; legacy firefly tap does not open castle')
  assert not result['errors'],result['errors'];assert page.evaluate("JSON.parse(localStorage.getItem('nostre-fase1-records')).telescope");ok('completion record preserved; no JavaScript errors');result['ok']=True
 except Exception as e:
  result['ok']=False;result['failure']=repr(e);result['traceback']=traceback.format_exc();print(result['traceback'],flush=True)
  try:shot('FAIL')
  except Exception:pass
 finally:
  browser.close()
  if server:server.shutdown()
  (a.out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'ok':result['ok'],'checks':len(result['checks']),'failure':result.get('failure')}),flush=True)
raise SystemExit(0 if result['ok'] else 1)
