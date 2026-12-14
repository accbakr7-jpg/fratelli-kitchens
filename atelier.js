(() => {
  "use strict";
  const hub = document.querySelector("#atelier");
  const list = document.querySelector("#sample-list");
  if (!hub || !list) return;
  const local = pair => pair.split("|")[document.documentElement.lang === "ar" ? 0 : 1];
  const groups = ["الكل|All","واجهات وألواح|Boards & fronts","أسطح|Worktops","حركة وفتح|Movement","تنظيم المطبخ|Kitchen storage","دريسنج|Wardrobes","شبابيك وأبواب|Windows & doors"];
  const origins = ["أي منشأ|Any origin","مصر|Egypt","الصين|China","تركيا|Turkey","إيطاليا|Italy","أخرى|Other"];
  const tiers = ["تجاري|Standard","بريميوم|Premium","تسعير الاثنين|Quote both"];
  const samples = [
    [1,"لامينيت HPL|HPL laminate","سادة بحافة ظاهرة|Solid colour, visible edging","نقشة خشب بحافة مطابقة|Wood grain with matched edging","افحص التحام الحافة عند الزوايا|Check corner seams for gaps"],
    [1,"أكريليك لامع|Gloss acrylic","لون لامع قياسي|Standard gloss","طبقة مقاومة للخدش موثقة|Documented scratch-resistant coating","انظر لانعكاس الضوء من الجانب|Check reflections from an angle"],
    [1,"ميلامين على خشب حبيبي|Melamine chipboard","ملمس ناعم|Smooth surface","ملمس متزامن مع العروق|Texture aligned with grain","قارن اتجاه العروق بين الضلف|Compare grain across doors"],
    [1,"قشرة خشب طبيعي|Wood veneer","شرائح متوازية|Parallel leaves","عروق متناظرة على الضلف|Book-matched leaves","راجع تسلسل الشرائح قبل الدهان|Review leaf order before finishing"],
    [1,"ألواح MDF|MDF boards","لوح عادي للأماكن الجافة|Standard dry-area board","درجة مقاومة للرطوبة موثقة|Certified moisture-resistant grade","راجع كود اللوح وحماية الأطراف|Verify board code and edge sealing"],
    [1,"أبلكاش متعدد الطبقات|Plywood","وجه داخلي قياسي|Standard interior face","وجه منتقى للخشب الظاهر|Selected exposed face","افحص الفراغات في مقطع اللوح|Look for voids along the cut edge"],
    [2,"كوارتز|Quartz","حافة مستقيمة|Straight edge","حافة سميكة مركّبة بعروق متصلة|Mitred edge with aligned veins","راجع خط الوصلة حول الحوض|Inspect the seam near the sink"],
    [2,"جرانيت طبيعي|Natural granite","تلميع وحافة بسيطة|Polished slab, simple edge","اختيار اللوح وتشطيب حواف مخصص|Hand-selected slab and custom profile","عاين اللوح كاملًا قبل القص|Inspect the whole slab before cutting"],
    [1,"ضلف دهان لاكيه|Painted doors","ضلفة مسطحة|Flat front","إطار محفور ودهان مخصص|Routed frame and custom paint","راجع تغطية الزوايا من الداخل|Inspect paint in recessed corners"],
    [3,"مفصلات مخفية|Concealed hinges","مفصلة عادية|Standard hinge","غلق هادئ قابل للضبط|Adjustable soft close","جرّب الغلق من زاويتين وراجع وزن الضلفة|Test at two angles and check door weight"],
    [3,"مجاري أدراج|Drawer runners","تلسكوبي جانبي|Side-mounted ball bearing","سحب كامل مخفي بغلق هادئ|Concealed full extension with damping","اختبر الحركة بحمولة ضمن تصنيف الموديل|Test under a load within the model rating"],
    [3,"درج معدني|Metal drawer box","جانب معدني بسيط|Standard metal side","جوانب رفيعة وضبط للواجهة|Slim sides with adjustable front","افحص التوازي عند السحب الكامل|Check alignment at full extension"],
    [3,"مقابض|Handles","مقاس جاهز|Stock size","طول وتشطيب حسب الطلب|Custom length and finish","طابق المسافة بين المسامير وافحص الملمس|Check hole spacing and grip"],
    [4,"منظّم أدوات المائدة|Cutlery tray","تقسيم ثابت|Fixed insert","فواصل خشب متحركة|Adjustable wood dividers","قس العرض الداخلي للدرج|Measure the internal drawer width"],
    [4,"سلة زجاجات وتوابل|Bottle pull-out","دوران ثابتان|Two fixed levels","فواصل قابلة للضبط مع تهدئة|Adjustable dividers and damping","جرّب أطول زجاجة مع غلق الباب|Check clearance with your tallest bottle"],
    [4,"وحدة مؤن طويلة|Tall pantry","سلال ثابتة الارتفاع|Fixed-height baskets","سلال قابلة للضبط وسحب كامل|Adjustable full-extension baskets","راجع حمولة كل رف والوحدة بالكامل|Verify shelf and total load ratings"],
    [4,"مصفاة أطباق|Dish rack","رف واحد|Single rack","رفوف بصينية تنقيط قابلة للفك|Tiers with removable drip tray","تأكد من سهولة تفريغ الصينية|Check tray removal and drainage"],
    [4,"سلة نفايات سحّابة|Waste pull-out","حاوية واحدة|Single bin","فرز مزدوج بغطاء|Covered dual sorting bins","تأكد من عدم تعارضها مع السيفون|Check plumbing clearance"],
    [5,"ضلف زجاج بإطار|Framed glass doors","زجاج شفاف بإطار قياسي|Clear glass, standard frame","زجاج ملوّن بإطار رفيع|Tinted glass, slim frame","اطلب مواصفات زجاج الأمان والتثبيت|Request safety glazing and fixing details"],
    [5,"إضاءة LED|LED lighting","تشغيل بمفتاح|Manual switch","حساس باب وناشر ضوء|Door sensor and diffuser","اختبر تجانس الضوء وإمكانية الصيانة|Check for hotspots and service access"],
    [5,"حامل بناطيل|Trouser rail","قضبان ثابتة|Fixed bars","سحب كامل بقضبان مانعة للانزلاق|Full pull-out with non-slip bars","جرّب السحب مع فتح الضلفة|Test clearance with the door open"],
    [5,"رف أحذية|Shoe rack","أرفف مائلة|Sloped shelves","رفوف سحب قابلة للتعديل|Adjustable pull-out racks","جرّب أكبر مقاس وارتفاع للكعب|Try the largest shoe and tallest heel"],
    [5,"منظّم إكسسوارات|Jewellery insert","خانات ثابتة|Fixed compartments","بطانة ناعمة وتقسيم حسب الطلب|Soft lining and bespoke inserts","تحقق من عمق الساعات عند الغلق|Check watch clearance when closing"],
    [5,"ماسورة تعليق|Hanging rail","ماسورة بدعامتين|Rail with end supports","تشطيب خاص ودعم حسب الحمل|Custom finish and load-rated supports","راجع طول البحر والحمولة المسموحة|Verify unsupported span and rating"],
    [6,"قطاع UPVC|UPVC profile","قطاع قياسي مناسب للفتحة|Standard profile sized to opening","نظام بأداء عزل موثّق للمقاس|System with documented insulation performance","اطلب مقطع القطاع والتدعيم ومواصفة الزجاج|Request section, reinforcement and glazing details"],
    [6,"مقبض وإسبانيوليت|Window handle & lock","مقبض عادي|Standard handle","مقبض بمفتاح وغلق متعدد النقاط|Keyed handle and multipoint lock","جرّب كل نقاط الغلق من دون ضغط زائد|Test all locking points without forcing"],
    [6,"سلك ناموس|Insect screen","إطار ثابت|Fixed frame","بليسيه قابل للطي|Retractable pleated mesh","افحص غلق الجوانب وسهولة التنظيف|Inspect edge gaps and cleaning access"]
  ];
  const chosen = new Map();
  const modal = document.createElement("dialog");
  modal.id = "sample-view";
  modal.setAttribute("aria-labelledby","sample-name");
  document.body.append(modal);
  let group = 0, limit = 6, query = "";
  const disclosure="الصور من مشروعاتنا وتعرض سياق الاستخدام. نوع القطعة ومواصفاتها ومنشؤها تُراجع على العيّنة قبل التعاقد.|Our projects show the setting. Confirm the exact item, specifications and origin from a sample before ordering.";
  const settings=["madinaty-01.webp","rehab-01.webp","thumb-bayt-watan-kitchen-01.webp","shorouk-02.webp","janna-misr-tv-03.webp","mashreq-01.webp","rehab-01.webp","madinaty-01.webp","vanity-01.webp","thumb-mansoura-home-dressing-01.webp","madinaty-01.webp","rehab-01.webp","vanity-01.webp","thumb-bayt-watan-kitchen-01.webp","rehab-01.webp","shorouk-02.webp","madinaty-01.webp","thumb-bayt-watan-kitchen-01.webp",...Array(6).fill("thumb-mansoura-home-dressing-01.webp"),"upvc/20.webp","upvc/35.webp","upvc/28.webp"];
  const photo=i=>'<span class="sample-photo real-setting" aria-hidden="true" style="background:center/cover url('+settings[i]+')"></span>';
  const options = (pairs, selected) => pairs.map((p,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+local(p)+'</option>').join("");
  function selection() {
    list.hidden = !chosen.size;
    list.innerHTML = '<strong>'+local("اختيارات للتسعير|Quote selections")+'</strong><ul>'+Array.from(chosen,([id,[tier,origin]]) =>
      '<li><span>'+[samples[id][1],tiers[tier],origins[origin]].map(local).join(" · ")+'</span> <button type="button" data-remove="'+id+'">'+local("حذف|Remove")+'</button></li>').join("")+'</ul>';
    hub.querySelector(".sample-count").textContent = chosen.size ? local("راجع طلبك|Review quote")+" ("+chosen.size+") ↗" : "";
    hub.querySelector(".sample-count").hidden = !chosen.size;
    preferences.summary();
  }
  function results(){
    const normalized = s=>s.toLowerCase().normalize("NFD").replace(/[\u064B-\u065F]/g,"").replace(/ة/g,"ه");
    const matches = samples.map((_,i)=>i).filter(i=>(!group||samples[i][0]===group)&&normalized(samples[i].slice(1).join(" ")).includes(normalized(query.trim())));
    hub.querySelector(".samples").innerHTML = matches.slice(0,limit).map(i=>'<button type="button" data-item="'+i+'" aria-haspopup="dialog">'+photo(i)+'<small>'+local(groups[samples[i][0]])+'</small><b>'+local(samples[i][1])+' <em>'+(chosen.has(i)?"✓":"↗")+'</em></b></button>').join("");
    hub.querySelector("output").textContent = matches.length ? local("عدد النتائج |Results ")+matches.length : local("لا توجد نتائج. جرّب اسمًا آخر أو امسح البحث.|No results. Try another term or clear search.");
    hub.querySelector(".more-samples").hidden = matches.length<=limit;
    hub.querySelectorAll("[data-group]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.group)===group));
  }
  function render(){
    hub.innerHTML = '<div class="sample-tools"><input type="search"><button type="button" class="sample-reset">'+local("مسح الفلاتر|Reset filters")+'</button><a class="sample-count" href="#quote"></a></div>'+
      '<div class="sample-groups">'+groups.map((g,i)=>'<button type="button" data-group="'+i+'">'+local(g)+'</button>').join("")+'</div>'+
      '<output></output><p>'+local(disclosure)+'</p><div class="samples"></div><button class="more-samples" type="button">'+local("عرض المزيد ＋|Show more ＋")+'</button>';
    const search = hub.querySelector("input");
    search.value=query;
    search.placeholder=local("ابحث عن خامة أو إكسسوار|Search materials or hardware");
    search.setAttribute("aria-label",search.placeholder);
    search.oninput=()=>{ query=search.value; limit=6; results(); };
    selection();
    results();
  }
  const liked=new Set();
  function drawLikes(){
    const grid=document.getElementById("fav-grid");
    grid.querySelectorAll("[data-fav-sample]").forEach(b=>b.remove());
    for(const id of liked) {
      const button=document.createElement("button");
      button.type="button";
      button.dataset.favSample=id;
      button.innerHTML=photo(id)+"<span>"+local(samples[id][1])+"</span>";
      button.onclick=()=>openSample(id,button);
      grid.append(button);
    }
    document.dispatchEvent(new Event("favouriteschange"));
  }
  function restoreLikes(){
    const ids=preferences.read("liked");
    liked.clear();
    if(Array.isArray(ids)) ids.filter(n=>Number.isInteger(n)&&samples[n]).forEach(n=>liked.add(n));
    drawLikes();
  }
  document.addEventListener("restorechoices",restoreLikes);
  document.addEventListener("languagechange",drawLikes);
  restoreLikes();
  function openSample(i,originButton){
    const [category,name,standard,premium,check] = samples[i];
    const [tier,origin]=chosen.get(i)||[2,0];
    modal.innerHTML='<button type="button" class="sample-close" aria-label="'+local("إغلاق|Close")+'">×</button><div class="sample-layout"><div>'+photo(i)+'<p>'+local(disclosure)+'</p></div><div><small>'+local(groups[category])+'</small><h3 id="sample-name">'+local(name)+'</h3>'+
      [standard,premium].map((spec,n)=>'<div class="spec"><strong>'+local(tiers[n])+'</strong> '+local(spec)+'</div>').join("")+
      '<p><b>'+local("عند معاينة العيّنة|Check the sample")+'</b><br>'+local(check)+'</p><label>'+local("الفئة المطلوبة|Requested tier")+'<select>'+options(tiers,tier)+'</select></label><label>'+local("المنشأ المفضّل|Preferred origin")+'<select>'+options(origins,origin)+'</select></label><button type="button" class="sample-add">'+local(chosen.has(i)?"تحديث الاختيار|Update selection":"أضف لطلب السعر|Add to quote")+'</button></div></div>';
    const like=document.createElement("button");
    like.type="button";
    like.id="like-sample";
    function updateLike(){
      like.textContent=liked.has(i)?local("♥ إزالة من المفضلة|♥ Remove favourite"):local("♡ حفظ في المفضلة|♡ Save favourite");
      like.setAttribute("aria-pressed",String(liked.has(i)));
    }
    like.onclick=()=>{
      if(liked.has(i))liked.delete(i);else liked.add(i);
      preferences.write("liked",[...liked]);
      updateLike();
      drawLikes();
    };
    updateLike();
    modal.querySelector("#sample-name").after(like);
    modal.querySelector(".sample-close").onclick=()=>modal.close();
    modal.querySelector(".sample-add").onclick=()=>{
      chosen.set(i,Array.from(modal.querySelectorAll("select"),s=>Number(s.value)));
      preferences.write("samples",[...chosen]);
      modal.close();
      selection();
      results();
      const target=originButton ? document.querySelector('[data-fav-sample="'+i+'"]') : hub.querySelector('[data-item="'+i+'"]');
      (originButton?.isConnected ? originButton : target)?.focus({preventScroll:true});
    };
    modal.showModal();
    modal.scrollTop=0;
  }
  setupGuide(samples,openSample);
  hub.onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(b.hasAttribute("data-item"))return openSample(Number(b.dataset.item));
    if(b.classList.contains("more-samples"))limit+=6;
    else {
      limit=6;
      group=Number(b.dataset.group||0);
      if(b.classList.contains("sample-reset"))hub.querySelector("input").value=query="";
    }
    results();
  };
  list.onclick=e=>{
    if(!e.target.hasAttribute("data-remove"))return;
    chosen.delete(Number(e.target.dataset.remove));
    preferences.write("samples",[...chosen]);
    selection();
    results();
  };
  function restoreSamples() {
    chosen.clear();
    const items = preferences.read("samples");
    if (Array.isArray(items)) for (const entry of items) {
      if (!Array.isArray(entry) || !Array.isArray(entry[1])) continue;
      const [id,[tier,origin]]=entry;
      if ([id,tier,origin].every(Number.isInteger) && samples[id] && tiers[tier] && origins[origin]) chosen.set(id,[tier,origin]);
    }
  }
  restoreSamples();
  document.addEventListener("restorechoices",()=>{restoreSamples();selection();results();});
  document.addEventListener("languagechange",render);
  render();
})();

(() => {
  const hub = document.getElementById("atelier");
  if ("IntersectionObserver" in window) {
    hub.classList.add("wait-images");
    const near = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        hub.classList.remove("wait-images");
        near.disconnect();
      }
    }, {rootMargin:"600px"});
    near.observe(hub);
  }
  const directory = document.querySelector("#brands");
  const field = directory.querySelector("#brand-query");
  const filters = directory.querySelector(".pills");
  const cards = Array.from(directory.querySelectorAll("[data-brand]"));
  const summary = document.querySelector("#brand-list");
  const jump = directory.querySelector('a[href="#quote"]');
  const tr = (ar,en) => document.documentElement.lang === "ar" ? ar : en;
  const clean = text => text.normalize("NFD").replace(/[\u0300-\u036f\u064B-\u065F]/g,"").toLowerCase().trim();
  let family = "0";
  function filter() {
    const terms = clean(field.value).split(/\s+/);
    let count = 0;
    for (const card of cards) {
      const text = clean(card.querySelector("h4").textContent+" "+card.querySelector("p").textContent);
      card.hidden = (family !== "0" && family !== card.dataset.brand) || !terms.every(t=>text.includes(t));
      if (!card.hidden) count++;
    }
    directory.querySelector("output").textContent = count ? tr("نتائج البحث ","Results ")+count : tr("لا توجد نتائج. جرّب فئة أو اسمًا آخر.","No matches. Try another category or name.");
  }
  function selections() {
    const items = Array.from(directory.querySelectorAll("input:checked"));
    summary.hidden = jump.hidden = !items.length;
    summary.replaceChildren();
    if (!items.length) return;
    const title = document.createElement("strong");
    title.textContent = tr("الماركات المفضلة","Preferred brands");
    summary.append(title);
    for (const item of items) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = item.value+" ×";
      remove.setAttribute("aria-label",tr("حذف ","Remove ")+item.value);
      remove.onclick = () => { item.checked=false; saveBrands(); };
      summary.append(remove);
    }
  }
  filters.hidden = field.parentElement.hidden = false;
  filters.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    family = button.dataset.family;
    for (const option of filters.children) option.setAttribute("aria-pressed",String(option===button));
    if (family==="0") field.value="";
    filter();
  };
  field.oninput = filter;
  function saveBrands() {
    preferences.write("brands",Array.from(directory.querySelectorAll("input:checked"),input=>input.value));
    selections();
  }
  function restoreBrands() {
    const saved = preferences.read("brands");
    for (const checkbox of directory.querySelectorAll("input[type=checkbox]")) checkbox.checked=Array.isArray(saved) && saved.includes(checkbox.value);
    selections();
    preferences.summary();
  }
  restoreBrands();
  document.addEventListener("restorechoices",restoreBrands);
  directory.onchange = saveBrands;
  const refresh = () => { filter(); selections(); };
  document.addEventListener("languagechange",refresh);
  window.addEventListener("pageshow",refresh);
  refresh();
})();
