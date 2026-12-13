// Coordinates match the plan: x right, y towards the facade, z up, cm.
const $ = (id) => document.getElementById(id),
  canvas = $("scene"),
  sin = Math.sin,
  cos = Math.cos;
const vertex = `
attribute vec3 p, rgb;
attribute float mat;
uniform vec3 eye,right,up,forward;
uniform vec2 focal;
varying vec3 col,pos;
varying float m;
void main(){
 vec3 a=p-eye;
 float d=dot(a,forward);
 gl_Position=vec4(vec2(dot(a,right),dot(a,up))*focal,d*1.0004-2.0004,d);
 col=rgb;pos=p;m=mat;
}`;
const fragment = `
precision highp float;
varying vec3 col,pos;
varying float m;
uniform float night, flooring, splash, lamps;
uniform sampler2D shadow;
uniform vec2 room;
void main(){
 float x=pos.x+pos.y,z=pos.z;
 vec3 c=col;
 if(m>.5&&m<1.5){
 float f=x+.55*sin(z*.08+x*.12)+.22*sin(z*.14+x);
 c*=.98+.054*sin(f*2.)+.038*sin(f*6.)+.04*sin(f*.45);
 }else if(m>1.5&&m<2.5){
 float a=pos.x*.11+sin(pos.y*.09)*.55+pos.y*.035+.13*sin(x*.55);
 c*=1.-.145*pow(abs(sin(a)),42.)-.038*cos(a*2.);
 }else if(m>2.5&&m<3.5){
 vec2 uv=pos.xy/60.;
 if(flooring>0.5&&flooring<1.5){
   uv=pos.xy/vec2(96.,16.);
   uv.x+=mod(floor(uv.y),3.)*.333;
   float grain=pos.y+.32*sin(pos.x*.085+pos.y*.38);
   c=vec3(.74,.556,.39)*(.96+.05*sin(grain*4.)+.047*cos(grain*1.8)+.08*cos(dot(floor(uv),vec2(17.,31.))));
 }else if(flooring>1.5)c=vec3(.48,.491,.50)*(.96+.04*sin(x*.27+pos.x*.15));
 vec2 grid=abs(fract(uv)-.5);
 c*=1.-.11*smoothstep(.488,.5,max(grid.x,grid.y));
 c*=.98+.015*sin(x*.16);
 c*=texture2D(shadow,pos.xy/room).r;
 }else if(m>3.5&&m<4.5){
 if(z>88.&&z<152.&&splash>.5){
   if(splash<1.5){
     vec2 tile=vec2(x/24.+mod(floor((z-88.)/8.),2.)*.5,(z-88.)/8.);
     vec2 edge=abs(fract(tile)-.5);
     c=vec3(.79,.855,.83)*(.95+.046*cos(dot(floor(tile),vec2(6.,17.))));
     c*=1.-.28*smoothstep(.464,.5,max(edge.x,edge.y));
   }else{
     float vein=sin(x*.085+z*.067+.46*sin(z*.15)+.1*cos(x*.52));
     c=vec3(.91,.90,.885)*(.98-.23*pow(abs(vein),34.));
   }
 }
 float k=lamps*exp(-abs(z-140.)*.038);
 c+=vec3(.13,.088,.045)*k;
 }
 c*=mix(vec3(1.),vec3(.72,.56,.44)+lamps*vec3(.44,.31,.13)*exp(-abs(z-105.)*.025),night);
 if(m>4.5)c=col;
 gl_FragColor=vec4(c,1.);
}`;
function renderer() {
  const g = canvas.getContext("webgl", { antialias: true, alpha: true });
  if (!g) throw Error("WebGL unavailable");
  const prog = g.createProgram();
  for (const [type, src] of [
    [g.VERTEX_SHADER, vertex],
    [g.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = g.createShader(type);
    g.shaderSource(sh, src);
    g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(sh));
    g.attachShader(prog, sh);
    g.deleteShader(sh);
  }
  g.linkProgram(prog);
  if (!g.getProgramParameter(prog, g.LINK_STATUS))
    throw Error(g.getProgramInfoLog(prog));
  g.useProgram(prog);
  g.enable(g.DEPTH_TEST);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  for (const [key, n, off] of [
    ["p", 3, 0],
    ["rgb", 3, 12],
    ["mat", 1, 24],
  ]) {
    const i = g.getAttribLocation(prog, key);
    g.enableVertexAttribArray(i);
    g.vertexAttribPointer(i, n, g.FLOAT, false, 28, off);
  }
  const loc = (k) => g.getUniformLocation(prog, k);
  const tex = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, tex);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  let lastShadow, lastMesh;
  return (data, eye, a, b, f, shadow, s) => {
    if (shadow !== lastShadow) {
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, shadow);
      g.uniform2f(loc("room"), s.w, s.d);
      lastShadow = shadow;
    }
    const dpr = Math.min(2, devicePixelRatio);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)),
      h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    g.viewport(0, 0, w, h);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniform3fv(loc("eye"), eye);
    g.uniform3f(loc("right"), cos(a), -sin(a), 0);
    g.uniform3f(loc("up"), -sin(a) * sin(b), -cos(a) * sin(b), cos(b));
    g.uniform3f(loc("forward"), -sin(a) * cos(b), -cos(a) * cos(b), -sin(b));
    g.uniform2f(loc("focal"), (f * h) / w, f);
    g.uniform1f(loc("flooring"), $("floorType").selectedIndex);
    g.uniform1f(loc("splash"), $("backsplash").selectedIndex);
    g.uniform1f(loc("lamps"), Number($("led").checked));
    g.uniform1f(loc("night"), $("light").selectedIndex);
    if (lastMesh !== data) {
      g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.DYNAMIC_DRAW);
      lastMesh = data;
    }
    g.drawArrays(g.TRIANGLES, 0, data.length / 7);
  };
}
let draw;
canvas.addEventListener("webglcontextrestored", () => {
  draw = null;
  if ($("tour").open) $("hint").textContent = "↩ 2D → 3D";
});
function mesh(s, K, eye, inside, amount) {
  const data = [],
    brass = "#d8ad67",
    dark = "#242728",
    steel = "#abb6b9",
    cream = "#f4e9d3";
  const style = $("frontStyle").selectedIndex,
    handle = $("pull").selectedIndex,
    metal = handle === 0 ? brass : dark;
  let transform = (x, y, z) => [x, y, z];
  function box(x, y, z, w, d, h, c, m = 0, angle = 0) {
    if (Math.min(w, d, h) <= 0) return;
    const rgb = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
    const v = [];
    for (const Z of [0, h])
      for (const Y of [0, d])
        for (const X of [0, w])
          v.push(
            transform(
              x + X * cos(angle) - Y * sin(angle),
              y + X * sin(angle) + Y * cos(angle),
              z + Z,
            ),
          );
    function face(a, b, c, d, k) {
      for (const j of [a, b, c, a, c, d])
        data.push(...v[j], rgb[0] * k, rgb[1] * k, rgb[2] * k, m);
    }
    face(0, 1, 3, 2, 0.56);
    face(4, 5, 7, 6, 1.045);
    face(0, 1, 5, 4, 0.83);
    face(2, 3, 7, 6, 0.96);
    face(0, 2, 6, 4, 0.89);
    face(1, 3, 7, 5, 0.74);
  }
  // Circular appliance details in the unit's local front or countertop plane.
  function disc(x, y, z, r, color, top = false) {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
    for (let i = 0; i < 32; i++) {
      for (const j of [-1, i, i + 1]) {
        const t = (j * Math.PI) / 16,
          rad = j < 0 ? 0 : r;
        data.push(
          ...transform(
            x + rad * cos(t),
            y + (top ? rad * sin(t) : 0),
            z + (top ? 0 : rad * sin(t)),
          ),
          ...rgb,
          0,
        );
      }
    }
  }
  // Sweep horizontal strips so concave rooms have no floor outside the outline.
  const edges = K.edges(s.poly),
    ys = [...new Set(s.poly.map((p) => p[1]))].sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) {
    const y = ys[i - 1],
      end = ys[i],
      xs = edges
        .filter((e) => e.vertical && e.t <= y && e.bottom >= end)
        .map((e) => e.x)
        .sort((a, b) => a - b);
    for (let j = 0; j < xs.length; j += 2)
      box(xs[j], y, -6, xs[j + 1] - xs[j], end - y, 6, "#dfd7ca", 3);
  }
  const sign = Math.sign(edges.reduce((a, e) => a + e.x * e.b - e.a * e.y, 0));
  const walls = [];
  for (const e of edges) {
    const nx = sign * Math.sign(e.b - e.y),
      ny = -sign * Math.sign(e.a - e.x);
    if (!inside && nx * (eye[0] - e.x) + ny * (eye[1] - e.y) > 0) continue;
    walls.push(e);
    const x = e.l + Math.min(0, nx * 5),
      y = e.t + Math.min(0, ny * 5);
    box(x, y, 0, e.r - e.l || 5, e.bottom - e.t || 5, s.height, "#f1eadf", 4);
    box(
      x - Math.max(nx, 0),
      y - Math.max(ny, 0),
      0,
      e.r - e.l || 6,
      e.bottom - e.t || 6,
      8,
      "#b5a998",
    );
  }
  const perimeter = Walls.list(s);
  for (const u of s.units) {
    const { id, w, d, h, r, z } = u,
      b = K.box(u);
    if (K.point(u)) continue;
    if (
      !inside &&
      $("cutaway").checked &&
      z + h > 120 &&
      K.catalog[id].group < 9 &&
      perimeter.some(
        (a, i) => !walls.includes(edges[i]) && Walls.project(a, u).attached,
      )
    )
      continue;
    if (
      K.opening(u) &&
      !walls.some((e) =>
        e.vertical
          ? r % 2 &&
            e.x === (r === 1 ? u.x + b.w : u.x) &&
            e.t <= u.y &&
            e.bottom >= u.y + b.d
          : !(r % 2) &&
            e.y === (r === 2 ? u.y + b.d : u.y) &&
            e.l <= u.x &&
            e.r >= u.x + b.w,
      )
    )
      continue;
    transform = (X, Y, Z) => [
      u.x + [X, d - Y, w - X, Y][r],
      u.y + [Y, X, d - Y, w - X][r],
      Z + z,
    ];
    const finish = $("finish").selectedIndex,
      wood = finish === 1 || finish === 2 ? 1 : 0;
    const color = [K.colors[u.color], "#cea574", "#855739", "#f6efdd"][finish];
    const top = $("stone").selectedIndex ? "#46474a" : "#fffaf2";
    if (id === "column" || id === "beam") {
      box(0, 0, 0, w, d, h, "#d6cabc");
      continue;
    }
    if (id === "window" || id === "door") {
      box(0, 0, 0, w, 3, h, dark);
      box(
        3,
        3,
        3,
        w - 6,
        1,
        h - 6,
        id === "door"
          ? "#946341"
          : $("light").selectedIndex
            ? "#324560"
            : "#bbdfec",
        id === "door" ? 1 : 0,
      );
      if (id === "window") {
        box(w / 2 - 1, 3, 0, 2, 3, h, dark);
        box(0, 1, 0, w, d, 3, cream);
      } else box(u.flip ? 5 : w - 7, 4, h * 0.48, 2, 3, 13, brass);
      continue;
    }
    if (id === "hood") {
      box(w * 0.28, 0, 6, w * 0.44, d * 0.6, h - 6, steel);
      box(0, 0, 0, w, d, 6, dark);
      box(1, d - 1, 1, w - 2, 1, 1, brass, 5);
      continue;
    }
    if (id === "bar") {
      box(0, 0, h - 4, w, d, 4, top, 2);
      for (const x of [0, w - 5]) box(x, 0, 0, 5, d, h - 4, color, wood);
      continue;
    }
    const appliance = K.catalog[id].group === 5;
    const cap = !z && h <= 110 && !appliance ? Math.min(h * 0.08, 4) : 0;
    const foot = z ? 0 : Math.min(9, h * 0.1),
      H = h - cap - foot;
    if (foot) box(1, 1, 0, w - 2, d - 4, foot, dark);
    if (cap) box(-0.2, 0, h - cap, w + 0.4, d + 1, cap, top, 2);
    if (["sink", "twinSink"].includes(id)) {
      box(w * 0.14, 10, h, w * 0.72, d * 0.65, 1, steel);
      box(w * 0.17, 12, h + 1, w * 0.66, d * 0.57, 0.4, "#505f66");
      if (id === "twinSink")
        box(w / 2 - 1, 12, h + 1.4, 2, d * 0.57, 0.5, steel);
      box(w / 2, 5, h, 3, 3, 26, steel);
      box(w / 2, 5, h + 24, 3, 17, 2, steel);
      box(w / 2, 19, h + 19, 3, 3, 6, steel);
    }
    if (appliance) {
      box(0, 0, foot, w, d - 1, H, steel);
      if (["fridge", "freezer"].includes(id)) {
        box(1, d, h * 0.32, w - 2, 0.25, 1, steel);
        box(w * 0.1, d, h * 0.55, w * 0.25, 0.5, h * 0.18, "#424848");
        box(w * 0.13, d + 0.5, h * 0.675, w * 0.18, 0.35, 2, "#a6d9e3", 5);
        for (const k of [0, 1]) {
          box((k * w) / 2 + 0.4, d - 1, foot, w / 2 - 0.8, 1, H, dark);
          box(w / 2 + (k ? 2 : -4), d, h * 0.4, 2, 2, h * 0.4, steel);
        }
      } else {
        if (id === "washer" || id === "dryer") {
          const radius = Math.min(w * 0.38, h * 0.31);
          for (const [ratio, c] of [
            [1, steel],
            [0.91, dark],
            [0.77, "#546067"],
            [0.58, "#344249"],
          ]) {
            disc(w / 2, d + 1 - ratio, h * 0.44, radius * ratio, c);
          }
          disc(w * 0.2, d + 0.8, h * 0.83, w * 0.065, dark);
          box(w * 0.52, d - 1, h * 0.8, w * 0.36, 1.4, h * 0.07, dark);
        } else
          box(
            2,
            d - 1,
            h * 0.18,
            w - 4,
            1,
            h * 0.52,
            id === "dishwasher" ? steel : dark,
          );
        box(5, d, h * 0.7, w - 10, 2, 2, brass);
        if (["hob", "range"].includes(id)) {
          box(0, 0, h, w, d, 1, dark);
          for (let i = 1; i <= 5; i++)
            disc((i * w) / 6, d + 0.5, h * 0.84, Math.min(2.6, w / 18), dark);
          for (const k of [0.25, 0.75])
            for (const j of [0.25, 0.75]) {
              const size = Math.min(w, d) * (k === j ? 0.162 : 0.125);
              disc(w * k, d * j, h + 1.2, size, steel, true);
              disc(w * k, d * j, h + 1.4, size - 0.9, dark, true);
              disc(w * k, d * j, h + 1.6, size * 0.37, "#575554", true);
            }
        }
      }
      continue;
    }
    // Open cabinet carcass and local hinge transforms.
    box(0, 0, foot, w, 1, H, "#8d735b");
    for (const x of [0, w - 1.6]) box(x, 0, foot, 1.6, d - 2, H, color, wood);
    for (const height of [foot, foot + H - 1.5])
      box(0, 0, height, w, d - 2, 1.5, color, wood);
    const rows =
      id === "four" ? 4 : id === "deep" ? 2 : id === "drawers" ? 3 : 0;
    if (rows) {
      for (let j = 0; j < rows; j++) {
        const y = d - 2 + amount * d * (0.64 - j * 0.17),
          Z = foot + (j * H) / rows;
        box(2, y - d * 0.85, Z + 1, w - 4, d * 0.85, 1.5, cream);
        for (const x of [2, w - 3.5, w * 0.44])
          box(x, y - d * 0.85, Z + 1, 1.5, d * 0.85, (H / rows) * 0.54, cream);
        box(2, y - d * 0.85, Z + 1, w - 4, 1.4, (H / rows) * 0.54, cream);
        box(0.45, y, Z + 0.5, w - 0.9, 2, H / rows - 1, color, wood);
        if (handle === 2) box(1, y + 2, Z + H / rows - 2, w - 2, 1, 1.5, metal);
        else
          box(w * 0.29, y + 2, Z + (H / rows) * 0.73, w * 0.42, 2, 1.6, metal);
      }
      continue;
    }
    for (let i = 1; i <= Math.floor(H / 50); i++)
      box(
        1,
        0,
        foot + (i * H) / (Math.floor(H / 50) + 1),
        w - 2,
        d - 3,
        1.5,
        cream,
      );
    if (id === "shelf") continue;
    if (id === "tower") {
      box(0, d - 2, foot, w, 2, H * 0.34, color, wood);
      box(0, d - 2, foot + H * 0.34, w, 2, H * 0.31, dark);
      box(0, d - 2, foot + H * 0.65, w, 2, H * 0.35, color, wood);
      box(w * 0.1, d, foot + H * 0.6, w * 0.8, 2, 2, steel);
      continue;
    }
    const count = ["pair", "doubleWall", "utility", "twinSink"].includes(id)
      ? 2
      : Math.ceil(w / 60);
    for (let i = 0; i < count; i++) {
      const reverse = i % 2 === 1,
        W = w / count,
        angle = (reverse ? -1 : 1) * amount * 1.24;
      const x = i * W + (reverse ? W - W * cos(angle) : 0),
        y = d - 2 - (reverse ? W * sin(angle) : 0);
      const panel = (a, b, c, l, m, n, col, material = 0) =>
        box(
          x + a * cos(angle) - b * sin(angle),
          y + a * sin(angle) + b * cos(angle),
          foot + c,
          l,
          m,
          n,
          col,
          material,
          angle,
        );
      panel(0.4, 0, 0.5, W - 0.8, 2, H - 1, color, wood);
      if (["display", "glass"].includes(id))
        panel(3, 2, 4, W - 6, 0.25, H - 8, "#536260");
      if (style && W > 14 && H > 18) {
        const frame = (pad, thick, depth, c) => {
          for (const x of [pad, W - pad - thick])
            panel(x, 2, pad, thick, depth, H - 2 * pad, c, wood);
          for (const y of [pad, H - pad - thick])
            panel(
              pad + thick,
              2,
              y,
              W - 2 * (pad + thick),
              depth,
              thick,
              c,
              wood,
            );
        };
        frame(0.65, 3.4, 1.3, color);
        if (style === 2) {
          frame(4.2, 1.2, 1.9, color);
          frame(5.5, 0.55, 0.9, brass);
        }
      }
      if (handle === 2) panel(0.7, 3.4, z ? 1 : H - 3, W - 1.4, 1, 2, metal);
      else
        panel(
          reverse ? 2 : W - 3.6,
          style ? 3.35 : 2,
          z ? 5 : H * 0.62,
          1.6,
          2,
          Math.min(16, H * 0.22),
          metal,
        );
    }
    if (style === 2 && z > 110)
      box(-0.5, d - 4, h - 2, w + 1, 5, 2, color, wood);
    if ($("led").checked && z > 110)
      box(1, d - 5, -0.5, w - 2, 2, 0.6, "#ffdb96", 5);
  }
  return data;
}
export function show(s, K, t) {
  draw ??= renderer();
  let a,
    b,
    zoom,
    x,
    y,
    walk = false,
    drag,
    frame,
    amount = 0;
  const dialog = $("tour"),
    controls = new AbortController();
  const on = (el, key, f) =>
    el.addEventListener(key, f, { signal: controls.signal });
  function clear(px, py) {
    let hit = false;
    for (const e of K.edges(s.poly)) {
      if (e.vertical && e.x > px && e.t <= py && py < e.bottom) hit = !hit;
      if (px > e.l - 12 && px < e.r + 12 && py > e.t - 12 && py < e.bottom + 12)
        return false;
    }
    return (
      hit &&
      !s.units.some((u) => {
        if (K.point(u) || u.z >= 175) return false;
        const r = K.box(u);
        return (
          px > r.x - 14 &&
          px < r.x + r.w + 14 &&
          py > r.y - 14 &&
          py < r.y + r.d + 14
        );
      })
    );
  }
  function reset() {
    a = walk ? 0 : -0.43;
    b = walk ? 0.23 : 0.54;
    zoom = 1;
    x = s.w / 2;
    y = s.d - 24;
    if (walk && !clear(x, y)) {
      let best = Infinity;
      for (let i = 15; i < s.w; i += 15)
        for (let j = 15; j < s.d; j += 15) {
          const score = Math.hypot(i - s.w / 2, j - s.d + 24);
          if (score < best && clear(i, j)) {
            best = score;
            x = i;
            y = j;
          }
        }
      if (!isFinite(best)) walk = false;
    }
    $("cutaway").disabled = walk;
    $("walk").textContent = walk
      ? t("من أعلى|Orbit")
      : t("جولة داخلية|Walk inside");
    $("hint").textContent = walk
      ? t("اسحب للنظر · ＋ للتقدم و − للرجوع|Drag to look · + forward / − back")
      : t("اسحب للتدوير · ＋ و − للتقريب والبعد|Drag to orbit · + / − zoom");
    $("near").ariaLabel = walk ? t("تقدّم|Forward") : t("قرّب|Zoom in");
    $("far").ariaLabel = walk ? t("تراجع|Back") : t("بعّد|Zoom out");
    render();
  }
  // Bake soft contact shadows once per plan, independent of the camera.
  const shadow = document.createElement("canvas");
  shadow.width = shadow.height = 512;
  const ctx = shadow.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 512, 512);
  ctx.scale(512 / s.w, 512 / s.d);
  ctx.fillStyle = "#999";
  ctx.shadowColor = "#0006";
  ctx.shadowBlur = 16;
  for (const u of s.units) {
    if (K.point(u) || K.opening(u) || u.z > 10) continue;
    const box = K.box(u);
    ctx.fillRect(box.x + 1, box.y + 1, box.w - 2, box.d - 2);
  }
  let signature, geometry;
  const edges = K.edges(s.poly);
  function render() {
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const f = walk ? Math.min(1.32, aspect * 1.45) : 2.75;
    const radius = Math.hypot(s.w, s.d, s.height) / 2;
    const distance =
      (radius * Math.hypot(1, f / Math.min(1, aspect)) * 1.02) / zoom;
    const eye = walk
      ? [x, y, 155]
      : [
          s.w / 2 + distance * cos(b) * sin(a),
          s.d / 2 + distance * cos(b) * cos(a),
          s.height * 0.44 + distance * sin(b),
        ];
    // Cutaway walls change only when crossing the plane of a wall.
    const key = [
      amount,
      $("cutaway").checked,
      $("finish").selectedIndex,
      $("light").selectedIndex,
      $("stone").selectedIndex,
      $("led").checked,
      $("pull").selectedIndex,
      $("frontStyle").selectedIndex,
      walk
        ? "inside"
        : edges
            .map((e) => Math.sign(e.vertical ? eye[0] - e.x : eye[1] - e.y))
            .join(","),
    ].join("/");
    if (key !== signature) {
      geometry = mesh(s, K, eye, walk, amount);
      signature = key;
    }
    draw(geometry, eye, a, b, f, shadow, s);
  }
  function move(dir) {
    if (walk) {
      for (let i = 0; i < 12; i++) {
        const X = x - 2 * dir * sin(a),
          Y = y - 2 * dir * cos(a);
        if (!clear(X, Y)) break;
        x = X;
        y = Y;
      }
    } else zoom = Math.max(0.65, Math.min(2.25, zoom * Math.pow(1.14, dir)));
    render();
  }
  for (const key of [
    "finish",
    "light",
    "stone",
    "frontStyle",
    "pull",
    "floorType",
    "backsplash",
  ]) {
    $(key).selectedIndex = DesignLink.validLook(s.looks)?s.looks[key]:0;
    on($(key), "change", render);
  }
  $("cutaway").checked = true;
  on($("cutaway"), "change", render);
  $("led").checked = DesignLink.validLook(s.looks)?!!s.looks.led:true;
  on($("led"), "change", render);
  $("openFronts").checked = false;
  on($("openFronts"), "change", () => {
    cancelAnimationFrame(frame);
    const goal = Number($("openFronts").checked),
      initial = amount,
      start = performance.now();
    function tick(time) {
      const k = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : Math.min(1, Math.max(0, (time - start) / 450));
      amount = initial + (goal - initial) * k * k * (3 - 2 * k);
      render();
      if (k < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  });
  on($("walk"), "click", () => {
    walk = !walk;
    reset();
  });
  on($("reset3"), "click", reset);
  on($("near"), "click", () => move(1));
  on($("far"), "click", () => move(-1));
  on(canvas, "wheel", (e) => {
    e.preventDefault();
    move(-Math.sign(e.deltaY));
  });
  on(canvas, "pointerdown", (e) => {
    if (e.isPrimary) {
      canvas.setPointerCapture(e.pointerId);
      drag = e;
    }
  });
  on(canvas, "lostpointercapture", () => (drag = null));
  const pitch = (v) => Math.max(walk ? -0.95 : 0.05, Math.min(1.5, v));
  on(canvas, "pointermove", (e) => {
    if (!drag || drag.pointerId !== e.pointerId) return;
    a += (e.clientX - drag.clientX) * 0.009 * (walk ? -1 : 1);
    b = pitch(b + (e.clientY - drag.clientY) * 0.007 * (walk ? -1 : 1));
    drag = e;
    render();
  });
  on(canvas, "keydown", (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      a += e.key === "ArrowLeft" ? 0.14 : -0.14;
    else if (walk) return move(e.key === "ArrowUp" ? 1 : -1);
    else b = pitch(b + (e.key === "ArrowUp" ? 0.1 : -0.1));
    render();
  });
  const resize = new ResizeObserver(render);
  resize.observe(canvas);
  on(canvas,"captureview",render);
  $("saveView").disabled=$("photo3").disabled=false;
  on(dialog, "close", () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    controls.abort();
  });
  reset();
}
