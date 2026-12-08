"""Offline rendering of supplied web files; no URL navigation / network access.
Resource URLs and storage/fetch are adapted only in this test host, not production.
"""
from pathlib import Path
import base64, json, re, mimetypes, posixpath
ROOT=Path(__file__).resolve().parents[1]
def html_bundle(root=ROOT):
    root=Path(root)
    files={}
    for sub in ('imagenes','data','assets','fonts'):
        for f in (root/sub).rglob('*'):
            if f.is_file():
                files[f.relative_to(root).as_posix()]=[mimetypes.guess_type(f.name)[0] or 'application/octet-stream',base64.b64encode(f.read_bytes()).decode()]
    styles=[]; scripts=[]
    index=(root/'index.html').read_text(encoding='utf-8-sig')
    for rel in re.findall(r'<link[^>]+href="([^"]+)"',index):
        p=rel.split('?')[0]; styles.append([p,(root/p).read_text(encoding='utf-8-sig')])
    for rel in re.findall(r'<script[^>]+src="([^"]+)"',index):
        p=rel.split('?')[0]; scripts.append((p,(root/p).read_text(encoding='utf-8-sig')))
    boot=r'''
    (()=>{
      const files=FILES; const urls={}; const missing=new Set(); const storage=new Map();
      for(const [key,[type,b64]] of Object.entries(files)){
        const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));urls[key]=URL.createObjectURL(new Blob([bytes],{type}));
      }
      const norm=(path,base='')=>{let p=String(path).split('?')[0].split('#')[0]; const stack=[];for(const x of (base+p).split('/')){if(!x||x==='.')continue;if(x==='..')stack.pop();else stack.push(x)}return stack.join('/')};
      function resource(p,base=''){if(!p||/^(blob:|data:|#)/.test(p))return p;let key=norm(p,base);if(urls[key])return urls[key];missing.add(key);return 'data:,'}
      function css(s,base=''){return s.replace(/url\(\s*(['"]?)([^)'"\n]+)\1\s*\)/g,(_,q,p)=>`url("${resource(p,base)}")`)}
      // Only resource resolution is adapted. Actual application event handlers,
      // DOM, CSS rules, rendering and state transitions run in Chromium.
      function markup(s){return String(s).replace(/(\b(?:src|poster)\s*=\s*)(["'])(.*?)\2/gi,(_,a,q,p)=>a+q+resource(p)+q).replace(/url\(\s*(['"]?)([^)'"\n]+)\1\s*\)/g,(_,q,p)=>`url('${resource(p)}')`)}
      const ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{...ih,set(v){return ih.set.call(this,markup(v))}});
      const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...src,set(v){return src.set.call(this,resource(v))}});
      const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){if(this instanceof HTMLImageElement&&String(k).toLowerCase()==='src')v=resource(v);return sa.call(this,k,v)};
      Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(String(k),String(v)),removeItem:k=>storage.delete(k),clear:()=>storage.clear(),key:i=>[...storage.keys()][i]??null,get length(){return storage.size}}});
      window.fetch=async (p,opts={})=>{let k=norm(typeof p==='string'?p:p.url);if(!files[k]){missing.add(k);return new Response('',{status:404})}const [type,b64]=files[k];return new Response(opts.method==='HEAD'?null:Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),{status:200,headers:{'Content-Type':type}})};
      window.__bibOffline={missing,urls,storage};
      for(const [name,source] of STYLES){const style=document.createElement('style');style.dataset.source=name;style.textContent=css(source,name.slice(0,name.lastIndexOf('/')+1));document.head.append(style)}
    })();
    '''.replace('FILES',json.dumps(files)).replace('STYLES',json.dumps(styles))
    # all original scripts load in original defer order, after the body exists
    script_tags=''.join('<script>\n'+s.replace('</script','<\\/script')+'\n//# sourceURL='+p+'\n</script>' for p,s in scripts)
    return '<!doctype html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>'+boot+'</script></head><body class="welcome-open"><main id="app"></main><div class="turn-hint" role="status"><span class="turn-hint-icon" aria-hidden="true"></span><p>GIRA LA TAULETA EN HORITZONTAL</p></div><audio id="music" preload="none" playsinline></audio>'+script_tags+'</body></html>'

def start(page, root=ROOT):
    page.set_content(html_bundle(root),wait_until='load',timeout=30000)
    page.wait_for_selector('[data-action="start"]',timeout=10000)
