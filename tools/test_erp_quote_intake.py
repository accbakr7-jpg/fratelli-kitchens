"""Actual MM FRATELLI pages; fake origin, no outbound requests or real leads."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect
import json
import os

BASE="https://fratelli.test/"
REF="FR-"+"A"*32
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    try:
        for target,language in [("index.html","ar"),("work-madinaty.html","en")]:
            page=browser.new_page(viewport={"width":390,"height":900},reduced_motion="reduce")
            page.set_default_timeout(10000)
            out=[]; errors=[]; requests=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            def route(r):
                u=urlparse(r.request.url)
                if not r.request.url.startswith(BASE):
                    # The website has existing analytics/fonts, but no booking/lead calls are allowed.
                    if "supabase.co/functions" in r.request.url or "wa.me" in r.request.url:out.append(r.request.url)
                    return r.abort()
                if u.path=="/api/website/lead":
                    payload=r.request.post_data_json;requests.append(payload)
                    if len(requests)==1:return r.fulfill(status=503,content_type="application/json",body='{"error":"not_confirmed"}')
                    return r.fulfill(status=200,content_type="application/json",body=json.dumps({"reference":REF,"replayed":True}))
                p=Path(u.path.lstrip("/") or "index.html")
                if p.is_file() and ".." not in p.parts:
                    return r.fulfill(path=str(p),**({"content_type":"text/javascript"} if p.suffix==".mjs" else {}))
                return r.abort()
            page.route("**/*",route)
            page.goto(BASE+target+"?erpLeadQA=1")
            if page.locator("html").get_attribute("lang")!=language:page.locator(".language-toggle").click()
            expect(page.locator("#erp-lead-box")).to_be_visible()
            for field,value in [("name","QA Client"),("phone","01000000000"),("city","QA City")]:page.fill("#client-"+field,value)
            page.select_option("#project-type",index=1)
            page.locator("#project-details").fill("QA request only")
            page.locator("#erp-lead-save").click();assert not requests
            page.locator("#erp-lead-consent").check()
            page.locator("#erp-lead-save").click()
            expect(page.locator("#erp-lead-status")).to_contain_text("لم يتم تأكيد" if language=="ar" else "not confirmed")
            page.locator(".language-toggle").click()
            page.locator("#erp-lead-save").click()
            expect(page.locator("#erp-lead-status")).to_contain_text(REF)
            assert requests[0]==requests[1]
            assert requests[0]["intent"]=="price" and requests[0]["category"]=="kitchens"
            if target.startswith("work-"):assert requests[0]["sourcePath"]=="/"+target and target in requests[0]["details"]
            href=page.locator("#erp-lead-whatsapp").get_attribute("href")
            assert urlparse(href).netloc=="wa.me" and REF in parse_qs(urlparse(href).query)["text"][0]
            expect(page.locator("#erp-lead-save")).to_be_disabled()
            for width in (360,390,1440):
                page.set_viewport_size({"width":width,"height":900});assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.select_option("#intent",value="visit")
            expect(page.locator("#erp-lead-box")).to_be_hidden()
            expect(page.locator("#book-visit")).to_be_visible()
            # Original direct WhatsApp still opens only a prefilled draft; stub it, do not send.
            page.evaluate("window.open=u=>window.mockURL=u")
            page.locator("#quote-form [type=submit]").click()
            assert urlparse(page.evaluate("window.mockURL")).netloc=="wa.me"
            assert len(requests)==2 and not out and not errors, (target,out,errors)
            page.close()
        print("PASS actual homepage and standalone project: consent, fixed retry key across languages, exact source, booking separation, WhatsApp, mobile")
    finally:browser.close()
