(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const ui=$("finish-controls"), canvas=$("finish-canvas"), original=$("finish-source");
  const t=pair=>pair.split("|")[currentLanguage()==="ar"?0:1];
  const colours=[
    ["عاجي|Ivory","#eee8d9"],["كشمير|Cashmere","#c2ada0"],["زيتوني|Olive","#65725b"],
    ["بترولي|Petrol","#28515b"],["فحمي|Charcoal","#38393d"],["بلوط|Oak","#c59662"],["جوز|Walnut","#795039"],
    ["أبيض ناصع|Pure white","#fcfcfa"],["أوف وايت|Off-white","#f6f2ec"],["بيج كارات|Carat beige","#dfcbae"],
    ["جريج|Greige","#b7afa2"],["توب|Taupe grey","#908278"],["موكا|Mocha","#745748"],["إسبريسو|Espresso","#43332d"],
    ["رمادي فاتح|Light grey","#d1d2d0"],["رمادي ترابي|Dust grey","#979690"],["رمادي ماسي|Diamond grey","#565858"],
    ["أسود|Black","#202124"],["أزرق ضبابي|Misty blue","#9baeba"],["أزرق المحيط|Ocean blue","#446b85"],["كحلي|Navy","#253347"],
    ["أخضر سيج|Sage","#a3af98"],["أخضر حجري|Stone green","#858e80"],["أخضر فيورد|Fjord green","#658a86"],
    ["أخضر تنوبي|Fir green","#254537"],["طوبي|Terracotta","#ac5944"],["نبيتي|Burgundy","#6b2638"],["روز ترابي|Dusty rose","#c78f88"],
    ["بلوط أبيض|White oak","#dfd3ba"],["أكاسيا فاتح|Light acacia","#d7b788"],["بلوط بني|Brown oak","#905f3a"],
    ["جوز داكن|Dark walnut","#523929"],["رمادي خشبي|Grey ash","#8c8175"],["زان|Beech","#d6a377"],["خشب مدخن|Smoked oak","#514c46"]
  ];
  const rows=[
    ["علوي|Upper",colours],["سفلي|Lower",colours],
    ["تشطيب الضلف|Door finish",[["مطفي|Matt","#ada69e"],["لامع|Gloss","#e2dfd7"],["عروق خشب|Wood grain","#af8256"]]],
    ["سطح العمل|Worktop",[["جرانيت أسود|Black granite","#212022"],["رخام أبيض|White marble","#e7e6e1"],["رخام رملي|Sand marble","#c9b293"],["رخام رمادي|Grey marble","#787877"],["كالاكاتا ذهبي|Calacatta gold","#f7f4ef"],["رخام أسود|Black marble","#302f30"],["ترافرتين|Travertine","#d3be9f"]]],
    ["المقابض|Handles",[["بدون|Handleless","#fff"],["أسود|Black","#252526"],["ذهبي|Brass","#bd914f"],["فضي|Steel","#acaeb0"],["نحاسي|Copper","#bb7051"],["برونزي|Bronze","#826246"]]]
  ];
  const initial=[8,23,1,0,2];
  // Photo-space polygons use half-resolution coordinates. Each crop is 600 × 450.
  const scenes=[
    {name:"الرحاب · منظر واسع|Al Rehab · Wide",src:"rehab-01.webp",top:165,
      masks:[
    [[0,125,220,277,282,280,283,349,224,350,0,354],[422,278,600,149,600,350,567,349,571,225,500,261,494,347,420,347]],
    [[0,507,131,447,142,551,68,628,0,677],[195,425,243,390,282,390,282,434,241,434,199,486],[365,388,402,388,461,416,459,478,406,434,365,434],[516,445,600,479,600,639,510,510]],
    [[0,455,173,387,288,385,283,390,244,390,0,505],[361,383,430,384,600,431,600,434,508,409,471,411,550,435,600,453,600,478,400,388,364,388]]
  ],
      pulls:[[205,415,228,404],[265,402,279,402],[265,416,279,416],[265,430,279,430],[426,428,444,440],[447,422,458,428],[517,465,548,480],[548,520,598,556]]},
    {name:"الرحاب · عن قرب|Al Rehab · Detail",src:"rehab-02.webp",top:85,
      masks:[
        [[0,78,97,149,217,158,221,295,100,294,0,301],[479,164,600,89,600,300,474,294]],
        [[52,423,137,370,217,370,217,456,137,456,60,555],[369,370,442,370,553,425,544,535,441,456,371,456]],
        [[0,383,69,357,226,357,221,370,138,370,0,453,0,418,64,414,98,389,0,389],[359,356,505,361,600,391,600,417,558,415,600,437,600,448,439,370,364,370]]],
      pulls:[[54,440,92,417],[108,452,128,438],[176,391,210,391],[176,420,210,420],[176,448,210,448],[481,444,519,472],[524,437,553,455]]},
    {name:"بيت وطن · دمياط الجديدة|Bayt Watan · New Damietta",src:"bayt-watan-kitchen-01.jpg"}
  ];
  let scene=-1;
  const picker=$("finish-scene");
  function loadScene(next){
    if(next===scene)return;
    clearComparison();
    scene=next;picker.value=String(next);
    base=null;parts=null;
    ui.disabled=$("finish-compare").disabled=$("finish-apply").disabled=true;
    $("finish-error").hidden=true;
    const spec=scenes[next];
    original.style.objectPosition="50% "+((spec.top||0)/350*100)+"%";
    if(original.getAttribute("src")!==spec.src)original.src=spec.src;
    if(original.complete&&original.naturalWidth)prepare();
  }

  let pick,attached,compare=false,base,parts,ctx;
  const split=$("finish-split"),divider=$("finish-divider"),reference=$("finish-reference");
  const slide=$("finish-slide"),pin=$("finish-pin"),swap=$("finish-swap");
  let sliding=false,pinned=null;
  function clearComparison(){
    sliding=false;
    pinned=null;
    divider.value="50";
  }
  function positionDivider(){
    const percent=Number(divider.value);
    split.style.setProperty("--seam",percent+"%");
    reference.style.clipPath="inset(0 "+(100-percent)+"% 0 0)";
    split.querySelector(".split-left").hidden=percent<34;
    split.querySelector(".split-right").hidden=percent>66;
    divider.setAttribute("aria-valuetext",percent+"% "+split.querySelector(".split-left").textContent+" / "+(100-percent)+"% "+split.querySelector(".split-right").textContent);
  }
  function showComparison(){
    const active=!!(sliding&&base&&!compare);
    slide.disabled=pin.disabled=!base;
    slide.textContent=t(active?"إنهاء المقارنة|Close comparison":"قارن بالسحب|Slide to compare");
    pin.textContent=t(pinned?"إلغاء التثبيت|Unpin":"ثبّت اختيارك|Pin finish");
    slide.setAttribute("aria-pressed",String(active));
    pin.setAttribute("aria-pressed",String(!!pinned));
    split.hidden=reference.hidden=$("split-tools").hidden=!active;
    swap.hidden=!pinned;
    swap.textContent=t("بدّل الاختيارين|Swap finishes");
    if(!active)return;
    split.querySelector(".split-left").textContent=t(pinned?"المثبّت|Pinned":"الصورة الأصلية|Original");
    split.querySelector(".split-right").textContent=t("تصوّرك|Your design");
    divider.setAttribute("aria-label",t("نسبة ظهور الجانب الأيسر|Left image visibility"));
    $("split-help").textContent=t(pinned?
      "غيّر التشطيب وقارن بالسحب. الاختيار الحالي هو اللي بيتضاف للطلب.|Change a finish and drag to compare. The current selection goes into your enquiry.":
      "اسحب الفاصل أو استخدم الأسهم لمقارنة الصورة بالتصوّر.|Drag the divider or use the arrow keys to compare.");
    if(!pinned)reference.getContext("2d").putImageData(base,0,0);
    positionDivider();
  }
  divider.oninput=positionDivider;
  slide.onclick=()=>{
    if(sliding)clearComparison();
    else{compare=false;sliding=true;}
    refresh();
  };
  pin.onclick=()=>{
    compare=false;sliding=true;divider.value="50";
    if(pinned)pinned=null;
    else{
      pinned=pick.slice();
      reference.getContext("2d").drawImage(canvas,0,0);
    }
    refresh();
  };
  swap.onclick=()=>{
    if(!pinned)return;
    reference.getContext("2d").drawImage(canvas,0,0);
    [pick,pinned]=[pinned,pick];
    save();paint();refresh();
  };
  const summary=$("finish-summary");
  function optionName(i,j){
    return i===4&&j===0&&scene!==2?t("الأصلي|Original"):t(rows[i][1][j][0]);
  }
  function describe(){
    return t("تصور تقريبي · |Preview · ")+t(scenes[scene].name)+" — "+rows.map(([label,opts],i)=>t(label)+" · "+optionName(i,pick[i])).join(" / ");
  }
  function sync(){
    if(!pick)return;
    const active=attached&&projectType.selectedOptions[0]?.dataset.key==="kitchens";
    summary.hidden=!active;
    summary.querySelector("span").textContent=active?describe():"";
    $("finish-remove").textContent=t("إزالة|Remove");
    preferences.summary();
  }
  function save(){preferences.write("finish",{pick,attached,scene});sync();}
  function refresh(){
    scenes.forEach((spec,i)=>picker.options[i].textContent=t(spec.name));
    original.alt=t(scenes[scene].name);
    rows.forEach(([label,opts],i)=>{
      const group=ui.children[i];
      group.querySelector("strong").textContent=t(label);
      group.querySelector("span").textContent=optionName(i,pick[i]);
      opts.forEach(([name],j)=>{
        const btn=group.querySelectorAll("button")[j];
        btn.title=optionName(i,j);
        btn.setAttribute("aria-label",t(label)+" · "+btn.title);
        btn.setAttribute("aria-pressed",String(j===pick[i]));
      });
    });
    $("finish-compare").textContent=t(compare?"ارجع لاختيارك|Show my design":"الصورة الأصلية|Original photo");
    $("finish-compare").setAttribute("aria-pressed",String(compare));
    canvas.hidden=compare||!base;
    original.style.visibility=canvas.hidden?"visible":"hidden";
    canvas.setAttribute("aria-label",describe());
    showComparison();
    sync();
  }
  function restore(){
    clearComparison();
    const data=preferences.read("finish");
    const valid=Array.isArray(data?.pick)&&data.pick.length===rows.length&&rows.every((row,i)=>Number.isInteger(data.pick[i])&&!!row[1][data.pick[i]]);
    pick=valid?data.pick.slice():initial.slice();
    attached=valid&&data.attached===true;
    loadScene(valid?(Number.isInteger(data.scene)&&scenes[data.scene]?data.scene:2):0);
    if(attached&&!projectType.value){
      projectType.querySelector('[data-key="kitchens"]').selected=true;
      syncOpening();
    }
    compare=false;refresh();paint();
  }
  rows.forEach(([label,opts],i)=>{
    const group=document.createElement("div");
    group.innerHTML="<strong></strong><span></span><div></div>";
    opts.forEach(([name,hex],j)=>{
      const b=document.createElement("button");
      b.type="button";b.style.setProperty("--chip",hex);
      b.dataset.finish=i+"-"+j;
      b.onclick=()=>{
        pick[i]=j;compare=false;save();refresh();paint();
      };
      group.lastChild.append(b);
    });
    ui.append(group);
  });
  picker.onchange=()=>{compare=false;loadScene(Number(picker.value));save();refresh();};
  $("finish-reset").onclick=()=>{clearComparison();pick=initial.slice();attached=false;compare=false;save();paint();refresh();};
  $("finish-remove").onclick=()=>{attached=false;save();};
  $("finish-compare").onclick=()=>{clearComparison();compare=!compare;refresh();};
  $("finish-apply").onclick=()=>{
    projectType.selectedIndex=Array.from(projectType.options).findIndex(o=>o.dataset.key==="kitchens");
    projectType.dispatchEvent(new Event("change",{bubbles:true}));
    attached=true;compare=false;save();refresh();
    location.hash="quote";
  };
  document.addEventListener("projectkindchange",sync);
  document.addEventListener("languagechange",refresh);
  document.addEventListener("restorechoices",restore);

  // Masks and handle anchors in 640 × 480 photo coordinates.
  const regions=[
    [[0,0,50,0,333,76,331,221,261,222,260,129,113,109,118,225,0,229],
     [333,77,472,0,616,0,600,235,506,230,508,157,373,174,373,214,383,215,383,223,332,221],
     [618,0,640,0,640,183,605,186]],
    [[0,364,31,358,21,410,8,480,0,480],[35,364,101,352,106,480,10,480],
     [102,352,292,314,292,332,103,376],[103,381,292,337,292,416,129,480,108,480],
     [293,314,324,308,324,405,293,417],[326,309,345,318,344,417,326,405],
     [475,379,577,420,574,480,470,480]],
    [[0,307,82,298,329,267,333,267,331,278,349,279,349,268,382,277,382,297,400,298,345,314,324,301,0,359],
     [471,362,536,335,537,350,562,356,577,380,577,411],
     [0,360,324,302,344,315,344,320,324,307,0,365],
     [471,363,577,412,577,419,471,372]]
  ];
  const handles=[
    [82,198,107,197],[267,200,295,200],[307,200,326,200],[344,200,363,200],
    [408,154,435,151],[447,150,474,147],[516,209,553,211],
    [62,375,95,369],[164,353,224,340],[143,389,173,382],[189,379,220,372],[505,411,551,430]
  ];
  const rgb=hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16));
  const fract=x=>x-Math.floor(x);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),a=fract(x),b=fract(y);
    const rand=(x,y)=>fract(Math.sin(x*125.1+y*311.7)*43758.5453);
    return (1-b)*((1-a)*rand(i,j)+a*rand(i+1,j))+b*((1-a)*rand(i,j+1)+a*rand(i+1,j+1));
  }
  function prepare(){
    if(base||!original.naturalWidth)return;
    ctx=canvas.getContext("2d");
    if(!ctx){$("finish-error").hidden=false;return;}
    const spec=scenes[scene];
    if(original.getAttribute("src")!==spec.src)return;
    if(spec.masks)ctx.drawImage(original,0,spec.top*2,1200,900,0,0,1280,960);
    else ctx.drawImage(original,0,0,1280,960);
    try { base=ctx.getImageData(0,0,1280,960); }
    catch (error) {
      if(error.name!=="SecurityError")throw error;
      $("finish-error").hidden=false;
      return;
    }
    const mask=document.createElement("canvas");
    mask.width=1280;mask.height=960;
    const m=mask.getContext("2d",{willReadFrequently:true});if(spec.masks){m.scale(1280/600,1280/600);m.translate(0,-spec.top);}
    else m.scale(2,2);
    parts=(spec.masks||regions).map((paths,index)=>{
      m.clearRect(0,0,640,800);
      for(const path of paths){
        m.beginPath();
        for(let n=0;n<path.length;n+=2)m.lineTo(path[n],path[n+1]);
        m.closePath();m.fill();
      }
      if(index===2&&scene===0){
        m.beginPath();
        for(const [x,y] of [[108,414],[158,394],[216,396],[178,409]])m.lineTo(x,y);
        m.closePath();m.globalCompositeOperation="destination-out";m.fill();m.globalCompositeOperation="source-over";
      }
      if(index===2&&!spec.masks){
        m.beginPath();m.ellipse(266,285,9,16,0,0,Math.PI*2);m.fillStyle="white";m.globalCompositeOperation="destination-out";m.fill();m.globalCompositeOperation="source-over";
      }
      const data=m.getImageData(0,0,1280,960).data;
      const idx=[],shade=[],texture=[],shine=[];
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]<128)continue;
        const x=(i/4%1280)/2,y=Math.floor(i/5120)/2;
        const l=.3*base.data[i]+.59*base.data[i+1]+.11*base.data[i+2];
        const stone=index===2;
        if(!stone&&l<(spec.masks?92:48))continue;
        const u=stone?x+y*1.9:x+(x>340?.04:-.034)*y;
        const v=stone?y+.2*x:y;
        idx.push(i);
        if(stone){
          const vein=Math.abs(Math.sin(u*.046+noise(u/45,v/18)*3+noise(u/9,v/4)*.5));
          texture.push(1-.28*Math.exp(-vein*14)-.07*noise(u/24,v/7)+.04*noise(u,v));
          shade.push(.85+Math.min(l,80)/420);
          shine.push(Math.max(0,l-55)*.41);
        }else{
          const grain=u+3*noise(u/40,v/72)+noise(u/7,v/28);
          texture.push(.83+.19*noise(grain*.9,v/55)+.1*noise(grain/6,v/69)+.045*Math.sin(grain*4));
          shade.push(spec.masks?Math.min(1.06,(l/224)**1.55):Math.min(1.08,l/164));
          shine.push(Math.max(0,l-(spec.masks?205:168)));
        }
      }
      return {idx:new Uint32Array(idx),shade:new Float32Array(shade),texture:new Float32Array(texture),shine:new Float32Array(shine)};
    });
    ui.disabled=false;
    $("finish-compare").disabled=$("finish-apply").disabled=false;
    paint();refresh();
  }
  function paint(){
    if(!base||!parts)return;
    const frame=new ImageData(new Uint8ClampedArray(base.data),1280,960);
    parts.forEach(({idx,shade,texture,shine},k)=>{
      if(k===2&&!pick[3])return;
      const c=rgb(rows[k===2?3:k][1][pick[k===2?3:k]][1]);
      for(let j=0;j<idx.length;j++){
        const i=idx[j],a=shade[j]*((k===2||pick[2]===2)?texture[j]:1);
        const light=shine[j]*(k===2?1:pick[2]===1?2.45:.57);
        const stone=pick[3];
        const vein=k===2?Math.max(0,.90-texture[j]):0;
        for(let n=0;n<3;n++){
          let v=c[n]*a+light+(base.data[i+n]-base.data[i+1])*(scenes[scene].masks ? .115:.23);
          if(k===2&&stone===4)v-=vein*[0,230,495][n];
          if(k===2&&stone===5)v+=vein*560;
          if(k===2&&stone===6)v+=7*Math.sin(i/5120*1.5+texture[j]);
          frame.data[i+n]=v;
        }
      }
    });
    ctx.putImageData(frame,0,0);
    if(!pick[4])return;
    ctx.save();
    const spec=scenes[scene];
    if(spec.masks){ctx.scale(1280/600,1280/600);ctx.translate(0,-spec.top);}
    else ctx.scale(2,2);
    for(const [x,y,x2,y2] of spec.pulls||handles){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y2-y,x2-x));
      const len=Math.hypot(x2-x,y2-y),color=rows[4][1][pick[4]][1];
      const g=ctx.createLinearGradient(0,-1.6,0,1.6);
      g.addColorStop(0,color);g.addColorStop(.3,pick[4]===1?"#585859":"#fff3d8");g.addColorStop(.55,color);g.addColorStop(1,"#191916");
      ctx.fillStyle="#292621";ctx.fillRect(2,0,2,3);ctx.fillRect(len-4,0,2,3);
      ctx.shadowColor="#0008";ctx.shadowBlur=4;ctx.shadowOffsetY=5;
      ctx.fillStyle=g;ctx.fillRect(0,-1.6,len,3.2);ctx.restore();
    }
    ctx.restore();
  }
  original.addEventListener("load",prepare);
  original.onerror=()=>{$("finish-error").hidden=false;};
  restore();
})();
