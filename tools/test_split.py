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
    p.set_default_timeout(12000)
    p.goto(base+"index.html#finishes")
    p.wait_for_function("!document.querySelector('#finish-apply').disabled")
    def capture(which="canvas"):
        return p.evaluate("document.getElementById('finish-"+which+"').toDataURL()")
    for index in range(3):
        p.select_option("#finish-scene",str(index))
        p.wait_for_function("!document.querySelector('#finish-apply').disabled")
        assert p.is_hidden("#finish-split")
        p.click("#finish-slide")
        assert p.is_visible("#finish-divider")
        initial=capture()
        assert capture("reference")!=initial
        p.focus("#finish-divider")
        for key,value in [("Home","0"),("End","100"),("ArrowLeft","99")]:
            p.keyboard.press(key)
            assert p.input_value("#finish-divider")==value
        box=p.locator("#finish-divider").bounding_box()
        y=box['y']+box['height']/2
        p.mouse.move(box['x']+box['width']*.99,y)
        p.mouse.down()
        p.mouse.move(box['x']+box['width']*.31,y,steps=6)
        p.mouse.up()
        assert 25<int(p.input_value("#finish-divider"))<36
        assert initial==capture()
        p.click("#finish-pin")
        assert initial==capture("reference")
        p.click('[data-finish="0-'+str(index+1)+'"]')
        other=capture()
        assert other!=initial and capture("reference")==initial
        p.click("#finish-swap")
        assert capture()==initial and capture("reference")==other
        p.click("#finish-swap")
        assert capture()==other
    p.click("#finish-apply")
    assert "بترولي" in p.inner_text("#finish-summary")
    p.click("#preview-brief")
    assert p.evaluate("document.querySelector('.finish-proof').src===document.querySelector('#finish-canvas').toDataURL('image/jpeg',.88)")
    p.click("#back-brief")
    p.click(".language-toggle")
    assert p.inner_text("#finish-pin")=="Unpin"
    p.click("#finish-reset")
    assert p.is_hidden("#finish-split") and p.is_hidden("#finish-summary")
    assert not errors,errors
    print("PASS three scenes, keyboard, drag, pin, swap, request and reset")
