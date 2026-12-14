"use strict";
(() => {
  const $ = (id) => document.getElementById(id),
    api =
      "https://eqkvijbqesmxmmuuycrb.supabase.co/functions/v1/fratelli-renew";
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
    ai = false,
    regions = [],
    points = [],
    serial = 0,
    request = null,
    availability = "loading";
  function tell(text) {
    $("notice").textContent = text;
  }
  function badge() {
    $("badge").textContent = ai
      ? t("تصوّر بالذكاء الاصطناعي", "AI concept")
      : after
        ? t("تجربة لون محلية", "Local colour preview")
        : source
          ? t("الأصل", "Original")
          : t("الرحاب • من أعمال فراتيللي", "Al Rehab • Fratelli project");
    $("badge").hidden = !!source && $("local").open;
  }
  function update() {
    $("controls").disabled = !!request;
    $("generate").disabled =
      !source || !!request || !$("consent").checked || availability !== "ready";
    $("consent").disabled = !!request || !source || availability !== "ready";
    $("availability").textContent = {
      loading: t("جاري التحقق…", "Checking…"),
      ready: t(
        "التوليد يستخدم الصورة الأصلية واختياراتك الحالية.",
        "Generation uses the original photo and current choices.",
      ),
      full: t(
        "اكتملت حصة اليوم. جرّب غدًا بتوقيت القاهرة.",
        "Daily limit reached. Try tomorrow, Cairo time.",
      ),
      off: t(
        "التوليد السحابي غير متاح حاليًا. تقدر تجرّب اللون على جهازك.",
        "AI is currently unavailable. Try colours locally.",
      ),
    }[availability];
    $("compare").hidden = !after;
    $("local").hidden = $("clear").hidden = !source;
    $("scene").hidden = !source;
    $("cover").hidden = !!source;
    $("apply").disabled = points.length < 3 || !!request;
    $("undo").disabled = (!points.length && !regions.length) || !!request;
    $("reset").disabled = !!request;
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
        if (request) return;
        values[i] = select.selectedIndex;
        if (ai) {
          after = null;
          ai = false;
          tell(
            t(
              "اتغيرت الاختيارات. ولّد تصور جديد.",
              "Selections changed. Generate again.",
            ),
          );
        }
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
    if (!request) tell("");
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
  function paint() {
    ai = false;
    after = null;
    if (regions.length) {
      after = document.createElement("canvas");
      after.width = scene.width;
      after.height = scene.height;
      const c = after.getContext("2d");
      c.drawImage(source, 0, 0);
      c.save();
      c.beginPath();
      for (const pts of regions) {
        c.moveTo(...pts[0]);
        for (const pt of pts.slice(1)) c.lineTo(...pt);
        c.closePath();
      }
      c.clip();
      c.fillStyle = Renovation.color[values[1]][2];
      c.globalAlpha = 0.64;
      c.fillRect(0, 0, after.width, after.height);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "color";
      c.fillRect(0, 0, after.width, after.height);
      c.restore();
    }
    draw();
    update();
  }
  function reset() {
    serial++;
    request?.abort();
    request = null;
    source = after = null;
    points = [];
    regions = [];
    ai = false;
    scene.width = scene.height = 1;
    $("file").value = "";
    $("local").open = false;
    $("consent").checked = false;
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
    if (!source || !$("local").open || request || points.length >= 64) return;
    const r = scene.getBoundingClientRect();
    points.push([
      ((e.clientX - r.left) * scene.width) / r.width,
      ((e.clientY - r.top) * scene.height) / r.height,
    ]);
    draw();
    update();
  };
  $("apply").onclick = () => {
    if (points.length < 3) return;
    regions.push(points);
    points = [];
    $("slider").value = 5;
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
    link.download =
      "Fratelli-" + (ai ? "AI" : "Colour") + "-" + code() + ".jpg";
    link.href = canvas.toDataURL("image/jpeg", 0.92);
    link.click();
  };
  $("consent").onchange = update;
  $("generate").onclick = async () => {
    if ($("generate").disabled) return;
    const id = serial,
      controller = (request = new AbortController()),
      timeout = setTimeout(() => controller.abort(), 130000);
    points = [];
    $("local").open = false;
    update();
    tell(
      t(
        "بنجهّز تصوّر مطبخك… احتفظ بالصفحة مفتوحة.",
        "Creating your concept… Keep this tab open.",
      ),
    );
    try {
      const image = source.toDataURL("image/jpeg", 0.86).split(",")[1];
      const response = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        credentials: "omit",
        body: JSON.stringify({ consent: true, code: code(), image }),
      });
      if (id !== serial) return;
      if (response.status === 429) availability = "full";
      if (!response.ok) throw Error();
      const result = new Image();
      result.src = "data:image/png;base64," + (await response.json()).image;
      await result.decode();
      if (id !== serial) return;
      after = result;
      ai = true;
      regions = [];
      $("slider").value = 50;
      draw();
      tell(
        t(
          "حرّك الفاصل لمقارنة النتيجة بالأصل.",
          "Drag to compare with the original.",
        ),
      );
      $("stage").scrollIntoView({ block: "center" });
    } catch {
      if (id === serial)
        tell(
          t(
            "التوليد ما اكتملش. راجع حالة الخدمة أو جرّب اللون محليًا.",
            "Generation did not complete. Check availability or try local colours.",
          ),
        );
    } finally {
      clearTimeout(timeout);
      if (id === serial) {
        request = null;
        $("consent").checked = false;
        update();
      }
    }
  };
  window.addEventListener("pagehide", reset);
  localize();
  fetch(api, {
    cache: "no-store",
    credentials: "omit",
    signal: AbortSignal.timeout(30000),
  })
    .then((r) => r.json())
    .then((v) => {
      availability = v.ready ? (v.full ? "full" : "ready") : "off";
    })
    .catch(() => (availability = "off"))
    .finally(update);
})();
