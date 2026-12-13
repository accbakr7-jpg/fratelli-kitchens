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
    p.set_default_timeout(12000)
    p.goto(base+'play/index.html')
    p.click('#lengths')
    p.fill('[data-length="0"]','٤٨٧')
    assert p.input_value('[data-length="2"]')=='٤٨٧'
    p.fill('[data-length="1"]','363')
    assert p.is_visible('#moveList')
    p.screenshot(path='/tmp/survey9.png')
    p.click('#applyMeasure')
    p.wait_for_function("status==='saved'")
    p.reload()
    p.wait_for_function("status==='saved'")
    assert p.evaluate('state.w===487 && state.d===363 && state.units[9].x===427')
    p.click('#lengths')
    p.fill('[data-length="0"]','320')
    assert p.is_disabled('#applyMeasure')
    p.once('dialog',lambda d:d.dismiss())
    p.click('#emptyMeasured')
    p.click('#exitMeasure')
    assert p.evaluate('state.w===487 && state.units.length===13')
    p.click('#facade')
    p.select_option('#wallPick','1')
    p.click('#editLength')
    p.fill('[data-length="1"]','394')
    p.click('#applyMeasure')
    assert '394' in p.inner_text('#wallPick option:checked')
    p.click('#undoWall')
    assert '363' in p.inner_text('#wallPick option:checked')
    p.click('#exitWall')
    p.evaluate('''()=>{const s=K.room('empty');s.poly=[[0,0],[440,0],[440,200],[240,200],[240,340],[0,340]];commit(s)}''')
    p.click('#lengths')
    p.fill('[data-length="0"]','467')
    assert p.is_disabled('#applyMeasure')
    p.click('[data-balance="2"]')
    assert p.input_value('[data-length="2"]')=='227'
    p.click('#applyMeasure')
    assert p.evaluate("state.w===467 && state.poly[3][0]===240")
    p.click('#undo')
    assert p.evaluate("state.w===440")
    for width in [320,390,768,1280]:
        p.set_viewport_size(dict(width=width,height=850))
        for _ in range(2):
            p.tap('#language')
            p.tap('#lengths')
            assert p.evaluate('survey.scrollWidth<=survey.clientWidth && document.documentElement.scrollWidth<=innerWidth')
            p.tap('#exitMeasure')
    assert not errors,errors[:3]
    print('PASS measurements, blocked resize, opposite walls, irregular edits, persistence, draft undo and bilingual mobile')
