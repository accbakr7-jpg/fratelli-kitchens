/* All geometry is in centimetres. Anchor = upper-left of the rotated footprint. */
"use strict";
const Kitchen = (() => {
  const catalog = {};
  function add(group,id,ar,en,widths,depth,height,z=0,art=id){
    catalog[id]={group,id,ar,en,widths,depth,height,z,art};
  }
  add(0,"base","ضلفة واحدة","Single base",[30,40,45,50,60],60,90);
  add(0,"pair","ضلفتان","Double base",[60,70,80,90,100],60,90);
  add(0,"sink","وحدة حوض","Sink",[60,70,80,90,100],60,90);
  add(0,"spice","منظّم توابل","Spices",[15,20,25,30,40],60,90);
  for(const [id,ar,en] of [["wall","وحدة علوية","Wall cabinet"],["glass","زجاج","Glass front"],["lift","رفع علوي","Lift-up"],["shelf","رف مفتوح","Open shelf"]])
    add(1,id,ar,en,[40,50,60,80,90],35,70,150);
  add(2,"pantry","مؤن","Pantry",[30,40,45,50,60],60,220);
  add(2,"tower","برج فرن","Oven tower",[60,65,70,75,80],60,220);
  add(3,"corner","ركنة سفلية","Base corner",[80,85,90,100],90,90);
  add(3,"highcorner","ركنة علوية","Wall corner",[55,60,65,70],60,70,150,"corner");
  add(4,"drawers","ثلاثة أدراج","Three drawers",[40,50,60,80,90],60,90);
  add(4,"deep","درجان عميقان","Deep drawers",[40,50,60,80,90],60,90);
  add(5,"hob","بوتاجاز","Cooker",[60,75,90],60,90);
  add(5,"fridge","ثلاجة","Fridge",[60,75,90],70,190);
  add(5,"washer","غسالة","Washer",[45,55,60],60,85);
  add(5,"hood","شفّاط","Hood",[60,75,90],40,40,165);
  add(6,"display","وحدة عرض","Display",[40,50,60,80,90],40,210,0,"glass");
  add(6,"coffee","ركن قهوة","Coffee bar",[60,80,90,100,120],60,90);
  add(7,"island","جزيرة","Island",[120,150,180],85,90);
  add(7,"bar","بار","Breakfast bar",[100,140,160],45,100);
  add(8,"bin","فرز النفايات","Sorting bins",[30,40,45,50],60,90);
  add(8,"rack","سلة سحب","Pull-out",[20,30,40,45],60,90);
  add(8,"tray","منظّم صواني","Tray storage",[30,40,50,60],60,90);
  add(0,"twinSink","حوض مزدوج","Double sink",[80,90,100,120],60,90,0,"sink");
  add(0,"utility","وحدة غسيل","Laundry cabinet",[60,70,80,90],60,90,0,"pair");
  add(1,"doubleWall","علوية ضلفتين","Double wall cabinet",[60,70,80,90,100],35,70,150,"pair");
  add(1,"bridge","فوق الثلاجة","Fridge bridge",[70,80,90,100],60,40,205,"pair");
  add(2,"tall","وحدة طولية","Tall cabinet",[40,45,50,60,80,90],60,230,0,"tower");
  add(2,"broom","دولاب أدوات النظافة","Broom cupboard",[35,40,45,50,60],60,220,0,"tower");
  add(3,"blind","ركنة عمياء","Blind corner",[100,110,120],60,90,0,"corner");
  add(4,"four","أربعة أدراج","Four drawers",[40,50,60,80],60,90,0,"drawers");
  add(5,"dishwasher","غسالة أطباق","Dishwasher",[45,60],60,85,0,"washer");
  add(5,"dryer","مجفف","Dryer",[55,60],60,85,0,"washer");
  add(5,"freezer","ديب فريزر","Upright freezer",[55,60,70],65,185,0,"fridge");
  add(5,"range","بوتاجاز عريض","Wide range",[90,100,110,120],60,90,0,"hob");
  add(8,"laundry","سلة غسيل سحب","Laundry pull-out",[40,45,50,60],60,90,0,"bin");
  add(9,"door","باب","Door",[80,90,100],10,210);
  add(9,"window","شباك","Window",[90,120,150],10,110,100);
  add(9,"column","عمود","Column",[25,30,40],35,280);
  add(9,"beam","كمرة","Beam",[120,200,300],30,35,245);
  for(const [id,ar,en] of [["water","مياه","Water"],["drain","صرف","Drain"],["power","كهرباء","Power"],["gas","غاز","Gas"],["vent","فتحة شفاط","Vent"]])
    add(10,id,ar,en,[14],14,1);
  const colors=["#859687","#e3c394","#e8e3d8","#626d78","#b87c65","#8c6249","#b6cbce","#40413f"];
  const make=(id,x=0,y=0,r=0,w=catalog[id].widths[0],color=0)=>{
    const c=catalog[id];
    return {id,x,y,r,w,d:c.depth,h:c.height,z:c.z,color,flip:false};
  };
  const box=u=>({x:u.x,y:u.y,w:u.r%2?u.d:u.w,d:u.r%2?u.w:u.d});
  const opening=u=>["door","window"].includes(u.id);
  const point=u=>catalog[u.id].group===10;
  const rectangle=(w,d)=>[[0,0],[w,0],[w,d],[0,d]];
  function edges(poly){
    return poly.map(([x,y],i)=>{
      const [a,b]=poly[(i+1)%poly.length];
      return {x,y,a,b,vertical:x===a,l:Math.min(x,a),r:Math.max(x,a),t:Math.min(y,b),bottom:Math.max(y,b)};
    });
  }
  function validPolygon(poly,w,d){
    if(!Array.isArray(poly)||poly.length<4||poly.length>32||!poly.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[1]>=0&&p[0]<=w&&p[1]<=d))return false;
    const lines=edges(poly);
    return lines.every((a,i)=>{
      if((a.x!==a.a&&a.y!==a.b)||Math.abs(a.x-a.a)+Math.abs(a.y-a.b)<10||a.vertical===lines[(i+1)%lines.length].vertical)return false;
      return lines.every((b,j)=>Math.abs(i-j)<=1||Math.abs(i-j)===lines.length-1||a.r<b.l||b.r<a.l||a.bottom<b.t||b.bottom<a.t);
    });
  }
  function inside(poly,{x,y,w,d}){
    let hit=false;
    for(const e of edges(poly)){
      if(e.vertical && e.x>x+w/2 && e.t<=y+d/2 && e.bottom>y+d/2)hit=!hit;
      if(e.l<x+w&&e.r>x&&e.t<y+d&&e.bottom>y)return false;
    }
    return hit;
  }
  function along(poly,u){
    const b=box(u);
    return edges(poly).some(e=>e.vertical ?
      u.r%2===1&&e.x===(u.r===1?b.x+b.w:b.x)&&e.t<=b.y&&e.bottom>=b.y+b.d :
      u.r%2===0&&e.y===(u.r===0?b.y:b.y+b.d)&&e.l<=b.x&&e.r>=b.x+b.w);
  }
  function footprint(u){
    if(u.id!=="door")return box(u);
    const size=Math.max(u.w,u.d);
    return {x:u.x-(u.r===1?size-u.d:0),y:u.y-(u.r===2?size-u.d:0),w:size,d:size};
  }
  const overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.d&&b.y<a.y+a.d;
  function issue(s,u,skip=-1){
    if(!u||!Object.hasOwn(catalog,u.id)||![u.w,u.d,u.h,u.x,u.y,u.z,u.r,u.color].every(Number.isInteger)||
      Math.min(u.w,u.d,u.h)<1||u.z<0||u.r<0||u.r>3||!colors[u.color]||typeof u.flip!=="boolean")return "invalid";
    if(u.z+u.h>s.height)return "height";
    const b=footprint(u);
    if(!inside(s.poly,b))return "outside";
    if(opening(u)&&!along(s.poly,u))return "wall";
    if((!point(u)&&Math.min(u.w,u.d)<10)||u.w>1200||u.d>1200)return "invalid";
    if(s.units.some((v,i)=>i!==skip&&point(v)===point(u)&&u.z<v.z+v.h&&v.z<u.z+u.h&&overlap(b,footprint(v))))return "collision";
    return "";
  }
  function valid(s){
    return !!s&&s.version===1&&[s.w,s.d,s.height].every(Number.isInteger)&&s.w>=180&&s.d>=180&&s.w<=1200&&s.d<=1200&&s.height>=200&&s.height<=600&&validPolygon(s.poly,s.w,s.d)&&Array.isArray(s.units)&&s.units.length<=150&&s.units.every(u=>u&&typeof u.id==="string"&&Object.hasOwn(catalog,u.id))&&s.units.every((u,i)=>!issue(s,u,i));
  }
  function snap(s,u,skip=-1){
    const b=box(u),xs=[b.x],ys=[b.y];
    const near=(list,value)=>{if(Math.abs(value-list[0])<=8)list.push(value);};
    for(const e of edges(s.poly)){
      if(e.vertical){near(xs,e.x);near(xs,e.x-b.w);}
      else {near(ys,e.y);near(ys,e.y-b.d);}
    }
    s.units.forEach((v,i)=>{
      if(i===skip||point(v))return;
      const a=box(v);
      if(b.y<=a.y+a.d+8&&b.y+b.d>=a.y-8){near(xs,a.x+a.w);near(xs,a.x-b.w);}
      if(b.x<=a.x+a.w+8&&b.x+b.w>=a.x-8){near(ys,a.y+a.d);near(ys,a.y-b.d);}
    });
    const sorted=list=>[...new Set(list.slice(1))].sort((a,b)=>Math.abs(a-list[0])-Math.abs(b-list[0])).concat(list[0]);
    for(const x of sorted(xs))for(const y of sorted(ys)){
      const candidate={...u,x,y};
      if(!issue(s,candidate,skip))return candidate;
    }
    return u;
  }
  function room(layout="island"){
    const s={version:1,w:440,d:340,height:280,poly:rectangle(440,340),units:[]};
    if(layout==="empty")return s;
    const addUnit=(...args)=>s.units.push(make(...args));
    addUnit("fridge",0,0,0,70,3);
    addUnit("drawers",70,0,0,60);
    addUnit("sink",130,0,0,90);
    addUnit("base",220,0,0,50);
    addUnit("hob",270,0,0,75,3);
    addUnit("pair",345,0,0,95);
    addUnit("window",125,0,0,100);
    addUnit("wall",70,0,0,50,1);
    addUnit("hood",270,0,0,75,1);
    if(["l","u","island","open"].includes(layout)){
      addUnit("pair",380,60,1,90);
      addUnit("drawers",380,150,1,60);
      addUnit("coffee",380,210,1,80,1);
    }
    if(layout==="u"||layout==="parallel"){
      addUnit("pair",200,280,2,90);
      addUnit("drawers",290,280,2,80);
    }
    if(layout==="island")addUnit("island",110,155,0,150,1);
    if(layout==="open")addUnit("bar",90,220,0,160,1);
    return s;
  }
  return {catalog,colors,box,footprint,inside,make,point,opening,issue,snap,room,valid,edges,rectangle,validPolygon};
})();
if(typeof module!=="undefined")module.exports=Kitchen;
