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
    p.set_default_timeout(15000)
    p.set_viewport_size(dict(width=1280,height=900))
    p.goto(base+"play/index.html")
    before=p.evaluate("state")
    p.click("#new")
    assert p.locator(".layoutGrid [data-template]").count()==18
    p.click("#tpl-g")
    p.click("#mirrorModel")
    p.click("#turnModel")
    p.select_option("#cabinetMode","4")
    sample=p.evaluate("Gallery.get()")
    assert any(u["z"]==220 for u in sample["units"])
    p.click("#viewModel")
    p.wait_for_function("!document.querySelector('#photo3').disabled")
    assert p.is_hidden("#saveView")
    p.click("#back2")
    assert before==p.evaluate("state")
    p.click("#setup .red")
    assert sample==p.evaluate("state")
    p.click("#undo")
    assert before==p.evaluate("state")
    p.click("#new")
    p.select_option("#layout","old-u")
    assert p.evaluate("Gallery.get()")==p.evaluate("K.room('u')")
    p.select_option("#layout","line")
    p.select_option("#shapeSource","1")
    assert p.evaluate("Gallery.get().w===state.w")
    p.click("#abort")
    for width in [320,390,768,1024]:
        p.set_viewport_size(dict(width=width,height=800))
        for lang in range(2):
            p.tap("#language")
            p.tap("#new")
            p.tap("#tpl-g")
            assert p.evaluate("popup.scrollWidth<=popup.clientWidth && document.documentElement.scrollWidth<=innerWidth"),(width,lang)
            p.tap("#abort")
    assert not errors,errors
    print("PASS layouts, preview, apply, undo, classic, bilingual responsive controls")
