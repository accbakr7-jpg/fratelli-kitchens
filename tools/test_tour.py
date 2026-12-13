"""Exercise the actual GPU view and verify isolation from persisted plans."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    p=b.new_page(viewport=dict(width=1280,height=850),has_touch=True,reduced_motion="reduce")
    p.set_default_timeout(9000)
    base="https://fratelli.test/"
    errors=[]
    requests=[]
    def route(r):
        path=Path(urlparse(r.request.url).path.lstrip('/'))
        requests.append(path.name)
        if r.request.url.startswith(base) and path.is_file() and ".." not in path.parts:
            r.fulfill(path=str(path))
        else:
            r.abort()
    p.route("**/*",route)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(base+"play/index.html")
    p.wait_for_function("status!=='loading'")
    assert "tour.js" not in requests
    p.click("#shuffle")
    p.wait_for_function("status==='saved'")
    original=p.evaluate("state")
    def enter():
        p.tap("#preview")
        p.wait_for_function("document.querySelector('#walk').textContent && document.querySelector('#tour').open")
        assert p.evaluate("document.querySelector('#scene').getContext('webgl').getError()===0")
    def shot():
        return p.locator("#scene").screenshot()
    enter()
    first=shot()
    assert len(first)>15000
    p.mouse.move(500,300)
    p.mouse.down()
    p.mouse.move(650,350,steps=3)
    p.mouse.up()
    assert shot()!=first
    p.click("#reset3")
    for key in ["finish","light","stone"]:
        before=shot()
        p.select_option("#"+key,index=1)
        assert shot()!=before,key
    before=shot()
    p.check("#openFronts")
    assert shot()!=before
    p.click("#walk")
    inside=shot()
    p.tap("#near")
    assert shot()!=inside
    p.keyboard.press("Delete")
    p.keyboard.press("Escape")
    assert p.evaluate("state")==original
    p.click("#language")
    for width in [320,390,768,1024]:
        p.set_viewport_size(dict(width=width,height=820))
        enter()
        assert p.inner_text("#walk")=="Walk inside"
        assert p.evaluate("tour.scrollWidth<=tour.clientWidth && scene.clientHeight>=210 && !openFronts.checked")
        p.tap("#back2")
    p.reload()
    p.wait_for_function("status==='saved'")
    assert p.evaluate("state")==original
    for layout in ["empty","u","parallel","open","line","l"]:
        p.click("#new")
        p.select_option("#layout",layout)
        p.click("#setup .red")
        enter()
        assert len(shot())>4500
        p.click("#back2")
    assert not errors,errors[:3]
    p.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    p.reload()
    p.click("#preview")
    p.wait_for_function("document.getElementById('hint').innerText.includes('WebGL')")
    p.click("#back2")
    assert p.is_visible("#plan") and not errors
    print("PASS 3D, camera, materials, lights, layouts, mobile, persistence and WebGL fallback")
