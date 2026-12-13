"""Check structured content, brand filtering and quote integration."""
from pathlib import Path
import os
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    p = browser.new_page(reduced_motion="reduce")
    p.set_default_timeout(6000)
    p.route("https://**", lambda route: route.abort())
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    import json, re
    from xml.etree import ElementTree as ET
    urls = {n[0].text for n in ET.parse("sitemap.xml").getroot()}
    for f in Path(".").glob("*.html"):
        text = f.read_text()
        canonical = re.search('<link rel="canonical" href="([^"]+)"',text)[1]
        assert canonical in urls
        for block in re.findall('<script type="application/ld\\+json">(.*?)</script>',text,re.S):
            assert json.loads(block)["url"] == canonical
        assert text.count('<article data-brand=') == 16
    p.goto(Path("index.html").resolve().as_uri()+"#brands")
    assert p.locator(".work-links a").count()==12
    for lang,width in [("ar",390),("en",1440)]:
        p.set_viewport_size({"width":width,"height":850})
        if p.locator("html").get_attribute("lang")!=lang:
            p.click(".language-toggle")
        p.click('[data-family="0"]')
        assert p.locator("[data-brand]:visible").count()==16
        p.click('[data-family="3"]')
        p.fill("#brand-query","blum")
        assert p.locator("[data-brand]:visible").count()==1
        p.check("[data-brand]:visible input")
        p.click('[data-family="0"]')
        p.fill("#brand-query","مفصلات")
        assert p.locator("[data-brand]:visible").count()>=3
        p.click('#brands a[href="#quote"]')
        p.evaluate("window.open=u=>window.mockURL=u")
        for field,value in [("name","Client"),("phone","01000000000"),("city","TestCity")]:
            p.fill("#client-"+field,value)
        p.select_option("#project-type",index=1)
        p.click("#quote-form [type=submit]")
        assert "Blum MOVENTO" in unquote(p.evaluate("mockURL"))
        p.click("#brand-list button")
        p.click("#quote-form [type=submit]")
        assert "Blum MOVENTO" not in unquote(p.evaluate("mockURL"))
        assert not errors,errors
        print("PASS",lang)
