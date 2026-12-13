"use strict";
(() => {
  const D = DesignLink,
    book = $("portfolio"),
    panels = ["bookMain", "bookCompare", "bookRequest", "incoming"];
  let active,
    records = [],
    target,
    selection = [],
    mode,
    back,
    serial = 0;
  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function button(pair, fn, cls) {
    const n = node("button", t(pair), cls);
    n.type = "button";
    n.onclick = fn;
    return n;
  }
  function notify(text, bad = false) {
    $("bookStatus").textContent = text;
    $("bookStatus").classList.toggle("error", bad);
  }
  function panel(id) {
    mode = id;
    for (const key of panels) $(key).hidden = key !== id;
    if (!book.open) book.showModal();
    book.scrollTop = 0;
    notify("");
    $("bookClose").textContent =
      id === "bookCompare" || (id === "bookRequest" && back)
        ? t("رجوع|Back")
        : t("إغلاق|Close");
  }
  $("bookClose").onclick = () => {
    if (mode === "bookCompare" || (mode === "bookRequest" && back)) {
      panel("bookMain");
      refresh();
    } else book.close();
  };
  book.addEventListener("close", () => {
    serial++;
    $("district").value =
      $("requestNote").value =
      $("requestPreview").textContent =
        "";
  });
  function preview(s) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    drawPlan(svg, s, null, true);
    svg.setAttribute("width", "1280");
    svg.setAttribute("height", "900");
    const img = node("img");
    img.alt = t("مخطط المطبخ|Kitchen plan");
    img.src =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    return img;
  }
  function capture() {
    const src = $("scene"),
      c = node("canvas");
    src.dispatchEvent(new Event("captureview"));
    c.width = src.width;
    c.height = src.height;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(src, 0, 0);
    return c;
  }
  function photo() {
    const c = capture(),
      thumb = node("canvas");
    thumb.width = Math.min(c.width, 1024);
    thumb.height = Math.max(1, Math.round((c.height * thumb.width) / c.width));
    thumb.getContext("2d").drawImage(c, 0, 0, thumb.width, thumb.height);
    return thumb.toDataURL("image/jpeg", 0.88);
  }
  function exportCanvas(src, s, label) {
    const c = node("canvas");
    c.width = 1800;
    c.height = 1360;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fcfaf6";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#23241f";
    ctx.fillRect(0, 0, c.width, 110);
    ctx.fillStyle = "#eaca8d";
    ctx.font = "bold 45px Georgia";
    ctx.fillText("FRATELLI", 52, 71);
    ctx.textAlign = "right";
    ctx.font = "32px Arial";
    ctx.fillText(label, 1740, 70);
    const scale = Math.min(1710 / src.width, 1080 / src.height);
    ctx.drawImage(
      src,
      (1800 - src.width * scale) / 2,
      665 - (src.height * scale) / 2,
      src.width * scale,
      src.height * scale,
    );
    ctx.fillStyle = "#272522";
    ctx.font = "32px Arial";
    ctx.fillText(s.w + " × " + s.d + " × " + s.height + " cm", 1740, 1290);
    ctx.textAlign = "left";
    ctx.fillText("mmfratelli.com", 52, 1290);
    ctx.textAlign = "center";
    ctx.fillText(
      t("تصور مبدئي يحتاج معاينة|Concept only · Site survey required"),
      900,
      1290,
      760,
    );
    c.toBlob((blob) => {
      if (!blob) {
        notify(t("تعذر التصدير|Export failed"), true);
        return;
      }
      const a = node("a");
      a.href = URL.createObjectURL(blob);
      a.download = "FRATELLI-" + label + "-" + Date.now() + ".png";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    }, "image/png");
  }
  async function download(rec, three = false) {
    try {
      const img = three ? node("img") : preview(rec.plan);
      if (three) img.src = rec.photo;
      await img.decode();
      exportCanvas(img, rec.plan, three ? "3D" : "2D");
    } catch {
      notify(t("تعذر تصدير الصورة|Image export unavailable"), true);
    }
  }
  $("photo3").onclick = () => exportCanvas(capture(), state, "3D");
  function info(s) {
    const n = s.units.filter((u) => K.catalog[u.id].group < 9).length;
    return s.w + " × " + s.d + " cm · " + n + t(" وحدة| units");
  }
  function current(three) {
    const s = clone(state);
    if (three)
      s.looks = Object.fromEntries(
        D.fields.map((k) => [
          k,
          k === "led" ? Number($(k).checked) : $(k).selectedIndex,
        ]),
      );
    return {
      id: 0,
      name: t("التصميم الحالي|Current design"),
      plan: s,
      photo: three ? photo() : null,
    };
  }
  // Isolated from the V1 autosave key. Resolve writes only after the transaction commits.
  function store(action, key, value) {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("fratelli.play.copies", 1);
      req.onupgradeneeded = () =>
        req.result.createObjectStore("copies", {
          keyPath: "id",
          autoIncrement: true,
        });
      req.onerror = req.onblocked = () => reject();
      req.onsuccess = () => {
        const db = req.result;
        try {
          const tx = db.transaction(
              "copies",
              action === "read" ? "readonly" : "readwrite",
            ),
            obj = tx.objectStore("copies");
          let result;
          if (action === "read") {
            const all = obj.getAll();
            all.onsuccess = () => (result = all.result);
          } else if (action === "add") {
            const add = obj.add(value);
            add.onsuccess = () => (result = add.result);
          } else if (action === "remove") obj.delete(key);
          else {
            const r = obj.get(key);
            r.onsuccess = () => {
              if (!r.result) {
                tx.abort();
                return;
              }
              obj.put({ ...r.result, name: value });
            };
          }
          tx.onabort = () => reject();
          tx.oncomplete = () => resolve(result);
        } catch (e) {
          reject(e);
        } finally {
          db.close();
        }
      };
    });
  }
  const localError = () =>
    notify(
      t(
        "تعذّر الوصول للمكتبة. راجع مساحة المتصفح أو احتفظ برابط التصميم.|Storage unavailable. Check browser space or keep a design link.",
      ),
      true,
    );
  async function refresh() {
    const token = ++serial;
    try {
      const rows = await store("read");
      if (token !== serial) return;
      records = rows.reverse().filter((row) => {
        try {
          return K.valid(row.plan) && typeof row.name === "string";
        } catch {
          return false;
        }
      });
      selection = selection.filter(
        (id) => id === 0 || records.some((r) => r.id === id),
      );
      renderCards();
    } catch {
      if (token === serial) localError();
    }
  }
  function openBook(three) {
    active = current(three);
    back = true;
    selection = [];
    records = [];
    panel("bookMain");
    $("copyName").placeholder = t("اسم التصميم|Design name");
    $("copyName").value =
      t("مطبخي |Kitchen ") +
      new Date().toLocaleDateString(en ? "en-GB" : "ar-EG");
    renderCards();
    refresh();
  }
  $("myPlans").onclick = () => openBook(false);
  $("saveView").onclick = () => openBook(true);
  $("saveCopy").onsubmit = async (e) => {
    e.preventDefault();
    const name = $("copyName").value.trim();
    if (!name) return notify(t("اكتب اسمًا للنسخة|Name this copy"), true);
    const btn = e.target.querySelector("button");
    btn.disabled = true;
    try {
      await store("add", null, {
        name,
        plan: active.plan,
        photo: active.photo,
        created: Date.now(),
      });
      await refresh();
      $("copyName").value = "";
      notify(
        t("تم حفظ نسخة مستقلة على الجهاز|Separate copy saved on this device"),
      );
    } catch {
      localError();
    } finally {
      btn.disabled = false;
    }
  };
  function loadCopy(rec) {
    if (!K.valid(rec.plan)) return;
    if ($("tour").open) $("tour").close();
    layer = 0;
    points = null;
    drag = null;
    commit(clone(rec.plan));
    book.close();
    note(
      t(
        "تم فتح التصميم. استخدم التراجع لاستعادة السابق.|Opened. Undo restores the previous plan.",
      ),
    );
  }
  function visual(rec) {
    if (!rec.photo || !/^data:image\/jpeg;base64,/.test(rec.photo))
      return preview(rec.plan);
    const img = node("img");
    img.alt = "3D";
    img.src = rec.photo;
    return img;
  }
  function renderCards() {
    const grid = $("savedGrid"),
      act = $("bookActions");
    grid.replaceChildren();
    act.replaceChildren();
    const compare = button("قارن تصميمين|Compare two", comparePair, "dark");
    compare.id = "comparePair";
    const count = node("span");
    count.dir = "ltr";
    act.append(compare, count);
    function sync() {
      compare.disabled = selection.length !== 2;
      count.textContent = selection.length + " / 2";
    }
    sync();
    for (const rec of [active, ...records]) {
      const card = node("article", undefined, "planCard"),
        row = node("div", undefined, "bookRow");
      const check = node("input");
      check.type = "checkbox";
      check.checked = selection.includes(rec.id);
      check.value = rec.id;
      const label = node("label");
      label.append(check, document.createTextNode(t(" مقارنة| Compare")));
      check.onchange = () => {
        if (check.checked && selection.length >= 2) {
          check.checked = false;
          notify(t("ألغِ تحديد نسخة أولًا|Deselect a design first"), true);
          return;
        }
        selection = selection.filter((x) => x !== rec.id);
        if (check.checked) selection.push(rec.id);
        sync();
        notify("");
      };
      card.append(
        visual(rec),
        node("strong", rec.name),
        node("small", info(rec.plan)),
        label,
      );
      if (rec.id)
        card.append(
          node(
            "small",
            "#" +
              rec.id +
              " · " +
              new Date(rec.created).toLocaleString(en ? "en-GB" : "ar-EG"),
          ),
        );
      if (rec.id) row.append(button("فتح|Open", () => loadCopy(rec)));
      row.append(button("صورة 2D|2D PNG", () => download(rec)));
      if (rec.photo)
        row.append(button("صورة 3D|3D PNG", () => download(rec, true)));
      row.append(
        button("معاينة وتسعير|Visit & quote", () => request(rec, true), "red"),
      );
      if (rec.id) {
        row.append(
          button("تسمية|Rename", () => {
            const name = prompt(t("اسم النسخة|Copy name"), rec.name)
              ?.trim()
              .slice(0, 50);
            if (name)
              store("rename", rec.id, name).then(refresh).catch(localError);
          }),
          button("حذف|Delete", () => {
            if (
              confirm(
                t(
                  "حذف هذه النسخة المحفوظة فقط؟ |Delete only this saved copy? ",
                ) + rec.name,
              )
            )
              store("remove", rec.id).then(refresh).catch(localError);
          }),
        );
      }
      card.append(row);
      grid.append(card);
    }
  }
  function comparePair() {
    const pair = selection.map((id) =>
      [active, ...records].find((r) => r.id === id),
    );
    if (pair.some((r) => !r)) return;
    panel("bookCompare");
    const view = $("bookCompare");
    view.replaceChildren();
    const items = node("div", undefined, "pairGrid");
    for (const rec of pair) {
      const side = node("article", undefined, "planCard");
      side.append(
        node("strong", rec.name),
        preview(rec.plan),
        node("small", info(rec.plan)),
      );
      if (rec.photo) side.append(visual(rec));
      side.append(
        button("معاينة وتسعير|Visit & quote", () => request(rec, true), "red"),
      );
      items.append(side);
    }
    view.append(items);
    const table = node("table");
    function row(title, values) {
      const tr = node("tr");
      tr.append(node("th", title), ...values.map((v) => node("td", String(v))));
      if (values[0] !== values[1]) tr.className = "different";
      table.append(tr);
    }
    row(
      t("المقارنة|Comparison"),
      pair.map((r) => r.name),
    );
    const plans = pair.map((r) => r.plan);
    row(
      t("المساحة م²|Area m²"),
      plans.map((s) =>
        (
          Math.abs(
            K.edges(s.poly).reduce((n, e) => n + e.x * e.b - e.y * e.a, 0),
          ) / 20000
        ).toFixed(2),
      ),
    );
    row(
      t("الارتفاع سم|Height cm"),
      plans.map((s) => s.height),
    );
    row(
      t("حوائط مستخدمة|Walls used"),
      plans.map((s) => Walls.review(s).used),
    );
    for (const id of D.fields) {
      const el = $(id);
      row(
        id === "led"
          ? "LED"
          : el.getAttribute("aria-label").split(" / ")[en ? 1 : 0],
        plans.map((s) => {
          const value = s.looks?.[id] ?? (id === "led" ? 1 : 0);
          return id === "led"
            ? value
              ? "✓"
              : "—"
            : el.options[value].textContent;
        }),
      );
    }
    for (const c of Object.values(K.catalog)) {
      const nums = plans.map(
        (s) => s.units.filter((u) => u.id === c.id).length,
      );
      if (!nums.some(Boolean)) continue;
      row(nameOf(c), nums);
      const dimensions = plans.map(
        (s) =>
          s.units
            .filter((u) => u.id === c.id)
            .map(
              (u) =>
                [u.w, u.d, u.h].join(" × ") +
                " cm" +
                (u.z ? " ↑ " + u.z + " cm" : ""),
            )
            .sort()
            .join(" · ") || "—",
      );
      if (dimensions[0] !== dimensions[1])
        row(nameOf(c) + t(" · عرض × عمق × ارتفاع| · W × D × H"), dimensions);
      if (c.group < 9) {
        const shades = plans.map(
          (s) =>
            s.units
              .filter((u) => u.id === c.id)
              .map((u) => t(colors[u.color]))
              .sort()
              .join(" · ") || "—",
        );
        if (shades[0] !== shades[1])
          row(nameOf(c) + t(" · ألوان الرسم| · Plan colours"), shades);
      }
    }
    view.append(table);
  }
  function request(rec, returnToBook) {
    target = rec;
    back = returnToBook;
    panel("bookRequest");
    $("briefPlan").replaceChildren(
      visual(rec),
      node("strong", rec.name),
      node("small", info(rec.plan)),
    );
    $("district").placeholder = t(
      "المدينة أو المنطقة (اختياري)|City or area (optional)",
    );
    $("requestNote").placeholder = t(
      "ملاحظات أو موعد مناسب (اختياري)|Notes or preferred time (optional)",
    );
    updateBrief();
  }
  $("quoteDesign").onclick = () => request(current(false), false);
  const link = () =>
    "https://mmfratelli.com/play/#design=" + D.encode(target.plan);
  function updateBrief() {
    const area = $("district").value.trim(),
      notes = $("requestNote").value.trim();
    $("requestPreview").textContent = [
      t("أهلًا فراتيللي، أطلب |Hello Fratelli, I would like a ") +
        $("serviceType").selectedOptions[0].textContent,
      area ? t("المنطقة: |Area: ") + area : "",
      info(target.plan),
      notes,
      t("رابط التصميم|Design link"),
      link(),
    ]
      .filter(Boolean)
      .join("\n");
  }
  for (const id of ["serviceType", "district", "requestNote"])
    $(id).oninput = updateBrief;
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      notify(t("تم النسخ|Copied"));
    } catch {
      const box = node("textarea");
      box.value = value;
      box.readOnly = true;
      $("bookStatus").replaceChildren(box);
      box.focus();
      box.select();
    }
  }
  $("copyBrief").onclick = () => copy($("requestPreview").textContent);
  $("copyLink").onclick = () => copy(link());
  $("sendBrief").onclick = () => {
    const url =
      "https://wa.me/201002400999?text=" +
      encodeURIComponent($("requestPreview").textContent);
    if (url.length > 2000)
      notify(
        t(
          "رسالة طويلة. لو واتساب اختصرها، انسخ الرسالة والصقها كاملة.|Long message. Copy and paste if WhatsApp shortens it.",
        ),
      );
    window.open(url, "_blank", "noopener,noreferrer");
  };
  let lastURL;
  function incoming() {
    if (
      status === "loading" ||
      !location.hash.startsWith("#design=") ||
      lastURL === location.href
    )
      return;
    lastURL = location.href;
    const view = $("incoming");
    view.replaceChildren();
    panel("incoming");
    try {
      const rec = {
        plan: D.decode(location.hash.slice(8)),
        name: t("تصميم مشترك|Shared design"),
      };
      view.append(
        node("h3", rec.name),
        preview(rec.plan),
        node("p", info(rec.plan)),
        node(
          "p",
          t(
            "فتح التصميم يغيّر الرسم الحالي. احفظ نسخة منه أولًا لو محتاجه.|Opening replaces your current layout. Save a copy first if needed.",
          ),
        ),
        button(
          "فتح التصميم|Open design",
          () => {
            loadCopy(rec);
            history.replaceState(null, "", location.pathname + location.search);
            lastURL = null;
          },
          "red",
        ),
        button("حفظ نسخة من الرسم الحالي|Save my current layout", () => {
          lastURL = null;
          openBook(false);
          book.addEventListener("close", incoming, { once: true });
        }),
      );
    } catch {
      notify(
        t(
          "الرابط غير مكتمل أو غير صالح. لم يتغير رسمك.|Invalid or incomplete link. Your plan is unchanged.",
        ),
        true,
      );
    }
  }
  document.addEventListener("plannerready", incoming);
  window.addEventListener("hashchange", incoming);
  incoming();
})();
