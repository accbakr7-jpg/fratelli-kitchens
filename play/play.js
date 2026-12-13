"use strict";
const K=Kitchen,$=id=>document.getElementById(id),plan=$("plan");
let en=false;
try{en=localStorage.getItem("fratelli-language")==="en";}catch{}
const t=pair=>pair.split("|")[en?1:0], nameOf=u=>K.catalog[u.id][en?"en":"ar"];
const groups=["سفلية|Base cabinets","علوية|Wall cabinets","طويلة|Tall cabinets","أركان|Corners","أدراج|Drawers","أجهزة|Appliances","عرض وديكور|Display","جزر وبارات|Islands & bars","تنظيم|Storage","عناصر الغرفة|Room elements","نقاط الخدمات|Service points"];
const layers=["الكل|All layers","أرضية|Floor","علوية|Upper","خدمات|Services"];
const layouts={island:"مطبخ بجزيرة|Island kitchen",line:"مستقيم|Straight",l:"حرف L|L-shaped",u:"حرف U|U-shaped",parallel:"متوازي|Galley",open:"مفتوح ببار|Open with bar",empty:"غرفة فارغة|Empty room"};
const errors={outside:"خارج حدود الغرفة|Outside the room",height:"الارتفاع يتجاوز السقف|Above ceiling",wall:"ضع الفتحة على حائط مع تدويرها للاتجاه المناسب|Place on a wall facing into the room",collision:"تداخل مع قطعة أو مسار باب|Overlap with a piece or door swing",invalid:"راجع الأبعاد والمواقع|Check dimensions and placement",full:"لا توجد مساحة كافية|Not enough free space"};
const colors=["زيتوني|Sage","عسل|Honey","عاجي|Ivory","رمادي|Slate","طوبي|Clay","جوز|Walnut","سماوي|Mist","فحمي|Charcoal"];
let state=K.room(),selected=12,layer=0,category=0,points=null,drag=null,modal="",status="loading",db;
const past=[],future=[],clone=x=>JSON.parse(JSON.stringify(x));
function note(message="",bad=false){$("info").textContent=message;$("info").classList.toggle("error",bad);}
function saveStatus(value){
  status=value;
  $("save").textContent=t({loading:"جارٍ الفتح|Opening",saved:"محفوظ على الجهاز|Saved on device",busy:"جارٍ الحفظ|Saving",off:"الحفظ غير متاح|Not saved",new:"V1 · مساحة اللعب|V1 · Free play"}[value]);
}
let revision=0;
function save(){
  const current=++revision;
  if(!db)return saveStatus("off");
  try{
    saveStatus("busy");
    const tx=db.transaction("plans","readwrite");
    tx.objectStore("plans").put(state,"current");
    tx.oncomplete=()=>current===revision&&saveStatus("saved");
    tx.onabort=()=>current===revision&&saveStatus("off");
  }catch{saveStatus("off");}
}
function start(){
  document.querySelector("main").inert=true;
  let ready=false;
  function finish(value){
    if(ready)return;
    ready=true;
    try{
      if(K.valid(value)){state=value;selected=-1;saveStatus("saved");}
      else saveStatus(db?"new":"off");
    }catch{saveStatus("off");}
    document.querySelector("main").inert=false;
    localize();
    document.dispatchEvent(new Event("plannerready"));
  }
  localize();
  try{
    const req=indexedDB.open("fratelli.play.v1",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("plans");
    req.onerror=req.onblocked=()=>finish();
    req.onsuccess=()=>{
      if(ready){req.result.close();return;}
      db=req.result;
      const read=db.transaction("plans").objectStore("plans").get("current");
      read.onsuccess=()=>finish(read.result);
      read.onerror=()=>finish();
    };
    setTimeout(()=>finish(),3000);
  }catch{finish();}
}
function commit(next,index=-1){
  if(!K.valid(next)){note(t(errors.invalid),true);return false;}
  past.push(state);if(past.length>60)past.shift();
  future.length=0;state=next;selected=index;save();render();return true;
}
function historyStep(from,to){
  if(!from.length||points)return;
  to.push(state);state=from.pop();selected=-1;drag=null;save();render();
}
function update(u,i=selected){
  if(i<0)return;
  const why=K.issue(state,u,i);
  if(why){note(t(errors[why]),true);return;}
  const next=clone(state);next.units[i]=u;commit(next,i);
}
function add(u){
  const why=K.issue(state,u);
  if(why){note(t(errors[why]),true);return;}
  const next=clone(state);next.units.push(u);
  if(!visible(u))layer=0;
  commit(next,next.units.length-1);
}
function fit(u){
  const rotations=K.opening(u)?[0,1,2,3]:[u.r];
  for(const r of rotations){
    const b=K.box({...u,r});
    const xs=new Set([0,state.w-b.w]),ys=new Set([0,state.d-b.d]);
    for(const [x,y] of state.poly){xs.add(x);xs.add(x-b.w);ys.add(y);ys.add(y-b.d);}
    for(const item of state.units){
      const f=K.box(item);
      xs.add(f.x+f.w);xs.add(f.x-b.w);ys.add(f.y+f.d);ys.add(f.y-b.d);
    }
    for(const y of ys)for(const x of xs){
      const v={...u,x,y,r};
      if(!K.issue(state,v))return add(v);
    }
  }
  note(t(errors.full),true);
}
const rect=(x,y,w,h,fill,rx=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const line=(x,y,a,b)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" fill="none"/>';
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
function art(u){
  const {w,d}=u,c=K.colors[u.color],kind=K.catalog[u.id].art;
  const light="#f7f5ed",metal="#c2cdca",ink="#303936";
  let s=rect(0,0,w,d,c,2)+rect(1,d*.84,w-2,d*.14,"#ffffff55");
  if(K.point(u)){
    const key=["water","drain","power","gas","vent"].indexOf(kind);
    return circle(7,7,7,["#2171aa","#535e64","#996100","#b93631","#307d72"][key])+'<text x="7" y="10" stroke="none" fill="white" text-anchor="middle" font-size="9">'+["W","D","E","G","V"][key]+'</text>';
  }
  if(kind==="door"){
    const path='<path d="M0 0V'+w+' A'+w+' '+w+' 0 0 0 '+w+' 0Z" fill="#dbb98535" stroke-dasharray="4 2"/>'+rect(0,0,4,w,"#bf8a5c");
    return rect(0,0,w,d,light)+(u.flip?'<g transform="translate('+w+' 0) scale(-1 1)">'+path+'</g>':path);
  }
  if(kind==="window")return rect(0,0,w,d,"#bfe6f0")+line(0,d/2,w,d/2)+line(w/2,0,w/2,d);
  if(kind==="sink")s+=rect(w*.1,d*.17,w*.8,d*.55,metal,5)+rect(w*.15,d*.22,w*.49,d*.45,"#839b9d",4)+circle(w*.4,d*.47,2,light)+rect(w*.36,3,4,d*.33,light);
  else if(kind==="hob"){
    s+=rect(3,3,w-6,d-6,ink,3);
    for(const x of [.26,.74])for(const y of [.27,.73])s+='<g stroke="#d9dbd6">'+circle(x*w,y*d,Math.min(d,w)*.155,"none")+circle(x*w,y*d,Math.min(d,w)*.105,"none")+'</g>';
  }else if(kind==="fridge"||kind==="tower")s+=rect(3,3,w-6,d*.75,metal)+line(w/2,3,w/2,d)+rect(w*.13,d*.86,w*.74,3,ink);
  else if(kind==="washer")s+=circle(w/2,d*.43,Math.min(w,d)*.31,metal)+circle(w/2,d*.43,Math.min(w,d)*.23,"#6f898c");
  else if(kind==="coffee")s+=rect(w*.12,5,w*.48,d*.55,ink,4)+circle(w*.78,d*.4,Math.min(w,d)*.13,light);
  else if(kind==="glass"||kind==="hood")s+=rect(3,3,w-6,d*.68,metal)+line(3,d*.7,w*.6,3);
  else if(kind==="bin")s+=rect(3,3,w-6,d*.32,light)+rect(3,d*.4,w-6,d*.32,metal);
  else if(kind==="corner")s+=line(0,0,w,d)+line(0,d,w,0);
  else if(kind==="column"||kind==="beam")s=rect(0,0,w,d,"url(#hatch)")+line(0,0,w,d);
  else if(kind==="island"||kind==="bar"){
    s=rect(0,0,w,d,c,4)+rect(4,4,w-8,d-8,"#ffffff24",3);
    for(const x of [.25,.5,.75])s+=line(x*w,4,x*w,d-4);
    s+=rect(w*.1,d*.2,w*.22,d*.37,"#c19a6b",4)+circle(w*.78,d*.38,Math.min(w,d)*.14,"#f5eee0")+circle(w*.78,d*.38,Math.min(w,d)*.09,"#769876");
  }else{
    if(kind==="pair")s+=line(w/2,0,w/2,d);
    const n=u.id==="four"?4:kind==="drawers"?3:kind==="deep"?2:1;
    for(let i=0;i<n;i++)s+=rect(w*.28,(i+.78)*d/n,w*.44,Math.min(2,d*.07),ink);
  }
  return s;
}
function transformed(u){
  const [x,y]=[[0,0],[u.d,0],[u.w,u.d],[0,u.w]][u.r];
  return '<g transform="translate('+x+' '+y+') rotate('+u.r*90+')">'+art(u)+'</g>';
}
function visible(u){return layer===0||(layer===3?K.point(u):!K.point(u)&&(layer===1?u.z<100:u.z>=100));}
function unit(u,i,ghost=false,bad=false,copy=false){
  const b=K.box(u),active=(!copy&&i===selected)||ghost;
  const stroke=bad?"#d90016":active?"#b51226":"#465047";
  const outline=active?'<rect width="'+b.w+'" height="'+b.d+'" rx="2" stroke="'+stroke+'" stroke-width="2.5" fill="'+(bad?"#cf162838":"transparent")+'"/>':"";
  return '<g '+(ghost||copy?'pointer-events="none"':'data-unit="'+i+'" role="button" tabindex="0" aria-label="'+nameOf(u)+' '+u.w+'"')+' transform="translate('+u.x+' '+u.y+')" stroke="#42463e" stroke-width=".85" opacity="'+((copy||layer===0)&&u.z>=100&&!K.opening(u)?.68:1)+'">'+transformed(u)+outline+'</g>';
}
function paint(){drawPlan(plan,state,points,false);}
function drawPlan(plan,source,points,copy){
  const {w,d,poly,units}=source;
  const scale=Math.max(w,d)/440;
  plan.setAttribute("viewBox",[-38*scale,-32*scale,w+76*scale,d+64*scale].join(" "));
  let html='<defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#dedbd1" stroke-width=".45"/></pattern><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e2dcd2"/><path d="M0 0L5 5" stroke="#716759"/></pattern></defs>';
  const shape=points?K.rectangle(w,d):poly;
  html+='<polygon points="'+shape.join(" ")+'" fill="#f7f4ea"/><polygon points="'+shape.join(" ")+'" fill="url(#grid)" stroke="#333733" stroke-width="'+5*scale+'"/>';
  for(const e of K.edges(shape)){
    const length=e.r-e.l+e.bottom-e.t;
    const x=(e.x+e.a)/2,y=(e.y+e.b)/2;
    const off=17*scale;
    html+='<g transform="translate('+(x+(e.vertical?(x===0?-off:off):0))+' '+(y+(e.vertical?0:y===0?-off:off))+') rotate('+(e.vertical?-90:0)+')" stroke="#827e72" stroke-width=".7">'+line(-length/2,0,length/2,0)+line(-length/2,-4,-length/2,4)+line(length/2,-4,length/2,4)+'<text y="4" text-anchor="middle" font-size="'+12*scale+'" fill="#343932" stroke="#fffefa" stroke-width="5" paint-order="stroke">'+length+'</text></g>';
  }
  if(points){
    html+='<polyline points="'+points.join(" ")+'" stroke="#b51226" stroke-width="3" fill="none"/>';
    for(const [x,y] of points)html+=circle(x,y,4,"#b51226");
  }else{
    const priority=u=>K.point(u)?3:K.opening(u)?2:u.z>=100?1:0;
    units.map((u,i)=>({u,i})).sort((a,b)=>priority(a.u)-priority(b.u)).forEach(({u,i})=>{
      if(copy||visible(u))html+=unit(u,i,false,false,copy);
    });
    if(!copy&&drag?.moved&&drag.candidate)html+=unit(drag.candidate,-1,true,!!drag.error);
  }
  plan.innerHTML=html;
}
const fieldNames={w:"العرض|Width",d:"العمق|Depth",h:"الارتفاع|Height",z:"عن الأرض|Above floor",x:"من اليسار|From left",y:"من أعلى|From top",height:"السقف|Ceiling"};
function field(k,v,min=0,max=1200){
  return '<label>'+t(fieldNames[k])+'<input name="'+k+'" type="number" min="'+min+'" max="'+max+'" required value="'+v+'"></label>';
}
function options(list){return list.map((label,i)=>'<option value="'+i+'">'+t(label)+'</option>').join("");}
function library(){
  $("family").innerHTML=options(groups);
  $("family").value=category;
  $("library").replaceChildren();
  Object.values(K.catalog).filter(c=>c.group===category).forEach(c=>{
    const u=K.make(c.id),button=document.createElement("button");
    button.dataset.kind=c.id;
    button.innerHTML='<svg viewBox="-4 -4 '+(u.w+8)+' '+((u.id==="door"?u.w:u.d)+8)+'" stroke="#46483e" aria-hidden="true">'+art(u)+'</svg>'+nameOf(u)+'<small dir="ltr">'+c.widths[0]+(c.widths.length>1?" – "+c.widths.at(-1):"")+' cm</small>';
    button.onclick=()=>{if(!points)fit(fresh(c.id));};
    $("library").append(button);
  });
}
function fresh(id){
  const u=K.make(id);
  if(id==="column")u.h=state.height;
  if(id==="beam")u.z=state.height-u.h;
  return u;
}
function render(){
  paint();
  reviewLayout();
  const u=state.units[selected];
  $("properties").hidden=!!points||!u;
  $("empty").hidden=!$("properties").hidden;
  $("undo").disabled=!past.length||!!points;
  $("redo").disabled=!future.length||!!points;
  $("drawing").hidden=!points;
  for(const id of ["lengths","myPlans","quoteDesign","whole","facade","preview","draw","new","room","layer","shuffle","print","family"])$(id).disabled=!!points;
  $("library").inert=!!points;
  $("layer").innerHTML=options(layers);$("layer").value=layer;
  $("dimensions").textContent=state.w+" × "+state.d+" cm";
  $("counter").textContent=state.units.length+" / 150";
  if(u&&!points){
    $("name").textContent=nameOf(u);
    $("fields").innerHTML=(K.point(u)?["x","y","z"]:["w","d","h","z","x","y"]).map(k=>field(k,u[k],k==="h"?1:k==="w"||k==="d"?10:0)).join("");
    const sizes=K.catalog[u.id].widths;
    if(sizes.length>1){
      const picker=document.createElement("select");
      picker.id="size";
      picker.setAttribute("aria-label",t("عروض جاهزة|Preset widths"));
      picker.innerHTML='<option value="">'+t("عرض جاهز|Widths")+'</option>'+sizes.map(n=>'<option value="'+n+'">'+n+' cm</option>').join("");
      picker.onchange=()=>{if(picker.value)$("fields").querySelector('[name=w]').value=picker.value;};
      $("fields").append(picker);
    }
    $("colors").hidden=K.catalog[u.id].group>=9;
    $("colors").innerHTML=K.colors.map((c,i)=>'<button type="button" data-color="'+i+'" style="background:'+c+'" aria-label="'+t(colors[i])+'" aria-pressed="'+(i===u.color)+'"></button>').join("");
    $("flip").hidden=u.id!=="door";
    $("rotate").hidden=K.point(u);
  }
  const area=Math.abs(state.poly.reduce((sum,[x,y],i,a)=>sum+x*a[(i+1)%a.length][1]-y*a[(i+1)%a.length][0],0))/20000;
  $("space").textContent=t("مساحة الغرفة|Room area")+" "+area.toFixed(2)+t(" م² · السقف | m² · Ceiling ")+state.height+t(" سم| cm");
  const goals=["sink","hob","fridge","drawers","pantry"];
  const missing=goals.filter(id=>!state.units.some(u=>u.id===id));
  $("challenge").querySelector("progress").value=5-missing.length;
  $("goal").textContent=missing.length?t("أضف |Add ")+missing.map(id=>nameOf({id})).join(" + "):t("★ أكملت التحدّي!|★ Challenge complete!");
  note(points?t("اضغط لتحديد الأركان على شبكة 10 سم|Tap corners on the 10 cm grid"):u?nameOf(u)+" · "+u.w+" × "+u.d+" cm":t("اختر قطعة أو اسحبها إلى الرسم|Tap a piece or drag it onto the plan"));
}
function localize(){
  document.documentElement.lang=en?"en":"ar";document.documentElement.dir=en?"ltr":"rtl";
  document.querySelectorAll("[data-t]").forEach(n=>n.textContent=t(n.dataset.t));
  $("language").textContent=en?"عربي":"EN";
  $("home").title=t("الموقع الرئيسي|Home");
  saveStatus(status);library();render();
}
$("language").onclick=()=>{en=!en;try{localStorage.setItem("fratelli-language",en?"en":"ar");}catch{}localize();};
$("family").onchange=e=>{category=Number(e.target.value);library();};
$("layer").onchange=e=>{layer=Number(e.target.value);selected=-1;render();};
$("undo").onclick=()=>historyStep(past,future);
$("redo").onclick=()=>historyStep(future,past);
$("properties").onsubmit=e=>{
  e.preventDefault();
  const u={...state.units[selected]};
  for(const [key,value] of new FormData(e.target))u[key]=Number(value);
  if(!visible(u))layer=0;
  update(u);
};
$("colors").onclick=e=>{if(e.target.dataset.color)update({...state.units[selected],color:Number(e.target.dataset.color)});};
$("copy").onclick=()=>fit({...state.units[selected]});
$("remove").onclick=()=>{const next=clone(state);next.units.splice(selected,1);commit(next);};
$("flip").onclick=()=>update({...state.units[selected],flip:!state.units[selected].flip});
function turn(){
  const u=state.units[selected],v={...u,r:(u.r+1)%4};
  const b=K.box(v);
  v.x=Math.min(v.x,state.w-b.w);v.y=Math.min(v.y,state.d-b.d);
  if(K.opening(u)){
    for(const e of K.edges(state.poly)){
      if(e.vertical!==!!(v.r%2))continue;
      const item={...v};
      if(e.vertical){item.x=e.x-(v.r===1?b.w:0);item.y=Math.max(e.t,Math.min(item.y,e.bottom-b.d));}
      else{item.y=e.y-(v.r===2?b.d:0);item.x=Math.max(e.l,Math.min(item.x,e.r-b.w));}
      if(!K.issue(state,item,selected))return update(item);
    }
  }
  update(v);
}
$("rotate").onclick=turn;
$("shuffle").onclick=()=>{
  const next=clone(state);
  const seed=Math.floor(Math.random()*7)+1;
  next.units.forEach(u=>{if(K.catalog[u.id].group<9)u.color=(u.color+seed)%K.colors.length;});
  if(next.units.length)commit(next,selected);
};
$("print").onclick=()=>window.print();
if(!document.fullscreenEnabled)$("all").hidden=true;
$("all").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{note(t("ملء الشاشة غير متاح|Full screen unavailable"),true);}};
function setup(type){
  modal=type;
  $("modalTitle").textContent=t(type==="new"?"اختر توزيع البداية|Choose a layout":"مقاسات الغرفة بالسم|Room dimensions in cm");
  $("popup").classList.toggle("gallery",type==="new");
  document.querySelector("#setup .red").disabled=false;
  if(type==="new")Gallery.open();
  else $("settings").innerHTML=field("w",state.w,180)+field("d",state.d,180)+field("height",state.height,200,600);
  $("warning").textContent="";
  $("popup").showModal();
}
$("new").onclick=()=>setup("new");
$("room").onclick=()=>setup("room");
$("abort").onclick=()=>$("popup").close();
$("setup").onsubmit=e=>{
  e.preventDefault();
  let next;
  if(modal==="new"){next=Gallery.get();if(!next)return;}
  else{
    next=clone(state);
    for(const [key,value] of new FormData(e.target))next[key]=Number(value);
    next.poly=state.poly.map(([x,y])=>[Math.round(x*next.w/state.w),Math.round(y*next.d/state.d)]);
    next.units.forEach(u=>{
      const b=K.box(u);
      if(b.x+b.w===state.w)u.x+=next.w-state.w;
      if(b.y+b.d===state.d)u.y+=next.d-state.d;
      if(u.id==="column")u.h=next.height;
      if(u.id==="beam")u.z=next.height-u.h;
    });
  }
  if(!K.valid(next)){$("warning").textContent=t("المقاس يسبب تعارضًا. حرّك الوحدات أولًا أو ابدأ بغرفة فارغة.|Move conflicting pieces first or start with an empty room.");return;}
  $("popup").close();layer=0;commit(next);
};
$("draw").onclick=()=>{points=[];selected=-1;render();};
$("backPoint").onclick=()=>{points.pop();paint();};
$("cancel").onclick=()=>{points=null;render();};
$("closePoly").onclick=()=>{
  const poly=points.slice();
  if(poly.length>2&&poly.at(-1).join()===poly[0].join())poly.pop();
  if(!K.validPolygon(poly,state.w,state.d)){note(t("حدّد ٤ أركان أو أكثر بزوايا قائمة دون تقاطع|Use at least four right-angle corners without crossing"),true);return;}
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  const w=Math.max(...xs)-left,d=Math.max(...ys)-top;
  if(w<180||d<180){note(t("المساحة المطلوبة ١٨٠ × ١٨٠ سم على الأقل|Use at least 180 × 180 cm"),true);return;}
  const next={...state,w,d,poly:poly.map(([x,y])=>[x-left,y-top]),
    units:state.units.map(u=>({...u,x:u.x-left,y:u.y-top}))};
  if(!K.valid(next)){note(t("هناك قطع خارج الرسم. حرّكها أو ابدأ بغرفة فارغة|Pieces outside outline. Move them or start empty"),true);return;}
  points=null;commit(next);
};
function coords(e){
  const p=plan.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  return p.matrixTransform(plan.getScreenCTM().inverse());
}
function begin(e){
  if(!e.isPrimary||e.button!==0||drag)return;
  const p=coords(e),tile=e.target.closest("[data-kind]"),hit=e.target.closest("[data-unit]");
  if(points){
    if(tile)return;
    const next=[Math.max(0,Math.min(state.w,Math.round(p.x/10)*10)),Math.max(0,Math.min(state.d,Math.round(p.y/10)*10))];
    const last=points.at(-1);
    if(last){
      const axis=Math.abs(next[0]-last[0])<Math.abs(next[1]-last[1])?0:1;
      next[axis]=last[axis];
      if(next.join()===last.join())return;
    }
    if(points.length<32)points.push(next);
    paint();return;
  }
  if(!tile&&!hit){if(plan.contains(e.target)){selected=-1;render();}return;}
  const index=hit?Number(hit.dataset.unit):-1;
  const u=tile?fresh(tile.dataset.kind):state.units[index],b=K.box(u);
  drag={index,u,pid:e.pointerId,sx:e.clientX,sy:e.clientY,dx:tile?b.w/2:p.x-u.x,dy:tile?b.d/2:p.y-u.y,tile};
  (tile||plan).setPointerCapture(e.pointerId);
}
plan.onpointerdown=begin;
$("library").onpointerdown=begin;
window.addEventListener("pointermove",e=>{
  if(!drag||drag.pid!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5)return;
  drag.moved=true;
  const p=coords(e);
  let v={...drag.u,x:Math.round(p.x-drag.dx),y:Math.round(p.y-drag.dy)};
  if(K.opening(v)){
    const b=K.box(v),cx=v.x+b.w/2,cy=v.y+b.d/2;
    // Project onto the closest usable wall, including recessed corners.
    let best=Infinity;
    for(const e of K.edges(state.poly)){
      if(e.r-e.l+e.bottom-e.t<v.w)continue;
      for(const r of (e.vertical?[1,3]:[0,2])){
        const x=e.vertical?e.x-(r===1?v.d:0):Math.max(e.l,Math.min(e.r-v.w,Math.round(cx-v.w/2)));
        const y=e.vertical?Math.max(e.t,Math.min(e.bottom-v.w,Math.round(cy-v.w/2))):e.y-(r===2?v.d:0);
        const item={...v,x,y,r},a=K.box(item);
        const dist=Math.hypot(cx-x-a.w/2,cy-y-a.d/2);
        if(dist<best&&K.issue({...state,units:[]},item)!=="outside"){best=dist;v=item;}
      }
    }
  }
  drag.candidate=K.snap(state,v,drag.index);
  drag.error=K.issue(state,drag.candidate,drag.index);
  paint();
  note(drag.error?t(errors[drag.error]):"X "+drag.candidate.x+" · Y "+drag.candidate.y+" cm",!!drag.error);
});
window.addEventListener("pointerup",e=>{
  if(!drag||drag.pid!==e.pointerId)return;
  const d=drag;drag=null;
  if(!d.moved){if(!d.tile){selected=d.index;render();}return;}
  if(d.tile){
    const stop=ev=>{ev.preventDefault();ev.stopImmediatePropagation();};
    d.tile.addEventListener("click",stop,{capture:true,once:true});
    setTimeout(()=>d.tile.removeEventListener("click",stop,true),350);
  }
  const area=plan.getBoundingClientRect();
  if(d.error||e.clientX<area.left||e.clientX>area.right||e.clientY<area.top||e.clientY>area.bottom){
    paint();note(t(errors[d.error||"outside"]),true);return;
  }
  if(d.tile)add(d.candidate);else update(d.candidate,d.index);
});
function cancelDrag(){if(drag){drag=null;render();}}
window.addEventListener("pointercancel",cancelDrag);
window.addEventListener("blur",cancelDrag);
window.addEventListener("keydown",e=>{
  if($("survey").open||$("portfolio").open||$("wallEditor").open||$("tour").open||$("popup").open||e.target.matches("input,select")||points)return;
  if(e.key==="Escape"){cancelDrag();return;}
  if(drag)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){
    e.preventDefault();$(e.shiftKey?"redo":"undo").click();return;
  }
  if(e.target.hasAttribute("data-unit")&&["Enter"," "].includes(e.key)){
    e.preventDefault();selected=Number(e.target.dataset.unit);render();$("fields").querySelector("input").focus();return;
  }
  if(selected<0)return;
  if(e.key==="Delete")$("remove").click();
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(delta){
    e.preventDefault();const u=state.units[selected],step=e.shiftKey?10:1;
    update({...u,x:u.x+delta[0]*step,y:u.y+delta[1]*step});
  }
});
function reviewLayout(){
 const report=Walls.review(state);
 const lines=[t("حوائط مستخدمة |Walls used ")+report.used+" / "+report.total];
 if(report.missing.length)lines.push(t("راجع مكان |Find space for ")+report.missing.map(id=>nameOf({id})).join(" • "));
 if(report.narrow)lines.push(t("راجع الحركة أمام الوحدات. هدف التخطيط ممر ٩٠ سم حيث أمكن.|Review walking space. The planner targets 90 cm where possible."));
 if(report.service)lines.push(t("حدّد أو راجع نقاط المياه والصرف والغاز والشفاط.|Check or add water, drain, gas and vent positions."));
 lines.push(t("اقتراح مبدئي. راجع فتح الأجهزة والأبواب مع المصمم.|Preliminary layout. Review appliance and door swings with a designer."));
 $("advice").replaceChildren(...lines.map(line=>{const item=document.createElement("p");item.textContent=line;return item;}));
}
$("whole").onclick=()=>{
 const next=Walls.complete(state),n=next.units.length-state.units.length;
 if(n){layer=0;if(!commit(next))return;}
 $("audit").open=true;
 note(n?t("تمت إضافة |Added ")+n+t(" قطع · تراجع لإلغاء التوزيع| pieces · Undo to restore"):t("لا توجد إضافات مناسبة|No suitable additions"));
};
start();

let viewer;
$("back2").onclick=()=>$("tour").close();
$("preview").onclick=()=>showModel(state,false);
async function showModel(model,sample){
  $("saveView").hidden=$("photo3").hidden=sample;
  $("back2").textContent=t(sample?"رجوع للأشكال|Back to layouts":"رجوع للرسم|Back to plan");
  $("saveView").disabled=$("photo3").disabled=true;
  $("tour").showModal();
  $("hint").textContent=t("تجهيز المعاينة…|Preparing scene…");
  try{
    viewer??=await import("./tour.js?v=10");
    if($("tour").open)viewer.show(model,K,t);
  }catch(error){
    $("hint").textContent=t("تعذر عرض 3D. تأكد من الاتصال ودعم WebGL أو ارجع للرسم.|3D unavailable. Check connection and WebGL support or return to plan.");
    console.warn(error);
  }
};
