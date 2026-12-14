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
    p.goto(base)
    urls=[]
    for slug,cover in [('windows','20'),('doors','03')]:
        link='upvc-'+slug+'.html'
        assert p.get_attribute('.product-card[href="'+link+'"] img','src')=='upvc/'+cover+'.webp'
        assert not p.locator('.concept-label').count()
        q=new()
        q.goto(base+link)
        assert q.get_attribute('.hero-photo img','src')=='upvc/'+cover+'.webp'
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if q.locator('#installations summary').count():q.click('#installations summary')
        urls.extend(q.locator('#installations img').evaluate_all('nodes=>nodes.map(n=>n.src)'))
        q.evaluate("Promise.all([...document.querySelectorAll('#installations img')].map(n=>{n.loading='eager';return n.decode()}))")
        q.close()
    assert len(urls)==len(set(urls))==50
    assert not errors,errors
    print('PASS covers, mobile product albums and 50 distinct photos')
    b.close()
