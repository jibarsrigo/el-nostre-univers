"""TEL15D-QA: no residual discovery spark during paint; stable ocular geometry.
HTTP with original art by default; optional fixture shell is for isolated local regression only.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, base64, json, traceback, sys
p=argparse.ArgumentParser();p.add_argument('url');p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1280);p.add_argument('--height',type=int,default=800);p.add_argument('--reduced',action='store_true');p.add_argument('--chromium');p.add_argument('--fixture-shell',type=Path);p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
result={'variant':'tel15d-qa','viewport':[a.width,a.height],'reduced':a.reduced,'scope':'isolated exact motor and geometric fixtures' if a.fixture_shell else 'full HTTP clone, original art','checks':[],'errors':[],'http_errors':[]}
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
  start();ring=page.locator('.tel-ring').bounding_box();observe(1)
  assert page.locator('.tel-ring').bounding_box()==ring
  # Reproduce TEL9: switch immediately after the first discovery, while its spark is active.
  if not a.reduced:
   assert page.locator('.tel-spark').evaluate("el=>el.getAnimations().some(a=>a.playState==='running')")
  def roll(i,d):
   page.evaluate(r"""() => {window.__qaRows=[];const until=performance.now()+1200;let seen=false;const f=()=>{const el=document.querySelector('.tel-opening'),r=el?.querySelector('.tel-paint-reflection');if(r){seen=true;const c=getComputedStyle(r),x=c.backgroundImage.match(/at ([\d.%-]+) /),alpha=c.backgroundImage.match(/rgba\([^)]*,\s*([\d.]+)\)/);window.__qaRows.push({x:x?parseFloat(x[1]):0,alpha:alpha?+alpha[1]:0,anim:el.getAnimations({subtree:true}).map(a=>({type:a.constructor.name,target:a.effect.target?.className,state:a.playState}))})}if((seen&&!r)||performance.now()>until){window.__qaDone=true;return;}requestAnimationFrame(f)};window.__qaDone=false;requestAnimationFrame(f)}""")
   shift(d,i)
   if not a.reduced:wait('window.__qaDone')
   rows=page.evaluate('window.__qaRows');assert page.locator('.tel-ring').bounding_box()==ring
   result.setdefault('rolls',[]).append({'direction':d,'frames':rows})
   if a.reduced:assert not rows,rows
   else:
    assert len(rows)>=4 and all(not row['anim'] for row in rows),rows
    assert max(row['alpha'] for row in rows)>.23,rows
    assert (1 if d=='next' else -1)*(rows[-1]['x']-rows[0]['x'])>70,rows
  roll(1,'next');roll(0,'prev');ok('immediate shift after discovery and reverse: no residual spark or other animation, reflection preserved')
  shift('next',1);observe(2);shift('next',2);observe(3);shift('next',3);observe(4);shift('next',4);shift('next',5);observe(5);secret('antenna');wait('tel.secrets.nau.messageReceived');shift('prev',4)
  assert page.locator('.tel-ring').bounding_box()==ring;initial=page.locator('.tel-sprite').bounding_box()['width'];opening=page.locator('.tel-opening').bounding_box()['width'];observe(6);assert 'TORNA A SA NAU!' in page.locator('.tel-caption').inner_text();assert page.locator('.tel-ring').bounding_box()==ring
  ok('sixth secret on Jupiter does not resize ocular when return-to-ship hint appears')
  if not a.reduced:
   page.wait_for_timeout(1040);peak=page.locator('.tel-sprite').bounding_box()['width'];assert 1.75<peak/initial<1.94 and peak/opening<.90,(initial,peak,opening)
   wait("!document.querySelector('.tel-wrap--jupiter')");end=page.locator('.tel-sprite').bounding_box()['width'];assert abs(end-initial)<2,(initial,end)
  else:
   peak=page.locator('.tel-sprite').bounding_box()['width'];end=peak;assert peak>initial*1.25
  result['jupiter']={'initial':initial,'peak':peak,'end':end,'opening':opening};assert page.locator('.tel7-moon').count()==4;assert page.locator('.tel7-jupiter-moons').evaluate('e=>Number(getComputedStyle(e).opacity)>.95');ok('Jupiter peak, return or reduced static, and four moons preserved')
  b=page.locator('.tel-caption').bounding_box();g=page.locator('.tel-count-group').bounding_box();stage=page.locator('.stage').bounding_box();assert all(x['y']+x['height']<=stage['y']+stage['height']-3 and x['x']>=stage['x'] and x['x']+x['width']<=stage['x']+stage['width'] for x in (b,g)),(b,g,stage);count(6);page.screenshot(path=str(a.out/'06-jupiter-return.png'))
  shift('next',5);assert page.locator('.tel-ring').bounding_box()==ring;assert 'TOCA ES MOTOR PER PARTIR!' in page.locator('.tel-caption').inner_text();count(6);page.screenshot(path=str(a.out/'06-ship.png'));ok('stable ocular, visible caption and counter, ship invitation intact')
  secret('motor');wait("tel.phase==='journey'&&tel.journeyOrigin==='ship'");assert not result['errors'] and not result['http_errors'],result;ok('ship departure intact and no errors');result['ok']=True
 except Exception:
  result['ok']=False;result['failure']=traceback.format_exc();print(result['failure'],flush=True)
  try:page.screenshot(path=str(a.out/'failure.png'))
  except Exception:pass
 finally:
  browser.close();(a.out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(0 if result.get('ok') else 1)
