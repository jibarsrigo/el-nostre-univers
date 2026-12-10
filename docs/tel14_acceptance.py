"""TEL14 regression updated for TEL15D: full site + original artwork, real touch coordinates.
Usage: python docs/tel14_acceptance.py http://127.0.0.1:8006/ --out /path/to/evidence
Add --reduced for reduced motion. Requires Playwright Chromium.
This test does not alter production files or storage outside its fresh browser context.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, json, traceback, sys
p=argparse.ArgumentParser();p.add_argument('url');p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1280);p.add_argument('--height',type=int,default=800);p.add_argument('--reduced',action='store_true');p.add_argument('--chromium',default=None);a=p.parse_args()
variant='tel14-http';mode='reduced' if a.reduced else 'normal';size=(a.width,a.height)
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
def secret_pos(name):
 # Target the illustrated coordinates, not the transparent DOM button.
 pos=page.evaluate("id=>{const b=document.querySelector('.tel-sprite').getBoundingClientRect();const z=telSecretsCfg('telescope_nau').halos.find(h=>h.id===id);return [b.x+b.width*z.x/512,b.y+b.height*z.y/512]}",name)
 page.touchscreen.tap(*pos)
def start():
 if page.evaluate("state.place==='welcome'"):act('start')
 if page.evaluate("state.place!=='map'"):act('home')
 wait("state.place==='map'");page.locator('[data-hotspot="tower"]').tap();wait("state.place==='tower'");page.locator('[data-hotspot="telescope"]').tap();wait("state.place==='telescope'&&tel.phase==='prep'");act('tel-prep-begin');wait("tel.phase==='explore'&&document.querySelector('.tel-sprite')?.naturalWidth>0");assert page.locator('.tel-count').inner_text()=='0/6'
def reset():act('home');wait("state.place==='map'");start()
def caption():return page.locator('.tel-caption').inner_text()
def ship_msg(ready):
 c=caption();assert 'HEM TROBAT UNA COSA MOLT ESPECIAL!' in c,c;assert ('TOCA ES MOTOR PER PARTIR!' in c)==ready,c;assert 'CASTELL' not in c,c
 assert page.locator('.tel-secret-fx--nau-antenna-hint').count()==0

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox'] if a.chromium else [])
 context=browser.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce' if mode=='reduced' else 'no-preference')
 page=context.new_page();page.on('pageerror',lambda e:result['errors'].append(str(e)))
 page.on('response',lambda r:result['http_errors'].append({'url':r.url,'status':r.status}) if r.status>=400 and '/imagenes/telescopi/' in r.url else None)
 try:
  page.goto(a.url,wait_until='load');start();shift('prev',5)
  assert 'HEM REBUT UN MISSATGE!' in caption();assert page.evaluate('tel.found.size')==0
  assert page.locator('[data-action="tel-secret--antenna"]').count()==1,'antenna invite has no interactive target'
  assert page.locator('[data-action="tel-secret--motor"]').count()==0
  secret_pos('antenna');wait('tel.found.size===1&&tel.secrets.nau.messageReceived');fx('radio');ship_msg(False);assert page.locator('.tel-count').inner_text()=='1/6';ok('one real-coordinate touch before observing receives message and counts exactly once');page.screenshot(path=str(out/'01-early-message.png'))
  secret_pos('motor');fx('motor');assert page.evaluate("tel.phase==='explore'&&tel.found.size===1");ok('early motor retains ordinary effect, cannot start trip')
  secret_pos('antenna');fx('radio');assert page.evaluate('tel.found.size')==1;ship_msg(False);ok('repeated antenna plays radio without duplicate discovery')
  shift('next',0);observe(2);shift('next',1);observe(3);shift('next',2);observe(4);shift('next',3);observe(5);shift('next',4);observe(6);shift('next',5);ship_msg(True);ok('message persists through other discoveries; 6/6 exact copy and motor invitation')
  secret_pos('motor');wait("tel.phase==='journey'&&tel.journeyStep===0&&tel.journeyOrigin==='ship'");page.wait_for_timeout(500);assert page.evaluate('tel.journeyStep')==0;act('back');wait("tel.phase==='explore'&&tel.index===5");ship_msg(True);ok('engine starts manual journey, back retains received message')
  reset();assert not page.evaluate('tel.secrets.nau.messageReceived');observe(1);shift('next',1);observe(2);shift('next',2);observe(3);shift('next',3);observe(4);shift('next',4);observe(5);shift('next',5);assert page.evaluate('tel.found.size')==5
  secret_pos('antenna');wait('tel.found.size===6&&tel.secrets.nau.messageReceived');fx('radio');ship_msg(True);assert page.locator('.tel-count').inner_text()=='6/6';assert page.locator('[data-action="tel-castle"]').count()==0;ok('first antenna as sixth discovery counts once; ship is sole departure path');page.screenshot(path=str(out/'02-ready-message.png'))
  reset();shift('prev',5);body=page.locator('.tel-sprite').bounding_box();page.touchscreen.tap(body['x']+body['width']*.55,body['y']+body['height']*.72);wait('tel.found.size===1');assert 'HEM REBUT UN MISSATGE!' in caption(),caption();secret_pos('motor');fx('motor');assert not page.evaluate('tel.secrets.nau.messageReceived');shift('next',0);observe(2);shift('next',1);observe(3);shift('next',2);observe(4);shift('next',3);observe(5);shift('next',4);observe(6);shift('next',5);secret_pos('motor');fx('motor');assert page.evaluate("tel.phase==='explore'&&!tel.secrets.nau.messageReceived&&tel.found.size===6");ok('motor blocked from travel even at 6/6 without message')
  assert page.locator('[data-action="tel-castle"]').count()==0;page.evaluate("action('tel-castle');action('tel-journey-start');telStartJourney('castle');telStartJourney('ship')");assert page.evaluate("tel.phase==='explore'&&!tel.secrets.nau.messageReceived");secret_pos('antenna');fx('radio');ship_msg(True);secret_pos('motor');wait("tel.phase==='journey'&&tel.journeyOrigin==='ship'");ok('cloud path rejected; antenna and six discoveries required for motor departure')
  reset();shift('next',1);shift('next',2);observe(1);fx('comet');assert page.locator('.tel7-comet-dust circle').count()==9
  if mode=='normal':
   # Sample CSS animation at known times using the browser's real animation engine.
   # Deterministic seeking is for measurement only; live natural completion tested separately.
   samples=page.evaluate('''()=>{const el=document.querySelector('.tel-object-wrap');const a=el.getAnimations().find(x=>x.animationName==='tel-react-cometa');const dust=document.querySelector('.tel7-comet-dust');const da=dust.getAnimations().find(x=>x.animationName==='tel14-comet-dust-flight');a.pause();da?.pause();return [0,125,250,275,300,500,700,1400,2400,3700,4050,4200,4225,4250,4400,4600,4850,5000].map(t=>{a.currentTime=t;if(da)da.currentTime=t;const s=getComputedStyle(el),b=el.getBoundingClientRect(),o=document.querySelector('.tel-opening').getBoundingClientRect();return {t,opacity:+s.opacity,x:(b.x+b.width/2-o.x-o.width/2)/b.width,y:(b.y+b.height/2-o.y-o.height/2)/b.height,dust:+getComputedStyle(dust).opacity}})}''')
   result['samples']=samples; print('SAMPLES',json.dumps(samples),flush=True)
   z={s['t']:s for s in samples};assert abs(z[0]['x'])<.002 and z[0]['opacity']==1;assert 0<z[125]['opacity']<1 and z[250]['opacity']<.01
   visible=[s for s in samples if 300<=s['t']<=4200 and s['opacity']>.05];assert all(a['x']>=b['x']-.005 and a['y']<=b['y']+.005 for a,b in zip(visible,visible[1:]));assert z[700]['x']>.3 and z[3700]['x']<-.4
   assert z[4225]['opacity']==0 and abs(z[4250]['x'])<.002;assert 0<z[4400]['opacity']<z[4600]['opacity']<z[4850]['opacity']<1 and z[5000]['opacity']==1;assert z[4400]['dust']==0
   ok('browser CSS: visible flight monotonic, invisible reset, graded return fade, dust hidden during return')
   shift('next',3);shift('prev',2);act('tel-observe');fx('comet');page.wait_for_timeout(4700);assert page.evaluate("Number(getComputedStyle(document.querySelector('.tel-object-wrap')).opacity)>.3");wait("!document.querySelector('.tel-wrap--react')&&!document.querySelector('[data-tel7-fx]')",1500);assert page.evaluate("Number(getComputedStyle(document.querySelector('.tel-object-wrap')).opacity)===1");ok('natural 5s completion restores full opacity and cleans effects')
  else:
   assert page.locator('.tel-object-wrap').evaluate("el=>getComputedStyle(el).animationName==='none'");assert page.locator('.tel7-comet-dust circle').first.evaluate("el=>Number(getComputedStyle(el).opacity)>.5");ok('reduced motion: stationary comet and static visible dust')
  act('tel-observe');fx('comet');shift('next',3);assert page.locator('[data-tel7-fx]').count()==0;assert page.evaluate('!tel.reactAnim&&!tel.subAnim');ok('change view cancels in-flight reaction and particles')
  assert not result['errors'] and not result['http_errors'],result;ok('no uncaught JavaScript errors or missing telescope assets')
  result['ok']=True
 except Exception as e:
  result['ok']=False;result['failure']=traceback.format_exc();page.screenshot(path=str(out/f'{variant}-{mode}-{size[0]}-failure.png'));print('FAIL',traceback.format_exc(),flush=True)
 finally:
  browser.close();(out/f'{variant}-{mode}-{size[0]}.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(0 if result.get('ok') else 1)
