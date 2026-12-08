#!/usr/bin/env python3
"""Genuine touch UI acceptance. HTTP default; offline host and explicit geometry fixtures only for restricted development environments."""
import argparse, hashlib, json, threading, time, traceback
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
def endfx():wait("!document.querySelector('[data-tel7-fx]')",6500)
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
  go(1);observe(2);effect('rings','.tel7-ring-light');page.wait_for_timeout(420);shot('02-saturn');endfx();secret('ring-left');effect('rings','.tel7-ring-light');secret('ring-right');effect('rings','.tel7-ring-light');ok('Saturn first touch and both ring targets activate repeatable light')
  go(2);assert page.locator('[data-tel7-fx]').count()==0;observe(3);effect('comet','.tel7-comet-dust');assert page.locator('.tel7-comet-dust circle').count()==9;page.wait_for_timeout(420);shot('03-cometa');endfx();secret('tail-tip');effect('comet','.tel7-comet-dust');ok('comet nine particles and replay; prior effect cancelled')
  go(3);observe(4);page.wait_for_timeout(950 if not a.reduced else 30)
  for i in range(8):
   secret('s'+str(i));wait(f"tel.secrets.rosset.lit.has('s{i}')");assert page.locator('.tel-secret-fx--rosset-lit').count()==i+1
  effect('rosset');start=time.monotonic()
  if not a.reduced:
   assert page.locator('.tel-sprite').evaluate('el=>getComputedStyle(el).animationDuration')=='5s'
   measured=page.evaluate("""async()=>{const anim=tel.subAnim;const duration=anim.effect.getTiming().duration;const readings=[];for(const target of [1200,2400,3700]){await new Promise(resolve=>{const frame=()=>{if(anim.currentTime>=target||anim.playState==='finished')resolve();else requestAnimationFrame(frame)};frame()});const filter=getComputedStyle(document.querySelector('.tel-sprite')).filter;readings.push({time:anim.currentTime,brightness:Number(filter.match(/brightness\\(([^)]+)\\)/)?.[1]||1),filter})}await anim.finished;return{duration,readings,finished:anim.currentTime}}""")
   assert measured['duration']==5000 and measured['finished']==5000,measured
   hi,lo,hi2=[x['brightness'] for x in measured['readings']];assert hi>lo+.15 and hi2>lo+.15,measured
   endfx();result['metrics']['rosset_duration_ms']=measured['duration'];result['metrics']['rosset_readings']=measured['readings'];secret('s0');effect('rosset');page.wait_for_timeout(650);shot('04-rosset');endfx()
  else:
   assert page.locator('.tel-sprite').evaluate('el=>getComputedStyle(el).animationName')=='none';shot('04-rosset-static');endfx()
  assert page.locator('.tel-secret-fx--rosset-lit').count()==8;secret('s0');effect('rosset');ok('Rosset eight stars, 5-second smooth glow or reduced static, repeatable')
  go(4);assert page.locator('[data-tel7-fx]').count()==0;initial=sprite_width();observe(5)
  if not a.reduced:
   page.wait_for_timeout(1040);peak=sprite_width();opening=page.locator('.tel-opening').bounding_box()['width'];ratio=peak/initial;assert 1.75<ratio<1.94,(initial,peak,opening,ratio);assert peak/opening<.90;result['metrics'].update(jupiter_initial_px=round(initial,2),jupiter_peak_px=round(peak,2),jupiter_growth_ratio=round(ratio,3));shot('05-jupiter-gran');wait("!document.querySelector('.tel-wrap--jupiter')",4000);assert abs(sprite_width()-initial)<2
  else:
   assert sprite_width()>initial*1.25;shot('05-jupiter-static')
  assert page.locator('.tel7-moon').count()==4;assert page.locator('.tel7-jupiter-moons').evaluate('e=>Number(getComputedStyle(e).opacity)>.95');opening=page.locator('.tel-opening').bounding_box()
  for m in page.locator('.tel7-moon').all():
   b=m.bounding_box();assert b and b['width']>=8;xx=(b['x']+b['width']/2-opening['x'])/opening['width'];yy=(b['y']+b['height']/2-opening['y'])/opening['height'];assert ((xx-.5)/.4)**2+((yy-.5)/.4)**2<1,(xx,yy)
  shot('06-jupiter-llunes');ok('Jupiter growth, return, four moons inside central aperture')
  go(5);observe(6);page.wait_for_timeout(1260 if not a.reduced else 30);secret('antenna');effect('radio','.tel7-radio');assert page.locator('.tel7-radio circle').count()==3;page.wait_for_timeout(450);shot('07-nau-antena');secret('motor');effect('motor','.tel7-engine');page.wait_for_timeout(540 if not a.reduced else 60);assert page.locator('.tel7-engine').evaluate('el=>Number(getComputedStyle(el).opacity)>.1');shot('08-nau-motor');ok('ship antenna three waves, motor glow and lift (static reduced mode)')
  act('tel-castle');wait("tel.phase==='castle' && tel.castleVeilsOpen");assert page.locator('.tel-caption').inner_text()=='HAS TROBAT EL CASTELL ENTRE ELS NÚVOLS!';assert page.locator('[data-tel7-fx]').count()==0;assert page.evaluate("JSON.parse(localStorage.getItem('nostre-fase1-records')).telescope");shot('09-castell');ok('castle and progress recording, previous effect cleared')
  act('tel-replay');wait("tel.phase==='explore'&&tel.found.size===0");assert page.evaluate('tel.secrets.lluna.marked.size===0 && tel.secrets.rosset.lit.size===0');observe(1);page.wait_for_timeout(850 if not a.reduced else 30);secret('c0');go(1);go(0,'prev');assert page.locator('.tel7-crater-marked').count()==1;ok('replay resets marks, revisit retains marks in session')
  go(1);observe(2);effect('rings');act('home');wait("state.place==='map'");assert page.evaluate('!tel.subAnim && !tel.reactAnim && !tel.shiftBusy');ok('home during effect cleans animation state')
  open_tel();observe(1);go(1);observe(2);effect('rings');act('back');wait("state.place==='tower'");assert page.evaluate('!tel.subAnim && !tel.reactAnim && !tel.shiftBusy');ok('back during effect cleans animation state')
  open_tel();observe(1)
  for i in range(1,6):go(i);observe(i+1)
  act('tel-castle');wait("tel.phase==='castle'&&tel.castleVeilsOpen");ok('six discoveries and castle without optional secret taps')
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
