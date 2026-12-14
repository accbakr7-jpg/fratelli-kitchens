"use strict";
const el = (id) => document.getElementById(id),
  message = (s) => el("msg").textContent = s;
const states = {
    pending: "قيد المراجعة",
    confirmed: "مؤكد",
    completed: "تمت المعاينة",
    cancelled: "ملغي",
  },
  slots = ["مرن", "صباحًا", "بعد الظهر", "مساءً"];
for (const [s, label] of Object.entries(states)) {
  el("filter").add(new Option(label, s));
}
let jwt = "", factor = "", rows = [], timer, epoch = 0;
async function auth(path, body) {
  const r = await fetch(new URL(visitsEndpoint).origin + "/auth/v1/" + path, {
    method: "POST",
    headers: {
      apikey: "sb_publishable_xTF2uHSioi0h3gD8Q7M8QQ_DP5vWnNd",
      "Content-Type": "application/json",
      ...(jwt ? { Authorization: "Bearer " + jwt } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw Error();
  return r.status === 204 ? {} : r.json();
}
function logout() {
  if (jwt) auth("logout?scope=local", {}).catch(() => {});
  epoch++;
  clearTimeout(timer);
  jwt = factor = "";
  rows = [];
  el("cards").replaceChildren();
  el("stats").textContent = "";
  for (const id of ["query", "filter", "date", "pass", "otp", "email"]) {
    el(id).value = "";
  }
  el("login").hidden = false;
  el("exit").hidden = el("board").hidden = el("verify").hidden = true;
  message("");
}
el("exit").onclick = logout;
window.addEventListener("pagehide", logout);
function renew() {
  clearTimeout(timer);
  timer = setTimeout(logout, 900000);
}
for (const event of ["click", "keydown"]) {
  document.addEventListener(event, () => {
    if (jwt) {
      renew();
    }
  });
}
async function task(btn, work) {
  const start = epoch;
  btn.disabled = true;
  message("جاري التنفيذ…");
  try {
    await work(() => epoch === start);
  } catch (e) {
    if (epoch !== start) return;
    if ([401, 403].includes(e.status)) {
      logout();
      message("راجع صلاحية الحساب وسجّل الدخول من جديد.");
    } else if (el("board").hidden) {
      logout();
      message("تعذر الدخول. راجع بياناتك ورمز المصادقة واتصالك.");
    } else {message(
        e.status === 409
          ? "تعارض موعد الفريق أو تغيّر الطلب. حدّث القائمة وراجع الموعد."
          : "تعذر إتمام العملية. حدّث القائمة للتحقق من الحالة ثم راجع البيانات والاتصال.",
      );}
  } finally {
    btn.disabled = false;
  }
}
el("login").onsubmit = (e) => {
  e.preventDefault();
  task(e.target.querySelector("button"), async (active) => {
    const result = await auth("token?grant_type=password", {
      email: el("email").value.trim(),
      password: el("pass").value,
    });
    if (!active()) return;
    jwt = result.access_token;
    renew();
    el("pass").value = "";
    factor = result.user.factors.find((f) =>
      f.factor_type === "totp" && f.status === "verified"
    ).id;
    el("login").hidden = true;
    el("exit").hidden = el("verify").hidden = false;
    message("");
    el("otp").focus();
  });
};
el("verify").onsubmit = (e) => {
  e.preventDefault();
  task(e.target.querySelector("button"), async (active) => {
    const path = "factors/" + factor + "/", code = phoneDigits(el("otp").value);
    el("otp").value = "";
    const challenge = await auth(path + "challenge", {});
    if (!active()) return;
    const result = await auth(path + "verify", {
      challenge_id: challenge.id,
      code,
    });
    if (!active()) return;
    jwt = result.access_token;
    await refresh(active);
  });
};
async function refresh(active) {
  const all = [];
  for (;;) {
    const { items } = await visitAPI(
      { action: "list", offset: all.length },
      jwt,
    );
    if (!active()) return;
    all.push(...items);
    if (items.length < 100) break;
  }
  rows = [...new Map(all.map((x) => [x.id, x])).values()];
  el("verify").hidden = true;
  el("board").hidden = false;
  render();
  message("");
}
el("reload").onclick = (e) => task(e.target, refresh);
for (const id of ["query", "filter", "date"]) el(id).oninput = render;
function node(parent, tag, text = "") {
  const n = document.createElement(tag);
  n.textContent = text;
  parent.append(n);
  return n;
}
function render() {
  const cards = el("cards"),
    q = phoneDigits(el("query").value).toLowerCase(),
    date = el("date").value,
    state = el("filter").value;
  cards.replaceChildren();
  el("stats").textContent = Object.entries(states).map(([s, t]) =>
    t + " " + rows.filter((x) => x.state === s).length
  ).join("  ·  ");
  for (const x of rows) {
    const day = (x.scheduled || x.preferred).slice(0, 10),
      ref = x.id.slice(0, 8).toUpperCase();
    if (
      state && x.state !== state || date && date !== day ||
      !phoneDigits([ref, x.customer, x.phone, x.city, x.team].join("|"))
        .toLowerCase().includes(q)
    ) continue;
    const card = node(cards, "details");
    node(
      card,
      "summary",
      [
        states[x.state],
        x.customer,
        x.city,
        day,
        slots[x.slot || x.period],
        x.team,
        ref,
      ].filter(Boolean).join("  ·  "),
    );
    const link = node(card, "a", x.phone);
    link.dir = "ltr";
    link.href = "tel:" + phoneDigits(x.phone);
    node(
      card,
      "p",
      [
        x.project,
        "المقترح " + x.preferred.slice(0, 10) + " · " + slots[x.period],
        x.brief,
      ].join("\n"),
    );
    if (["completed", "cancelled"].includes(x.state)) {
      node(card, "p", x.note);
      continue;
    }
    const form = node(card, "form");
    function field(label, v, tag = "input") {
      const n = node(node(form, "label", label), tag);
      n.value = v;
      return n;
    }
    const d = field("تاريخ المعاينة", day);
    d.type = "date";
    d.min = cairoDay();
    d.required = true;
    const slot = field("الفترة", "", "select");
    slots.slice(1).forEach((s, i) => slot.add(new Option(s, i + 1)));
    slot.value = x.slot || x.period || 1;
    const team = field("اسم الفريق", x.team || "");
    team.required = true;
    team.maxLength = 70;
    const note = field("ملاحظات داخلية", x.note || "", "textarea");
    note.maxLength = 600;
    function button(s, t) {
      const b = node(form, "button", t);
      b.value = s;
      b.formNoValidate = s !== "confirmed";
    }
    button(
      "confirmed",
      x.state === "confirmed" ? "حفظ الموعد" : "تأكيد الموعد",
    );
    if (x.state === "confirmed" && day <= cairoDay()) {
      button("completed", "تمت المعاينة");
    }
    button("cancelled", "إلغاء الطلب");
    form.onsubmit = (e) => {
      e.preventDefault();
      const state = e.submitter.value;
      if (
        form.inert ||
        state !== "confirmed" &&
          !confirm(states[state] + " — هل تعتمد الحالة النهائية؟")
      ) return;
      form.inert = true;
      task(e.submitter, async (active) => {
        await visitAPI({
          action: "change",
          id: x.id,
          version: x.version,
          state,
          scheduled: d.value,
          slot: +slot.value,
          team: team.value.trim(),
          note: note.value,
        }, jwt);
        if (active()) {
          await refresh(active);
          if (active()) message("تم حفظ التغيير · " + ref);
        }
      }).finally(() => form.inert = false);
    };
  }
  if (!cards.childElementCount) node(cards, "p", "لا توجد طلبات مطابقة");
}
