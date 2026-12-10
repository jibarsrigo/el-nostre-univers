#!/usr/bin/env python3
"""Genuine touch UI acceptance. HTTP default; offline host and explicit geometry fixtures only for restricted development environments."""
import argparse, hashlib, json, threading, traceback
from io import BytesIO
from PIL import Image, ImageChops
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from bib_restore_inmemory import start as offline_start
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);p.add_argument('--offline',action='store_true');p.add_argument('--fixtures',action='store_true');p.add_argument('--chromium',default=None);p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1180);p.add_argument('--height',type=int,default=820);p.add_argument('--reduced',action='store_true');a=p.parse_args();assert not a.fixtures or a.offline
root=a.root.resolve();a.out.mkdir(parents=True,exist_ok=True);cfg=json.loads((root/'data/telescopi.json').read_text());result={'mode':'offline' if a.offline else 'HTTP','art':'geometry fixtures, NOT original artwork' if a.fixtures else 'provided artwork','viewport':[a.width,a.height],'touch':True,'reduced_motion':a.reduced,'checks':[],'errors':[],'failed_requests':[],'http_errors':[],'metrics':{},'files':{f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in ['index.html','js/telescopi.js','css/telescopi.css','data/telescopi.json','docs/checks_telescopi.cjs','docs/tel7_acceptance.py']}}
server=None
if not a.offline:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/index.html'
def ok(n):result['checks'].append({'name':n,'ok':True});print('OK',n,flush=True)
def wait(expr,timeout=8000):page.wait_for_function(expr,timeout=timeout)
def tap(sel):page.locator(sel).tap(timeout=10000)
def act(id):tap(f'[data-action="{id}"]')
def secret(id):
 loc=page.locator(f'[data-action="tel-secret--{id}"]');loc.wait_for(state='visible');b=loc.bounding_box();assert b and b['width']>=43 and b['height']>=43
 x=b['x']+b['width']/2;y=b['y']+b['height']/2;assert 0<=x<a.width and 0<=y<a.height,(id,b)
 page.touchscreen.tap(x,y) # true touch at center, allows overlapping accessible hotspots

def shot(n):page.screenshot(path=str(a.out/(n+'.png')))
def sprite_width():return page.locator('.tel-opening .tel-sprite').bounding_box()['width']
def go(i,d='next'):
 act('tel-'+d);wait(f'tel.index==={i}&&!tel.shiftBusy');wait("document.querySelector('.tel-view .tel-sprite')?.naturalWidth>0")
def observe(n):act('tel-observe');wait(f'tel.found.size==={n}');assert page.locator('.tel-count').inner_text()==f'{n}/6'
def effect(name,art=None):
 wait(f"document.querySelector('.tel-secrets')?.getAttribute('data-tel7-fx')==='{name}'")
 if art:assert page.locator(art).evaluate("el=>getComputedStyle(el).visibility==='visible'")
def endfx():wait("!document.querySelector('[data-tel7-fx]')",9000)
# The production browser clock is read, never advanced or paused. Verify active
# CSS pixels as well as the independent lifetime, so a long but invisible effect fails.
FX_MS={'rings':4800,'comet':5000,'rosset':6800,'radio':3600,'motor':3200}
def lifetime(kind):
 duration=page.evaluate('tel.subAnim.effect.getTiming().duration');assert duration==(2200 if a.reduced else FX_MS[kind]),(kind,duration)
 result['metrics'][kind+'_duration_ms']=duration

def sample(kind,at,selector):
 data=page.evaluate(r"""async ({kind,at,selector})=>{const anim=tel.subAnim;await new Promise(resolve=>{const frame=()=>{if(anim.currentTime>=at||anim.playState==='finished')resolve();else requestAnimationFrame(frame)};frame()});return {time:anim.currentTime,active:document.querySelector('.tel-secrets')?.dataset.tel7Fx===kind,items:[...document.querySelectorAll(selector)].map(e=>{const c=getComputedStyle(e);return {opacity:Number(c.opacity),visibility:c.visibility,dash:Number.parseFloat(c.strokeDashoffset)||0,brightness:Number(c.filter.match(/brightness\(([^)]+)\)/)?.[1]||1),duration:c.animationDuration,transform:c.transform}})}}""",{'kind':kind,'at':at,'selector':selector})
 assert data['active'],data
 return data

def opening_png():
 b=page.locator('.tel-opening').bounding_box();return Image.open(BytesIO(page.screenshot(clip={k:round(v) for k,v in b.items()}))).convert('RGB')
def pixel_change(before,kind):
 after=opening_png();assert before.size==after.size
 diff=ImageChops.difference(before,after);changed=sum(max(rgb)>28 for rgb in diff.getdata());assert changed>60,(kind,changed)
 result['metrics'][kind+'_changed_pixels']=changed
 return changed

def static_effect(selector):
 items=page.locator(selector).evaluate_all("es=>es.map(e=>({name:getComputedStyle(e).animationName,opacity:Number(getComputedStyle(e).opacity),visibility:getComputedStyle(e).visibility}))")
 assert items and all(i['name']=='none' and i['visibility']=='visible' and i['opacity']>.15 for i in items),items
def open_tel():
 if page.evaluate("state.place==='welcome'"):act('start')
 if page.evaluate("state.place!=='map'"):act('home')
 wait("state.place==='map'");tap('[data-hotspot="tower"]');wait("state.place==='tower'");tap('[data-hotspot="telescope"]');wait("state.place==='telescope'&&tel.phase==='prep'");act('tel-prep-begin');wait("tel.phase==='explore'&&document.querySelector('.tel-sprite')?.naturalWidth>0");assert page.locator('.tel-count').inner_text()=='0/6'

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'] if a.chromium else [])
 page=browser.new_context(viewport={'width':a.width,'height':a.height},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce' if a.reduced else 'no-preference').new_page()
 page.on('pageerror',lambda e:result['errors'].append(str(e)))
 page.on('requestfailed',lambda r:result['failed_requests'].append({'url':r.url,'failure':r.failure}))
 page.on('response',lambda r:result['http_errors'].append({'url':r.url,'status':r.status}) if r.status>=400 else None)
 try:
  if a.offline:offline_start(page,root)
  else:page.goto(base,wait_until='load');page.wait_for_selector('[data-action="start"]')
  open_tel();ok('real welcome → map → tower → telescope → start; 0/6')
  observe(1);page.wait_for_timeout(850 if not a.reduced else 30)
  for i,id in enumerate(['c0','c1','c2','c3'],1):
   secret(id);wait(f"tel.secrets.lluna.marked.has('{id}')");assert page.locator('.tel7-crater-marked').count()==i
  assert page.locator('.tel-lluna-star').count()==1;assert page.evaluate('tel.secrets.lluna.starFound');assert page.locator('.tel7-crater-marked').first.evaluate("e=>getComputedStyle(e).borderTopWidth==='2px'");shot('01-luna');ok('four persistent crater halos, exactly one hidden star')
  go(1);observe(2);effect('rings','.tel7-ring-light');lifetime('rings');page.wait_for_timeout(420);shot('02-saturn');endfx()
  before=opening_png();secret('ring-left');effect('rings','.tel7-ring-light');lifetime('rings')
  if not a.reduced:
   x=sample('rings',2800,'.tel7-ring-light path');y=sample('rings',3600,'.tel7-ring-light path');assert all(i['opacity']>.8 and i['duration']=='4.8s' for i in x['items']+y['items']);assert abs(x['items'][0]['dash']-y['items'][0]['dash'])>7,(x,y);result['metrics']['rings_late_samples']=[x,y]
  else:static_effect('.tel7-ring-light path')
  pixel_change(before,'rings');shot('02b-saturn-late');secret('ring-right');effect('rings','.tel7-ring-light');lifetime('rings');ok('Saturn: 4.8-second visible moving light; both ring targets restart it')
  go(2);assert page.locator('[data-tel7-fx]').count()==0;observe(3);effect('comet','.tel7-comet-dust');lifetime('comet');assert page.locator('.tel7-comet-dust circle').count()==9;page.wait_for_timeout(420);shot('03-cometa');endfx()
  before=opening_png();secret('tail-tip');effect('comet','.tel7-comet-dust');lifetime('comet')
  if not a.reduced:
   x=sample('comet',3200,'.tel7-comet-dust circle');assert sum(i['opacity']>.35 for i in x['items'])>=6 and all(i['duration']=='5s' for i in x['items']),x;result['metrics']['comet_late_sample']=x
   wrap_anim=page.locator('.tel-opening .tel-object-wrap').evaluate("el=>getComputedStyle(el).animationDuration");assert wrap_anim in ('5s','5000ms'),wrap_anim;result['metrics']['comet_wrap_duration']=wrap_anim
  else:static_effect('.tel7-comet-dust circle')
  pixel_change(before,'comet');shot('03b-cometa-late');secret('tail-middle');effect('comet','.tel7-comet-dust');ok('comet: diagonal 5s sweep, nine particles, both targets and prior cancellation')
  go(3);observe(4);page.wait_for_timeout(950 if not a.reduced else 30)
  for i in range(8):
   secret('s'+str(i));wait(f"tel.secrets.rosset.lit.has('s{i}')");assert page.locator('.tel-secret-fx--rosset-lit').count()==i+1
  effect('rosset');lifetime('rosset')
  if not a.reduced:
   readings=[sample('rosset',t,'.tel-sprite') for t in (1088,2108,3128,4148,5168,6188)]
   brightness=[r['items'][0]['brightness'] for r in readings];assert all(brightness[i]>1.48 and brightness[i]-brightness[i+1]>.40 for i in (0,2,4)),brightness
   assert all(r['items'][0]['duration']=='6.8s' for r in readings),readings;result['metrics']['rosset_readings']=readings
   endfx();before=opening_png();secret('s0');effect('rosset');sample('rosset',1088,'.tel-sprite');pixel_change(before,'rosset');shot('04-rosset');endfx()
  else:
   static_effect('.tel-secret-fx--rosset-lit');shot('04-rosset-static');endfx();before=opening_png();secret('s0');effect('rosset');pixel_change(before,'rosset');endfx()
  assert page.locator('.tel-secret-fx--rosset-lit').count()==8;secret('s0');effect('rosset');ok('Rosset: eight stars, three strong smooth 6.8-second pulses or reduced static, repeatable')
  go(4);go(5);observe(5);page.wait_for_timeout(1260 if not a.reduced else 30)
  for id in ('antenna','motor'):
   hit=page.locator(f'[data-action="tel-secret--{id}"]');b=hit.bounding_box();assert b['width']>=55 and b['height']>=55;assert hit.evaluate("e=>getComputedStyle(e.nextElementSibling).borderTopWidth!=='0px'")
  assert 'HEM REBUT UN MISSATGE!' in page.locator('.tel-caption').inner_text()
  before=opening_png();secret('antenna');wait("tel.secrets.nau.messageReceived&&document.querySelector('.tel-secrets')?.dataset.tel7Fx==='radio'");lifetime('radio');assert page.locator('.tel7-radio circle').count()==3
  if not a.reduced:
   x=sample('radio',2400,'.tel7-radio circle');assert sum(i['opacity']>.5 for i in x['items'])>=1 and all(i['duration']=='2.4s' for i in x['items']),x;result['metrics']['radio_late_sample']=x
  else:static_effect('.tel7-radio circle')
  pixel_change(before,'radio');shot('07-nau-antena');endfx()
  ant_hl=page.locator('[data-action="tel-secret--antenna"]').evaluate("e=>getComputedStyle(e.nextElementSibling).borderTopWidth")
  secret('antenna');effect('radio');lifetime('radio');endfx()
  assert page.locator('[data-action="tel-secret--antenna"]').evaluate("e=>getComputedStyle(e.nextElementSibling).borderTopWidth")==ant_hl
  assert page.locator('.tel-secret-fx--nau-antenna-hint').count()==0;ok('antenna radio repeats after first effect without highlight change')
  before=opening_png();initial=page.locator('.tel-object-wrap').bounding_box();secret('motor');wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='motor'");lifetime('motor')
  if not a.reduced:
   x=sample('motor',2100,'.tel7-engine');assert x['items'][0]['opacity']>.85 and x['items'][0]['duration']=='3.2s',x;lift=initial['y']-page.locator('.tel-object-wrap').bounding_box()['y'];assert lift>initial['height']*.075,(lift,initial);result['metrics']['motor_lift_px']=lift
  else:static_effect('.tel7-engine');assert abs(initial['y']-page.locator('.tel-object-wrap').bounding_box()['y'])<2
  pixel_change(before,'motor');shot('08-nau-motor');endfx();assert abs(initial['y']-page.locator('.tel-object-wrap').bounding_box()['y'])<2
  secret('antenna');effect('radio');secret('motor');effect('motor');assert page.locator('.tel7-radio').evaluate("el=>getComputedStyle(el).visibility==='hidden'");ok('ship: larger marked touch targets, three 3.6-second waves, 3.2-second visible motor/lift, cancellation and reset')
  go(4,'prev');assert page.locator('[data-tel7-fx]').count()==0;initial=sprite_width();observe(6)
  if not a.reduced:
   page.wait_for_timeout(1040);peak=sprite_width();opening=page.locator('.tel-opening').bounding_box()['width'];ratio=peak/initial;assert 1.75<ratio<1.94,(initial,peak,opening,ratio);assert peak/opening<.90;result['metrics'].update(jupiter_initial_px=round(initial,2),jupiter_peak_px=round(peak,2),jupiter_growth_ratio=round(ratio,3));shot('05-jupiter-gran');wait("!document.querySelector('.tel-wrap--jupiter')",4000);assert abs(sprite_width()-initial)<2
  else:
   assert sprite_width()>initial*1.25;shot('05-jupiter-static')
  assert page.locator('.tel7-moon').count()==4;assert page.locator('.tel7-jupiter-moons').evaluate('e=>Number(getComputedStyle(e).opacity)>.95');opening=page.locator('.tel-opening').bounding_box()
  for m in page.locator('.tel7-moon').all():
   b=m.bounding_box();assert b and b['width']>=8;xx=(b['x']+b['width']/2-opening['x'])/opening['width'];yy=(b['y']+b['height']/2-opening['y'])/opening['height'];assert ((xx-.5)/.4)**2+((yy-.5)/.4)**2<1,(xx,yy)
  shot('06-jupiter-llunes');ok('Jupiter growth, return, four moons inside central aperture')
  assert page.locator('[data-action="tel-castle"]').count()==0;assert 'TORNA A SA NAU!' in page.locator('.tel-caption').inner_text();go(5);secret('motor');wait("tel.phase==='journey' && tel.journeyOrigin==='ship'");assert page.locator('[data-tel7-fx]').count()==0;assert page.evaluate("JSON.parse(localStorage.getItem('nostre-fase1-records')).telescope");shot('09-viaje');ok('ship-only journey and progress recording, previous effect cleared')
  act('home');wait("state.place==='map'");open_tel();assert page.evaluate('tel.secrets.lluna.marked.size===0 && tel.secrets.rosset.lit.size===0');observe(1);page.wait_for_timeout(850 if not a.reduced else 30);secret('c0');go(1);go(0,'prev');assert page.locator('.tel7-crater-marked').count()==1;ok('replay resets marks, revisit retains marks in session')
  go(1);observe(2);effect('rings');act('home');wait("state.place==='map'");assert page.evaluate('!tel.subAnim && !tel.reactAnim && !tel.shiftBusy');ok('home during effect cleans animation state')
  open_tel();observe(1);go(1);observe(2);effect('rings');act('back');wait("state.place==='tower'");assert page.evaluate('!tel.subAnim && !tel.reactAnim && !tel.shiftBusy');ok('back during effect cleans animation state')
  open_tel();observe(1)
  for i in range(1,6):go(i);observe(i+1)
  assert page.locator('[data-action="tel-castle"]').count()==0;secret('motor');effect('motor');assert page.evaluate("tel.phase==='explore'&&!tel.secrets.nau.messageReceived");secret('antenna');effect('radio');secret('motor');wait("tel.phase==='journey'&&tel.journeyOrigin==='ship'");ok('six discoveries plus radio unlock ship journey without optional secret taps')
  assert not result['errors'],result['errors']
  required=[cfg['panorama'],cfg['ocular'],cfg['ui']['destell'],cfg['castell']['revealAsset'],*[d['asset'] for d in cfg['discovers']]]
  if a.offline:
   result['missing_offline']=page.evaluate('Array.from(window.__bibOffline.missing)');assert not set(required)&set(result['missing_offline'])
  else:assert not [e for e in result['http_errors']+result['failed_requests'] if any(e['url'].split('?')[0].endswith('/'+x) for x in required)]
  ok('no unhandled JS errors and no missing telescope assets in tested host');result['ok']=True
 except Exception as e:
  result['ok']=False;result['failure']=repr(e);result['traceback']=traceback.format_exc();print('FAIL',result['traceback'],flush=True)
  try:shot('FAIL')
  except Exception:pass
 finally:
  browser.close()
  if server:server.shutdown()
  (a.out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'ok':result['ok'],'checks':len(result['checks']),'metrics':result['metrics'],'failure':result.get('failure')},ensure_ascii=False),flush=True)
raise SystemExit(0 if result['ok'] else 1)
