/* WEB.14 • Local recommendations. Only confirmed preferences enter the brief. */
function setupGuide(samples,openSample){
  "use strict";
  const $=id=>document.getElementById(id);
  const t=pair=>pair.split("|")[currentLanguage()==="ar"?0:1];
  const form=$("guide-form"),kind=$("guide-kind"),need=$("guide-need"),tier=$("guide-tier"),walls=$("guide-walls");
  const width=$("guide-width"),depth=$("guide-depth"),result=$("guide-result"),summary=$("guide-summary");
  const products=Array.from(projectType.options).filter(o=>o.dataset.key);
  const levels=Array.from(fitLevel.options);
  const kitchen="kitchens",wardrobe="dressing-rooms";
  const configs={
    kitchens:["rehab-01.webp","تخزين أكتر|More storage","طبخ يومي|Daily cooking","سهولة التنظيف|Easy cleaning","استقبال وضيافة|Entertaining"],
    "dressing-rooms":["thumb-mansoura-home-dressing-01.webp","ملابس معلّقة|Hanging clothes","ملابس مطوية|Folded clothes","أحذية وإكسسوارات|Shoes & accessories"],
    vanities:["vanity-01.webp","تخزين|Storage","سهولة التنظيف|Easy cleaning"],
    interiors:["mashreq-01.webp","استقبال العملاء|Reception","مساحة عمل|Workstations","عرض المنتجات|Product display"],
    "upvc-windows":["thumb-upvc-villa-window.webp","تهوية|Ventilation","هدوء وعزل|Noise reduction","توفير المساحة|Save space"],
    "upvc-doors":["thumb-upvc-villa-door.webp","سهولة المرور|Easy access","عزل|Insulation","توفير المساحة|Save space"]
  };
  const wallOptions=["لسه مش متأكد|Not sure","حائط واحد|One wall","حائطان متجاوران|Adjacent walls","حائطان متقابلان|Opposite walls","ثلاثة حوائط|Three walls"];
  const selectedKey=()=>projectType.selectedOptions[0]?.dataset.key;
  const levelName=value=>levels.find(o=>o.value===value).dataset[currentLanguage()];
  function options(input,labels,values,chosen){
    input.replaceChildren(...labels.map((label,i)=>new Option(label,values?values[i]:String(i))));
    if(Array.from(input.options).some(o=>o.value===chosen))input.value=chosen;
  }
  function choices(key,priority="0"){
    const opening=key.startsWith("upvc-");
    const labels=opening?["عرض الفتحة|Opening width","ارتفاع الفتحة|Opening height"]:key===kitchen?["عرض الغرفة|Room width","طول الغرفة|Room length"]:["عرض المساحة|Available width","عمق المساحة|Available depth"];
    [width,depth].forEach((input,i)=>input.previousElementSibling.textContent=t(labels[i])+t(" (سم)| (cm)"));
    options(need,configs[key].slice(1).map(t),null,priority);
    walls.parentElement.hidden=walls.disabled=key!==kitchen;
  }
  function labels(){
    const key=kind.value||selectedKey()||kitchen;
    options(kind,products.map(o=>o.dataset[currentLanguage()]),products.map(o=>o.dataset.key),key);
    options(tier,levels.map(o=>o.dataset[currentLanguage()]),levels.map(o=>o.value),tier.options.length?tier.value:fitLevel.value);
    options(walls,wallOptions.map(t),null,walls.value);
    choices(key,need.value);
  }
  const read=()=>({key:kind.value,n:+need.value,w:+width.value,d:+depth.value,wall:walls.disabled?0:+walls.value,level:tier.value});
  function plan({key,n,w,d,wall,level}){
    const basic=level==="essential",premium=level==="premium";
    let layout,why,check,ids,img=configs[key][0];
    if(key===kitchen){
      const narrow=w&&d&&Math.min(w,d)<230;
      const small=w&&d&&Math.min(w,d)<280;
      const shape=narrow&&wall!==2?1:wall===4&&small?2:wall;
      const reduced=shape!==wall;
      layout=["تحديد حائط الخدمات أولًا|Start with the service wall","توزيع مستقيم|Single-wall layout","توزيع حرف L|L-shaped kitchen","توزيع متوازٍ|Galley kitchen","توزيع حرف U|U-shaped kitchen"][shape];
      why=["حدّد مكان الحوض والأجهزة قبل اختيار شكل المطبخ.|Locate plumbing and appliances before choosing a layout.","تجميع الوحدات على جانب واحد يترك مساحة للحركة.|Keep cabinets on one side to free up circulation.","الركنة تربط التحضير بالغسيل وتترك جانبًا مفتوحًا.|Connect prep and washing while keeping one side open.","وزّع التحضير والغسيل على جانبين لتقليل التنقل.|Split preparation and washing across the two runs.","ثلاثة جوانب تتيح سطح عمل متصلًا وتخزينًا إضافيًا.|Three connected runs provide more worktop and storage."][shape];
      if(reduced)why="المساحة المحدودة تخلّينا نبدأ بجوانب أقل لتوسيع الممر. راجع فتح الأجهزة والأبواب.|Start with fewer runs to leave a wider aisle. Check appliance and door swings.";
      if(shape===2||shape===1)img="bayt-watan-kitchen-01.jpg";
      if(n===3&&shape===0)img="madinaty-01.webp";
      check=["راجع مسار فتح وحدة المؤن أمام الأجهزة.|Check pantry clearance against appliances.","حدّد مكان الشفاط والبوتاجاز ومخارج الخدمات.|Confirm extraction, hob and utilities.","اطلب عينة واختبر تنظيفها وراجع غلق الحواف.|Test cleaning on a sample and inspect sealed edges.","راجع الحركة حول الجلسة قبل إضافة بار أو جزيرة.|Check circulation around seating before adding an island or bar."][n];
      ids=[premium&&n!==2?8:0,basic?7:6,[15,14,17,19][n],basic?9:premium?11:10];
    }else if(key===wardrobe){
      layout=["تعليق بطولين|Two hanging heights","أرفف قابلة للتعديل|Adjustable shelves","ركن مخصص للأحذية|Dedicated shoe storage"][n];
      why=["افصل القطع الطويلة عن القمصان لاستغلال الارتفاع.|Separate long garments from shirts to use the available height.","غيّر المسافات بين الرفوف مع احتياجاتك.|Adapt shelf spacing to changing storage needs.","خلّي الأحذية في الجزء السفلي والأغراض الصغيرة في درج.|Keep shoes low and small accessories in a drawer."][n];
      check=d&&d<60?"راجع عمق الشماعات وفكّر في تعليق أمامي.|Check hanger depth and consider front-facing hanging.":"راجع مساحة فتح الضلف والأدراج أمام السرير.|Check clearance for doors and drawers by the bed.";
      ids=[basic?2:premium?3:0,[23,10,21][n],premium?19:9];
    }else if(key==="vanities"){
      layout=n?"وحدة معلّقة|Wall-hung vanity":"أدراج حول الصرف|Drawers around plumbing";
      why=n?"الفراغ أسفل الوحدة يسهّل تنظيف الأرضية.|Clear space below makes cleaning easier.":"تقسيم الدرج حول السيفون يستفيد من الفراغ.|Shape drawers around the trap to recover storage.";
      check="راجع الصرف وتحمل الحائط وعزل الحواف من المياه.|Verify plumbing, wall support and moisture sealing.";
      ids=[0,basic?7:6,n?12:10];
    }else if(key==="interiors"){
      layout=["كاونتر استقبال|Reception counter","مكاتب بتخزين جانبي|Desks with side storage","وحدات عرض مضاءة|Illuminated displays"][n];
      why=["افصل حركة الزوّار عن مساحة الفريق.|Separate visitor flow from staff work areas.","اترك سطح المكتب متاحًا للعمل.|Keep work surfaces clear.","وجّه الإضاءة نحو المنتجات المعروضة.|Direct lighting towards displayed products."][n];
      check="حدّد المداخل والمقابس ومسارات الكابلات.|Mark entrances, sockets and cable routes.";
      ids=[premium?3:0,n===2?18:10,basic?12:19];
    }else{
      const door=key==="upvc-doors";
      layout=n===2?(door?"باب جرّار|Sliding door":"شباك جرّار|Sliding window"):(door?"باب مفصلي|Hinged door":"شباك مفصلي|Casement window");
      why=n===2?"الحركة الجانبية توفر مساحة دوران الضلفة.|Sliding saves swing space.":n===1?"راجع إحكام الجوانات وتركيب الزجاج مع القطاع.|Review gasket seals and glazing with the profile.":door?"اختَر اتجاه الفتح حسب مسار الدخول.|Choose the swing to suit the entry path.":"راجع اتجاه الفتح للاستفادة من التهوية.|Choose opening direction for airflow.";
      check=premium?"اطلب مواصفات الزجاج والتدعيم والأقفال وراجع وزن الضلفة.|Review glazing, reinforcement, locks and sash weight.":"راجع القياسات في ثلاث نقاط وطريقة الفتح قبل الاعتماد.|Check three-point measurements and opening type.";
      ids=door?[24,25]:[24,25,26];
    }
    const spaceHint=!w||!d?"":key===kitchen?
      t("راجع مواضع الشبابيك والأبواب قبل تثبيت التوزيع.|Confirm doors and windows before settling on a layout."):
      key.startsWith("upvc-")?t(w>d?"ناقش تقسيم الفتحة العريضة إلى ضلف.|Discuss splitting the wide opening into panels.":"راجع ارتفاع المقبض وتقسيم الفتحة.|Check handle height and panel divisions."):
      key===wardrobe?t(w<140?"ابدأ بتقسيم رأسي مدمج.|Start with a compact vertical arrangement.":"افصل التخزين اليومي عن الموسمي.|Separate daily and seasonal storage."):
      key==="vanities"?t(w<90?"ابدأ بحوض واحد مع مراجعة عمقه.|Start with one basin and check its depth.":"اترك مساحة جانبية للأغراض اليومية.|Leave side space for everyday items."):
      t(w>d?"وزع الوحدات على الحائط الطويل.|Use the longer wall for storage.":"اترك مسار الحركة بطول المكان.|Keep a clear path along the space.");
    const levelHint=basic?"ابدأ بالوظائف الأساسية وقارن البدائل قبل الإضافات.|Prioritise essential functions before optional upgrades.":premium?"اطلب مقارنة عينات التشطيب ومواصفات الحركة والضمان.|Compare finish samples, operating hardware and warranties.":level?"وازن بين سهولة الاستخدام والتشطيب اليومي.|Balance everyday usability and finishing details.":"اطلب من الفريق مقارنة مستويات التجهيز.|Ask the team to compare fit-out levels.";
    return {layout:t(layout),why:t(why),check:[t(check),spaceHint].filter(Boolean).join(" "),ids,img,hint:t(levelHint)};
  }
  function details(data){
    const {layout,ids}=plan(data);
    return [t("ترشيح مبدئي|Initial recommendation"),layout,t(configs[data.key][1+data.n]),
      data.wall?t(wallOptions[data.wall]):"",data.w&&data.d?data.w+" × "+data.d+t(" سم| cm"):"",
      ids.map(i=>t(samples[i][1])).join(" · ")].filter(Boolean).join(" — ");
  }
  let attached=null;
  function sync(){
    const active=attached&&attached.key===selectedKey();
    summary.hidden=!active;
    summary.querySelector("span").textContent=active?details({...attached,level:fitLevel.value}):"";
    preferences.summary();
  }
  function restore(){
    const v=preferences.read("guide");
    attached=v&&products.some(o=>o.dataset.key===v.key)&&levels.some(o=>o.value===v.level)&&
      Number.isInteger(v.n)&&v.n>=0&&v.n<configs[v.key].length-1&&Number.isInteger(v.wall)&&v.wall>=0&&v.wall<5&&
      [v.w,v.d].every(x=>Number.isInteger(x)&&x>=0&&x<=9999)?v:null;
    if(attached&&!projectType.value){projectType.querySelector('[data-key="'+attached.key+'"]').selected=true;syncOpening();}
    sync();
  }
  function show(){
    const data=read(),rec=plan(data);
    $("guide-photo").src=rec.img;
    $("guide-layout").textContent=rec.layout;
    $("guide-size").textContent=data.w?data.w+" × "+data.d+t(" سم| cm"):"";
    $("guide-why").textContent=rec.why;
    $("guide-check").textContent=rec.check;
    $("guide-hint").textContent=levelName(data.level)+" · "+rec.hint;
    $("guide-samples").replaceChildren(...rec.ids.map(i=>{
      const b=document.createElement("button");
      b.type="button";b.textContent=t(samples[i][1])+" ↗";
      b.onclick=()=>openSample(i,b);return b;
    }));
    $("guide-preview").hidden=data.key!==kitchen;
    result.hidden=false;
  }
  kind.onchange=()=>{width.required=depth.required=false;width.value=depth.value="";walls.value="0";choices(kind.value);};
  form.oninput=()=>{result.hidden=true;width.required=depth.required=!!(width.value||depth.value);};
  form.onsubmit=e=>{e.preventDefault();show();$("guide-layout").focus();};
  $("guide-use").onclick=()=>{
    attached=read();
    projectType.querySelector('[data-key="'+attached.key+'"]').selected=true;
    projectType.dispatchEvent(new Event("change",{bubbles:true}));
    fitLevel.value=attached.level;saveFit();
    preferences.write("guide",attached);sync();location.hash="quote";
  };
  $("guide-remove").onclick=()=>{attached=null;preferences.write("guide",null);sync();};
  $("guide-edit").onclick=()=>{
    if(!attached)return;
    kind.value=attached.key;choices(attached.key,String(attached.n));walls.value=String(attached.wall);
    width.value=attached.w||"";depth.value=attached.d||"";width.required=depth.required=!!attached.w;
    tier.value=fitLevel.value;show();
  };
  document.addEventListener("languagechange",()=>{labels();if(!result.hidden)show();sync();});
  document.addEventListener("projectkindchange",sync);
  document.addEventListener("fitchange",()=>{tier.value=fitLevel.value;if(!result.hidden)show();sync();});
  document.addEventListener("restorechoices",restore);
  labels();restore();
}
