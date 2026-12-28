const projects = {
  baytWatan: {
    location: { ar: "بيت وطن – دمياط الجديدة", en: "Bayt Watan, New Damietta" },
    title: { ar: "مطبخ بيت وطن بدمياط الجديدة", en: "Bayt Watan kitchen in New Damietta" },
    description: {
      ar: "مطبخ بتوزيع على ثلاثة جوانب، وواجهات لامعة بلون هادئ، وأسطح عمل سوداء. تضيف وحدات العرض الزجاجية والإضاءة الدافئة تفاصيل عملية وأنيقة إلى المساحة.",
      en: "A three-sided kitchen with soft-toned glossy cabinetry and black worktops. Glass display units and warm lighting bring practical, refined details to the space."
    },
    images: ["bayt-watan-kitchen-01.jpg", "bayt-watan-kitchen-02.jpg", "bayt-watan-kitchen-03.jpg"]
  },
  jannaMisr: {
    location: { ar: "دمياط الجديدة – جنة مصر", en: "Janna Misr, New Damietta" },
    title: { ar: "تفاصيل متكاملة لبيت عصري", en: "A cohesive modern home" },
    description: {
      ar: "مشروع سكني في جنة مصر بمدينة دمياط الجديدة، يجمع مطبخًا بواجهات فاتحة وتشطيبات خشبية دافئة، ووحدات حمامات معلقة بأسطح حجرية، ووحدة تلفزيون مع تجاليد خشبية رأسية ووحدة عرض زجاجية مضاءة. تفاصيل متناسقة تجمع الأناقة مع الاستغلال العملي للمساحات.",
      en: "A residential interior project in Janna Misr, New Damietta, featuring a light-toned contemporary kitchen with warm wood accents, floating stone-top bathroom vanities, and a bespoke TV wall with vertical timber slats and an illuminated glass display."
    },
    video: "janna-misr-project.mp4",
    images: ["janna-misr-tv-03.webp", "janna-misr-tv-01.webp", "janna-misr-tv-02.webp", "janna-misr-kitchen-01.webp", "janna-misr-bathroom-01.webp", "janna-misr-bathroom-02.webp", "janna-misr-bathroom-03.webp", "janna-misr-bathroom-04.webp", "janna-misr-bathroom-05.webp", "janna-misr-bathroom-06.webp"]
  },

  madinaty: {
    location: { ar: "مدينتي", en: "Madinaty" },
    title: { ar: "مطبخ مودرن فاخر بجزيرة مركزية", en: "Luxury modern kitchen with island" },
    description: {
      ar: "تصميم معاصر يجمع الواجهات اللامعة والأسطح بنقشة رخامية مع جزيرة مركزية بواجهة مضلعة، ووحدات أجهزة مدمجة ووحدة عرض زجاجية مضاءة.",
      en: "A contemporary composition of high-gloss cabinetry, marble-effect surfaces and a fluted central island, completed with integrated appliances and an illuminated glass display."
    },
    images: ["madinaty-01.webp", "madinaty-02.webp", "madinaty-03.webp"]
  },
  mansoura: {
    location: { ar: "المنصورة", en: "Mansoura" },
    title: { ar: "مطبخ مودرن بتوزيع حرف U", en: "Modern U-shaped kitchen" },
    description: {
      ar: "توزيع يستثمر المساحة ويوفر أسطح عمل وتخزين واسعة، مع مزيج متوازن بين دفء الخشب والوحدات العلوية اللامعة وتفاصيل معدنية ذهبية.",
      en: "A space-efficient U-shaped layout with generous work surfaces and storage, balancing warm wood tones, glossy upper cabinets and subtle gold accents."
    },
    images: ["mansoura-01.webp", "mansoura-02.webp", "mansoura-03.webp"]
  },
  mansouraHome: {
    location: { ar: "المنصورة", en: "Mansoura" },
    title: { ar: "مطبخ وخزائن سكنية في المنصورة", en: "Mansoura kitchen and bespoke storage" },
    description: {
      ar: "مشروع سكني يجمع مطبخًا بواجهات فاتحة ووحدات عرض زجاجية مضاءة، وغرفة ملابس بتشطيب خشبي وأبواب زجاجية، إلى جانب وحدة تلفزيون ووحدة حمام.",
      en: "A residential project bringing together a light-toned kitchen with illuminated glass displays, a wood-finish dressing room with glass doors, a TV unit and a bathroom vanity."
    },
    images: ["mansoura-home-kitchen-01.jpg", "mansoura-home-kitchen-02.jpg", "mansoura-home-kitchen-03.jpg", "mansoura-home-kitchen-04.jpg", "mansoura-home-dressing-01.jpg", "mansoura-home-dressing-02.jpg", "mansoura-home-dressing-03.jpg", "mansoura-home-tv-01.jpg"]
  },
  mashreq: {
    location: { ar: "التجمع الخامس", en: "New Cairo" },
    title: { ar: "تأثيث وتجهيز مقر شركة المشرق", en: "Al Mashreq corporate interior fit-out" },
    description: {
      ar: "تجهيز متكامل لمساحات الاستقبال والانتظار والاجتماعات، مع وحدات خشبية مخصصة وتجاليد حائط وإضاءة معمارية موحدة الهوية.",
      en: "A complete reception, lounge and meeting-room fit-out with custom joinery, wall cladding and a cohesive architectural lighting language."
    },
    images: ["mashreq-01.webp", "mashreq-02.webp", "mashreq-03.webp", "mashreq-04.webp"]
  },
  shorouk: {
    location: { ar: "مدينة الشروق", en: "El Shorouk" },
    title: { ar: "تجهيز مطابخ وحدات سكنية", en: "Multi-unit residential kitchen fit-out" },
    description: {
      ar: "مجموعة مطابخ لوحدات سكنية بتوزيعات وتشطيبات متنوعة تراعي مساحة كل وحدة، مع الحفاظ على اتساق جودة التصنيع ودقة التنفيذ.",
      en: "A multi-unit residential fit-out with layouts and finishes tailored to each home while maintaining consistent build quality and execution."
    },
    images: ["shorouk-01.webp", "shorouk-02.webp", "shorouk-03.webp", "shorouk-04.webp"]
  },
  obour: {
    location: { ar: "مدينة العبور", en: "El Obour" },
    title: { ar: "مطبخ مفتوح مع بار ووحدات عرض", en: "Open-plan kitchen with breakfast bar" },
    description: {
      ar: "تصميم يجمع مساحة التحضير والضيافة، مع بار مكسو بالحجر وإضاءة دافئة ووحدات عرض زجاجية ممتدة تمنح المشروع حضورًا مميزًا.",
      en: "An open-plan kitchen uniting preparation and hosting, with a stone-clad breakfast bar and illuminated full-height glass displays."
    },
    images: ["obour-01.webp", "obour-02.webp"]
  },
  rehab: {
    location: { ar: "الرحاب", en: "Al Rehab" },
    title: { ar: "مطبخ مودرن بتخطيط متوازٍ", en: "Modern galley kitchen" },
    description: {
      ar: "تصميم متوازٍ يستثمر امتداد المساحة بكفاءة ويوفر مسارين للعمل والتخزين، بواجهات عاجية لامعة وأسقف داكنة وإضاءة سفلية.",
      en: "An efficient galley layout with two generous work and storage runs, ivory gloss cabinetry, dark surfaces and integrated plinth lighting."
    },
    images: ["rehab-01.webp", "rehab-02.webp"]
  },
  ahmed: {
    location: { ar: "دمياط الجديدة", en: "New Damietta" },
    title: { ar: "مطبخ مودرن مخصص", en: "Custom modern kitchen" },
    description: {
      ar: "واجهات فاتحة لامعة مع وحدات عرض زجاجية بإضاءة دافئة، وأسقف داكنة بنقشة رخامية وبار مفتوح يربط المطبخ بمساحة المعيشة.",
      en: "Light high-gloss cabinetry with warm illuminated glass displays, dark marble-effect worktops and an open bar connecting the kitchen to the living space."
    },
    images: ["ahmed-01.webp", "ahmed-02.webp"]
  },
  wardrobes: {
    location: { ar: "مختارات من أعمالنا", en: "Selected work" },
    title: { ar: "وحدات وخزائن مصممة حسب الطلب", en: "Bespoke wardrobes and storage" },
    description: {
      ar: "دواليب وغرف ملابس ووحدات عرض تجمع بين التقسيم العملي وجودة التشطيب والإضاءة المدروسة، مع حلول تناسب كل مساحة.",
      en: "Wardrobes, dressing rooms and display units combining practical organization, refined finishes and considered lighting for every space."
    },
    images: ["wardrobe-01.webp", "wardrobe-02.webp", "wardrobe-03.webp", "wardrobe-04.webp"]
  },
  vanities: {
    location: { ar: "مختارات من أعمالنا", en: "Selected work" },
    title: { ar: "وحدات حمامات مصممة حسب الطلب", en: "Bespoke bathroom vanities" },
    description: {
      ar: "وحدات حمامات تجمع بين الأناقة والاستخدام العملي، بتقسيمات ذكية وتشطيبات متنوعة تناسب كل مساحة وأسلوب.",
      en: "Tailor-made bathroom vanities combining refined design, practical storage and finishes selected to complement every space."
    },
    images: ["vanity-01.webp", "vanity-02.webp", "vanity-03.webp", "vanity-04.webp"]
  }
};

const root = document.documentElement;
const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const languageToggle = document.querySelector(".language-toggle");
const dialog = document.querySelector("#project-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogTitle = document.querySelector("#dialog-title");
const dialogLocation = document.querySelector("#dialog-location");
const dialogDescription = document.querySelector("#dialog-description");
const dialogCounter = document.querySelector("#dialog-counter");
const thumbnails = document.querySelector("#dialog-thumbnails");
let activeProject = null;
let activeImage = 0;

function currentLanguage() {
  return root.dataset.lang === "en" ? "en" : "ar";
}

const defaultTitle = document.title;
const projectType = document.querySelector("#project-type");
const opening = document.querySelector("#opening");
const product = root.dataset.product;
const matchingOption = Array.from(projectType.options).find(o => product && o.dataset.key === product);
if (matchingOption) matchingOption.selected = true;
function syncOpening() {
  const key = projectType.selectedOptions[0]?.dataset.key;
  opening.hidden = opening.disabled = !key?.startsWith("upvc-");
  document.dispatchEvent(new Event("projectkindchange"));
}
projectType.addEventListener("change", syncOpening);
window.addEventListener("pageshow", syncOpening);
syncOpening();

function updateSelectOptions() {
  const lang = currentLanguage();
  document.querySelectorAll("#quote-form option[data-ar]").forEach((option) => {
    option.textContent = option.dataset[lang];
    if (option.parentElement.id !== "fit-level") option.value = option.dataset[lang];
  });
}

function setLanguage(lang) {
  root.dataset.lang = lang;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = lang === "ar" ? defaultTitle :
    (root.dataset.title || "Kitchens, wardrobes & UPVC") + " | MM FRATELLI INTERIORS";
  menuToggle.setAttribute("aria-label", lang === "ar" ? "القائمة" : "Menu");
  updateSelectOptions();
  if (activeProject) renderDialog();
  document.dispatchEvent(new Event("languagechange"));
  try { localStorage.setItem("fratelli-language", lang); } catch (_) {}
}

languageToggle.addEventListener("click", () => setLanguage(currentLanguage() === "ar" ? "en" : "ar"));

menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.classList.toggle("open", open);
  nav.classList.toggle("open", open);
});

nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.classList.remove("open");
  nav.classList.remove("open");
}));

window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 32), { passive: true });

function renderDialog() {
  const lang = currentLanguage();
  const project = projects[activeProject];
  if (!project) return;
  const videoWrap = document.querySelector("#dialog-video-wrap");
  const video = document.querySelector("#dialog-video");
  videoWrap.hidden = !project.video;
  if (project.video && video.getAttribute("src") !== project.video) video.src = project.video;
  if (!project.video) { video.pause(); video.removeAttribute("src"); video.load(); }
  document.querySelector("#dialog-video-label").textContent = lang === "ar" ? "شاهد تفاصيل المشروع" : "Watch the project tour";
  dialogImage.style.objectFit = activeProject === "jannaMisr" ? "contain" : "cover";
  document.dispatchEvent(new Event("gallerychange"));
  dialogImage.src = `${project.images[activeImage]}`;
  dialogImage.alt = `${project.title[lang]} — ${activeImage + 1}`;
  const pageLink = document.querySelector("#work-page");
  pageLink.href = "work-" + activeProject + ".html";
  pageLink.hidden = root.dataset.work === activeProject;
  dialogTitle.textContent = project.title[lang];
  dialogLocation.textContent = project.location[lang];
  dialogDescription.textContent = project.description[lang];
  dialogCounter.textContent = `${String(activeImage + 1).padStart(2, "0")} / ${String(project.images.length).padStart(2, "0")}`;
  thumbnails.innerHTML = "";
  project.images.forEach((image, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = index === activeImage ? "active" : "";
    button.setAttribute("aria-label", `${lang === "ar" ? "عرض الصورة" : "Show image"} ${index + 1}`);
    const thumbnail = document.createElement("img");
    thumbnail.src = `${image}`;
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    button.appendChild(thumbnail);
    button.addEventListener("click", () => { activeImage = index; renderDialog(); });
    thumbnails.appendChild(button);
  });
}

function projectPhotoLink() {
  return "https://mmfratelli.com/#work=" + activeProject + "&photo=" + (activeImage + 1);
}

function openProject(projectId, start = 0) {
  activeProject = projectId;
  activeImage = start;
  renderDialog();
  dialog.showModal();
  dialog.querySelector(".dialog-shell").scrollTop = 0;
  dialog.querySelector(".dialog-copy").scrollTop = 0;
  document.body.style.overflow = "hidden";
}

document.querySelectorAll("[data-project]").forEach((button) => {
  button.addEventListener("click", () => openProject(button.dataset.project, Number(button.dataset.start || 0)));
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
document.querySelector(".dialog-prev").addEventListener("click", () => {
  const count = projects[activeProject].images.length;
  activeImage = (activeImage - 1 + count) % count;
  renderDialog();
});
document.querySelector(".dialog-next").addEventListener("click", () => {
  const count = projects[activeProject].images.length;
  activeImage = (activeImage + 1) % count;
  renderDialog();
});
document.querySelector("#dialog-cta").addEventListener("click", () => {
  const imageName = projects[activeProject].images[activeImage];
  const key = product || (/(wardrobe|dressing)/.test(imageName) ? "dressing-rooms"
    : /(vanity|bathroom)/.test(imageName) ? "vanities"
    : /(-tv-|mashreq)/.test(imageName) ? "interiors" : "kitchens");
  if (!projectType.value) {
    const choice = Array.from(projectType.options).find(o => o.dataset.key === key);
    if (choice) choice.selected = true;
    syncOpening();
  }
  const notes = document.querySelector("#project-details");
  const ref = dialogLocation.textContent + " — " + dialogTitle.textContent +
    " · " + (currentLanguage() === "ar" ? "صورة " : "Photo ") + (activeImage + 1);
  const link = projectPhotoLink();
  if (!notes.value.split("\n").includes(link)) {
    notes.value = [notes.value.trim(), ref, link].filter(Boolean).join("\n");
  }
  dialog.close();
});
dialog.addEventListener("close", () => { document.querySelector("#dialog-video").pause(); document.body.style.overflow = ""; activeProject = null; });
dialog.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  const inside = event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
  if (event.target === dialog && !inside) dialog.close();
});

// Only catalogue choices are persisted. No contact, project notes or appointment fields.
const preferences = (() => {
  const prefix = "fratelli.quote.v1.";
  let available = true;
  const memory = new Map();
  const read = key => {
    if (!available) return memory.get(key);
    try {
      const raw = localStorage.getItem(prefix+key);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch { return null; }
    } catch { available=false; return memory.get(key); }
  };
  const write = (key,value) => {
    memory.set(key,value);
    if (available) {
      try {
        if (value == null) localStorage.removeItem(prefix+key);
        else localStorage.setItem(prefix+key,JSON.stringify(value));
      } catch { available=false; }
    }
    summary();
  };
  function summary() {
    const count = document.querySelectorAll("#sample-list li, #brands input:checked, #material-request:not([hidden]), #design-summary:not([hidden]), #finish-summary:not([hidden]), #guide-summary:not([hidden])").length;
    const ar = currentLanguage()==="ar";
    document.querySelectorAll(".choice-count").forEach(node=>{
      node.textContent=(ar ? "اختيارات الطلب" : "Quote selections")+" ("+count+")";
    });
    document.getElementById("clear-choices").hidden=!count;
    document.getElementById("storage-info").textContent=available ?
      (ar ? "الخامات والماركات والمقارنة محفوظة على هذا المتصفح. لا نحفظ بيانات التواصل أو موعد المعاينة هنا." : "Materials, brands and comparisons stay in this browser. Contact and appointment details are not saved here.") :
      (ar ? "التخزين غير متاح. اختياراتك متاحة في هذه الصفحة فقط." : "Storage unavailable. Choices last only on this page.");
  }
  function restore() {
    document.dispatchEvent(new Event("restorechoices"));
    summary();
  }
  document.getElementById("clear-choices").onclick=()=>{
    if (!confirm(currentLanguage()==="ar" ? "مسح الترشيح والمقاسات والتصميم والتشطيبات والخامات والماركات والمقارنة من طلبك؟" : "Clear recommendation, measurements, design, finishes, materials, brands and comparisons from your request?")) return;
    for (const key of ["samples","brands","comparison","design","finish","guide"]) write(key,null);
    restore();
  };
  window.addEventListener("storage",e=>{if(!e.key || e.key.startsWith(prefix)) restore();});
  window.addEventListener("pageshow",restore);
  document.addEventListener("languagechange",summary);
  return {read,write,summary};
})();
const intent = document.querySelector("#intent");
const visit = document.querySelector("#visit-slot");
const amount = document.querySelector("#amount");
const basis = document.querySelector("#basis");
const fitLevel = document.getElementById("fit-level");
const fitKey = "fratelli-fit-v1";
function displayFit() {
  document.dispatchEvent(new Event("fitchange"));
  document.querySelectorAll("[data-fit]").forEach(button => {
    button.setAttribute("aria-pressed",String(button.dataset.fit === fitLevel.value));
  });
  const ar = currentLanguage() === "ar";
  document.getElementById("fit-status").textContent = fitLevel.value
    ? (ar ? "اختيارك ✓ " : "Selected ✓ ") + fitLevel.selectedOptions[0].dataset[currentLanguage()]
    : (ar ? "ممكن تسيب الاختيار لفريق فراتيللي" : "You can ask our team for guidance");
}
function saveFit() {
  try { localStorage.setItem(fitKey,fitLevel.value); } catch (_) {}
  displayFit();
}
function restoreFit() {
  try {
    const value = localStorage.getItem(fitKey);
    if (Array.from(fitLevel.options).some(o=>o.value===value)) fitLevel.value=value;
  } catch (_) {}
  displayFit();
}
document.querySelectorAll("[data-fit]").forEach(button => {
  button.onclick=()=>{
    fitLevel.value=button.dataset.fit===fitLevel.value ? "" : button.dataset.fit;
    saveFit();
  };
});
fitLevel.onchange=saveFit;
window.addEventListener("pageshow",restoreFit);
document.addEventListener("languagechange",displayFit);
restoreFit();
function refreshRequest() {
  visit.disabled = visit.hidden = intent.selectedIndex !== 1;
  document.getElementById("online-visit").hidden=visit.hidden;
  document.getElementById("visit-day").min = new Intl.DateTimeFormat("sv-SE",{
    timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"
  }).format(new Date());
  const pieces = basis.selectedIndex === 2;
  amount.step = pieces ? "1" : "0.001";
  amount.min = pieces ? "1" : "0.001";
  if (amount.value) document.getElementById("quantity").open=true;
}
intent.addEventListener("change", refreshRequest);
document.querySelector("[data-survey]").onclick=()=>{
  intent.selectedIndex=1;
  refreshRequest();
};
document.getElementById("visit-day").addEventListener("focus",refreshRequest);
basis.onchange=refreshRequest;
amount.oninvalid=()=>{document.getElementById("quantity").open=true;};
window.addEventListener("pageshow",refreshRequest);
document.addEventListener("languagechange",refreshRequest);
let renewCode=location.hash.startsWith("#renew-")?location.hash.slice(7):"";
if (renewCode && window.renewChoice?.(renewCode,0)) {
  const box=document.createElement("div"), label=document.createElement("p"), remove=document.createElement("button");
  box.className="form-wide";
  box.id="renew-summary";
  remove.type="button";
  remove.className="button button-ghost";
  box.append(label,remove);
  projectType.closest("label").after(box);
  projectType.querySelector('[data-key="kitchens"]').selected=true;
  projectType.dispatchEvent(new Event("change"));
  intent.selectedIndex=1;
  refreshRequest();
  const updateRenew=()=>{
    const english=currentLanguage()==="en";
    box.hidden=!renewCode||projectType.selectedOptions[0]?.dataset.key!=="kitchens";
    label.textContent=(english?"Renovation · ":"تجديد المطبخ · ")+renewChoice(renewCode,+english);
    remove.textContent=english?"Remove selections":"إزالة الاختيارات";
  };
  document.addEventListener("languagechange",updateRenew);
  projectType.addEventListener("change",updateRenew);
  remove.onclick=()=>{renewCode="";box.remove();};
  updateRenew();
  history.replaceState(null,"","#quote");
  document.getElementById("quote").scrollIntoView();
}
function collectBrief() {
  const lang = currentLanguage();
  const name = document.querySelector("#client-name").value.trim();
  const phone = document.querySelector("#client-phone").value.trim();
  const city = document.querySelector("#client-city").value.trim();
  const type = document.querySelector("#project-type").value;
  const lines = [];
  const renewal=document.getElementById("renew-summary");
  if(renewal&&!renewal.hidden)lines.push(renewal.querySelector("p").textContent);
  const guide=document.getElementById("guide-summary");
  if (!guide.hidden) lines.push(guide.querySelector("span").textContent);
  const design=document.getElementById("design-summary");
  if (!design.hidden) lines.push(design.querySelector("span").textContent);
  const finish=document.getElementById("finish-summary");
  if (!finish.hidden && projectType.selectedOptions[0]?.dataset.key==="kitchens") lines.push(finish.querySelector("span").textContent);
  if (root.dataset.work) lines.push("https://mmfratelli.com/work-" + root.dataset.work + ".html");
  if (intent.selectedIndex === 1) {
    lines.push(intent.selectedOptions[0].textContent);
    const day = document.getElementById("visit-day").value;
    const period = document.getElementById("visit-period");
    const stage = document.getElementById("visit-stage");
    if (day) lines.push((lang==="ar" ? "تاريخ مقترح: " : "Preferred date: ")+day);
    if (period.selectedIndex>0) lines.push((lang==="ar" ? "الفترة: " : "Time: ")+period.selectedOptions[0].textContent);
    if (stage.selectedIndex>0) lines.push((lang==="ar" ? "حالة الموقع: " : "Site: ")+stage.selectedOptions[0].textContent);
    const time = document.querySelector("#visit-time").value.trim();
    if (time) lines.push((lang === "ar" ? "ملاحظات المعاينة: " : "Survey notes: ") + time);
  }
  const brands = Array.from(document.querySelectorAll("#brands input:checked"), field => field.value);
  if (brands.length) lines.push((lang === "ar" ? "ماركات مفضلة: " : "Preferred brands: ") + brands.join(", "));
  if (fitLevel.value) lines.push((lang==="ar"?"مستوى التجهيز — ":"Fit-out — ")+fitLevel.selectedOptions[0].dataset[lang]);
  if (amount.value && amount.validity.valid) lines.push((lang==="ar"?"الكمية التقريبية — ":"Approximate quantity — ")+amount.value+" "+basis.selectedOptions[0].dataset[lang]);
  document.querySelectorAll("#sample-list li span").forEach(item => lines.push(item.textContent));
  const comparison = document.querySelector("#material-request");
  if (comparison && !comparison.hidden) lines.push(comparison.querySelector("span").textContent);
  if (!opening.disabled) {
    const fields = [
      ["qty", "عدد الفتحات", "Quantity"],
      ["opening-style", "الفتح", "Opening"],
      ["opening-width", "العرض (سم)", "Width (cm)"],
      ["opening-height", "الارتفاع (سم)", "Height (cm)"]
    ];
    for (const [id, ar, en] of fields) {
      const value = document.getElementById(id).value;
      if (value) lines.push((lang === "ar" ? ar : en) + ": " + value);
    }
  }
  lines.push(document.querySelector("#project-details").value.trim());
  const details = lines.filter(Boolean).join("\n");
  return {lang,name,phone,city,type,details};
}
document.querySelector("#quote-form").addEventListener("submit", event => {
  event.preventDefault();
  const {lang,name,phone,city,type,details}=collectBrief();
  const message = lang === "ar"
    ? `مرحبًا MM FRATELLI، أرغب في طلب عرض سعر.\n\nالاسم: ${name}\nرقم الهاتف: ${phone}\nالمدينة: ${city}\nنوع المشروع: ${type}\nالتفاصيل: ${details || "لم تُذكر"}`
    : `Hello MM FRATELLI, I would like to request a quotation.\n\nName: ${name}\nPhone: ${phone}\nCity: ${city}\nProject type: ${type}\nDetails: ${details || "Not provided"}`;
  window.open(`https://wa.me/201002400999?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

// Isolated QA only; no live endpoint is configured. Existing WhatsApp and survey booking are unchanged.
if (location.hostname === "fratelli.test" && new URLSearchParams(location.search).get("erpLeadQA") === "1") {
  import("./erp-lead-ui.mjs").then(({mountQuoteIntake})=>mountQuoteIntake({collectBrief,currentLanguage,endpoint:"/api/website/lead"})).catch(()=>{});
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .08, rootMargin: "0px 0px -35px" });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#year").textContent = new Date().getFullYear();

let savedLanguage = "ar";
try { savedLanguage = localStorage.getItem("fratelli-language") || "ar"; } catch (_) {}
setLanguage(savedLanguage === "en" ? "en" : "ar");

document.querySelectorAll("[data-gallery-index]").forEach(button => {
  button.addEventListener("click", () => openProject(root.dataset.work, Number(button.dataset.galleryIndex)));
});
