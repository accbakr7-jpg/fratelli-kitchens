(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const t=(ar,en)=>currentLanguage()==="ar"?ar:en;
  function node(tag,text,cls){
    const n=document.createElement(tag);
    if(text)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  }
  function button(text,run,cls){
    const b=node("button",text,cls);
    b.type="button";
    b.onclick=run;
    return b;
  }
  const covers={
    kitchens:"thumb-bayt-watan-kitchen-01.webp","dressing-rooms":"thumb-mansoura-home-dressing-01.webp",
    vanities:"vanity-01.webp",interiors:"mashreq-01.webp",
    "upvc-windows":"thumb-upvc-villa-window.webp","upvc-doors":"thumb-upvc-villa-door.webp"
  };
  const styles=[
    ["مودرن هادئ","Soft modern","madinaty-01.webp"],
    ["خشب دافئ","Warm wood","janna-misr-tv-03.webp"],
    ["تباين جريء","Bold contrast","shorouk-02.webp"]
  ];
  const openings=[
    ["مفصلي","Hinged","thumb-upvc-villa-window.webp"],
    ["جرّار","Sliding","thumb-upvc-villa-door.webp"]
  ];
  const colours=[
    ["أبيض عاجي","Ivory",["#fffaf1","#ede2cf","#b99b73"]],
    ["رمادي دافئ","Warm grey",["#ded9d2","#aaa59d","#6e6862"]],
    ["جوز طبيعي","Walnut",["#cdaf8c","#89563b","#483025"]],
    ["فحمي","Charcoal",["#989795","#484948","#252626"]]
  ];
  const fields=["kind","style","tone"];
  const studio=$("studio"), summary=$("design-summary");
  const typeOption=key=>Array.from(projectType.options).find(o=>o.dataset.key===key);
  const isOpening=kind=>kind?.startsWith("upvc-");
  const themes=kind=>isOpening(kind)?openings:styles;
  const label=item=>t(item[0],item[1]);
  const empty=()=>({kind:projectType.selectedOptions[0]?.dataset.key||"",style:null,tone:null});
  let draft=empty(),step=0,attached=false;
  function picture(src){
    const image=node("img");
    image.alt="";
    image.loading="lazy";
    image.src=src;
    return image;
  }
  function visual(item){
    if(typeof item[2]==="string")return picture(item[2]);
    const svg="http://www.w3.org/2000/svg";
    const row=document.createElementNS(svg,"svg");
    row.setAttribute("class","tones");
    row.setAttribute("viewBox","0 0 4 1");
    row.setAttribute("preserveAspectRatio","none");
    row.setAttribute("aria-hidden","true");
    item[2].forEach((colour,i)=>{
      const bar=document.createElementNS(svg,"rect");
      bar.setAttribute("x",i?i+1:0);
      bar.setAttribute("width",i?1:2);
      bar.setAttribute("height","1");
      bar.setAttribute("fill",colour);
      row.append(bar);
    });
    return row;
  }
  function describe(){
    return [t("اتجاه التصميم","Design preferences"),label(themes(draft.kind)[draft.style]),label(colours[draft.tone])].join(" · ");
  }
  function ready(){
    return !!(draft.kind && themes(draft.kind)[draft.style] && colours[draft.tone]);
  }
  function showSummary(){
    summary.replaceChildren();
    summary.hidden=!attached || !ready() || projectType.selectedOptions[0]?.dataset.key!==draft.kind;
    if(!summary.hidden){
      summary.append(node("span",describe()),button(t("إزالة","Remove"),()=>{
        attached=false;save();draw();
      }));
    }
    preferences.summary();
  }
  function save(){
    preferences.write("design",{...draft,attached});
    showSummary();
  }
  function restore(){
    const s=preferences.read("design");
    draft=empty();
    attached=false;
    if (typeof s?.kind==="string" && Object.hasOwn(covers,s.kind)){
      draft.kind=s.kind;
      if(Number.isInteger(s.style)&&themes(s.kind)[s.style])draft.style=s.style;
      if(Number.isInteger(s.tone)&&colours[s.tone])draft.tone=s.tone;
      attached=s.attached===true && ready();
      if(attached && !projectType.value){
        typeOption(s.kind).selected=true;
        syncOpening();
      }
    }
    step=ready()?3:0;
    draw();
    showSummary();
  }
  function navigate(next){
    step=next;
    draw();
    $("step-heading").focus({preventScroll:true});
    $("designer").scrollIntoView({block:"start"});
  }
  function select(key,value){
    if(draft[key]!==value){
      if(key==="kind" && !!isOpening(draft.kind)!==!!isOpening(value))draft.style=null;
      draft[key]=value;
      attached=false;
      save();
    }
    draw();
    studio.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function draw(){
    const titles=[t("ما الذي تخطّط له؟","What are you planning?"),
      isOpening(draft.kind)?t("طريقة الفتح","Opening style"):t("أي طابع تفضّل؟","Which style feels right?"),
      t("اختر مجموعة ألوان","Choose a palette"),t("راجع تصميمك","Review your design")];
    const heading=node("h3",titles[step]);
    heading.id="step-heading";
    heading.tabIndex=-1;
    const top=node("div","","step-top");
    top.append(heading,node("b",t("الخطوة "+(step+1)+" من 4","Step "+(step+1)+" of 4")));
    const progress=node("progress");
    progress.max=4;progress.value=step+1;
    progress.setAttribute("aria-label",titles[step]);
    const grid=node("div","","studio-grid");
    const actions=node("div","","studio-actions");
    if(step)actions.append(button(t("السابق","Back"),()=>navigate(step-1)));
    if(step<3){
      const choices=step===0?Object.entries(covers).map(([key,src])=>{
        const opt=typeOption(key);
        return [opt.dataset.ar,opt.dataset.en,src,key];
      }):step===1?themes(draft.kind):colours;
      choices.forEach((item,i)=>{
        const key=fields[step], value=item[3]??i;
        const b=button("",()=>select(key,value));
        b.setAttribute("aria-pressed",String(value===draft[key]));
        b.append(visual(item),node("span",label(item)));
        grid.append(b);
      });
      const next=button(t("التالي","Next"),()=>navigate(step+1),"studio-main");
      next.disabled=draft[fields[step]]===null || draft[fields[step]]==="";
      actions.append(next);
    }else{
      const option=typeOption(draft.kind);
      const items=[[option.dataset.ar,option.dataset.en,covers[draft.kind]],themes(draft.kind)[draft.style],colours[draft.tone]];
      items.forEach((item,i)=>{
        const edit=button("",()=>navigate(i));
        edit.append(visual(item),node("span",label(item)+" · "+t("تعديل","Edit")));
        grid.append(edit);
      });
      actions.append(button(t("أضف التصميم لطلب السعر","Use in quote"),()=>{
        typeOption(draft.kind).selected=true;
        syncOpening();
        attached=true;
        save();
        location.hash="quote";
        $("quote").scrollIntoView();
      },"studio-main"));
    }
    const reset=button(t("ابدأ من جديد","Start over"),()=>{
      preferences.write("design",null);restore();navigate(0);
    });
    if(draft.kind)actions.prepend(reset);
    studio.replaceChildren(top,progress,grid,node("p",t("الصور والألوان للاسترشاد. صور UPVC توضيحية بالذكاء الاصطناعي. نراجع المقاسات والعينة قبل التنفيذ.","Images and colours are references. UPVC illustrations are AI-generated. Dimensions and samples are confirmed before production.")),actions);
  }
  projectType.addEventListener("change",()=>{
    if(attached && projectType.selectedOptions[0]?.dataset.key!==draft.kind){attached=false;save();}
    if(!draft.kind){draft=empty();draw();}
  });
  document.addEventListener("restorechoices",restore);
  document.addEventListener("languagechange",()=>{draw();showSummary();});
  restore();

  if ("IntersectionObserver" in window){
    const covering=new IntersectionObserver(([entry])=>{
      document.body.classList.toggle("studio-active",entry.isIntersecting);
    });
    covering.observe($("designer"));
  }
  const favourites=$("favourites");
  function count(){
    $("fav-total").textContent="("+$("fav-grid").children.length+")";
  }
  document.addEventListener("favouriteschange",count);
  count();
  document.querySelector("[data-favs]").onclick=()=>{favourites.open=true;};
  if(location.hash==="#favourites")favourites.open=true;
  const brief=$("brief-view"), paper=$("brief-paper");
  function preview(){
    const {name,phone,city,type,details}=collectBrief();
    const title=node("h2",t("ملخص طلبك","Your project brief"));
    title.id="brief-title";
    const logo=picture("mm-fratelli-logo-v2.webp");
    logo.loading="eager";
    logo.alt="MM FRATELLI INTERIORS";
    const head=node("header");
    head.append(logo,title);
    paper.replaceChildren(head);
    const info=node("dl");
    for(const [key,value] of [[t("الاسم","Name"),name],[t("الهاتف","Phone"),phone],[t("المدينة","City"),city],[t("المشروع","Project"),type]]){
      info.append(node("dt",key),node("dd",value||"—"));
    }
    paper.append(info);
    if(!summary.hidden){
      const visuals=node("div","","brief-visuals");
      const photo=visual(themes(draft.kind)[draft.style]);photo.loading="eager";
      visuals.append(photo,visual(colours[draft.tone]));
      paper.append(visuals,node("small",t("مرجع بصري فقط. صور UPVC مولّدة بالذكاء الاصطناعي.","Visual reference only. UPVC imagery is AI-generated.")));
    }
    if(!$("finish-summary").hidden && !$("finish-apply").disabled){
      const previewPhoto=picture($("finish-canvas").toDataURL("image/jpeg",.88));
      previewPhoto.loading="eager";
      previewPhoto.className="finish-proof";
      paper.append(previewPhoto);
    }
    paper.append(node("h3",t("تفاصيل الطلب","Request details")));
    for(const line of (details||t("لم تُضف تفاصيل بعد.","No details added yet.")).split("\n")){
      const p=node("p",line);p.dir="auto";paper.append(p);
    }
    paper.append(node("footer",t("ملخص مبدئي. السعر وموعد المعاينة يخضعان لتأكيد فريق فراتيللي.","Preliminary brief. Pricing and survey dates require confirmation.")+" · mmfratelli.com"));
    brief.showModal();
    brief.scrollTop=0;
  }
  $("preview-brief").onclick=preview;
  $("back-brief").onclick=()=>brief.close();
  $("print-brief").onclick=async()=>{
    await Promise.all(Array.from(paper.querySelectorAll("img"),img=>img.decode().catch(()=>{})));
    if(brief.open)window.print();
  };
})();
