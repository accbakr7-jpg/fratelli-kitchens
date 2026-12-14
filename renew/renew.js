"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  let en = false;
  try {
    en = localStorage.getItem("fratelli-language") === "en";
  } catch {}
  const t = (ar, eng) => (en ? eng : ar),
    scene = $("scene"),
    ctx = scene.getContext("2d");
  const keys = Object.keys(Renovation),
    values = [0, 2, 0, 0, 0, 1, 0],
    code = () => values.join("-");
  const names = [
    ["الطراز", "Style"],
    ["لون الضلف", "Cabinet colour"],
    ["الخامة", "Finish"],
    ["سطح العمل", "Worktop"],
    ["المقابض", "Handles"],
    ["الإضاءة", "Lighting"],
    ["الإضافات", "Accessories"],
  ];
  let source = null,
    after = null,
    mode = "door",
    regions = [],
    points = [],
    serial = 0;
  function tell(text) {
    $("notice").textContent = text;
  }
  function badge() {
    $("badge").textContent = after
      ? t("معاينة محلية", "Local preview")
      : source
        ? t("الأصل", "Original")
        : t("الرحاب • من أعمال فراتيللي", "Al Rehab • Fratelli project");
    $("badge").hidden = !!source && $("local").open;
  }
  function update() {
    document
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(mode === b.dataset.mode)),
      );
    $("hint").textContent =
      (mode === "pull"
        ? t(
            "حدّد طرفي المقبض على الصورة. لإخفاء المقابض المضافة اختار بدون مقابض ظاهرة.",
            "Mark the two ends of a handle. Handleless hides added handles.",
          )
        : t(
            "اضغط على أركان المساحة بالترتيب، ٣ نقاط على الأقل، ثم تطبيق.",
            "Tap at least three corners in order, then Apply.",
          )) +
      " (" +
      points.length +
      ")";
    $("compare").hidden = !after;
    $("local").hidden = $("clear").hidden = !source;
    $("scene").hidden = !source;
    $("cover").hidden = !!source;
    $("apply").disabled = points.length < (mode === "pull" ? 2 : 3);
    $("undo").disabled = !points.length && !regions.length;

    $("choices").textContent = renewChoice(code(), +en);
    $("visit").href = "../#renew-" + code();
    [...$("palette").children].forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === values[1])),
    );
    badge();
  }
  function localize() {
    document.documentElement.lang = t("ar", "en");
    document.documentElement.dir = t("rtl", "ltr");
    $("lang").textContent = t("English", "عربي");
    document.querySelectorAll("[data-en]").forEach((n) => {
      n.dataset.ar ??= n.textContent;
      n.textContent = t(n.dataset.ar, n.dataset.en);
    });
    $("controls").replaceChildren();
    keys.forEach((key, i) => {
      const label = document.createElement("label"),
        select = document.createElement("select");
      select.id = "pick-" + key;
      label.textContent = t(...names[i]);
      label.append(select);
      $("controls").append(label);
      Renovation[key].forEach((v, j) => select.add(new Option(v[+en], j)));
      select.selectedIndex = values[i];
      select.onchange = () => {
        values[i] = select.selectedIndex;
        if (regions.length) $("slider").value = 0;
        if (regions.length) paint();
        else draw();
        update();
      };
      if (i === 1) {
        const list = document.createElement("div");
        list.id = "palette";
        Renovation.color.forEach((c, j) => {
          const b = document.createElement("button");
          b.type = "button";
          b.style.backgroundColor = c[2];
          b.title = c[+en];
          b.setAttribute("aria-label", b.title);
          b.onclick = () => {
            select.selectedIndex = j;
            select.onchange();
          };
          list.append(b);
        });
        $("controls").append(list);
      }
    });
    update();
  }
  $("lang").onclick = () => {
    en = !en;
    try {
      localStorage.setItem("fratelli-language", t("ar", "en"));
    } catch {}
    tell("");
    localize();
  };
  function path(c, pts) {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.closePath();
  }
  function draw() {
    if (!source) return;
    const w = scene.width,
      h = scene.height,
      x = (w * Number($("slider").value)) / 100;
    ctx.drawImage(source, 0, 0);
    if (after) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, w - x, h);
      ctx.clip();
      const scale = Math.max(w / after.width, h / after.height);
      const aw = after.width * scale,
        ah = after.height * scale;
      ctx.drawImage(after, (w - aw) / 2, (h - ah) / 2, aw, ah);
      ctx.restore();
      ctx.fillStyle = "white";
      if (x > 0 && x < w) ctx.fillRect(x - 2, 0, 4, h);
    }
    if (points.length) {
      path(ctx, points);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = w / 300;
      ctx.stroke();
      ctx.fillStyle = "#9d173660";
      ctx.fill();
      for (const [a, b] of points) {
        ctx.beginPath();
        ctx.arc(a, b, w / 110, 0, Math.PI * 2);
        ctx.fillStyle = "#a61131";
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  function handle(c, pts) {
    if (values[4] === 3) return;
    const [[x, y], [a, b]] = pts,
      l = Math.hypot(a - x, b - y),
      r = Math.max(1.5, Math.min(scene.width * 0.007, l * 0.07));
    const metals = [
      ["#654526", "#ffe6a5", "#b17c33"],
      ["#0d0d0d", "#575757", "#181818"],
      ["#53575b", "#f8f9fa", "#898d91"],
    ];
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(b - y, a - x));
    c.shadowColor = "#0009";
    c.shadowBlur = r;
    c.shadowOffsetY = r;
    c.fillStyle = metals[values[4]][0];
    for (const pos of [0, l]) c.fillRect(pos - r, -r, r * 2, r * 3);
    const g = c.createLinearGradient(0, -r, 0, r);
    metals[values[4]].forEach((s, i) => g.addColorStop([0, 0.32, 1][i], s));
    c.lineCap = "round";
    c.strokeStyle = g;
    c.lineWidth = 2 * r;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(l, 0);
    c.stroke();
    c.restore();
  }
  function paint() {
    after = null;
    if (regions.length) {
      const w = scene.width,
        h = scene.height;
      after = document.createElement("canvas");
      after.width = w;
      after.height = h;
      const c = after.getContext("2d");
      for (const { mode, pts } of regions) {
        if (mode === "pull") continue;
        path(c, pts);
        c.fillStyle = mode === "door" ? "red" : "blue";
        c.fill();
      }
      const mask = c.getImageData(0, 0, w, h).data;
      c.drawImage(source, 0, 0);
      const image = c.getImageData(0, 0, w, h),
        pixels = image.data;
      const door = Renovation.color[values[1]][2]
        .slice(1)
        .match(/../g)
        .map((n) => parseInt(n, 16));
      const stone = [
        [236, 233, 226],
        [39, 39, 42],
        [203, 176, 143],
        [222, 221, 218],
      ][values[3]];
      const sin = Math.sin,
        scale = 720 / w;
      for (let i = 0; i < pixels.length; i += 4) {
        if (!mask[i + 3]) continue;
        const x = ((i / 4) % w) * scale,
          y = Math.floor(i / 4 / w) * scale;
        const work = mask[i + 2] > mask[i],
          base = work ? stone : door;
        const lum =
          (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114) /
          255;
        const grain = sin(x * 128.3 + y * 75.7) * 43758.5;
        const grit = grain - Math.floor(grain) - 0.5;
        let fx = 0;
        if (work) {
          const vein = Math.abs(
            sin(
              x * 0.028 +
                y * 0.074 +
                sin(x * 0.041) * 0.4 +
                0.22 * sin(y * 0.13) +
                0.08 * sin(x * 0.42 + y * 0.17) +
                grit * 0.09,
            ),
          );
          fx =
            values[3] === 1
              ? grit * 28 + (grit > 0.47 ? 48 : 0)
              : grit * 7 - Math.exp(-vein * 18) * [12, 0, 37, 74][values[3]];
        } else if (values[2] === 2) {
          const u = x + sin(y * 0.026 + x * 0.01) * 2 + sin(y * 0.08) * 0.4;
          fx =
            sin(u * 0.4) * 7 +
            sin(u * 2.7) * 6 +
            grit * 8 -
            17 * Math.pow(Math.abs(sin(u * 0.16)), 16);
        } else if (values[2] === 1)
          fx =
            44 * Math.pow(lum, 7) +
            17 * Math.max(0, sin(x * 0.044 + y * 0.013)) ** 9;
        else if (values[2] === 3) fx = 18 * lum ** 4;
        const alpha = mask[i + 3] / 255;
        for (let j = 0; j < 3; j++) {
          const tone = base[j] * (0.54 + 0.58 * lum) + fx + 22 * (lum - 0.5);
          pixels[i + j] = pixels[i + j] * (1 - alpha) + tone * alpha;
        }
      }
      c.putImageData(image, 0, 0);
      for (const r of regions) if (r.mode === "pull") handle(c, r.pts);
    }
    draw();
    update();
  }
  function preset() {
    const add = (mode, coords) =>
      regions.push({
        mode,
        pts: coords.map(([x, y]) => [
          (x * scene.width) / 360,
          (y * scene.height) / 480,
        ]),
      });
    for (const a of [
      [
        [0, 117],
        [28, 131],
        [36, 213],
        [0, 214],
      ],
      [
        [30, 132],
        [79, 155],
        [84, 211],
        [38, 213],
      ],
      [
        [81, 156],
        [100, 166],
        [102, 210],
        [86, 211],
      ],
      [
        [102, 167],
        [132, 181],
        [134, 209],
        [104, 210],
      ],
      [
        [135, 182],
        [144, 182],
        [145, 209],
        [136, 209],
      ],
      [
        [146, 182],
        [169, 182],
        [169, 209],
        [147, 209],
      ],
      [
        [255, 180],
        [297, 159],
        [296, 207],
        [254, 207],
      ],
      [
        [347, 135],
        [360, 129],
        [360, 207],
        [341, 207],
      ],
      [
        [0, 306],
        [27, 295],
        [39, 378],
        [0, 402],
      ],
      [
        [29, 294],
        [79, 270],
        [84, 329],
        [41, 376],
      ],
      [
        [311, 267],
        [360, 289],
        [360, 376],
        [308, 321],
      ],
    ])
      add("door", a);
    add("stone", [
      [0, 269],
      [123, 230],
      [166, 230],
      [166, 233],
      [133, 234],
      [0, 299],
    ]);
    add("stone", [
      [256, 230],
      [360, 258],
      [360, 284],
      [257, 245],
      [268, 244],
      [308, 256],
      [320, 253],
      [271, 239],
      [256, 236],
    ]);
    for (const p of [
      [
        [42, 200],
        [74, 199],
      ],
      [
        [261, 200],
        [287, 200],
      ],
      [
        [321, 280],
        [348, 293],
      ],
      [
        [40, 299],
        [71, 282],
      ],
    ])
      add("pull", p);
    paint();
  }
  function reset() {
    serial++;
    mode = "door";
    source = after = null;
    points = [];
    regions = [];

    scene.width = scene.height = 1;
    $("file").value = "";
    $("local").open = false;

    $("slider").value = 50;
    tell("");
    update();
  }
  async function load(file) {
    reset();
    const id = serial;
    let url;
    try {
      if (
        file &&
        (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 12 * 1024 * 1024)
      )
        throw Error();
      const img = new Image();
      img.src = file ? (url = URL.createObjectURL(file)) : "../rehab-01.webp";
      await img.decode();
      if (id !== serial) return;
      const w = img.naturalWidth,
        h = img.naturalHeight;
      if (
        Math.min(w, h) < 220 ||
        w * h > 52000000 ||
        Math.max(w / h, h / w) > 3
      )
        throw Error();
      const scale = Math.min(1, 1440 / Math.max(w, h));
      source = document.createElement("canvas");
      source.width = scene.width = Math.round(w * scale);
      source.height = scene.height = Math.round(h * scale);
      const c = source.getContext("2d");
      c.fillStyle = "white";
      c.fillRect(0, 0, scene.width, scene.height);
      c.drawImage(img, 0, 0, scene.width, scene.height);
      draw();
      update();
      $("local").open = true;
      if (!file) preset();
    } catch {
      if (id === serial) {
        reset();
        tell(
          t(
            "اختار صورة مطبخ واضحة بصيغة مدعومة وحجم مناسب.",
            "Choose a clear, supported kitchen photo of a suitable size.",
          ),
        );
        $("notice").focus();
      }
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  }
  $("demo").onclick = () => load(null);
  $("file").onchange = (e) => {
    const f = e.target.files[0];
    if (f) load(f);
  };
  $("clear").onclick = reset;
  $("local").ontoggle = () => {
    if (!$("local").open) {
      points = [];
      draw();
    }
    badge();
  };
  scene.onclick = (e) => {
    if (
      !source ||
      !$("local").open ||
      points.length >= (mode === "pull" ? 2 : 64)
    )
      return;
    const r = scene.getBoundingClientRect();
    points.push([
      ((e.clientX - r.left) * scene.width) / r.width,
      ((e.clientY - r.top) * scene.height) / r.height,
    ]);
    draw();
    update();
  };
  $("apply").onclick = () => {
    if ($("apply").disabled) return;
    regions.push({ mode, pts: points });
    points = [];
    $("slider").value = 0;
    paint();
  };
  $("undo").onclick = () => {
    if (points.length) {
      points.pop();
      draw();
      update();
    } else {
      regions.pop();
      paint();
    }
  };
  $("reset").onclick = () => {
    regions = [];
    points = [];
    paint();
  };
  $("slider").oninput = draw;
  $("download").onclick = () => {
    if (!after) return;
    const canvas = document.createElement("canvas");
    canvas.width = after.width;
    canvas.height = after.height;
    canvas.getContext("2d").drawImage(after, 0, 0, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.download = "Fratelli-" + "Preview" + "-" + code() + ".jpg";
    link.href = canvas.toDataURL("image/jpeg", 0.92);
    link.click();
  };
  document.querySelectorAll("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        points = [];
        draw();
        update();
      }),
  );
  window.addEventListener("pagehide", reset);
  localize();
})();
