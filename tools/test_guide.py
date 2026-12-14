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
    p.goto(base+"index.html#assistant")
    for key in ['kitchens','dressing-rooms','vanities','interiors','upvc-windows','upvc-doors']:
        p.select_option('#guide-kind',key)
        assert p.is_visible('#guide-walls')==(key=='kitchens')
        for i in range(p.locator('#guide-need option').count()):
            p.select_option('#guide-need',index=i)
            for level in ['','essential','plus','premium']:
                p.select_option('#guide-tier',level)
                p.evaluate("document.querySelector('#guide-form').requestSubmit()")
                assert p.is_visible('#guide-result') and p.inner_text('#guide-layout')
                assert p.locator('#guide-samples button').count()>=2
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.locator('#guide-samples button').first.click()
        assert p.is_visible('#sample-view')
        p.click('#sample-view .sample-close')
    p.select_option('#guide-kind','kitchens')
    p.select_option('#guide-walls','3')
    p.fill('#guide-width','200')
    p.click('#guide-form button')
    assert p.is_hidden('#guide-result')
    p.fill('#guide-depth','340')
    p.click('#guide-form button')
    assert 'مستقيم' in p.inner_text('#guide-layout')
    p.fill('#guide-width','320')
    p.click('#guide-form button')
    assert 'متواز' in p.inner_text('#guide-layout')
    p.click('#guide-use')
    assert '320' in p.inner_text('#guide-summary') and p.input_value('#fit-level')=='premium'
    p.reload()
    assert p.is_visible('#guide-summary')
    p.click('.language-toggle')
    assert 'Galley' in p.inner_text('#guide-summary')
    p.click('#guide-edit')
    assert p.input_value('#guide-width')=='320'
    p.click('#guide-use')
    p.evaluate("window.open=u=>window.mockURL=u")
    for field,value in [("name","Client"),("phone","01000000000"),("city","TestCity")]:
        p.fill("#client-"+field,value)
    p.click("#quote-form [type=submit]")
    msg=unquote(p.evaluate("mockURL"))
    assert 'Galley' in msg and '320' in msg and 'Premium' in msg and 'EGP' not in msg
    p.select_option('#project-type',index=2)
    assert p.is_hidden('#guide-summary')
    p.select_option('#project-type',index=1)
    p.click('#guide-remove')
    assert not p.is_visible('#guide-summary') and not errors,errors
    print('PASS six product groups, priorities, levels, samples, size, validation, translation and enquiry')
