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
    p.set_viewport_size(dict(width=1280,height=900))
    p.goto(base+"play/index.html")
    p.click("#new")
    p.select_option("#layout","empty")
    p.click("#setup .red")
    p.click("#facade")
    def add(kind):
        p.select_option("#kindWall",kind)
        p.click("#addWall")
    def move(left):
        p.fill("#wallFields [name=offset]",str(left))
        p.click("#wallForm .red")
    add("window")
    move(140)
    add("sink")
    assert p.input_value("#wallFields [name=offset]")==str(140+(90-60)//2)
    p.click("#cornerRight")
    assert p.is_disabled("#cornerRight")
    p.select_option("#wallPick","1")
    assert p.is_disabled("#cornerLeft")
    add("door")
    p.click("#hingeWall")
    p.click("#undoWall")
    move(0)
    assert p.locator("#wallNote.error").count()
    p.click("#undoWall")
    p.select_option("#wallPick","0")
    p.click("#autoWall")
    assert p.locator("[data-piece]").count()>3
    assert p.evaluate("state.units.length===0")
    p.click("#applyWall")
    p.wait_for_function("status==='saved'")
    saved=p.evaluate("state")
    assert saved["units"][0]["x"]==140 and saved["units"][1]["x"]==155
    p.click("#undo")
    assert p.evaluate("state.units.length===0")
    p.click("#redo")
    p.wait_for_function("status==='saved'")
    p.reload()
    p.wait_for_function("status==='saved'")
    assert p.evaluate("state")==saved
    p.click("#facade")
    p.click("#autoWall")
    p.click("#exitWall")
    assert p.evaluate("state")==saved
    p.click("#new")
    p.select_option("#layout","empty")
    p.click("#setup .red")
    p.click("#facade")
    add("four")
    def where(x,y):
        return p.evaluate('([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(document.getElementById("elevation").getScreenCTM());return [q.x,q.y]}',[x,y])
    p.mouse.move(*where(20,230))
    p.mouse.down()
    p.mouse.move(*where(150,230),steps=4)
    p.mouse.up()
    assert abs(int(p.input_value("#wallFields [name=offset]"))-130)<2
    p.click("#applyWall")
    p.click("#preview")
    p.wait_for_function("document.getElementById('walk').textContent")
    p.click("#back2")
    for width in [320,390,768,1024]:
        p.set_viewport_size(dict(width=width,height=800))
        for _ in range(2):
            p.tap("#facade")
            assert p.evaluate("wallEditor.scrollWidth<=wallEditor.clientWidth"),width
            p.select_option("#wallPick","2")
            p.tap("#autoWall")
            p.tap("#exitWall")
            p.tap("#language")
    assert not errors,errors[:3]
    print("PASS wall edit, corner reservations, drag, suggestion, cancel, persistence, 3D and mobile")
