"""Run python tools/catalog.py from the site root after editing the catalog or shared HTML."""
from pathlib import Path
import re
from html import escape

def both(ar,en):
    return f'<span class="lang-ar">{escape(ar)}</span><span class="lang-en">{escape(en)}</span>'

# slug, label, cover, gallery, brief, three planning decisions (Arabic / English)
catalog = [
 ('kitchens','مطابخ حسب الطلب','Custom kitchens','bayt-watan-kitchen-01.jpg','baytWatan',
 'ابدأ بمكان الحوض والبوتاجاز والثلاجة. نوزّع وحدات التخزين وسطح التحضير حول طريقة استخدامك للمطبخ.',
 'Start with the sink, hob and fridge. We plan prep space and storage around the way you cook.',
 [('التوزيع','Layout','حدّد أطوال الحوائط ومواقع الأبواب والشبابيك قبل اختيار شكل المطبخ أو الجزيرة.','Mark walls, doors and windows before choosing a layout or adding an island.'),
 ('الأجهزة','Appliances','شاركنا مقاسات الأجهزة ومواقع المياه والكهرباء والشفاط لتخطيط الوحدات.','Share appliance sizes, plumbing, power and hood locations to plan each cabinet.'),
 ('التشطيب','Finishes','قارن عيّنات الواجهات وسطح العمل في إضاءة قريبة من بيتك.','Compare door and worktop samples under lighting similar to your home.')]),
 ('dressing-rooms','دواليب وغرف ملابس','Wardrobes & dressing rooms','mansoura-home-dressing-01.jpg','wardrobes',
 'مساحة للملابس الطويلة، وأدراج للإكسسوارات، ورفوف في متناول يدك. نبدأ بجرد ما تحتاج لتخزينه.',
 'Long hanging space, accessory drawers and reachable shelves. Our starting point is what you need to store.',
 [('التقسيم','Storage','قدّر نسبة الملابس المعلّقة إلى المطوية وعدد الأدراج لكل مستخدم.','Estimate hanging versus folded clothes and drawers for each person.'),
 ('الأبواب','Doors','اترك مسافة لفتح الضلف والأدراج، أو ناقش الأبواب الجرّارة للممرات الضيقة.','Allow room to open doors and drawers, or discuss sliding fronts for narrow aisles.'),
 ('الإضاءة','Lighting','حدّد الوحدات الزجاجية ومواقع الكهرباء قبل اعتماد إضاءة الرفوف.','Identify glazed sections and power points before selecting shelf lights.')]),
 ('upvc-windows','شبابيك UPVC','UPVC windows','window.svg',None,
 'اختيار الشباك يبدأ بالتهوية المطلوبة ومساحة حركة الضلفة وموقع الفتحة في الغرفة.',
 'Plan a window around ventilation, clearance and where the opening sits in the room.',
 [('طريقة الفتح','Opening style','قارن الجرّار بالمفصلي حسب مساحة الحركة وموقع الأثاث.','Compare sliding and hinged openings against nearby furniture.'),
 ('الزجاج','Glazing','اذكر اتجاه الشمس ومصادر الضوضاء واحتياج الخصوصية عند طلب المواصفات.','Describe sun exposure, noise and privacy needs when requesting glass options.'),
 ('المعاينة','Survey','نراجع العرض والارتفاع في ثلاث نقاط وعمق الحائط ومنسوب التشطيب قبل اعتماد المقاس.','We check width and height at three points, wall depth and finishes before sizing.')]),
 ('upvc-doors','أبواب UPVC','UPVC doors','door.svg',None,
 'لباب البلكونة أو التراس، نراجع اتجاه الحركة ومنسوب الأرضية ومساحة المرور قبل اختيار التقسيم.',
 'For a balcony or terrace, plan the threshold, opening direction and passage width together.',
 [('الحركة','Clearance','حدّد جانب المقبض واتجاه الفتح وموقع الستائر والأثاث.','Mark the handle side, swing direction, curtains and nearby furniture.'),
 ('التقسيم','Panels','ناقش مساحة الزجاج والجزء المصمت بحسب الضوء والخصوصية المطلوبة.','Choose glazed and solid areas based on daylight and privacy needs.'),
 ('العتبة','Threshold','اذكر حالة تشطيب الأرضية وأي فرق منسوب بين الداخل والخارج.','Note flooring progress and any level difference between inside and outside.')]),
 ('vanities','وحدات حمامات','Bathroom vanities','vanity-01.webp','vanities',
 'وحدة حوض حسب المساحة، تترك مكانًا للتخزين والوصول إلى وصلات المياه والصرف.',
 'A made-to-measure vanity with space for storage and access to plumbing.',
 [('الحوض','Basin','أرسل مقاس الحوض ونوع تركيبه فوق السطح أو داخله.','Share the basin size and whether it sits above or within the counter.'),
 ('التمديدات','Plumbing','صوّر مخارج المياه والصرف لتحديد عمق الأدراج.','Photograph inlets and waste pipes to plan drawer depth.'),
 ('الحركة','Access','راجع مساحة فتح باب الحمام والأدراج أمام الوحدة.','Check the bathroom door swing and space for drawers.')]),
 ('interiors','تجهيزات داخلية وتجارية','Interiors & commercial fit-out','mashreq-01.webp','mashreq',
 'من وحدات العرض إلى مكاتب الاستقبال، نخطط الأثاث حول حركة العملاء وطبيعة العمل.',
 'From displays to reception desks, we plan joinery around staff and visitor movement.',
 [('الاستخدام','Purpose','حدّد عدد المستخدمين ونوع المنتجات أو الأجهزة المعروضة.','List users, displayed products and equipment.'),
 ('الموقع','Space','شارك المخطط ومواقع الكهرباء ومداخل الموقع.','Share the floor plan, power points and site access.'),
 ('التسليم','Handover','أخبرنا بموعد الافتتاح وقيود التركيب في الموقع لمناقشة الجدول.','Tell us about opening dates and installation restrictions to discuss scheduling.')])
]
home=Path('index.html')
html=home.read_text()
def cover(img):
    return "upvc-villa-"+img.replace(".svg",".webp") if img.endswith(".svg") else img

cards=[]
for i,(slug,ar,en,img,gallery,brief,copy,steps) in enumerate(catalog,1):
    badge='' if gallery else '<span class="concept-label">'+both("تصوّر توضيحي","Illustration")+'</span>'
    cards.append(f'''        <a class="product-card" href="{slug}.html">
          <img loading="lazy" src="{cover(img)}" alt="">{badge}
          <div><small>0{i}</small><h3>{both(ar,en)}</h3><b aria-hidden="true">↗</b></div>
        </a>''')
html=re.sub(r'(<div class="catalog-grid">).*?(\n      </div>)',lambda m:m[1]+'\n'+'\n'.join(cards)+m[2],html,flags=re.S)
home.write_text(html)
base='https://mmfratelli.com/'
header=html[html.index('<body>'):html.index('  <main')].replace('href="#home"','href="./"')
for anchor in ('projects','services','process','about'):
    header=header.replace('href="#'+anchor+'"','href="./#'+anchor+'"')
footer=html[html.index('    <section class="section materials"'):].replace('href="#projects"','href="./#projects"')
shared=html[html.index('  <link rel="preconnect"'):html.index('  <script type="application/ld+json">')]
urls=[base]
for slug,ar,en,img,gallery,brief,copy,steps in catalog:
    url=base+slug+'.html'
    urls.append(url)
    title=ar+' | MM FRATELLI INTERIORS'
    more=(f'<button class="button button-ghost" type="button" data-project="{gallery}">{both("شاهد أعمالنا","View gallery")}</button>'
          if gallery else f'<a class="button button-ghost" href="upvc-{"doors" if slug=="upvc-windows" else "windows"}.html">{both("استكشف الأبواب","Explore doors") if slug=="upvc-windows" else both("استكشف الشبابيك","Explore windows")}</a>')
    diagram='' if gallery else f'<details class="profile-drawing"><summary>{both("شاهد رسم التقسيم","See panel layout")}</summary><img loading="lazy" src="{img}" alt="{ar}"></details>'
    img=cover(img)
    note='' if gallery else '<figcaption>'+both('تصوّر توضيحي مولّد بالذكاء الاصطناعي','AI-generated illustration')+'</figcaption>'
    tiles=''.join(f'<article><small>0{i}</small><h3>{both(a,b)}</h3><p>{both(c,d)}</p></article>' for i,(a,b,c,d) in enumerate(steps,1))
    Path(slug+'.html').write_text(f'''<!doctype html>
<!-- Generated by tools/catalog.py -->
<html lang="ar" dir="rtl" data-lang="ar" data-product="{slug}" data-title="{escape(en)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{brief}">
  <link rel="canonical" href="{url}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{brief}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{base}{img}">
{shared}</head>
{header}  <main id="main">
    <section class="hero product-hero">
      <div class="hero-copy">
        <a class="eyebrow" href="./#services"><span></span>{both('كل المنتجات','All products')}</a>
        <h1>{both(ar,en)}</h1>
        <p class="hero-lead">{both(brief,copy)}</p>
        <div class="hero-actions"><a class="button button-primary" href="#quote">{both('اطلب عرض سعر','Request a quote')}</a>{more}</div>
        <a class="text-link" href="#materials">{both("قارن الخامات","Compare materials")} ↗</a>
      </div>
      <div class="hero-visual"><figure class="hero-photo"><img src="{img}" alt="{ar}" fetchpriority="high">{note}</figure></div>
    </section>
    <section class="planning section">
      <h2>{both('قبل المعاينة','Before the survey')}</h2>
      <div>{tiles}</div>{diagram}
    </section>
{footer}''')
# Reuse the same project records as the lightbox, without loading any DOM code.
import json
import subprocess
source=Path('script.js').read_text().split('const root =')[0]
works=json.loads(subprocess.check_output(['node','-e',source+'console.log(JSON.stringify(projects))']))
for i,(key,work) in enumerate(works.items()):
    slug='work-'+key+'.html'
    url=base+slug
    urls.append(url)
    name,place,desc=[work[k] for k in ('title','location','description')]
    def pair(obj):
        return both(obj['ar'],obj['en'])
    title=escape(name['ar']+' | '+place['ar']+' | MM FRATELLI')
    images=work['images']
    assert all(Path(img).is_file() for img in images)
    tiles=''.join(f'''<button type="button" data-gallery-index="{n}" aria-haspopup="dialog">
      <img loading="lazy" src="{img}" alt="{escape(name['ar'])} · {n+1}">
      <span dir="ltr">{n+1:02} / {len(images):02} ↗</span></button>''' for n,img in enumerate(images))
    nextkey=list(works)[(i+1)%len(works)]
    Path(slug).write_text(f'''<!doctype html>
<!-- Generated by tools/catalog.py -->
<html lang="ar" dir="rtl" data-lang="ar" data-work="{key}" data-title="{escape(name['en'])}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{escape(desc['ar'])}">
  <link rel="canonical" href="{url}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{escape(desc['ar'])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{base}{images[0]}">
{shared}</head>
{header}  <main id="main">
    <section class="hero product-hero">
      <div class="hero-copy">
        <a class="eyebrow" href="./#projects"><span></span>{pair(place)}</a>
        <h1>{pair(name)}</h1>
        <p class="hero-lead">{pair(desc)}</p>
        <div class="hero-actions"><a class="button button-primary" href="#quote">{both('اطلب مشروعًا مشابهًا','Request a similar project')}</a>
        <a class="button button-ghost" href="#photos">{both('صور المشروع','Project photos')} · {len(images)}</a></div>
      </div>
      <div class="hero-visual"><figure class="hero-photo"><img src="{images[0]}" alt="{escape(name['ar'])}" fetchpriority="high"></figure></div>
    </section>
    <section class="section work-series" id="photos">
      <h2>{both('تفاصيل التنفيذ','Project details')}</h2>
      <div>{tiles}</div>
      <a class="text-link" href="work-{nextkey}.html">{both('المعرض التالي','Next gallery')} · {pair(works[nextkey]['location'])} ↗</a>
    </section>
{footer}''')
Path('sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls)+'</urlset>\n')
