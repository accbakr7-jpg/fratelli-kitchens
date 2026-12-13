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
        page=b.new_page(has_touch=True,reduced_motion="reduce",viewport={"width":390,"height":850})
        page.route("**/*",route)
        page.set_default_timeout(6000)
        page.on("pageerror",lambda e:errors.append(str(e)))
        return page
    p=new()
    p.set_default_timeout(13000)
    p.goto(base+"play/index.html")
    p.wait_for_function("status!=='loading'")
    p.click("#whole")
    p.wait_for_function("status==='saved'")
    first=p.evaluate("state")
    def save_as(title):
        p.fill("#copyName",title)
        p.click("#saveCopy button")
        p.wait_for_function("document.querySelector('#copyName').value===''")
    def png(key,path):
        with p.expect_download() as event:
            p.locator(key).first.click()
        event.value.save_as(path)
        buf=Path(path).read_bytes()
        assert buf[:4]==b'\x89PNG' and len(buf)>20000
    p.click("#myPlans")
    save_as("مطبخ ١")
    png("#savedGrid .bookRow button","/tmp/plan8.png")
    p.click("#bookClose")
    p.click("#new")
    p.select_option("#layout","line")
    p.click("#setup .red")
    p.click("#preview")
    p.wait_for_function("!document.querySelector('#saveView').disabled")
    p.select_option("#finish",index=2)
    p.select_option("#frontStyle",index=1)
    png("#photo3","/tmp/shot8.png")
    p.tap("#saveView")
    save_as("مطـبخ ٢")
    p.click("#bookClose")
    p.click("#back2")
    p.reload()
    p.click('#myPlans')
    p.wait_for_selector("#savedGrid article:nth-child(3)")
    p.locator("#savedGrid input").nth(1).check()
    p.locator("#savedGrid input").nth(2).check()
    p.click("#comparePair")
    assert p.locator("#bookCompare .different").count()>2
    assert p.locator("#bookCompare img").count()==3
    p.locator("#bookCompare button").first.click()
    p.fill("#district","Test area")
    p.fill("#requestNote","private data")
    p.evaluate("window.open=(url)=>window.testURL=url")
    p.click("#sendBrief")
    from urllib.parse import parse_qs
    url=urlparse(p.evaluate("testURL"))
    assert url.netloc=="wa.me" and url.path=="/201002400999"
    msg=parse_qs(url.query)["text"][0]
    link=msg.splitlines()[-1]
    assert "private data" in msg and "private" not in link and link.startswith("https://mmfratelli.com/play/#design=")
    q=new()
    q.goto(base+"play/index.html#"+link.split("#")[1])
    q.wait_for_selector("#incoming button")
    assert q.evaluate("state.units.length===13")
    q.locator("#incoming button").first.click()
    q.wait_for_function("status==='saved'")
    assert q.evaluate("state.looks.finish===2 && state.looks.frontStyle===1")
    q.click("#preview")
    q.wait_for_function("document.querySelector('#finish').selectedIndex===2")
    q.click("#back2")
    q.goto(base+"play/index.html#design=invalid")
    q.wait_for_selector("#bookStatus.error")
    assert q.evaluate("state.looks.finish===2")
    p.click("#bookClose")
    p.locator("#savedGrid article").nth(2).locator("button").first.click()
    assert p.evaluate("state")==first
    for width in [320,390,768,1280]:
        p.set_viewport_size(dict(width=width,height=800))
        for _ in range(2):
            p.tap("#language")
            p.tap("#myPlans")
            p.wait_for_selector("#savedGrid article:nth-child(3)")
            assert p.evaluate("portfolio.scrollWidth<=portfolio.clientWidth")
            p.tap("#bookClose")
            p.tap("#quoteDesign")
            assert p.evaluate("portfolio.scrollWidth<=portfolio.clientWidth")
            p.tap("#bookClose")
    p.click("#myPlans")
    last=p.locator("#savedGrid article").nth(2)
    p.once("dialog",lambda d:d.accept("Saved version"))
    last.locator("button").nth(-2).click()
    p.wait_for_function("document.querySelector('#savedGrid article:last-child strong').textContent==='Saved version'")
    p.once("dialog",lambda d:d.dismiss())
    last.locator("button").last.click()
    assert p.locator("#savedGrid article").count()==3
    p.once("dialog",lambda d:d.accept())
    last.locator("button").last.click()
    p.wait_for_function("document.querySelectorAll('#savedGrid article').length===2")
    assert p.evaluate("state")==first
    assert not errors,errors[:3]
    print("PASS named copies, PNG files, comparison, WhatsApp draft, cross-browser import and original autosave")
