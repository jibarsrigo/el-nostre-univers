#!/usr/bin/env python3
"""Independent acceptance: real browser interactions, no force or game-state mutation.
HTTP mode (default) tests the original application. --offline uses the separate
in-memory host for the restricted ChatGPT environment; no network navigation.
"""
import argparse, json, os, sys, time, threading, hashlib
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
from bib_restore_inmemory import start as offline_start
P=argparse.ArgumentParser();P.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);P.add_argument('--offline',action='store_true');P.add_argument('--chromium',default=None);P.add_argument('--out',type=Path,required=True);P.add_argument('--width',type=int,default=1024);P.add_argument('--height',type=int,default=768);P.add_argument('--reduced',action='store_true');P.add_argument('--only',choices=['hub','entrem','manca','odll','exits']);args=P.parse_args();out=args.out;out.mkdir(parents=True,exist_ok=True)
results=[];pages=[];errors=[]; server=None
if not args.offline:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(args.root)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/index.html'
SYM={'L':'luna','E':'estrella','F':'flor','U':'hoja','B':'seta','_':None}
series=[('L E L E L _','E F B','E'),('F U _ U F U','L F U','F'),('B B L B _ L','U L B','B'),('_ F U E F U','F E B','E'),('U F U _ U F','B F L','F'),('_ E B E B E','B U E','B'),('L L E L _ E','E F L','L'),('F B _ F B U','L U B','U'),('E U U E U _','U E F','U'),('B _ F B L F','F B L','L'),('F F L L B _','L B F','B'),('U B E _ B E','U B E','U')]
models=[('L E L E',[(1,2)]),('F B F B',[(1,2)]),('E U B L',[(0,3)]),('E L F U B',[(0,1),(2,4)])]
def decode(s):return [SYM[x] for x in s.split()]
def check(name,fn):
 try:fn();results.append({'name':name,'ok':True});print('OK',name,flush=True)
 except Exception as e:
  results.append({'name':name,'ok':False,'error':str(e)});print('FAIL',name,repr(e),flush=True)
  try: page.screenshot(path=str(out/('FAIL-'+str(len(results))+'.png')))
  except Exception:pass

def ev(expr):return page.evaluate(expr)
def state(name):return ev('jocs.'+name)
def tap(sel):page.locator(sel).tap(timeout=10000)
def act(id):tap(f'[data-action="{id}"]')
def wait(expr,timeout=8000):page.wait_for_function(expr,timeout=timeout)
def wait_assets():
 # Wait for the actual displayed images, not merely the image file's pixel average.
 bad=ev('''async()=>{const imgs=[...document.querySelectorAll('#app img')];await Promise.all(imgs.map(el=>el.decode().catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return imgs.filter(el=>el.getBoundingClientRect().width>0&&!el.naturalWidth).map(el=>el.getAttribute('src'))}''')
 assert not bad, f'broken displayed images: {bad}'
 page.wait_for_timeout(130)
def capture(name):
 wait_assets();path=out/(name+'.png');page.screenshot(path=str(path));return path

def rendered_region(selector,name):
 # Check actual compositor pixels, and ancestors' visibility, dimensions and clipping.
 loc=page.locator(selector);loc.wait_for(state='visible',timeout=4000);info=loc.evaluate('''async el=>{await el.decode();let opacity=1;for(let p=el;p;p=p.parentElement){let s=getComputedStyle(p);opacity*=Number(s.opacity);if(s.visibility==='hidden'||s.display==='none')return{opacity:0}}let r=el.getBoundingClientRect();return{opacity,nw:el.naturalWidth,w:r.width,h:r.height,x:r.x,y:r.y}}''')
 assert info['opacity']>.8 and info['nw']>0 and info['w']>=20 and info['h']>=20, (selector,info)
 p=capture(name);im=Image.open(p).convert('RGB');x,y,w,h=[info[k] for k in ('x','y','w','h')];roi=im.crop((round(x+w*.12),round(y+h*.12),round(x+w*.88),round(y+h*.88)));st=ImageStat.Stat(roi);assert max(st.stddev)>10,(selector,'visually near-uniform',st.stddev)
 return info

def bounds(selector):return page.locator(selector).evaluate_all('els=>els.map(e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})')
def visible_controls():
 bad=page.locator('#app button:visible').evaluate_all('''els=>els.map(e=>[e.textContent,e.getBoundingClientRect()]).filter(([t,r])=>r.x< -1||r.y< -1||r.right>innerWidth+1||r.bottom>innerHeight+1).map(([t,r])=>[t,r.x,r.y,r.right,r.bottom])''');assert not bad,bad

def same_boxes(a,b,tol=1.5):assert len(a)==len(b) and max(abs(x-y) for ra,rb in zip(a,b) for x,y in zip(ra,rb))<=tol,(a,b)
def open_hub():
 place=ev('state.place')
 if place=='welcome':act('start');place='map'
 if place!='map':act('home');wait("state.place==='map'")
 tap('[data-hotspot="library"]');tap('[data-hotspot="cards"]');wait("state.place==='quinaCartaHub'")
def prep_game(key):
 open_hub();act({'entrem':'qcf-open','manca':'qcf-manca-open','odll':'odll-open'}[key]);wait_assets();visible_controls()

def hub_preps():
 open_hub();assert page.locator('.jocs-lupa-card').count()==3
 assert page.locator('.jocs-lupa-card').evaluate_all('els=>els.map(e=>e.dataset.action)')==['qcf-open','qcf-manca-open','odll-open']
 for cls in ['qcf','qcf-manca','odll']:rendered_region(f'.jocs-lupa-card-thumb--{cls} img',f'hub-{cls}')
 visible_controls();capture('01-hub')
 for k in ['entrem','manca','odll']:
  prep_game(k);rendered_region('.qcf-prep-demo-img',f'02-{k}-prep');rendered_region('.ombres-prep-friend img',f'02-{k}-rosset');act('qcf-hub');wait("state.place==='quinaCartaHub'")

def entrem():
 prep_game('entrem');act('qcf-prep-begin');wait("jocs.quinaCarta.phase==='observe'")
 for i,(model,swaps) in enumerate(models,1):
  q=state('quinaCarta');assert q['roundNum']==i and q['ordreInicial']==decode(model)
  wait_assets();visible_controls();
  if i==1:capture('03-entrem-observe')
  act('qcf-ready');wait("jocs.quinaCarta.phase==='play' && !jocs.quinaCarta.blockInput")
  expected=decode(model)
  for a,b in swaps:expected[a],expected[b]=expected[b],expected[a]
  assert state('quinaCarta')['ordreActual']==expected
  if i==1:
   # Wrong swap, then inspect reference and return; undo the wrong swap.
   tap('[data-qcf-slot="0"]');tap('[data-qcf-slot="0"]');assert state('quinaCarta')['selected'] is None
   tap('[data-qcf-slot="0"]');tap('[data-qcf-slot="3"]');wait('!jocs.quinaCarta.blockInput');assert state('quinaCarta')['showWrongHint']
   before=state('quinaCarta')['ordreActual'];act('qcf-peek');assert state('quinaCarta')['peeking'];capture('04-entrem-reference');act('qcf-peek');assert state('quinaCarta')['ordreActual']==before
   tap('[data-qcf-slot="0"]');tap('[data-qcf-slot="3"]');wait('!jocs.quinaCarta.blockInput')
  if i==4:capture('05-entrem-r4-play')
  for a,b in reversed(swaps):tap(f'[data-qcf-slot="{a}"]');tap(f'[data-qcf-slot="{b}"]');wait('!jocs.quinaCarta.blockInput')
  assert state('quinaCarta')['roundWon'];assert state('quinaCarta')['ordreActual']==decode(model);visible_controls()
  if i==4:capture('06-entrem-r4-won')
  act('qcf-another')
 assert state('quinaCarta')['roundNum']==1

def manca():
 prep_game('manca');act('qcf-manca-prep-begin');seen=[]
 for i in range(12):
  q=state('quinaCartaManca');rn=q['roundNum'];s,opts,sol=series[rn-1];assert q['slots']==decode(s) and q['options']==decode(opts) and q['solution']==SYM[sol];seen.append(rn)
  assert page.locator('[data-manca-obs]').count()==6 and page.locator('[data-qcf-manca-opt]').count()==3
  assert page.locator('button[data-manca-obs]').count()==0
  wait_assets();visible_controls()
  if i==0:capture('07-manca-play')
  wrong=q['options'].index(next(x for x in q['options'] if x!=q['solution']));good=q['options'].index(q['solution'])
  tap(f'[data-qcf-manca-opt="{wrong}"]');wait('!jocs.quinaCartaManca.blockInput');assert not state('quinaCartaManca')['roundWon'];assert state('quinaCartaManca')['slots']==q['slots'];assert state('quinaCartaManca')['solution']==q['solution']
  tap(f'[data-qcf-manca-opt="{good}"]');wait('jocs.quinaCartaManca.roundWon');assert state('quinaCartaManca')['filled'];assert page.locator('.qcf-card--gap').count()==0;assert 'MOLT BÉ' in page.locator('.qcf-ui-hint').inner_text();visible_controls()
  if i==0:capture('08-manca-win')
  act('qcf-manca-another')
 assert len(set(seen))==12 and state('quinaCartaManca')['roundNum']!=seen[-1]

def odll():
 prep_game('odll');act('odll-prep-begin')
 for rn in range(1,6):
  q=state('onDormLluna');assert q['roundNum']==rn;assert len(q['deal'])==(3 if rn==1 else 4 if rn<=3 else 5);assert len(q['goals'])==(1 if rn==1 else 2 if rn<=3 else 4)
  assert len(set(q['deal']))==len(q['deal']) and len(set(q['goals']))==len(q['goals'])
  if rn==1:assert q['deal']==decode('B L F') and q['goals']==decode('L')
  wait_assets();visible_controls();day=bounds('.odll-cards .qcf-card');
  if rn==1:capture('09-odll-day')
  act('odll-bona-nit');wait("jocs.onDormLluna.phase==='seek' && !jocs.onDormLluna.blockInput");wait_assets();night=bounds('.odll-cards .qcf-card');same_boxes(day,night)
  assert state('onDormLluna')['deal']==q['deal'];assert page.locator('.odll-cards .qcf-card:not(.revealed)').count()==len(q['deal']);visible_controls()
  goal=bounds('.odll-goal-card')[0];row=bounds('.odll-cards')[0];assert abs((goal[0]+goal[2]/2)-(row[0]+row[2]/2))<=2,(goal,row);assert goal[1]+goal[3]<=min(r[1] for r in night),(goal,night)
  if rn==1:capture('10-odll-night')
  wrong=next(i for i,s in enumerate(q['deal']) if s!=q['goals'][0]);tap(f'[data-odll-slot="{wrong}"]');assert state('onDormLluna')['peekSlot']==wrong;wait('!jocs.onDormLluna.blockInput');assert state('onDormLluna')['goalIdx']==0 and state('onDormLluna')['peekSlot'] is None
  assert not any(state('onDormLluna')['awake']);same_boxes(day,bounds('.odll-cards .qcf-card'))
  for i,g in enumerate(q['goals']):
   slot=q['deal'].index(g);tap(f'[data-odll-slot="{slot}"]');wait('!jocs.onDormLluna.blockInput');assert sum(state('onDormLluna')['awake'])==i+1;assert state('onDormLluna')['deal']==q['deal']
   if i+1<len(q['goals']):
    assert state('onDormLluna')['goalIdx']==i+1;assert page.locator('.odll-cards .odll-card--halo').count()==i+1;same_boxes(day,bounds('.odll-cards .qcf-card'))
    if rn==2 and i==0:capture('11-odll-second-goal')
  if rn>=4:
   assert state('onDormLluna')['phase']=='lastWake';assert 'DESPERTA' in page.locator('.odll-mat-hint').inner_text();visible_controls()
   if rn==4:capture('12-odll-last')
   tap(f'[data-odll-slot="{state("onDormLluna")["awake"].index(False)}"]');wait('jocs.onDormLluna.roundWon')
  assert state('onDormLluna')['phase']=='won';assert not state('onDormLluna')['isNight'];assert 'BON DIA' in page.locator('.odll-mat-hint').inner_text();assert page.locator('.odll-cards .qcf-card.revealed').count()==len(q['deal']);visible_controls()
  if rn==4:capture('13-odll-dawn')
  act('odll-another')

def exits():
 for kind in ['entrem','manca','odll']:
  for exit in ['home','back','qcf-hub']:
   prep_game(kind);act({'entrem':'qcf-prep-begin','manca':'qcf-manca-prep-begin','odll':'odll-prep-begin'}[kind]);
   if kind=='entrem':act('qcf-ready');name='quinaCarta'
   elif kind=='manca':q=state('quinaCartaManca');tap(f'[data-qcf-manca-opt="{q["options"].index(q["solution"])}"]');name='quinaCartaManca'
   else:act('odll-bona-nit');name='onDormLluna'
   act(exit);wait(f'jocs.{name}.timers.length===0');dest='map' if exit=='home' else 'quinaCartaHub';assert ev('state.place')==dest;page.wait_for_timeout(950);assert ev('state.place')==dest

try:
 with sync_playwright() as p:
  kwargs={'args':['--no-sandbox']};
  if args.chromium:kwargs['executable_path']=args.chromium
  browser=p.chromium.launch(**kwargs);ctx=browser.new_context(viewport={'width':args.width,'height':args.height},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion='reduce' if args.reduced else 'no-preference');page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  if args.offline:offline_start(page,args.root)
  else:page.goto(base,wait_until='load')
  for key,n,fn in [('hub','hub and all preps',hub_preps),('entrem','ENTREM 4 rounds + peek',entrem),('manca','QCF 12 exact rounds + wrong / correct',manca),('odll','ODLL 5 rounds + geometry + wrong / correct',odll),('exits','all 9 exits during animations',exits)]:
   if args.only is None or args.only==key:check(n,fn)
  check('no unhandled JavaScript errors',lambda: (_ for _ in ()).throw(AssertionError(errors)) if errors else None)
  missing=ev('[...__bibOffline.missing]') if args.offline else []
  browser.close()
finally:
 if server:server.shutdown()
report={'mode':'offline in-memory browser host' if args.offline else 'HTTP','viewport':[args.width,args.height],'touch':True,'reduced_motion':args.reduced,'only':args.only,'file_hashes':{p.relative_to(args.root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in [args.root/'index.html',*sorted((args.root/'js').glob('*.js')),*sorted((args.root/'css').glob('*.css')),*sorted((args.root/'data').glob('*.json')),*sorted((args.root/'imagenes').rglob('*.webp'))]},'ok':all(x['ok'] for x in results),'results':results,'page_errors':errors,'missing_outside_scope':missing if 'missing' in globals() else []};(out/'results.json').write_text(json.dumps(report,indent=2,ensure_ascii=False));print(json.dumps(report,indent=2,ensure_ascii=False));sys.exit(0 if report['ok'] else 1)
