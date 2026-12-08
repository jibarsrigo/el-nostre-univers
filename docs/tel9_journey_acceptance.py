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

def go(i):act('tel-next');wait(f'tel.index==={i}&&!tel.shiftBusy');wait("document.querySelector('.tel-view .tel-sprite')?.naturalWidth>0")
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
  for i in (1,2):go(i);observe(i+1)
  go(3);before=crop();observe(4);wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='rosset'");assert page.evaluate('tel.secrets.rosset.lit.size===0'), 'global effect must not require eight stars';assert page.evaluate('tel.subAnim.effect.getTiming().duration')==(2200 if a.reduced else 6800)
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
  go(4);observe(5);go(5);observe(6);assert page.locator('.tel-count').inner_text()=='6/6';act('tel-castle');wait("tel.phase==='castle'&&tel.castleVeilsOpen");assert 'TOCA ES CASTELL PER ANAR-HI!' in page.locator('.tel-caption').inner_text();control_bounds();shot('05-discovery');act('tel-journey-start');wait("tel.phase==='journey'&&tel.journeyStep===0");control_bounds();sky_coverage();shot('06-journey-start');assert page.locator('.tel9-journey-rays path').count()==28;page.wait_for_timeout(1500);assert page.evaluate('tel.journeyStep===0');ok('castle is actual clickable image; discovery recorded; journey stays put')
  act('back');wait("tel.phase==='castle'&&tel.castleVeilsOpen");act('tel-journey-start');wait("tel.phase==='journey'&&tel.journeyStep===0");page.wait_for_timeout(450);b=page.locator('[data-action="tel-journey-next-0"]').bounding_box();page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2);page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2);wait("tel.journeyStep===1");assert page.evaluate('tel.journeyStep===1');control_bounds();sky_coverage();shot('07-journey-stars');page.wait_for_timeout(900);assert page.evaluate('tel.journeyStep===1');act('back');wait("tel.journeyStep===0");page.wait_for_timeout(450);act('tel-journey-next-0');wait("tel.journeyStep===1");page.wait_for_timeout(450);act('tel-journey-next-1');wait("tel.journeyStep===2");control_bounds();shot('08-journey-arrival');page.wait_for_timeout(900);assert page.evaluate('tel.journeyStep===2');assert page.locator('iframe[title="EL CASTELL DE LA MÀGIA"]').count()==0
  if a.reduced:assert page.locator('.tel9-journey-castle').evaluate("el=>getComputedStyle(el).animationName==='none'")
  ok('three manual scenes, no automatic progress, double touch cannot skip, immediate back')
  iframe='iframe[title="EL CASTELL DE LA MÀGIA"]';act('tel-journey-enter');page.locator(iframe).wait_for(state='attached');frame=page.frame_locator(iframe);frame.locator('.world.castell .hit-layer').wait_for(timeout=30000);wait("document.querySelector('iframe')._castellLoad && !document.querySelector('iframe')._castellLoad.loadTimer");assert page.evaluate('app.inert');assert frame.locator('[data-hotspot]').count()==4;frame.locator('.world.castell img').evaluate('el=>el.decode()');shot('09-real-castle-hub');frame.locator('[data-home]').tap();wait("!document.querySelector('iframe[title=\"EL CASTELL DE LA MÀGIA\"]') && !app.inert && tel.journeyStep===2",15000);ok('actual castle hub with four zones; TORNAR returns to arrival')
  act('home');wait("state.place==='map'");tap('[data-hotspot="castell-magia"]');page.frame_locator(iframe).locator('.world.castell .hit-layer').wait_for(timeout=30000);wait("document.querySelector('iframe')._castellLoad && !document.querySelector('iframe')._castellLoad.loadTimer");page.frame_locator(iframe).locator('[data-home]').tap();wait("!document.querySelector('iframe[title=\"EL CASTELL DE LA MÀGIA\"]') && !app.inert && state.place==='map'",15000);ok('direct map castle access and return preserved')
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
