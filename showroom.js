/* The gallery and quote form share the project catalog defined in script.js. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const tr = pair => pair[currentLanguage() === "ar" ? 0 : 1];
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  const categories = {
    all: ["كل الأعمال", "All work"], kitchens: ["مطابخ", "Kitchens"],
    storage: ["دريسنج ودواليب", "Wardrobes"], bath: ["وحدات حمامات", "Vanities"],
    living: ["وحدات تلفزيون", "TV units"], office: ["تجاري وإداري", "Commercial"],
    upvc: ["أبواب وشبابيك UPVC", "UPVC doors & windows"]
  };
  const areas = {
    all: ["كل المناطق", "All areas"], damietta: ["دمياط الجديدة", "New Damietta"],
    madinaty: ["مدينتي", "Madinaty"], mansoura: ["المنصورة", "Mansoura"],
    cairo: ["التجمع الخامس", "New Cairo"], shorouk: ["الشروق", "El Shorouk"],
    obour: ["العبور", "El Obour"], rehab: ["الرحاب", "Al Rehab"]
  };
  // The filename prefix selects an entry photo while retaining the full ordered gallery.
  const index = {
    baytWatan: ["damietta", {kitchens:""}],
    jannaMisr: ["damietta", {kitchens:"janna-misr-kitchen",bath:"janna-misr-bathroom",living:"janna-misr-tv"}],
    madinaty: ["madinaty", {kitchens:""}], mansoura: ["mansoura", {kitchens:""}],
    mansouraHome: ["mansoura", {kitchens:"mansoura-home-kitchen",storage:"mansoura-home-dressing",living:"mansoura-home-tv"}],
    mashreq: ["cairo", {office:""}], shorouk: ["shorouk", {kitchens:""}],
    obour: ["obour", {kitchens:""}], rehab: ["rehab", {kitchens:""}],
    ahmed: ["damietta", {kitchens:""}], wardrobes: [null, {storage:""}], vanities: [null, {bath:""}]
  };
  const storageKey = "fratelli.saved-work.v1";
  const saved = new Set();
  try {
    const list = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(list)) list.filter(id => Object.hasOwn(projects,id)).forEach(id => saved.add(id));
  } catch { /* Session-only shortlist when storage is unavailable. */ }

  function pills(container, options, value, choose) {
    container.replaceChildren();
    for (const [key, names] of Object.entries(options)) {
      const button = el("button", tr(names));
      button.type = "button";
      button.dataset.key = key;
      button.setAttribute("aria-pressed", String(value === key));
      button.addEventListener("click", () => {
        for (const child of container.children) child.setAttribute("aria-pressed", String(child === button));
        choose(key);
      });
      container.append(button);
    }
  }
  const normalize = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0640\u064b-\u065f]/g,"")
    .replace(/ى/g,"ي").replace(/ة/g,"ه").trim();
  const tools = $("gallery-tools");
  const cards = [...document.querySelectorAll("[data-project]")];
  let category = "all", area = "all", savedOnly = false;
  function filter() {
    if (!tools) return;
    const terms = normalize($("find-work").value).split(/\s+/);
    let count = 0, gridCount = 0;
    for (const card of cards) {
      const id = card.dataset.project;
      const item = projects[id];
      const [place, types] = index[id] || [null,{}];
      const haystack = normalize([card.textContent,...Object.values(item.location), ...Object.values(item.title),
        ...Object.values(item.description), ...Object.keys(types).flatMap(k => categories[k])].join(" "));
      const show = (category === "all" || Object.hasOwn(types,category)) && (area === "all" || area === place)
        && (!savedOnly || saved.has(id)) && terms.every(term => haystack.includes(term));
      const tile = card.closest(".collection-card") || card;
      tile.hidden = !show;
      if (show) {
        count++;
        if (tile === card) gridCount++;
      }
      const start = Math.max(0,item.images.findIndex(name => name.startsWith(types[category] || "")));
      card.dataset.start = String(start);
      if (tile === card && Object.keys(types).length > 1) {
        const img = card.querySelector("img");
        if (img.getAttribute("src") !== item.images[start]) img.src = item.images[start];
        img.alt = (category === "all" ? item.title[currentLanguage()] : tr(categories[category])) + " · " + item.location[currentLanguage()];
      }
    }
    const ideas = $("upvc-ideas");
    ideas.replaceChildren();
    if (!savedOnly && area === "all" && (category === "upvc" || (category === "all" && terms[0]))) {
      for (const [type, keywords] of [["doors","باب أبواب ابواب بلكونة تراس door doors terrace patio"],["windows","شباك شبابيك نوافذ نافذة window windows"]]) {
        const search = normalize("upvc يو بي في سي " + keywords);
        if (!terms.every(term => search.split(" ").some(word => word.startsWith(term)))) continue;
        const link = document.querySelector('.catalog a[href="upvc-'+type+'.html"]').cloneNode(true);
        ideas.append(link);
      }
    }
    ideas.hidden = !ideas.childElementCount;
    const grid = document.querySelector(".project-grid");
    grid.classList.toggle("filtered", gridCount !== grid.children.length);
    grid.hidden = !gridCount;
    document.querySelector(".collections-section").hidden = count === gridCount;
    $("matches").textContent = count ? tr([count+" من "+cards.length+" معرضًا",count+" of "+cards.length+" galleries"]) :
      tr(["لا توجد نتائج. غيّر البحث أو امسح الفلاتر.","No matches. Try another search or reset filters."]);
    if (!ideas.hidden) $("matches").textContent = (count ? $("matches").textContent + " · " : "") +
      tr(["تصوّرات توضيحية بالذكاء الاصطناعي لاختيار التصميم","AI-generated design examples"]);
    $("only-saved").textContent = tr(["المفضلة","Saved"])+" ("+saved.size+")";
    $("only-saved").setAttribute("aria-pressed",String(savedOnly));
  }
  function drawFilters() {
    if (!tools) return;
    tools.hidden = false;
    $("categories").setAttribute("aria-label",tr(["نوع العمل","Project type"]));
    pills($("categories"),categories,category,key => {category=key;filter();});
    $("area").replaceChildren(...Object.entries(areas).map(([k,v]) => new Option(tr(v),k,false,k===area)));
    $("find-work").placeholder=tr(["مثلاً مدينتي أو جزيرة","Try Madinaty or island"]);
    filter();
  }
  if (tools) {
    $("find-work").addEventListener("input",filter);
    $("area").onchange=e=>{area=e.target.value;filter();};
    $("only-saved").onclick=()=>{savedOnly=!savedOnly;filter();};
    $("clear-work").onclick=()=>{category=area="all";savedOnly=false;$("find-work").value="";drawFilters();};
  }
  function workActions() {
    $("work-feedback").textContent="";
    const selected=saved.has(activeProject);
    $("save-work").setAttribute("aria-pressed",String(selected));
    $("save-work").textContent=selected ? tr(["♥ في المفضلة","♥ Saved"]) : tr(["♡ حفظ المشروع","♡ Save project"]);
    $("share-work").textContent=tr(["نسخ رابط الصورة","Copy photo link"]);
  }
  document.addEventListener("gallerychange",workActions);
  function renderSavedWork() {
    const grid=$("fav-grid");
    grid.querySelectorAll("[data-fav-work]").forEach(b=>b.remove());
    for(const id of saved) {
      const button=el("button");
      button.type="button";
      button.dataset.favWork=id;
      const image=el("img");
      image.loading="lazy";
      image.alt="";
      image.src=projects[id].images[0];
      button.append(image,el("span",tr([projects[id].title.ar,projects[id].title.en])));
      button.onclick=()=>openProject(id);
      grid.append(button);
    }
    document.dispatchEvent(new Event("favouriteschange"));
  }
  function reloadSavedWork(){
    try {
      const ids=JSON.parse(localStorage.getItem(storageKey)||"[]");
      if (Array.isArray(ids)) {
        saved.clear();
        ids.filter(id=>typeof id==="string" && Object.hasOwn(projects,id)).forEach(id=>saved.add(id));
      }
    } catch { return; }
    renderSavedWork();
    workActions();
    filter();
  }
  window.addEventListener("storage",e=>{if(e.key===storageKey || e.key===null)reloadSavedWork();});
  window.addEventListener("pageshow",e=>{if(e.persisted)reloadSavedWork();});
  document.addEventListener("languagechange",renderSavedWork);
  renderSavedWork();
  $("save-work").onclick=()=>{
    if (saved.has(activeProject)) saved.delete(activeProject); else saved.add(activeProject);
    workActions();
    filter();
    renderSavedWork();
    try {localStorage.setItem(storageKey,JSON.stringify([...saved]));}
    catch { $("work-feedback").textContent=tr(["الحفظ متاح لهذه الزيارة فقط.","Saved for this visit only."]); }
  };
  $("share-work").onclick=async()=>{
    const link = projectPhotoLink();
    try {
      await navigator.clipboard.writeText(link);
      $("work-feedback").textContent=tr(["تم نسخ الرابط","Link copied"]);
    } catch {
      const input=el("input");
      input.readOnly=true; input.value=link;
      input.setAttribute("aria-label",$("share-work").textContent);
      $("work-feedback").replaceChildren(input);input.select();
    }
  };
  let touchStart = null;
  dialogImage.addEventListener("touchstart", e=>{
    touchStart = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  dialogImage.addEventListener("touchcancel", ()=>{touchStart=null;});
  dialogImage.addEventListener("touchend", e=>{
    if (!touchStart) return;
    const x = e.changedTouches[0].clientX - touchStart.clientX;
    const y = e.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(x)>55 && Math.abs(x)>Math.abs(y)*1.6) {
      dialog.querySelector(x<0 ? ".dialog-next" : ".dialog-prev").click();
    }
  }, {passive:true});

  function sharedPhoto() {
    if (!tools) return;
    const params=new URLSearchParams(location.hash.slice(1));
    const key=params.get("work");
    if (!key || !Object.hasOwn(projects,key)) return;
    const photo=Number(params.get("photo"));
    openProject(key, Number.isInteger(photo) && photo>=1 && photo<=projects[key].images.length ? photo-1 : 0);
  }
  window.addEventListener("hashchange",sharedPhoto);
  dialog.addEventListener("close",()=>{
    if (location.hash.startsWith("#work=")) history.replaceState(null,"",location.pathname+location.search+"#projects");
  });
  dialog.addEventListener("keydown",e=>{
    if (e.target.closest("video,input") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (["ArrowLeft","ArrowRight"].includes(e.key)) {
      e.preventDefault();
      dialog.querySelector(e.key==="ArrowLeft"?".dialog-prev":".dialog-next").click();
    }
  });

  // General selection prompts only. Product-specific ratings come from the approved supplier sheet.
  const library = {
    finish: {
      name:["تشطيب الواجهات","Front finishes"],
      intro:["التشطيب هو الطبقة الظاهرة. قارن العيّنات على نفس نوع اللوح وبنفس تفاصيل الحواف.","Compare visible finishes on the same core with equivalent edging."],
      options:[
        ["hpl",["لامينيت HPL","HPL laminate"],["طبقة لامينيت مضغوطة تُلصق على لوح.","A high-pressure laminate sheet bonded to a core."],
         ["واجهات مسطحة بألوان وعروق متنوعة.","Flat fronts with a choice of colours and grain patterns."],
         ["افحص التقاء شريط الحافة بالوجه عند الأركان.","Inspect the edge band where it meets the face at corners."],
         ["اطلب كود الديكور وسُمك الطبقة ونوع الحافة.","Ask for the décor code, laminate thickness and edge type."]],
        ["acrylic",["أكريليك","Acrylic"],["سطح أكريليك على لوح حامل، بلمعان أو مطفي حسب المجموعة.","Acrylic surface on a core, in gloss or matte depending on the range."],
         ["واجهات بلون موحّد وتفاصيل بسيطة.","Solid-colour fronts with minimal detailing."],
         ["قارن الانعكاس وأثر اللمس تحت إضاءة جانبية.","Check reflections and fingerprints under side lighting."],
         ["اطلب نوع الطبقة السطحية وتعليمات التنظيف ومواصفة الظهر.","Confirm the top coat, cleaning guidance and backing."]],
        ["melamine",["ميلامين","Melamine"],["ورق ديكوري مشبع بالراتنج يُكبس على اللوح.","Resin-treated decorative paper pressed onto a board."],
         ["أجسام الوحدات والأرفف والواجهات المسطحة.","Cabinet interiors, shelves and flat fronts."],
         ["راجع ملمس السطح وتطابق اتجاه العروق بين الضلف.","Check surface texture and grain alignment across doors."],
         ["حدّد نوع القلب وكود اللون وتشطيب الحواف المكشوفة.","Specify core, colour code and exposed edges."]],
        ["veneer",["قشرة خشب طبيعي","Wood veneer"],["طبقة رقيقة من الخشب الطبيعي على لوح حامل.","A thin layer of natural timber bonded to a core."],
         ["واجهات يظهر فيها اختلاف عروق الخشب الطبيعي.","Fronts where natural variation in the grain is welcome."],
         ["شاهد أكثر من عيّنة لتقدير تفاوت اللون والعروق.","View multiple samples to judge grain and colour variation."],
         ["حدّد نوع الخشب واتجاه القشرة والدهان النهائي.","Confirm species, grain direction and final coating."]]
      ]
    },
    board: {
      name:["قلب اللوح","Board cores"],
      intro:["اختيار القلب مرتبط بأبعاد الوحدة واستخدامها. اسم اللوح وحده لا يحدد مقاومة الرطوبة أو تحمّل الرف.","Consider use and dimensions. A board name alone cannot establish moisture performance or shelf capacity."],
      options:[
        ["mdf",["ألياف متوسطة الكثافة MDF","MDF"],["ألياف خشبية مضغوطة مع مادة رابطة.","Wood fibres pressed with a binder."],
         ["واجهات مدهونة أو محفورة حسب الدرجة.","Painted or routed fronts, depending on grade."],
         ["افحص نعومة الحواف بعد الحفر وتجهيز الدهان.","Inspect routed edges and paint preparation."],
         ["اطلب درجة اللوح والسُمك ومعالجة أماكن القطع.","Confirm grade, thickness and cut-edge treatment."]],
        ["chip",["خشب حبيبي","Particleboard"],["حبيبات خشبية مضغوطة بمادة رابطة.","Wood particles pressed with a binder."],
         ["أجسام الخزائن والأرفف المغطاة بطبقة ديكورية.","Cabinet bodies and shelves with decorative facing."],
         ["راجع تثبيت المفصلات وتغطية الحواف.","Check hinge fixings and edging."],
         ["حدّد الدرجة وسُمك الرف وطوله بين الدعامات.","Specify grade, shelf thickness and unsupported span."]],
        ["ply",["أبلكاش","Plywood"],["طبقات قشرة خشبية متقاطعة الاتجاه.","Layers of timber veneer with alternating grain directions."],
         ["وحدات بتفاصيل حواف طبقية أو مكسوّة.","Joinery with exposed layered edges or applied faces."],
         ["افحص انتظام الطبقات وأي فراغات عند الحواف.","Look for uniform layers and gaps at exposed edges."],
         ["اسأل عن نوع الخشب ودرجة اللصق والسُمك.","Ask about timber species, bond class and thickness."]]
      ]
    },
    surface: {
      name:["أسطح العمل","Worktops"],
      intro:["قارن عيّنتين بنفس السُمك وشكل الحافة، وراجع أماكن الوصلات على مخطط مطبخك.","Compare equal thicknesses and edge profiles. Check seams on your kitchen plan."],
      options:[
        ["quartz",["كوارتز","Quartz"],["سطح مركّب من حبيبات معدنية ومادة رابطة.","An engineered surface of mineral particles and a binder."],
         ["عندما تريد تكرار لون أو نمط محدد.","When you want a consistent colour or pattern."],
         ["طابق العيّنة مع اللوح المتاح تحت إضاءة المطبخ.","Match the sample with the slab under kitchen lighting."],
         ["راجع تعليمات الحرارة وكلفة فتحات الحوض والموقد.","Check heat guidance and sink and hob cutout costs."]],
        ["granite",["جرانيت طبيعي","Natural granite"],["حجر طبيعي يختلف نقشه من لوح لآخر.","Natural stone with variations between slabs."],
         ["عندما تفضّل عروقًا طبيعية مميزة.","When individual natural markings are important."],
         ["عاين اللوح بالكامل وحدد اتجاه العروق قرب الوصلات.","Inspect the whole slab and plan grain direction at seams."],
         ["اسأل عن معالجة السطح وتشطيب الحواف وتكلفة التركيب.","Ask about surface treatment, edge finishing and fitting costs."]]
      ]
    },
    glazing: {
      name:["زجاج UPVC","UPVC glazing"],
      intro:["قارن تكوين الزجاج داخل نفس القطاع. الأداء الفعلي يتأثر بالزجاج والقطاع والإحكام والتركيب معًا.","Compare glass units in the same profile. Glass, frame, seals and installation all affect overall performance."],
      options:[
        ["single",["زجاج مفرد","Single glazing"],["لوح زجاج واحد.","One pane of glass."],
         ["عند دراسة فتحة لا تحتاج إلى وحدة متعددة الألواح.","For an opening being considered without a multi-pane unit."],
         ["راجع الشفافية ومدى الخصوصية من الجهتين.","Check visibility and privacy from both sides."],
         ["حدّد نوع الزجاج وسُمكه ومتطلبات الأمان للموقع.","Confirm glass type, thickness and site safety requirements."]],
        ["double",["زجاج مزدوج","Double glazing"],["لوحان يفصل بينهما فراغ محكم.","Two panes separated by a sealed cavity."],
         ["عند مقارنة خيارات العزل الحراري للواجهات الخارجية.","For comparing thermal options on external façades."],
         ["راجع الفاصل والانعكاس وملاءمة القطاع لسُمك الوحدة.","Check spacer, reflections and profile depth."],
         ["اطلب سُمك كل لوح والفاصل وبيانات أداء الشباك كاملًا.","Request pane and cavity widths and whole-window performance."]],
        ["triple",["زجاج ثلاثي","Triple glazing"],["ثلاثة ألواح وفراغان محكمان.","Three panes with two sealed cavities."],
         ["عند دراسة متطلبات حرارية محددة مع قطاع متوافق.","For specific thermal requirements with a compatible frame."],
         ["تحقق من ملاءمة وزن الوحدة للضلفة والإكسسوارات.","Check unit weight against sash and hardware limits."],
         ["اطلب حدود الأبعاد والوزن وبيانات الأداء والتكلفة الإضافية.","Ask about size and weight limits, performance and extra cost."]]
      ]
    }
  };
  let group=product?.startsWith("upvc-") ? "glazing" : "finish";
  const pairs=Object.fromEntries(Object.keys(library).map(k=>[k,[0,1]]));
  const tiles={hpl:0,acrylic:1,melamine:2,veneer:3,mdf:4,chip:2,ply:5,quartz:6,granite:7};
  const validPair=(key,indices)=>Object.hasOwn(library,key) && Array.isArray(indices) &&
    indices.length===2 && indices[0]!==indices[1] && indices.every(n=>Number.isInteger(n)&&library[key].options[n]);
  let requested=null;
  const request=$("material-request");
  function persistPair() {
    preferences.write("comparison",{group,pairs,requested});
  }
  function restorePair() {
    const saved=preferences.read("comparison");
    for (const key of Object.keys(pairs)) {
      const indices=saved?.pairs?.[key];
      pairs[key]=validPair(key,indices) ? indices : [0,1];
    }
    group=typeof saved?.group==="string" && Object.hasOwn(library,saved.group) ? saved.group :
      (product?.startsWith("upvc-") ? "glazing" : "finish");
    const r=saved?.requested;
    requested=typeof r?.group==="string" && validPair(r.group,r.indices) ? r : null;
  }
  function renderRequest() {
    request.hidden=!requested;
    preferences.summary();
    if (!requested) return;
    const data=library[requested.group];
    request.querySelector("span").textContent=tr(["تسعير بديلين","Price both options"])+" · "+tr(data.name)+" — "+
      requested.indices.map(i=>tr(data.options[i][1])).join(" / ");
  }
  request.querySelector("button").onclick=()=>{requested=null;persistPair();renderRequest();};
  $("use-pair").onclick=()=>{
    requested={group,indices:[...pairs[group]]};
    persistPair();
    renderRequest();
  };
  const labels=[["التكوين","Composition"],["متى تفكّر فيه؟","When to consider it"],["ما الذي تفحصه؟","What to check"],["قبل اعتماد السعر","Before approving a price"]];
  function compare(focusSide) {
    const data=library[group], indices=pairs[group];
    $("material-intro").textContent=tr(data.intro);
    $("detail-view").hidden=group==="glazing";
    $("image-note").textContent=group==="glazing" ? tr(["رسم يوضّح عدد الألواح، لا يمثّل السُمك الفعلي.","Schematic pane count, not to scale."]) :
      tr(["صور توضيحية بالذكاء الاصطناعي. اعتمد اللون والملمس من عيّنة فعلية.","AI illustrations. Confirm colour and texture on a physical sample."]);
    $("material-pair").replaceChildren(...indices.map((selected,side)=>{
      const label=el("label");
      const swatch=el("span");
      const code=data.options[selected][0];
      swatch.className="swatch "+code;
      swatch.setAttribute("aria-hidden","true");
      if (Object.hasOwn(tiles,code)) {
        const tile=tiles[code];
        swatch.className="sample-photo compare-photo";
        swatch.style.setProperty("--sheet","url(samples-cd.webp)");
        swatch.style.setProperty("--x",(tile%3)*50+"%");
        swatch.style.setProperty("--y",Math.floor(tile/3)*50+"%");
      }
      const select=el("select");
      select.setAttribute("aria-label",tr(side ? ["الخيار الثاني","Second option"] : ["الخيار الأول","First option"]));
      data.options.forEach((item,n)=>{
        const option=new Option(tr(item[1]),String(n),false,n===selected);
        option.disabled=n===indices[1-side];
        select.add(option);
      });
      select.onchange=()=>{indices[side]=Number(select.value);persistPair();compare(side);};
      label.append(swatch,select);
      return label;
    }));
    const block=$("material-table");
    block.replaceChildren();
    labels.forEach((label,i)=>{
      const row=el("div");
      row.append(el("h3",tr(label)));
      indices.forEach(n=>{
        const text=el("p");
        const name=el("b",tr(data.options[n][1])+" · ");
        text.append(name,tr(data.options[n][i+2]));
        row.append(text);
      });
      block.append(row);
    });
    if (focusSide!==undefined) $("material-pair").querySelectorAll("select")[focusSide].focus({preventScroll:true});
  }
  function drawLibrary() {
    const groups=Object.fromEntries(Object.entries(library).map(([key,data])=>[key,data.name]));
    pills($("material-groups"),groups,group,key=>{group=key;persistPair();compare();});
    compare();
    renderRequest();
  }
  function localize() {
    drawFilters();
    drawLibrary();
    workActions();
  }
  $("swap-pair").onclick=()=>{pairs[group].reverse();persistPair();compare();};
  $("detail-view").onclick=()=>{
    const zoom=$("material-pair").classList.toggle("zoomed");
    $("detail-view").setAttribute("aria-pressed",String(zoom));
  };
  restorePair();
  document.addEventListener("restorechoices",()=>{restorePair();drawLibrary();});
  document.addEventListener("languagechange",localize);
  localize();
  sharedPhoto();
})();
