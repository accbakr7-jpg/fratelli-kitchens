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
    data=dict(id='a1234567-abcd-1234-abcd-123456789012',state='pending',period=1)
    attempts=[]
    def mock(r):
        req=r.request
        headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS'}
        if req.method=='OPTIONS':return r.fulfill(status=204,headers=headers)
        body=req.post_data_json
        action=body.get('action')
        status=200
        result=data.copy()
        if action=='request':
            assert body['consent'] and body['phone']=='01012345678'
            attempts.append(body['token'])
            data['preferred']=body['day']
            if len(attempts)%2:status=503
        elif action=='status':assert body['token']==attempts[-1]
        elif action in ('list','change'):
            assert req.headers['authorization']=='Bearer test2'
            if action=='list':
                result={'items':[dict(data,version=1,customer='<b>QA</b>',city='Cairo',project='Kitchen',phone='01012345678',brief='test')]}
            else:
                assert body['team']=='A' and body['version']==1
                data.update(state=body['state'],scheduled=body['scheduled'],slot=body['slot'])
        elif '/token?' in req.url:result=dict(access_token='test1',user=dict(factors=[dict(factor_type='totp',status='verified',id='abc')]))
        elif req.url.endswith('/challenge'):result=dict(id='test')
        elif req.url.endswith('/verify'):result=dict(access_token='test2')
        r.fulfill(status=status,json=result,headers=headers)
    for en in (False,True):
        p=new()
        p.route('https://*.supabase.co/**',mock)
        p.goto(base+'#visits')
        if en:p.click('.language-toggle')
        p.click('#visit-start')
        for k,v in [('name','QA'),('phone','٠١٠١٢٣٤٥٦٧٨'),('city','Cairo')]:p.fill('#client-'+k,v)
        p.fill('#visit-day',p.evaluate('cairoDay()'))
        p.select_option("#project-type",index=1)
        before=len(attempts)
        p.click('#book-visit')
        assert len(attempts)==before
        p.check('#visit-consent')
        p.click('#book-visit')
        p.click('#book-visit')
        p.wait_for_selector('#visit-code')
        assert attempts[-2]==attempts[-1]
        p.click('#visit-follow')
        p.wait_for_function("document.getElementById('visit-status').textContent.includes('A1234567')")
        assert attempts[-1] not in p.evaluate("JSON.stringify(localStorage)")
        p.close()
    p=new()
    p.route('https://*.supabase.co/**',mock)
    p.goto(base+'visits/index.html')
    p.fill('#email','qa@example.org')
    p.fill('#pass','dummy')
    p.click('#login button')
    p.fill('#otp','123456')
    p.click('#verify button')
    p.click('summary')
    assert not p.locator('summary b').count()
    p.fill('details input:not([type])','A')
    p.click('button[value=confirmed]')
    p.wait_for_selector('summary:has-text("مؤكد")')
    p.click('#exit')
    assert not p.locator('summary').count() and not errors,errors
    print("PASS bilingual booking, consent, retry, tracking and simulated MFA scheduling")
