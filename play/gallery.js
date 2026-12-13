"use strict";
const Gallery = (() => {
  let sample;
  const messages = {
    shape:
      "غرفتك غير مستطيلة. اختَر مقاسات النموذج أو استخدم «وزّع المطبخ بالكامل» مع رسمك الحالي.|For irregular rooms, use model dimensions or Plan all walls in the editor.",
    small:
      "المساحة لا تستوعب التوزيع بهذا الاتجاه. جرّب تدويره أو اختيار شكل أصغر.|Not enough space in this direction. Rotate or choose a smaller layout.",
    conflict:
      "تعارض مع فتحة أو عائق. جرّب العكس أو التدوير.|Opening or obstacle in the way. Try mirroring or rotating.",
    height:
      "ارتفاع الغرفة غير كافٍ. جرّب صفًا علويًا واحدًا.|Not enough ceiling height. Try one upper row.",
    window:
      "البوتاجاز تحت الشباك. جرّب عكس الاتجاه.|Cooker below a window. Try mirroring.",
  };
  const el = (tag, txt, cls) => {
    const n = document.createElement(tag);
    if (txt) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  };
  function choice(id, label, list) {
    const n = el("select");
    n.id = id;
    n.setAttribute("aria-label", t(label));
    list.forEach(([value, text]) => n.add(new Option(t(text), value)));
    return n;
  }
  function action(id, label, fn) {
    const n = el("button", t(label));
    n.id = id;
    n.type = "button";
    n.onclick = fn;
    return n;
  }
  function mini(s) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", [-18, -18, s.w + 36, s.d + 36].join(" "));
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<polygon points="' +
      s.poly.join(" ") +
      '" fill="#f6f2e9" stroke="#cfc5b6" stroke-width="5"/>' +
      s.units
        .filter((u) => u.z < 110 && !K.point(u) && !K.opening(u))
        .map((u) => {
          const b = K.box(u),
            c =
              u.id === "island" || u.id === "bar"
                ? "#b58446"
                : K.catalog[u.id].group === 5
                  ? "#263439"
                  : "#587266";
          return (
            rect(b.x + 1, b.y + 1, b.w - 2, b.d - 2, c, 3) +
            (u.id === "sink"
              ? rect(b.x + 12, b.y + 12, b.w - 24, b.d - 24, "#c4dadd", 4)
              : u.id === "hob"
                ? circle(b.x + b.w / 2, b.y + b.d / 2, 15, "#bdc3ba")
                : "")
          );
        })
        .join("");
    return svg;
  }
  function open() {
    const settings = $("settings"),
      submit = document.querySelector("#setup .red");
    const items = Models.types.map((v) => [v.id, v.label]);
    const select = choice("layout", "التوزيع|Layout", items);
    const old = el("optgroup");
    old.label = t("النماذج السابقة|Earlier layouts");
    Object.entries(layouts)
      .filter(([id]) => id !== "empty")
      .forEach(([id, title]) => old.append(new Option(t(title), "old-" + id)));
    select.append(old);
    const cabinets = choice(
      "cabinetMode",
      "الوحدات|Cabinets",
      Models.variants.map((v, i) => [i, v]),
    );
    const source = choice("shapeSource", "المقاسات|Dimensions", [
      [0, "مقاسات النموذج|Model dimensions"],
      [1, "مقاسات غرفتي وفتحاتها|My room and openings"],
    ]);
    const grid = el("div", null, "layoutGrid"),
      detail = el("div", null, "layoutDetail"),
      tools = el("div", null, "layoutOptions"),
      dims = el("strong"),
      counts = el("p"),
      tip = el("small");
    const picture = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    picture.id = "modelView";
    picture.setAttribute("aria-label", t("معاينة التوزيع|Layout preview"));
    let turn = 0,
      mirror = false;
    const rotate = action("turnModel", "↻ تدوير|↻ Rotate", () => {
      turn = (turn + 1) % 4;
      update();
    });
    const flip = action("mirrorModel", "⇄ عكس|⇄ Mirror", () => {
      mirror = !mirror;
      update();
    });
    const see = action("viewModel", "عرض 3D|View 3D", () => {
      if (sample) showModel(sample, true);
    });
    const selected = () => select.value;
    function update() {
      const id = selected(),
        legacy = id.startsWith("old-"),
        empty = id === "empty";
      const mode = +cabinets.value;
      const result = legacy
        ? { plan: K.room(id.slice(4)) }
        : Models.build(id, {
            turn,
            mirror,
            mode,
            room: +source.value ? state : null,
          });
      sample = result.plan;
      for (const b of grid.children)
        b.setAttribute("aria-pressed", String(b.dataset.template === id));
      for (const n of [flip, rotate, cabinets]) n.disabled = legacy || empty;
      source.disabled = legacy;
      flip.setAttribute("aria-pressed", String(mirror));
      rotate.textContent = t("↻ تدوير |↻ Rotate ") + turn * 90 + "°";
      submit.disabled = see.disabled = !sample;
      picture.replaceChildren();
      counts.textContent = "";
      dims.textContent = select.selectedOptions[0].text;
      tip.textContent = t(
        legacy || !+source.value
          ? "يستبدل الرسم الحالي. يمكنك التراجع قبل المغادرة.|Replaces the layout. Undo before leaving to restore it."
          : "يحتفظ بالمقاسات والفتحات والعوائق والخدمات ويستبدل الوحدات. راجع التوصيلات قبل التنفيذ.|Keeps dimensions, openings, obstacles and services. Replaces furniture. Check connections before installation.",
      );
      if (!sample) {
        const warning = el(
          "p",
          (result.unit ? nameOf(result.unit) + " · " : "") +
            t(messages[result.error]),
          "error",
        );
        counts.append(warning);
        return;
      }
      drawPlan(picture, sample, null, true);
      dims.textContent += " · " + sample.w + " × " + sample.d + " cm";
      const nodes = sample.units.filter((u) => K.catalog[u.id].group < 9);
      const upper = nodes.filter((u) => u.z >= 110).length;
      counts.textContent =
        t("أرضي وأجهزة |Floor & appliances ") +
        (nodes.length - upper) +
        t(" · علوي | · Upper ") +
        upper;
      if (result.skipped)
        counts.textContent += t(
          " · تم استبعاد وحدات أمام الشباك| · Cabinets omitted at the window",
        );
    }
    function choose(id) {
      select.value = id;
      turn = 0;
      mirror = false;
      update();
      const card = grid.querySelector('[data-template="' + id + '"]');
      if (card) {
        grid.scrollLeft =
          card.offsetLeft - grid.clientWidth / 2 + card.clientWidth / 2;
        grid.scrollTop = Math.max(
          0,
          card.offsetTop - grid.clientHeight / 2 + card.clientHeight / 2,
        );
      }
    }
    for (const type of Models.types) {
      const card = action("tpl-" + type.id, type.label, () => choose(type.id));
      card.dataset.template = type.id;
      card.prepend(mini(Models.build(type.id).plan));
      grid.append(card);
    }
    select.onchange = () => choose(selected());
    source.onchange = cabinets.onchange = update;
    tools.append(rotate, flip, see);
    detail.append(select, source, cabinets, picture, dims, counts, tools, tip);
    settings.replaceChildren(grid, detail);
    update();
  }
  return { open, get: () => sample };
})();
