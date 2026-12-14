"use strict";
const groups=[
["واجهة بيضاء وفتحات مستطيلة","White façade and rectangular openings",0,4,6,7,3,38],
["واجهات كلاسيكية ونوافذ مقوّسة","Classic façades and arches",0,15,8,16,11,18],
["تغليف البلكونات بالزجاج","Glazed balconies",1,14,13,19,10,9],
["زجاج بانورامي من الداخل","Panoramic glazing",1,23,21,22,24,25],
["مساحات منحنية وممرات زجاجية","Curved spaces and corridors",1,20,1,31,26,27],
["شبابيك أثناء التشطيب","Window installation",2,34,28,29,32,37],
["فتحات صغيرة وزجاج زخرفي","Decorative glass and compact windows",2,35,36,40,41,33],
["تراسات وأبواب بلكونة","Terraces and balcony doors",3,45,43,44,42,46],
["واجهات وفتحات متنوعة","Façades and openings",0,48,12,2,30,39],
["أبواب وإضاءة ليلية","Doors and evening lighting",3,53,49,50,51,52]
];
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0"),t=(a,b)=>en?b:a;
let en=false,filter=-1,current,idx,shown=[],saved=new Set(),start;
try{en=localStorage.getItem("fratelli-language")==="en";saved=new Set(JSON.parse(localStorage.getItem("upvc-fav")||"[]"))}catch{}
const ids=groups.flatMap(g=>g.slice(3)),dialog=$("viewer");
function add(parent,tag,value=""){const e=document.createElement(tag);e.textContent=value;parent.append(e);return e}
function render(){
 document.documentElement.lang=t("ar","en");document.documentElement.dir=t("rtl","ltr");
 const labels={windows:["الشبابيك","Windows"],doors:["الأبواب","Doors"],lang:["English","عربي"],title:["من أعمالنا على أرض الواقع","Our UPVC installations"],intro:["٥٠ صورة في ١٠ مجموعات. افتح الصورة اللي عجبتك واطلب معاينة لتنفيذ مشابه بمقاساتك.","50 photos in 10 collections. Choose a photo to request a similar installation."],prev:["السابق","Previous"],next:["التالي","Next"],close:["إغلاق","Close"],zoom:["تكبير الصورة","Full size"],visit:["اطلب معاينة للصورة دي","Request a visit for this photo"]};
 for(const k in labels)$(k).textContent=t(...labels[k]);
 $("filters").replaceChildren();$("grid").replaceChildren();shown=[];
 (en?["All","Façades","Balconies","Windows","Doors","Saved"]:["الكل","واجهات","بلكونات","شبابيك","أبواب","المفضلة"]).forEach((label,i)=>{
 const b=add($("filters"),"button",label);b.setAttribute("aria-pressed",filter===i-1);b.onclick=()=>{filter=i-1;render()}
 });
 for(const g of groups){
 const list=g.slice(3).filter(n=>filter===-1||filter===g[2]||filter===4&&saved.has(n));
 if(!list.length)continue;
 const a=add($("grid"),"article");add(a,"h2",g[+en]);const row=add(a,"div");
 for(const n of list){shown.push(n);const b=add(row,"button"),img=add(b,"img");img.loading="lazy";img.src=pad(n)+".webp";img.alt=g[+en]+" · "+pad(n);add(b,"span",pad(n));b.onclick=()=>show(n)}
 }
 if(!shown.length)add($("grid"),"p",t("افتح صورة واضغط حفظ لإضافتها هنا.","Open a photo and save it here."))
}
function show(n){
 current=n;idx=shown.indexOf(n);const ref="UPVC-"+pad(n),g=groups.find(a=>a.slice(3).includes(n));
 $("caption").textContent=g[+en]+" · "+ref;$("full").alt=$("caption").textContent;$("full").src=$("zoom").href=pad(n)+".webp";
 $("count").textContent=(idx+1)+" / "+shown.length;
 $("save").textContent=saved.has(n)?t("إزالة","Unsave"):t("حفظ","Save");
 $("share").textContent=t("نسخ الرابط","Copy link");
 $("visit").href="../upvc-"+([3,7,17,39,42,46,49,50,51,52].includes(n)?"doors":"windows")+".html#photo-"+pad(n);
 history.replaceState(null,"","#"+ref);
 if(!dialog.open)dialog.showModal()
}
function move(d){show(shown[(idx+d+shown.length)%shown.length])}
$("lang").onclick=()=>{en=!en;try{localStorage.setItem("fratelli-language",t("ar","en"))}catch{}render()};
$("next").onclick=()=>move(1);$("prev").onclick=()=>move(-1);
$("close").onclick=()=>dialog.close();
dialog.onclose=()=>{history.replaceState(null,"",location.pathname);if(filter===4)render()};
dialog.onkeydown=e=>{if(["ArrowRight","ArrowLeft"].includes(e.key))move((e.key==="ArrowRight")===en?1:-1)};
$("photo").ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null;
$("photo").ontouchend=e=>{if(!start)return;const x=e.changedTouches[0].clientX-start.clientX;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(e.changedTouches[0].clientY-start.clientY))move((x<0)===en?1:-1);start=null};
$("share").onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$("share").textContent=t("تم النسخ","Copied")}catch{prompt(t("انسخ الرابط","Copy link"),location.href)}};
$("save").onclick=()=>{if(saved.has(current))saved.delete(current);else saved.add(current);try{localStorage.setItem("upvc-fav",JSON.stringify([...saved]))}catch{}show(current)};
render();const initial=Number(location.hash.match(/^#UPVC-(\d\d)$/)?.[1]);if(ids.includes(initial))show(initial);
