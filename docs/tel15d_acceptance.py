"""TEL15D: default paint, visible SECRETS label, ship-only progression.
HTTP with original art by default; optional fixture shell is for isolated local regression only.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, base64, json, traceback, sys
p=argparse.ArgumentParser();p.add_argument('url');p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1280);p.add_argument('--height',type=int,default=800);p.add_argument('--reduced',action='store_true');p.add_argument('--chromium');p.add_argument('--fixture-shell',type=Path);p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
result={'variant':'tel15d','viewport':[a.width,a.height],'reduced':a.reduced,'scope':'isolated exact motor and geometric fixtures' if a.fixture_shell else 'full HTTP clone, original art','checks':[],'errors':[],'http_errors':[]}
def ok(name):result['checks'].append({'name':name,'ok':True});print('OK',name,flush=True)
def wait(expr,timeout=5000):page.wait_for_function(expr,timeout=timeout)
def tap(sel):
 b=page.locator(sel).bounding_box();assert b,sel
 page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
def act(id):tap(f'[data-action="{id}"]')
def shift(d,i):act('tel-'+d);wait(f'tel.index==={i}&&!tel.shiftBusy')
def count(n):
 assert page.locator('.tel-count').inner_text()==f'{n}/6';assert page.locator('.tel-count-title').inner_text()=='SECRETS'
 g=page.locator('.tel-count-group');l=page.locator('.tel-count-title').bounding_box();b=page.locator('.tel-count').bounding_box();assert g.count()==1 and l and b
 assert l['y']+l['height']<=b['y']+.1 and abs(l['x']+l['width']/2-b['x']-b['width']/2)<2,(l,b)
 assert all(r['x']>=0 and r['y']>=0 and r['x']+r['width']<=a.width+1 and r['y']+r['height']<=a.height+1 for r in (l,b)),(l,b)
 assert page.locator('[data-action="tel-castle"],.tel-castle-cta,[data-action="tel-journey-start"]').count()==0
 assert 'MIRA ENTRE ELS NÚVOLS' not in page.locator('.tel-game').inner_text()
def observe(n):tap('.tel-sprite');wait(f'tel.found.size==={n}');count(n)
def secret(id):
 xy=page.evaluate("id=>{const b=document.querySelector('.tel-sprite').getBoundingClientRect();const z=telSecretsCfg('telescope_nau').halos.find(h=>h.id===id);return [b.x+b.width*z.x/512,b.y+b.height*z.y/512]}",id);page.touchscreen.tap(*xy)
def start():
 if not a.fixture_shell:
  if page.evaluate("state.place==='welcome'"):act('start')
  if page.evaluate("state.place!=='map'"):act('home')
  wait("state.place==='map'");tap('[data-hotspot="tower"]');wait("state.place==='tower'")
 tap('[data-hotspot="telescope"]');wait("state.place==='telescope'&&tel.phase==='prep'");act('tel-prep-begin');wait("tel.phase==='explore'&&document.querySelector('.tel-sprite')?.naturalWidth>0");count(0)
def block_old():
 page.evaluate("action('tel-castle');action('tel-journey-start');telStartJourney('castle');action('tel-journey-enter')")
 assert page.evaluate("tel.phase==='explore'")
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'] if a.chromium else [])
 page=browser.new_context(viewport={'width':a.width,'height':a.height},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce' if a.reduced else 'no-preference').new_page();page.on('pageerror',lambda e:result['errors'].append(str(e)));page.on('response',lambda r:result['http_errors'].append({'url':r.url,'status':r.status}) if r.status>=400 and '/imagenes/telescopi/' in r.url else None)
 try:
  if a.fixture_shell:
   root=a.root;doc=a.fixture_shell.read_text();assets={x.relative_to(root).as_posix():'data:image/webp;base64,'+base64.b64encode(x.read_bytes()).decode() for x in (root/'imagenes').rglob('*.webp')}
   boot=r"""const __assets=ASSETS;const __config=CONFIG;
const __src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...__src,set(v){return __src.set.call(this,__assets[v]||v)}});
const __ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{...__ih,set(v){return __ih.set.call(this,String(v).replace(/(src="|url\(')(imagenes\/[^"']+)("|'\))/g,(_,a,p,b)=>a+(__assets[p]||p)+b))}});
window.fetch=async url=>{if(!String(url).startsWith('data/telescopi.json?'))throw Error('unexpected fetch '+url);return new Response(JSON.stringify(__config),{headers:{'Content-Type':'application/json'}})};""".replace('ASSETS',json.dumps(assets)).replace('CONFIG',(root/'data/telescopi.json').read_text())
   doc=doc.replace('<link rel="stylesheet" href="css/telescopi.css">','<style>'+(root/'css/telescopi.css').read_text()+'</style>').replace('<body>','<body><script>'+boot+'</script>').replace('<script src="js/telescopi.js"></script>','<script>'+(root/'js/telescopi.js').read_text()+'</script>');page.set_content(doc)
  else:page.goto(a.url,wait_until='load')
  assert page.evaluate('telPaintShiftEnabled()');start();ok('default paint active without selector; SECRETS above 0/6; cloud CTA absent')
  block_old();shift('prev',5);count(0);secret('antenna');wait('tel.found.size===1&&tel.secrets.nau.messageReceived');count(1);secret('antenna');count(1);secret('motor');wait("document.querySelector('.tel-secrets')?.dataset.tel7Fx==='motor'");assert page.evaluate("tel.phase==='explore'");ok('antenna counts ship once, repeat does not count; early motor cannot depart')
  shift('next',0);count(1);observe(2);tap('.tel-sprite');count(2)
  for i in range(1,5):shift('next',i);count(i+1);observe(i+2)
  count(6);assert 'TORNA A SA NAU!' in page.locator('.tel-caption').inner_text();block_old();page.evaluate("telStartJourney('ship')");assert page.evaluate("tel.phase==='explore'");page.screenshot(path=str(a.out/'06-secrets-return-ship.png'));ok('each object counts once; arrows/repeats do not count; 6/6 gives return-to-ship guidance and no alternate departure')
  shift('next',5);count(6);assert 'TOCA ES MOTOR PER PARTIR!' in page.locator('.tel-caption').inner_text();page.screenshot(path=str(a.out/'06-secrets-ready-ship.png'));secret('motor');wait("tel.phase==='journey'&&tel.journeyOrigin==='ship'&&tel.journeyStep===0");assert page.locator('.tel10-launch-ship').count()==1;page.wait_for_timeout(500);assert page.evaluate('tel.journeyStep')==0;ok('only motor with six secrets and radio starts manual ship journey')
  act('tel-journey-next-0');wait('tel.journeyStep===1');page.wait_for_timeout(450);act('tel-journey-next-1');wait('tel.journeyStep===2');assert page.locator('.tel9-journey-castle').count()==1;page.locator('.tel-porta-hit').wait_for(state='visible');assert page.locator('.tel-porta-caption').evaluate("el=>el.tagName==='P'&&!el.dataset.action");assert page.locator('[data-action=\"tel-journey-enter\"]').count()==1;act('back');wait('tel.journeyStep===1');act('back');wait('tel.journeyStep===0');act('back');wait("tel.phase==='explore'&&tel.index===5");count(6);assert page.evaluate('tel.secrets.nau.messageReceived');ok('three manual journey scenes and return preserve ship message and six secrets')
  if a.fixture_shell:assert page.evaluate('records')==1
  else:assert page.evaluate("JSON.parse(localStorage.getItem('nostre-fase1-records')).telescope")
  secret('motor');wait("tel.phase==='journey'");act('back');wait("tel.phase==='explore'");assert page.evaluate('tel.castleRecorded');
  if a.fixture_shell:assert page.evaluate('records')==1
  ok('completion is recorded once per session on departure')
  act('home');start();assert not page.evaluate('tel.secrets.nau.messageReceived');count(0);ok('fresh session resets discoveries and radio without changing stored completion contract')
  assert not result['errors'] and not result['http_errors'],result;ok('no unexpected JavaScript errors or missing telescope assets');result['ok']=True
 except Exception:
  result['ok']=False;result['failure']=traceback.format_exc();print(result['failure'],flush=True)
  try:page.screenshot(path=str(a.out/'failure.png'))
  except Exception:pass
 finally:
  browser.close();(a.out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(0 if result.get('ok') else 1)
