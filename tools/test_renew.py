"""Local same-origin regression tests. No network or real messages."""
from pathlib import Path
from urllib.parse import urlparse, unquote
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    base="https://fratelli.test/"
    def route(r):
        path=Path(urlparse(r.request.url).path.lstrip('/') or "index.html")
        if r.request.url.startswith(base) and path.is_file() and ".." not in path.parts:
            r.fulfill(path=str(path))
        else:
            r.abort()
    errors=[]
    def new():
        page=b.new_page(reduced_motion="reduce",viewport={"width":390,"height":850})
        page.route("**/*",route)
        page.set_default_timeout(6000)
        page.on("pageerror",lambda e:errors.append(str(e)))
        return page
    import base64
    posts=[]
    def stub(r):
        h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'OPTIONS,GET,POST'}
        if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
        if r.request.method=='GET':return r.fulfill(headers=h,json={'ready':True})
        body=r.request.post_data_json
        assert set(body)=={'image','consent','code'} and body['consent'] and body['image'].startswith('/9j/')
        posts.append(body['code'])
        r.fulfill(headers=h,json={'image':body['image']})
    p=new()
    p.route("https://*.supabase.co/**",stub)
    p.goto(base+'renew/index.html')
    p.set_input_files('#file','rehab-01.webp')
    p.wait_for_selector('#scene')
    assert p.is_disabled('#generate') and not posts
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.select_option('#pick-style','2')
    p.click('#palette button:nth-child(4)')
    for x,y in [(30,40),(145,40),(140,120),(30,120)]:p.locator('#scene').click(position={'x':x,'y':y})
    p.click('#apply')
    p.wait_for_selector('#slider')
    p.fill('#slider','0')
    a=p.evaluate('document.querySelector("#scene").toDataURL()')
    p.fill('#slider','100')
    assert a!=p.evaluate('document.querySelector("#scene").toDataURL()')
    assert not posts
    p.click('#lang')
    p.check('#consent')
    p.click('#generate')
    p.locator("#notice").filter(has_text="Drag").wait_for()
    assert len(posts)==1 and not p.is_checked('#consent')
    with p.expect_download() as d:p.click('#download')
    assert d.value.suggested_filename.endswith('.jpg')
    p.click('#visit')
    p.wait_for_selector('#renew-summary')
    assert p.evaluate("document.getElementById('intent').selectedIndex===1")
    details=p.evaluate('collectBrief().details')
    assert 'Neoclassical' in details and 'Midnight blue' in details and 'base64' not in details,details
    p.click('#renew-summary button')
    assert 'Neoclassical' not in p.evaluate('collectBrief().details')
    p.goto(base+'renew/index.html')
    p.click('#demo')
    p.wait_for_selector('#scene')
    p.click('#clear')
    assert not p.is_visible('#scene')
    assert not errors,errors
    print('PASS upload, local polygon, slider, consent, mock generation, export, survey, reset')
