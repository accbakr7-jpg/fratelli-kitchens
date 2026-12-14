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
    p=new()
    p.on("request",lambda r:posts.append(r.url) if r.method!="GET" or r.url.startswith("https://") and not r.url.startswith(base) else None)
    p.goto(base+'renew/index.html')
    p.set_input_files('#file','rehab-01.webp')
    p.wait_for_selector('#scene')
    assert not p.locator('#generate').count() and not posts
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
    def pixels():
        return p.evaluate('document.querySelector("#scene").toDataURL()')
    p.select_option('#pick-finish','2')
    assert pixels()!=a
    p.click('[data-mode=stone]')
    for x,y in [(30,135),(145,135),(140,160),(30,160)]:p.locator('#scene').click(position={'x':x,'y':y})
    p.click('#apply')
    stone=pixels()
    p.select_option('#pick-stone','1')
    assert pixels()!=stone
    p.click('[data-mode=pull]')
    before=pixels()
    for x in [60,100]:p.locator('#scene').click(position={'x':x,'y':70})
    p.click('#apply')
    assert pixels()!=before
    p.click('#undo')
    assert pixels()==before
    assert not posts, posts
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
    p.wait_for_selector('#slider')
    p.click('#clear')
    assert not p.is_visible('#scene')
    assert not errors,errors
    print('PASS upload, local polygon, slider, wood, worktop, handles, no uploads, export, survey, reset')
