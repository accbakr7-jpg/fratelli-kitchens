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
    p.set_viewport_size(dict(width=1200,height=900))
    p.goto(base+"play/index.html")
    p.click("#new")
    p.select_option("#layout","empty")
    p.click("#setup .red")
    p.click("#whole")
    assert p.evaluate("Walls.review(state).used===4 && K.valid(state) && audit.open")
    full=p.evaluate("state")
    p.click("#whole")
    p.click("#undo")
    assert not p.evaluate("state.units.length")
    p.click("#facade")
    p.click("#allWalls")
    p.click("#undoWall")
    assert p.locator("[data-piece]").count()==0
    p.click("#allWalls")
    p.click("#applyWall")
    p.wait_for_function("status==='saved'")
    assert p.evaluate("state")==full
    p.reload()
    p.wait_for_function("status==='saved'")
    p.click("#preview")
    p.wait_for_function("document.getElementById('walk').textContent")
    def frame():
        return p.locator("#scene").screenshot()
    for key in ['cutaway','led','frontStyle','pull','floorType','backsplash']:
        before=frame()
        if key in ['cutaway','led']:
            p.uncheck('#'+key)
        else:
            p.select_option('#'+key,index=1)
        assert frame()!=before,key
    p.select_option('#frontStyle',index=2)
    p.select_option('#pull',index=2)
    p.select_option('#backsplash',index=2)
    p.select_option('#floorType',index=2)
    p.click("#walk")
    assert p.is_disabled("#cutaway")
    p.check("#openFronts")
    p.click("#back2")
    assert p.evaluate("state")==full
    for width in [320,390,768,1024]:
        p.set_viewport_size(dict(width=width,height=800))
        for _ in range(2):
            p.tap("#language")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            p.tap("#preview")
            assert p.evaluate("tour.scrollWidth<=tour.clientWidth && scene.clientHeight>=210")
            p.tap("#back2")
    assert not errors,errors[:3]
    print("PASS both entry points, single undo, saved state, styles, lighting, cutaway, bilingual widths")
