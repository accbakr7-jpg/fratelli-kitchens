"""Run with Python Playwright and installed Chromium from the repository root."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import unquote
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 t=b.new_page(reduced_motion='reduce');err=[];t.on('pageerror',lambda e:err.append(str(e)))
 t.route('https://**',lambda r:r.abort())
 t.set_default_timeout(3000)
 for f in sorted(p for p in Path('.').glob('*.html') if not p.name.startswith('work-')):
  t.goto(f.resolve().as_uri())
  for lang in ['ar','en']:
   if t.locator('html').get_attribute('lang')!=lang:t.click('.language-toggle')
   for w in [1440,390,320,768,821,1024,1101,1920]:
    t.set_viewport_size({'width':w,'height':900})
    t.evaluate("async()=>{window.scrollTo(0,0);document.body.offsetHeight;await document.fonts.ready;await new Promise(requestAnimationFrame)}")
    errors=t.evaluate("""()=>{const box=s=>document.querySelector(s).getBoundingClientRect(), errors=[];if(box('.site-header').bottom>box('.hero-copy .eyebrow').top)errors.push('overlap');for(let e of document.querySelectorAll('header *,main>section *,footer *')){let r=e.getBoundingClientRect();if(r.left< -1||r.right>innerWidth+1)errors.push([e.tagName,e.className,r.left,r.right])}return errors.slice(0,2)}""")
    assert not errors, ('layout',f,lang,w,errors)
    if w==390:
     t.click('.menu-toggle');t.locator('.site-nav').wait_for(state='visible');t.click('.menu-toggle');t.locator('.site-nav').wait_for(state='hidden')
   assert t.evaluate('document.querySelector(".hero-photo img").naturalWidth>0')
   if f.stem=='index':
    assert t.locator(".catalog-grid a").count()==6
    for summary in t.locator(".faq summary").all():
     summary.click();assert summary.locator("..").get_attribute("open") is not None;summary.click()
    assert t.locator('[data-project]').count()==12
    # Decode every gallery image in bounded batches on memory-constrained browsers.
    assert t.evaluate('''async()=>{
     const files=Object.values(projects).flatMap(p=>p.images);
     for(let start=0; start<files.length; start+=4){
      await Promise.all(files.slice(start,start+4).map(async src=>{
       const image=new Image();
       image.src=src;
       try { await image.decode(); } catch { throw Error("Cannot decode "+src); }
       if(!image.naturalWidth) throw Error("Missing dimensions "+src);
      }));
     }
     return files.length;
    }''')==49
   else:assert t.evaluate('projectType.selectedOptions[0].dataset.key')==f.stem
   for el in t.locator('[data-project]').all():
    el.click()
    t.wait_for_function("document.querySelector('#dialog-image').naturalWidth>0")
    t.click('.dialog-next');t.click('.dialog-prev')
    if f.stem!='index':
     t.click('#dialog-cta');assert t.input_value('#project-details')
    else:t.click('.dialog-close')
   t.set_viewport_size({'width':390,'height':850})
   t.click('.hero-actions a[href="#quote"]')
   t.evaluate("window.open=u=>window.mockURL=u")
   for i,v in [('name','Test'),('phone','01000000000'),('city','TestCity')]:t.fill('#client-'+i,v)
   if f.stem=='index':t.select_option('#project-type',index=1)
   if f.stem.startswith('upvc'):
    assert t.is_visible('#opening')
    t.fill('#qty','3');t.fill('#opening-width','153.5');t.fill('#opening-height','196');t.select_option('#opening-style',index=1)
   t.click('#quote-form [type=submit]')
   msg=unquote(t.evaluate("mockURL"))
   assert 'TestCity' in msg and t.input_value('#project-type') in msg
   if f.stem.startswith('upvc'):
    assert '153.5' in msg and '196' in msg
    t.select_option('#project-type',index=1);assert not t.is_visible('#opening')
    t.click('#quote-form [type=submit]');assert '153.5' not in t.evaluate('mockURL')
    t.evaluate('matchingOption.selected=true;syncOpening()')
   print('pass',f,lang)
 assert not err,err
 print('PASS')
