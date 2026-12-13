"""Run with Python, Playwright, Pillow and curl. Default checks public assets. Pass local for offline QA."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,subprocess,concurrent.futures as cf,io
from PIL import Image
local='local' in sys.argv
base='https://mmfratelli.com/'
files=['play/'+x for x in ['index.html','play.css','play.js','engine.js','tour.js','walls.js','elevation.js','portfolio.js','share.js','measure.js','survey-ui.js','templates.js','gallery.js']]+['mm-fratelli-logo-v2.webp']
def load(f):
 u=base+('play/' if f.endswith('html') else f+('?v=10' if f.startswith('play') else ''))
 data=Path(f).read_bytes() if local else subprocess.check_output(['curl','--retry','2','--max-time','32','-fsSL',u])
 assert data==Path(f).read_bytes(),u
 return u,data
with cf.ThreadPoolExecutor(8) as pool: assets=dict(pool.map(load,files))
print('source', 'local' if local else 'public, all assets verified')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 p=b.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def fetch(route):
    url=route.request.url
    if url not in assets: return route.abort()
    path=url.split('?')[0]
    route.fulfill(body=assets[url],content_type='application/javascript' if path.endswith('.js') else 'text/css' if path.endswith('.css') else 'image/webp' if path.endswith('.webp') else 'text/html; charset=utf-8')
 p.route('**/*',fetch)
 p.set_default_timeout(13000)
 p.goto(base+'play/')
 initial=p.evaluate('state')
 names=p.evaluate('Models.types.map(x=>x.id)')
 assert len(names)==18
 for name in names+['old-'+k for k in p.evaluate('Object.keys(layouts)') if k!='empty']:
    p.click('#new')
    if name.startswith('old-'):p.select_option('#layout',name)
    else:p.click('#tpl-'+name)
    assert p.evaluate("K.valid(Gallery.get()) && document.querySelector('#modelView').childElementCount>0")
    sample=p.evaluate('Gallery.get()')
    p.click('#viewModel')
    p.wait_for_function("!document.querySelector('#photo3').disabled")
    img=Image.open(io.BytesIO(p.locator('#scene').screenshot())).convert('RGB')
    assert len(img.resize((80,60)).getcolors(4800))>25
    p.click('#back2')
    assert p.evaluate('state')==initial
    p.click('#setup .red')
    assert sample==p.evaluate('state')
    if sample!=initial:p.click('#undo')
    assert initial==p.evaluate('state') and not errors,errors
    print('PASS',name,len(sample['units']))
 b.close()
