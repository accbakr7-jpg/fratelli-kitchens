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
    p=new()
    p.goto(base+'upvc/index.html')
    assert p.locator("article").count()==10 and p.locator("article img").count()==50
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.evaluate("Promise.all([...document.querySelectorAll('article img')].map(x=>{x.loading='eager';return x.decode()}))")
    p.click("article button")
    assert p.url.endswith('#UPVC-04')
    p.click('#save')
    p.click('#next')
    assert p.url.endswith('#UPVC-06')
    p.click('#close')
    p.click('nav button:last-child')
    assert p.locator('article img').count()==1
    p.click('#lang')
    p.click('article button')
    p.click('#visit')
    p.wait_for_selector("#visit-day")
    p.wait_for_load_state("networkidle")
    assert 'UPVC-04' in p.evaluate('collectBrief().details')
    assert p.is_visible('#visit-day')
    p.goto(base+'upvc/index.html#UPVC-49')
    p.click('#visit')
    p.wait_for_selector("#visit-day")
    p.wait_for_load_state("networkidle")
    assert 'upvc-doors' in p.url and 'UPVC-49' in p.evaluate('collectBrief().details')
    assert not errors,errors
    b.close()
    print("PASS 50 images, collections, links, filter, favourites, window and door visits")
