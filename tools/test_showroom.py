"""Run from repository root with Python Playwright. All network and WhatsApp actions are stubbed."""
import os
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_default_timeout(4000)
    page.route("https://**", lambda route: route.abort())
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    url = Path("index.html").resolve().as_uri()
    page.goto(url)
    for lang, width in [("ar", 1440), ("en", 390), ("ar", 320)]:
        page.set_viewport_size({"width": width, "height": 850})
        if page.locator("html").get_attribute("lang") != lang:
            page.click(".language-toggle")
        page.click("#clear-work")
        assert page.locator("[data-project]:visible").count() == 12
        for key, count in dict(kitchens=9, storage=2, living=2, bath=2, office=1, all=12).items():
            page.click(f'#categories [data-key="{key}"]')
            assert page.locator("[data-project]:visible").count() == count, key
        page.click('#categories [data-key="upvc"]')
        assert page.locator("#upvc-ideas a:visible").count()==2
        page.fill("#find-work","باب")
        assert page.locator("#upvc-ideas a:visible").get_attribute("href")=="upvc-doors.html"
        page.click("#clear-work")
        page.fill("#find-work","UPVC windows")
        assert page.locator("#upvc-ideas a:visible").get_attribute("href")=="upvc-windows.html"
        page.click("#clear-work")
        page.fill("#find-work", "مَدِينتي")
        assert page.locator("[data-project]:visible").count() == 1
        page.select_option("#area","mansoura")
        assert page.locator("[data-project]:visible").count() == 0
        page.click("#clear-work")
        page.click('#categories [data-key="bath"]')
        page.select_option("#area","damietta")
        assert page.locator("[data-project]:visible").count() == 1
        page.click('[data-project="jannaMisr"]')
        assert page.get_attribute("#dialog-image","src") == "janna-misr-bathroom-01.webp"
        assert page.is_visible("#dialog-video")
        page.keyboard.press("ArrowRight")
        assert page.get_attribute("#dialog-image","src") == "janna-misr-bathroom-02.webp"
        page.evaluate("""() => {
            const emit = (type,x) => {
                const point = new Touch({identifier:1,target:dialogImage,clientX:x,clientY:50});
                dialogImage.dispatchEvent(new TouchEvent(type,{touches:[point],changedTouches:[point]}));
            };
            emit("touchstart",210);emit("touchend",80);
        }""")
        assert page.get_attribute("#dialog-image","src") == "janna-misr-bathroom-03.webp"
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})")
        page.click("#share-work")
        assert page.evaluate("window.copied") == "https://mmfratelli.com/#work=jannaMisr&photo=7"
        page.click("#save-work")
        page.click(".dialog-close")
        page.reload()
        page.click("#only-saved")
        assert page.locator("[data-project]:visible").count() == 1
        page.click('[data-project="jannaMisr"]')
        page.click("#save-work")
        page.click(".dialog-close")
        page.click("#clear-work")
        page.goto(url+"#work=mansouraHome&photo=5")
        page.wait_for_selector("dialog[open]")
        assert page.get_attribute("#dialog-image","src") == "mansoura-home-dressing-01.jpg"
        page.click("#dialog-cta")
        assert "#work=mansouraHome&photo=5" in page.input_value("#project-details")
        assert page.evaluate("projectType.selectedOptions[0].dataset.key") == "dressing-rooms"
        for group, count in dict(finish=4,board=3,glazing=3).items():
            page.click(f'#material-groups [data-key="{group}"]')
            for n in range(2,count):
                page.locator("#material-pair select").first.select_option(str(n))
            assert page.locator("#material-pair option:disabled").count()==2
            assert page.locator("#material-table p").count()==8
            assert page.evaluate("document.querySelector('#materials').scrollWidth<=innerWidth")
        page.click("#use-pair")
        page.select_option("#project-type",label="UPVC windows" if lang=="en" else "شبابيك UPVC")
        page.fill("#opening-width","155")
        for key,value in {"name":"Test","phone":"01000000000","city":"Test city"}.items():
            page.fill("#client-"+key,value)
        page.evaluate("window.open=u=>window.testMessage=u")
        page.click("#quote-form [type=submit]")
        msg=unquote(page.evaluate("testMessage"))
        assert page.inner_text("#material-request > span") in msg and "155" in msg
        page.click("#material-request button")
        page.click("#quote-form [type=submit]")
        assert unquote(page.evaluate("testMessage")) != msg and "5" in page.input_value("#project-details")
        print("PASS",lang,width)
        page.goto(url)
    assert not errors, errors
    browser.close()
