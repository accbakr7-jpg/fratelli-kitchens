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
    p.set_default_timeout(15000)
    p.goto(base+"index.html#finishes")
    p.wait_for_function("!document.querySelector('#finish-apply').disabled")
    def snap():
        return p.evaluate("document.querySelector('#finish-canvas').toDataURL('image/jpeg',.6)")
    first=snap()
    for idx,count in enumerate([7,7,3,4,4]):
        seen=set()
        for j in range(count):
            p.click(f'[data-finish="{idx}-{j}"]')
            seen.add(snap())
        assert len(seen)==count,(idx,len(seen))
    final=snap()
    p.click("#finish-compare")
    assert p.is_hidden("#finish-canvas") and p.is_visible("#finish-source")
    p.click("#finish-compare")
    assert snap()==final
    p.click("#finish-apply")
    assert p.is_visible("#finish-summary")
    assert "جوز" in p.inner_text("#finish-summary")
    p.click("#preview-brief")
    p.wait_for_function("document.querySelector('.finish-proof')?.naturalWidth===1280")
    p.click("#back-brief")
    p.select_option("#project-type",index=2)
    assert p.is_hidden("#finish-summary")
    p.select_option("#project-type",index=1)
    p.evaluate("window.open=u=>window.mockURL=u")
    for field,value in [("name","Client"),("phone","01000000000"),("city","TestCity")]:
        p.fill("#client-"+field,value)
    p.click("#quote-form [type=submit]")
    msg=unquote(p.evaluate("mockURL"))
    assert "جوز" in msg and "فضي" in msg and "EGP" not in msg,msg
    p.goto(base+"kitchens.html#finishes")
    p.wait_for_function("!document.querySelector('#finish-apply').disabled")
    assert snap()==final
    p.click('.language-toggle')
    assert "Walnut" in p.inner_text("#finish-summary")
    p.click("#finish-remove")
    assert p.is_hidden("#finish-summary")
    p.click("#finish-reset")
    assert snap()==first
    assert not errors,errors
    print('PASS 25 finishes, compare, persistence, removal, quote and print preview')
