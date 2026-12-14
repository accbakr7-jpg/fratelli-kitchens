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
    main='a'*32
    other='b'*32
    db={}
    def mock(route):
        h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'OPTIONS,POST'}
        if route.request.method=='OPTIONS':return route.fulfill(status=204,headers=h)
        d=route.request.post_data_json
        k=d['token']
        if k not in (main,other):return route.fulfill(status=404,json={},headers=h)
        row=dict(id=k,project='Kitchen',state='confirmed',scheduled='2027-01-20',slot=1)
        saved=db.get(k,dict(revision=0))
        if d['action']=='save':
            assert 'Family' not in d['sealed'] and other not in d['sealed']
            if saved['revision']!=d['revision']:return route.fulfill(status=409,json={},headers=h)
            db[k]=result=dict(revision=d['revision']+1,sealed=d['sealed'])
        elif d['action']=='open':result=dict(request=row,**saved)
        else:result=row
        route.fulfill(json=result,headers=h)
    def login(p,code):
        p.route('https://*.supabase.co/**',mock)
        p.goto(base+'portal/index.html')
        p.fill('#code','FR-'+code.upper())
        p.click('#login button')
        p.wait_for_selector('#requests article')
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p=new()
    p.goto(base+'play/index.html')
    p.wait_for_function("status!=='loading'")
    p.click('#whole')
    p.wait_for_function("status==='saved'")
    p.click('#myPlans')
    p.fill('#copyName','Family')
    p.click('#saveCopy button')
    p.wait_for_function("document.querySelector('#copyName').value===''")
    login(p,main)
    p.click('#link >> xpath=../summary')
    p.fill('#other',other)
    p.click('#link button')
    p.wait_for_selector('#requests article:nth-child(2)')
    p.click('#import summary')
    p.click('#local button')
    p.wait_for_selector('#designs a')
    q=new()
    login(q,other)
    assert q.locator('#designs a').count()==0
    login(q,main)
    q.click('#lang')
    assert q.locator('#requests article').count()==2
    assert q.inner_text('#designs h3')=='Family'
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert main not in q.url and main not in q.evaluate('JSON.stringify(localStorage)')
    url=q.locator('#designs a').get_attribute('href')
    q.goto(base+'play/index.html'+url[url.index('#'):])
    q.wait_for_selector('#incoming')
    p.on("dialog",lambda d:d.accept())
    p.click('#requests button')
    p.wait_for_selector('#requests article:nth-child(2)',state='detached')
    p.click('#designs button')
    p.wait_for_selector('#designs a',state='detached')
    p.click('#exit')
    assert not p.locator('#requests article').count()
    assert not errors,errors
    print("PASS private links, encrypted plan, cross-context restore, designer, unlink and sign out")
