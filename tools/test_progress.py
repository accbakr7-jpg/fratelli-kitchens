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
    days=[]
    version=0
    row=dict(id='a1234567-abcd-1234-abcd-123456789012',state='completed',project='Kitchen',preferred='2026-10-01',scheduled='2026-10-03',slot=1,period=1)
    def mock(r):
        global version
        req=r.request
        h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'}
        if req.method=='OPTIONS':return r.fulfill(status=204,headers=h)
        data=req.post_data_json
        action=data.get('action')
        result={}
        if action=='open':result=dict(request=dict(row,progress=dict(dates=days,estimated=None)),revision=0)
        elif action=='list':
            result={'items':[dict(row,phone='0000000000',customer='QA',brief='private',team='internal',note='private',city='Cairo',progress=dict(dates=days,revision=version,estimated=None))]}
        elif action=='progress':
            assert req.headers['authorization']=='Bearer test2'
            assert data['revision']==version and data['id']==row['id']
            assert abs(data['stage']-len(days))==1
            days[:]=['2026-10-05']*data['stage']
            version+=1
            result=dict(revision=version)
        elif '/token?' in req.url:result=dict(access_token='test1',user=dict(factors=[dict(factor_type='totp',status='verified',id='abc')]))
        elif req.url.endswith('/challenge'):result=dict(id='test')
        elif req.url.endswith('/verify'):result=dict(access_token='test2')
        r.fulfill(json=result,headers=h)
    p=new()
    q=new()
    for tab in (p,q):tab.route('https://*.supabase.co/**',mock)
    p.on('dialog',lambda dialog:dialog.accept())
    p.goto(base+'visits/index.html')
    p.fill('#email','qa@example.org')
    p.fill('#pass','dummy')
    p.click('#login button')
    p.fill('#otp','123456')
    p.click('#verify button')
    q.goto(base+'portal/index.html')
    q.fill('#code','a'*32)
    q.click('#login button')
    q.wait_for_selector('#requests article')
    assert not q.locator('.timeline').count()
    for i in [1,2,3,4,5,6,5]:
        p.click('summary')
        p.locator('.production button').first.click()
        p.wait_for_selector('details:not([open])')
        assert len(days)==i
        q.click('#refresh')
        q.wait_for_function("n=>document.querySelectorAll('.timeline .recorded').length===n",arg=i)
        assert 'private' not in q.inner_text('body')
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if i==6:
            q.click('#lang')
            assert 'Actual handover' in q.inner_text('.timeline')
            assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.select_option('#phase','6')
    assert not p.locator('summary').count()
    assert not errors,errors
    print("PASS stages 1–6, correction, filter, Arabic and English")
