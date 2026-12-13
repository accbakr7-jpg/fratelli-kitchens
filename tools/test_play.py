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
    p.set_viewport_size(dict(width=1440,height=960))
    p.goto(base+"play/index.html")
    p.wait_for_function("status!=='loading'")
    def blank():
        p.click("#new")
        p.select_option("#layout","empty")
        p.click("#setup .red")
        assert p.evaluate("state.units.length===0")
    def pos(x,y):
        return p.evaluate("([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(plan.getScreenCTM());return [q.x,q.y]}",[x,y])
    def drag(start,end):
        p.mouse.move(*start)
        p.mouse.down()
        p.mouse.move(*pos(*end),steps=8)
        p.mouse.up()
    blank()
    tile=p.locator('[data-kind=base]')
    a=tile.bounding_box()
    drag((a["x"]+20,a["y"]+20),(160,130))
    assert p.evaluate("state.units.length===1 && Math.abs(state.units[0].x-145)<2")
    drag(pos(160,130),(100,110))
    assert p.evaluate("Math.abs(state.units[0].x-85)<2")
    p.select_option("#size","50")
    p.click("#properties .dark")
    p.click("[data-color='3']")
    assert p.evaluate("state.units[0].w===50 && state.units[0].color===3")
    p.click("#copy")
    before=p.evaluate("state")
    assert len(before["units"])==2
    u=before["units"][1]
    drag(pos(u["x"]+25,u["y"]+30),(110,110))
    assert p.evaluate("state")==before and p.locator("#info.error").count()
    p.click("#undo")
    assert p.evaluate("state.units.length===1")
    p.click("#redo")
    p.wait_for_function("status==='saved'")
    p.reload()
    p.wait_for_function("status==='saved'")
    assert p.evaluate("state")==before
    blank()
    p.click("#draw")
    for x,y in [(0,0),(410,0),(410,180),(220,180),(220,310),(0,310)]:
        p.mouse.click(*pos(x,y))
    p.click("#closePoly")
    assert p.evaluate("!points && state.w===410 && state.d===310 && state.poly.length===6 && K.valid(state)")
    p.select_option("#family","9")
    a=p.locator("[data-kind=door]").bounding_box()
    drag((a["x"]+20,a["y"]+20),(300,175))
    door=p.evaluate("state.units[0]")
    assert door["id"]=="door" and door["r"]==2 and door["y"]==170,door
    p.click("#flip")
    assert p.evaluate("state.units[0].flip")
    p.click("#remove")
    p.select_option("#family","0")
    for width in [320,390,768,1024,1440]:
        p.set_viewport_size(dict(width=width,height=850))
        for _ in range(2):
            p.click("#language")
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
    p.set_viewport_size(dict(width=390,height=850))
    tile.tap()
    assert p.evaluate("state.units.length===1")
    p.tap("#rotate")
    assert p.evaluate("state.units[0].r===1")
    p.tap("#remove")
    assert p.evaluate("state.units.length===0")
    home=new()
    home.goto(base)
    for width in [320,1440]:
        home.set_viewport_size(dict(width=width,height=850))
        for _ in range(2):
            button=home.locator('.game-promo a[href="play/"]')
            box=button.bounding_box()
            assert box and box['x']>=0 and box['x']+box['width']<=width
            assert home.evaluate("typeof Kitchen==='undefined'")
            home.click(".language-toggle")
    assert not errors,errors[:3]
    print("Pointer, touch, dimensions, history, persistence, custom walls and bilingual widths passed")
    b.close()
