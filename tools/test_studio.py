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
    p.goto(base+"#designer")
    assert p.is_disabled(".studio-main")
    for i in [0,1,2]:
        p.locator(".studio-grid button").nth(i).click()
        p.click(".studio-main")
    p.click(".studio-main")
    assert "جوز" in p.inner_text("#design-summary")
    p.click("[data-item='0']")
    p.click("#like-sample")
    p.keyboard.press("Escape")
    p.click("[data-project='madinaty']")
    p.click("#save-work")
    p.click(".dialog-close")
    p.goto(base+"kitchens.html#designer")
    p.click(".language-toggle")
    p.click("#favourites summary")
    assert p.locator("#fav-grid button").count()==2
    assert "Walnut" in p.inner_text("#design-summary")
    p.click("[data-fav-sample]")
    p.click(".sample-add")
    for field,value in [("name","Test Client"),("phone","01000000000"),("city","Cairo")]:
        p.fill("#client-"+field,value)
    p.fill("#project-details","<b>Test note</b>")
    p.click("#preview-brief")
    assert not p.locator("#brief-paper b").count()
    for phrase in ["Walnut","HPL","Cairo","Test note"]:
        assert phrase in p.inner_text("#brief-paper")
    assert "Madinaty" not in p.inner_text("#brief-paper")
    assert not "Cairo" in p.evaluate("JSON.stringify(localStorage)")
    p.emulate_media(media="print")
    assert not p.is_visible("main")
    assert p.is_visible("#brief-paper")
    assert len(p.pdf(format="A4"))>5000
    p.emulate_media(media="screen")
    p.click("#back-brief")
    p.evaluate("window.open=u=>window.mockURL=u")
    p.click("#quote-form [type=submit]")
    msg=unquote(p.evaluate("mockURL"))
    assert all(t in msg for t in ["Walnut","Test Client","HPL","Cairo","Test note"])
    p.select_option("#project-type",index=2)
    assert not p.is_visible("#design-summary")
    p.goto(base+"upvc-doors.html")
    p.click(".studio-actions button:first-child")
    assert p.locator(".studio-grid button[aria-pressed=true]").inner_text()=="UPVC doors"
    p.click(".studio-main")
    assert p.locator(".studio-grid button").count()==2
    assert not errors, errors
    print("PASS")
