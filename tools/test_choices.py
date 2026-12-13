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
    p.goto(base+"#compare")
    p.click("#detail-view")
    assert p.locator("#material-pair.zoomed .compare-photo").count()==2
    p.click('[data-key="surface"]')
    p.click("#swap-pair")
    assert p.locator("#material-pair select").first.input_value()=="1"
    p.click("#use-pair")
    p.click("[data-item='0']")
    p.locator("#sample-view select").last.select_option("4")
    p.click(".sample-add")
    p.check('[value="Blum MOVENTO"]')
    p.goto(base+"kitchens.html")
    p.click(".language-toggle")
    assert "Granite" in p.inner_text("#material-request").title()
    assert "Italy" in p.inner_text("#sample-list")
    assert p.is_checked('[value="Blum MOVENTO"]')
    assert "(3)" in p.inner_text(".saved-panel strong")
    p.click("[data-survey]")
    assert p.is_visible("#visit-slot")
    p.fill("#visit-day","2001-01-01")
    assert p.evaluate("document.querySelector('#visit-day').validity.rangeUnderflow")
    p.fill("#visit-day","2099-01-01")
    p.select_option("#visit-stage",index=2)
    p.select_option("#visit-period",index=1)
    p.fill("#visit-time","private note")
    for field,value in [("name","TestUser"),("phone","01000000000"),("city","TestCity")]:
        p.fill("#client-"+field,value)
    p.evaluate("window.open=u=>window.mockURL=u")
    p.click("#quote-form [type=submit]")
    msg=unquote(p.evaluate("mockURL"))
    for t in ["2099-01-01","Morning","Ready for measurements","private note","Blum MOVENTO","Italy","Quartz"]:
        assert t in msg,t
    stored=p.evaluate("JSON.stringify(localStorage)")
    assert all(t not in stored for t in ["2099","private note","TestUser","TestCity","01000000000"])
    p.select_option("#intent",index=0)
    p.click("#quote-form [type=submit]")
    assert "2099" not in unquote(p.evaluate("mockURL"))
    p.go_back()
    p.reload()
    assert "(3)" in p.inner_text(".saved-panel strong")
    p.once("dialog",lambda d:d.accept())
    p.click("#clear-choices")
    p.reload()
    assert "(0)" in p.inner_text(".saved-panel strong")
    p.evaluate("localStorage.setItem('fratelli.quote.v1.comparison','{invalid')")
    p.reload()
    assert p.locator("#material-pair select").count()==2
    q=new()
    q.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})")
    q.goto(base)
    q.click("#use-pair")
    assert q.is_visible("#material-request")
    assert not errors,errors
    print("PASS")
