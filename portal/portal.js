"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  let en = false,
    session = null,
    busy = false,
    timer,
    epoch = 0;
  try {
    en = localStorage.getItem("fratelli-language") === "en";
  } catch {}
  const t = (a, b) => (en ? b : a);
  function localize() {
    document.documentElement.dir = t("rtl", "ltr");
    document.documentElement.lang = t("ar", "en");
    $("lang").textContent = t("English", "عربي");
    for (const n of document.querySelectorAll("[data-en]")) {
      n.dataset.ar ??= n.textContent;
      n.textContent = t(n.dataset.ar, n.dataset.en);
    }
  }
  localize();
  $("lang").onclick = () => {
    en = !en;
    localize();
    $("import").open = false;
    notice("");
    if (session) render();
  };
  const notice = (s) => ($("notice").textContent = s);
  function node(parent, tag, text = "") {
    const n = document.createElement(tag);
    n.textContent = text;
    parent.append(n);
    return n;
  }
  function button(parent, label, fn) {
    const b = node(parent, "button", label);
    b.type = "button";
    b.onclick = fn;
  }
  function clearLocal() {
    $("local").replaceChildren();
    $("import").open = false;
  }
  function lock() {
    epoch++;
    session = null;
    busy = false;
    clearTimeout(timer);
    clearLocal();
    for (const key of ["requests", "designs"]) $(key).replaceChildren();
    $("link").parentNode.open = false;
    $("desk").hidden = $("exit").hidden = true;
    $("welcome").hidden = false;
    $("code").value = $("other").value = "";
    notice("");
    $("lang").disabled = false;
    document.querySelector("#login button").disabled = false;
  }
  function renew() {
    clearTimeout(timer);
    timer = setTimeout(lock, 900000);
  }
  for (const e of ["keydown", "pointerdown"])
    document.addEventListener(e, () => {
      if (session) renew();
    });
  $("exit").onclick = lock;
  window.addEventListener("pagehide", lock);
  function parse(value) {
    const code = value.trim().toLowerCase().replace(/^fr-/, "");
    if (!/^[a-f0-9]{32}$/.test(code)) throw Error("invalid");
    return code;
  }
  async function api(token, action, data = {}) {
    const r = await fetch(
      "https://eqkvijbqesmxmmuuycrb.supabase.co/functions/v1/fratelli-portal",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, token, ...data }),
        cache: "no-store",
        credentials: "omit",
        signal: AbortSignal.timeout(45000),
      },
    );
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  }
  async function cipher(token) {
    const raw = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("fratelli.portal.v1/" + token),
    );
    return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]);
  }
  async function seal(key, doc) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const bytes = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      new TextEncoder().encode(JSON.stringify(doc)),
    );
    const data = btoa(String.fromCharCode(...iv, ...new Uint8Array(bytes)));
    if (data.length > 48000) throw Error("limit");
    return data;
  }
  async function unseal(key, data) {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes.slice(0, 12) },
      key,
      bytes.slice(12),
    );
    const doc = JSON.parse(new TextDecoder().decode(plain));
    if (
      !Array.isArray(doc.links) ||
      doc.links.length > 9 ||
      !Array.isArray(doc.plans) ||
      doc.plans.length > 10
    )
      throw Error();
    doc.links.forEach(parse);
    doc.plans.forEach((p) => DesignLink.decode(p.code));
    return doc;
  }
  async function task(work) {
    if (busy) return;
    busy = true;
    const id = epoch;
    const ok = () => id === epoch;
    $("lang").disabled = document.querySelector("#login button").disabled =
      true;
    notice(t("لحظات…", "Please wait…"));
    try {
      const msg = await work(ok);
      if (ok()) notice(msg || "");
    } catch (e) {
      if (ok())
        notice(
          {
            invalid: t("راجع صيغة كود المتابعة.", "Check the code format."),
            404: t(
              "الكود غير موجود. راجع إيصال الطلب.",
              "Check your receipt code.",
            ),
            409: t(
              "حصل تعديل من جهاز تاني. اضغط تحديث قبل المحاولة.",
              "Changed elsewhere. Refresh before retrying.",
            ),
            limit: t(
              "المساحة ممتلئة. احذف نسخة أو افصل طلبًا أولًا.",
              "Storage full. Remove a plan or unlink a request.",
            ),
            duplicate: t("موجود بالفعل.", "Already saved."),
          }[e.message] ||
            t(
              "تعذّر إتمام العملية. راجع الاتصال وحدّث البيانات.",
              "Unable to finish. Check your connection and refresh.",
            ),
        );
    } finally {
      if (ok()) {
        busy = false;
        $("lang").disabled = document.querySelector("#login button").disabled =
          false;
      }
    }
  }
  async function open(token, ok) {
    const r = await api(token, "open"),
      key = await cipher(token);
    const doc = r.revision
      ? await unseal(key, r.sealed)
      : { links: [], plans: [] };
    if (!ok()) return;
    const extra = await Promise.all(
      doc.links.map((c) => api(c, "summary").catch(() => null)),
    );
    if (!ok()) return;
    session = {
      token,
      key,
      doc,
      revision: r.revision,
      rows: [r.request, ...extra],
    };
    $("code").value = "";
    $("welcome").hidden = true;
    $("desk").hidden = $("exit").hidden = false;
    renew();
    render();
  }
  $("login").onsubmit = (e) => {
    e.preventDefault();
    task((ok) => open(parse($("code").value), ok));
  };
  $("refresh").onclick = () => task((ok) => open(session.token, ok));
  async function change(ok, modify) {
    const s = session,
      doc = structuredClone(s.doc),
      rows = s.rows.slice();
    modify(doc, rows);
    if (doc.links.length > 9 || doc.plans.length > 10) throw Error("limit");
    const sealed = await seal(s.key, doc);
    if (!ok()) return;
    const r = await api(s.token, "save", { revision: s.revision, sealed });
    if (!ok()) return;
    Object.assign(s, { revision: r.revision, doc, rows });
    render();
    return t("تم الحفظ.", "Saved.");
  }
  $("link").onsubmit = (e) => {
    e.preventDefault();
    task(async (ok) => {
      const token = parse($("other").value);
      if ([session.token, ...session.doc.links].includes(token))
        throw Error("duplicate");
      const row = await api(token, "summary");
      if (!ok()) return;
      const msg = await change(ok, (doc, rows) => {
        doc.links.push(token);
        rows.push(row);
      });
      if (ok()) {
        $("other").value = "";
        $("link").parentNode.open = false;
      }
      return msg;
    });
  };
  function preview(card, s) {
    const c = node(card, "canvas");
    c.width = 500;
    c.height = 280;
    const ctx = c.getContext("2d"),
      scale = Math.min(465 / s.w, 248 / s.d);
    ctx.translate((500 - s.w * scale) / 2, (280 - s.d * scale) / 2);
    ctx.scale(scale, scale);
    ctx.lineWidth = 2 / scale;
    ctx.strokeStyle = "#2b2623";
    ctx.beginPath();
    for (const [x, y] of s.poly) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.stroke();
    for (const u of s.units) {
      const b = Kitchen.footprint(u);
      ctx.fillStyle = u.z ? "#d2b78999" : "#9f7461";
      ctx.fillRect(b.x, b.y, b.w, b.d);
      ctx.strokeRect(b.x, b.y, b.w, b.d);
    }
  }
  function timeline(card,r){
    const dates=r.progress?.dates||[],step=dates.length;
    if(!step){
      node(card,"p",t("لم يُسجّل بدء تنفيذ للمشروع بعد.","No project stages recorded yet."));
      return;
    }
    const panel=node(card,"section");panel.className="timeline";
    const label=i=>projectStages[i][en?1:0];
    node(panel,"strong",t("آخر تحديث للمشروع","Latest milestone"));
    node(panel,"h3",label(step-1));
    const eta=r.progress.estimated;
    if(step<6&&eta){
      const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Africa/Cairo"}).format(new Date());
      node(panel,"p",(eta<today?t("موعد تقديري سابق، بانتظار التحديث","Previous estimate, awaiting update"):t("التسليم المتوقع","Estimated handover"))+" · "+eta)
    }
    if(step===6)node(panel,"p",t("تاريخ التسليم الفعلي","Actual handover")+" · "+dates[5]);
    const list=node(panel,"ol");
    projectStages.forEach((_,i)=>{
      const li=node(list,"li");
      li.className=i<step?"recorded":"";
      if(i===step-1)li.setAttribute("aria-current","step");
      node(li,"span",label(i));
      if(i<step)node(li,"time",dates[i]).dateTime=dates[i];
      else node(li,"span",i===step?t("التالي","Next"):t("لاحقًا","Later"))
    });
    node(panel,"p",t("التواريخ حسب تسجيل الفريق بتوقيت القاهرة.","Dates recorded by the team in Cairo time."));
  }
  function render() {
    const requests = $("requests"),
      designs = $("designs");
    requests.replaceChildren();
    designs.replaceChildren();
    const states = {
      pending: t("بانتظار التأكيد", "Pending"),
      confirmed: t("مؤكد", "Confirmed"),
      cancelled: t("ملغي", "Cancelled"),
      completed: t("تمت المعاينة", "Completed"),
    };
    const times = en
      ? ["Flexible", "Morning", "Afternoon", "Evening"]
      : ["حسب الاتفاق", "صباحًا", "بعد الظهر", "مساءً"];
    session.rows.forEach((r, i) => {
      const card = node(requests, "article");
      if (r) {
        node(
          card,
          "strong",
          states[r.state] + " · " + r.id.slice(0, 8).toUpperCase(),
        );
        node(card, "h3", r.project);
        if (r.state !== "cancelled")
          node(
            card,
            "p",
            (r.scheduled
              ? t("المعاينة ", "Visit ")
              : t("المقترح ", "Proposed ")) +
              (r.scheduled || r.preferred) +
              " · " +
              times[r.slot || r.period],
          );
        if(r.state==="completed")timeline(card,r);
      } else
        node(
          card,
          "p",
          t("تعذر تحميل الطلب. جرّب التحديث.", "Unavailable. Try refreshing."),
        );
      if (i)
        button(card, t("فصل الطلب", "Unlink"), () => {
          if (
            confirm(
              t(
                "فصل الطلب من البوابة فقط؟ الحجز هيفضل موجود.",
                "Unlink without cancelling the booking?",
              ),
            )
          )
            task((ok) =>
              change(ok, (d, rows) => {
                d.links.splice(i - 1, 1);
                rows.splice(i, 1);
              }),
            );
        });
      else node(card, "small", t("الطلب الأساسي", "MAIN REQUEST"));
    });
    if (!session.doc.plans.length)
      node(
        designs,
        "p",
        t(
          "احفظ نسخة في المصمم، وبعدها اختارها من الجهاز هنا.",
          "Save a copy in the designer, then select it below.",
        ),
      );
    session.doc.plans.forEach((p, i) => {
      const card = node(designs, "article"),
        plan = DesignLink.decode(p.code);
      preview(card, plan);
      node(card, "h3", p.name);
      node(
        card,
        "p",
        plan.w +
          " × " +
          plan.d +
          t(" سم", " cm") +
          " · " +
          plan.units.length +
          t(" عنصر", " elements"),
      );
      const link = node(card, "a", t("فتح في المصمم", "Open designer"));
      link.href = "../play/#design=" + p.code;
      button(card, t("حذف النسخة", "Remove"), () => {
        if (confirm(t("حذف نسخة البوابة فقط؟", "Remove the portal copy only?")))
          task((ok) => change(ok, (d) => d.plans.splice(i, 1)));
      });
    });
  }
  function localCopies() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("fratelli.play.copies", 1);
      req.onupgradeneeded = () => {
        req.transaction.abort();
        resolve([]);
      };
      req.onerror = req.onblocked = () => reject();
      req.onsuccess = () => {
        const db = req.result;
        try {
          const all = db.transaction("copies").objectStore("copies").getAll();
          all.onsuccess = () => resolve(all.result);
          all.onerror = () => reject();
        } catch (e) {
          reject(e);
        } finally {
          db.close();
        }
      };
    });
  }
  $("import").ontoggle = async () => {
    const box = $("local"),
      s = session;
    box.replaceChildren();
    if (!s || !$("import").open) return;
    try {
      const copies = await localCopies();
      if (s !== session || !$("import").open) return;
      box.replaceChildren();
      for (const item of copies.reverse()) {
        let code;
        try {
          code = DesignLink.encode(item.plan);
        } catch {
          continue;
        }
        const name = String(item.name).slice(0, 50),
          row = node(box, "div");
        row.className = "row";
        node(row, "b", name);
        button(row, t("حفظ في بوابتي", "Save to portal"), () =>
          task((ok) =>
            change(ok, (d) => {
              if (d.plans.some((p) => p.code === code))
                throw Error("duplicate");
              d.plans.push({ name, code });
            }),
          ),
        );
      }
      if (!box.childElementCount)
        box.textContent = t(
          "مفيش نسخ محفوظة على المتصفح ده.",
          "No copies in this browser.",
        );
    } catch {
      if (session === s)
        box.textContent = t(
          "التخزين المحلي غير متاح.",
          "Local storage unavailable.",
        );
    }
  };
})();
