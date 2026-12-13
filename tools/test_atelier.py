"""Run from the site root. Never contact WhatsApp."""
import os
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(4500)
    page.route("https://**", lambda route: route.abort())
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path("index.html").resolve().as_uri()+"#materials")
    for width in (1280, 320):
        page.set_viewport_size({"width":width,"height":840})
        page.click(".sample-reset")
        for n in range(1,7):
            page.click(f'[data-group="{n}"]')
            assert page.locator("[data-item]").count()
        page.click(".sample-reset")
        while page.is_visible(".more-samples"):
            page.click(".more-samples")
        assert page.locator("[data-item]").count()==27
        assert page.evaluate("document.querySelector('#materials').scrollWidth<=innerWidth")
        page.fill("#atelier input","zzzz")
        assert not page.locator("[data-item]").count()
        page.fill("#atelier input","hinges")
        page.click("[data-item='9']")
        assert page.evaluate("document.querySelector('#sample-view').scrollWidth<=innerWidth")
        page.keyboard.press("Escape")
        page.click("[data-item='9']")
        page.locator("#sample-view select").last.select_option("3")
        page.click(".sample-add")
        page.click(".language-toggle")
        page.click(".sample-reset")
        page.click("[data-item='0']")
        page.click(".sample-add")
        assert page.locator("#sample-list li").count()==2
        page.select_option("#project-type",index=1)
        for key,value in {"name":"Test","phone":"01000000000","city":"Test city"}.items():
            page.fill("#client-"+key,value)
        page.evaluate("window.open=u=>window.testMessage=u")
        page.click("#quote-form [type=submit]")
        msg=unquote(page.evaluate("testMessage"))
        assert all(t in msg for t in page.locator("#sample-list li span").all_text_contents())
        assert "Turkey" in msg or "تركيا" in msg
        for _ in range(2):
            page.locator("#sample-list button").first.click()
        assert not page.is_visible("#sample-list") and not errors,errors
        print("PASS",width)
    browser.close()
