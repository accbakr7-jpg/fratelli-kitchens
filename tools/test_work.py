"""Exercise standalone project pages, estimate opt-in and visit requests."""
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
    pages = sorted(Path(".").glob("work-*.html"))
    assert len(pages) == 12
    count = 0
    for path in pages:
        p.goto(path.resolve().as_uri())
        assert p.evaluate("Array.from(document.querySelectorAll('[data-gallery-index] img'),i=>i.getAttribute('src')).join()===projects[root.dataset.work].images.join()")
        count += p.locator("[data-gallery-index]").count()
        for lang in ["ar","en"]:
            if p.locator("html").get_attribute("lang") != lang:
                p.click(".language-toggle")
            for width in [1920,1440,1101,1024,821,768,390,320]:
                p.set_viewport_size({"width":width,"height":850})
                p.evaluate("async()=>{window.scrollTo(0,0);await document.fonts.ready;await new Promise(requestAnimationFrame)}")
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('.site-header').getBoundingClientRect().bottom<=document.querySelector('.hero-copy .eyebrow').getBoundingClientRect().top"), (path,width,lang)
        p.locator("[data-gallery-index]").last.click()
        p.wait_for_function("document.querySelector('#dialog-image').naturalWidth>0")
        assert not p.is_visible("#work-page")
        p.click("#dialog-cta")
        assert p.input_value("#project-details")
        assert not errors,errors
        print("PASS",path)
    assert count == 49
    for lang in ["ar","en"]:
        p.goto(Path("work-madinaty.html").resolve().as_uri())
        if p.locator("html").get_attribute("lang") != lang:
            p.click(".language-toggle")
        p.evaluate("window.open=u=>window.mockURL=u")
        for field,value in [("name","Client"),("phone","01000000000"),("city","TestCity")]:
            p.fill("#client-"+field,value)
        p.select_option("#project-type",index=1)
        p.select_option("#intent",index=1)
        p.fill("#visit-time","Friday 17")
        p.click("#estimate summary")
        p.fill("#amount","2.5")
        p.fill("#rate","3000.50")
        assert "7,501.25" in p.inner_text("#total")
        p.check("#attach-cost")
        p.click("#quote-form [type=submit]")
        msg=unquote(p.evaluate("mockURL"))
        assert all(x in msg for x in ["Friday 17","7,501.25","work-madinaty.html"])
        p.select_option("#intent",index=0)
        p.uncheck("#attach-cost")
        p.click("#quote-form [type=submit]")
        msg=unquote(p.evaluate("mockURL"))
        assert "Friday 17" not in msg and "7,501.25" not in msg
        p.select_option("#basis",index=2)
        assert p.is_disabled("#attach-cost")
    assert not errors,errors
    print("PASS")
