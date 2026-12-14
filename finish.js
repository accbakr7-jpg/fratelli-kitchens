(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const ui=$("finish-controls"), canvas=$("finish-canvas"), original=$("finish-source");
  const t=pair=>pair.split("|")[currentLanguage()==="ar"?0:1];
  const colours=[
    ["عاجي|Ivory","#eee8d9"],["كشمير|Cashmere","#c2ada0"],["زيتوني|Olive","#65725b"],
    ["بترولي|Petrol","#28515b"],["فحمي|Charcoal","#38393d"],["بلوط|Oak","#c59662"],["جوز|Walnut","#795039"]
  ];
  const rows=[
    ["علوي|Upper",colours],["سفلي|Lower",colours],
    ["تشطيب الضلف|Door finish",[["مطفي|Matt","#ada69e"],["لامع|Gloss","#e2dfd7"],["عروق خشب|Wood grain","#af8256"]]],
    ["سطح العمل|Worktop",[["جرانيت أسود|Black granite","#212022"],["رخام أبيض|White marble","#e7e6e1"],["رخام رملي|Sand marble","#c9b293"],["رخام رمادي|Grey marble","#787877"]]],
    ["المقابض|Handles",[["بدون|Handleless","#fff"],["أسود|Black","#252526"],["ذهبي|Brass","#bd914f"],["فضي|Steel","#acaeb0"]]]
  ];
  const initial=[0,2,0,1,2];
  let pick,attached,compare=false,base,parts,ctx;
  const summary=$("finish-summary");
  function describe(){
    return t("مطبخ بيت وطن، تصور مبدئي|Bayt Watan kitchen preview")+" — "+rows.map(([label,opts],i)=>t(label)+" · "+t(opts[pick[i]][0])).join(" / ");
  }
  function sync(){
    const active=attached&&projectType.selectedOptions[0]?.dataset.key==="kitchens";
    summary.hidden=!active;
    summary.querySelector("span").textContent=active?describe():"";
    $("finish-remove").textContent=t("إزالة|Remove");
    preferences.summary();
  }
  function save(){preferences.write("finish",{pick,attached});sync();}
  function refresh(){
    rows.forEach(([label,opts],i)=>{
      const group=ui.children[i];
      group.querySelector("strong").textContent=t(label);
      group.querySelector("span").textContent=t(opts[pick[i]][0]);
      opts.forEach(([name],j)=>{
        const btn=group.querySelectorAll("button")[j];
        btn.title=t(name);
        btn.setAttribute("aria-label",t(label)+" · "+t(name));
        btn.setAttribute("aria-pressed",String(j===pick[i]));
      });
    });
    $("finish-compare").textContent=t(compare?"ارجع لاختيارك|Show my design":"الصورة الأصلية|Original photo");
    $("finish-compare").setAttribute("aria-pressed",String(compare));
    canvas.hidden=compare||!base;
    original.style.visibility=canvas.hidden?"visible":"hidden";
    canvas.setAttribute("aria-label",describe());
    sync();
  }
  function restore(){
    const data=preferences.read("finish");
    const valid=Array.isArray(data?.pick)&&data.pick.length===rows.length&&rows.every((row,i)=>Number.isInteger(data.pick[i])&&!!row[1][data.pick[i]]);
    pick=valid?data.pick.slice():initial.slice();
    attached=valid&&data.attached===true;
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
  $("finish-reset").onclick=()=>{preferences.write("finish",null);restore();};
  $("finish-remove").onclick=()=>{attached=false;save();};
  $("finish-compare").onclick=()=>{compare=!compare;refresh();};
  $("finish-apply").onclick=()=>{
    projectType.selectedIndex=Array.from(projectType.options).findIndex(o=>o.dataset.key==="kitchens");
    projectType.dispatchEvent(new Event("change",{bubbles:true}));
    attached=true;compare=false;save();refresh();
    location.hash="quote";
  };
  document.addEventListener("projectkindchange",sync);
  document.addEventListener("languagechange",refresh);
  document.addEventListener("restorechoices",restore);
  restore();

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
    ctx.drawImage(original,0,0,1280,960);
    try { base=ctx.getImageData(0,0,1280,960); }
    catch (error) {
      if(error.name!=="SecurityError")throw error;
      $("finish-error").hidden=false;
      return;
    }
    const mask=document.createElement("canvas");
    mask.width=1280;mask.height=960;
    const m=mask.getContext("2d",{willReadFrequently:true});m.scale(2,2);
    parts=regions.map((paths,index)=>{
      m.clearRect(0,0,640,480);
      for(const path of paths){
        m.beginPath();
        for(let n=0;n<path.length;n+=2)m.lineTo(path[n],path[n+1]);
        m.closePath();m.fill();
      }
      if(index===2){
        m.beginPath();m.ellipse(266,285,9,16,0,0,Math.PI*2);m.fillStyle="white";m.globalCompositeOperation="destination-out";m.fill();m.globalCompositeOperation="source-over";
      }
      const data=m.getImageData(0,0,1280,960).data;
      const idx=[],shade=[],texture=[],shine=[];
      for(let i=0;i<data.length;i+=4){
        if(data[i+3]<128)continue;
        const x=(i/4%1280)/2,y=Math.floor(i/5120)/2;
        const l=.3*base.data[i]+.59*base.data[i+1]+.11*base.data[i+2];
        const stone=index===2;
        if(!stone&&l<48)continue;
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
          shade.push(Math.min(1.08,l/164));
          shine.push(Math.max(0,l-168));
        }
      }
      return {idx:new Uint32Array(idx),shade:new Float32Array(shade),texture:new Float32Array(texture),shine:new Float32Array(shine)};
    });
    ui.disabled=false;
    $("finish-compare").disabled=$("finish-apply").disabled=false;
    paint();refresh();
  }
  function paint(){
    if(!base)return;
    const frame=new ImageData(new Uint8ClampedArray(base.data),1280,960);
    parts.forEach(({idx,shade,texture,shine},k)=>{
      if(k===2&&!pick[3])return;
      const c=rgb(rows[k===2?3:k][1][pick[k===2?3:k]][1]);
      for(let j=0;j<idx.length;j++){
        const i=idx[j],a=shade[j]*((k===2||pick[2]===2)?texture[j]:1);
        const light=shine[j]*(k===2?1:pick[2]===1?2.45:.57);
        for(let n=0;n<3;n++)frame.data[i+n]=c[n]*a+light+(base.data[i+n]-base.data[i+1])*.23;
      }
    });
    ctx.putImageData(frame,0,0);
    if(!pick[4])return;
    ctx.save();ctx.scale(2,2);
    for(const [x,y,x2,y2] of handles){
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
  if(original.complete&&original.naturalWidth)prepare();
})();
