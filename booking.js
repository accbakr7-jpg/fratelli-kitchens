(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    t = (ar, en) => currentLanguage() === "ar" ? ar : en;
  const button = $("book-visit"),
    notice = $("visit-notice"),
    code = $("tracking-code"),
    progress = $("visit-status");
  const stateNames = {
    pending: ["قيد المراجعة", "Pending review"],
    confirmed: ["مؤكد", "Confirmed"],
    cancelled: ["ملغي", "Cancelled"],
    completed: ["تمت المعاينة", "Completed"],
  };
  const periods = [["حسب الاتفاق", "Flexible"], ["صباحًا", "Morning"], [
    "بعد الظهر",
    "Afternoon",
  ], ["مساءً", "Evening"]];
  let last, tracked, attempt;
  function update() {
    if (last) {
      $("visit-reference").textContent = t("رقم الطلب ", "Reference ") +
        last.id.slice(0, 8).toUpperCase() + " · " +
        t(...stateNames[last.state]);
    }
    if (tracked) {
      const when = tracked.scheduled || tracked.preferred,
        period = tracked.slot || tracked.period;
      progress.textContent = [
        tracked.id.slice(0, 8).toUpperCase(),
        t(...stateNames[tracked.state]),
        tracked.state === "cancelled"
          ? ""
          : (tracked.scheduled ? "" : t("المقترح ", "Proposed ")) + when +
            " · " + t(...periods[period]) + t(" بتوقيت القاهرة", " Cairo time"),
      ].filter(Boolean).join(" — ");
    }
  }
  $("visit-start").onclick = () => {
    intent.selectedIndex = 1;
    refreshRequest();
  };
  function showTicket(token) {
    $("visit-code").textContent = "FR-" + token.toUpperCase();
    $("visit-ticket").hidden = false;
    update();
    $("visit-ticket").focus();
  }
  $("copy-visit").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("visit-code").textContent);
      $("copy-visit").textContent = t("تم النسخ", "Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("visit-code"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  };
  $("visit-follow").onclick = () => {
    code.value = $("visit-code").textContent;
    $("visit-track").requestSubmit();
  };
  code.oninput = () => {
    tracked = null;
    progress.textContent = "";
  };
  $("visit-track").onsubmit = async (e) => {
    e.preventDefault();
    tracked = null;
    const token = code.value.toLowerCase().replace(/^\s*fr-/, "").trim();
    if (!/^[0-9a-f]{32}$/.test(token)) {
      progress.textContent = t(
        "أدخل رمز المتابعة الكامل.",
        "Enter the complete private tracking code.",
      );
      return;
    }
    progress.textContent = t("جارٍ التحقق…", "Checking…");
    code.disabled = true;
    try {
      tracked = await visitAPI({ action: "status", token });
      update();
    } catch (e) {
      progress.textContent = e.status === 404
        ? t("راجع الرمز وحاول مجددًا.", "Check the code and try again.")
        : t("تعذّر التحقق. حاول لاحقًا.", "Unable to check. Retry later.");
    } finally {
      code.disabled = false;
    }
  };
  button.onclick = async () => {
    if (button.disabled || visit.disabled) return;
    const form = $("quote-form");
    notice.textContent = "";
    if (!form.reportValidity()) return;
    const { name, phone, city, type, details } = collectBrief(),
      day = $("visit-day").value;
    const data = {
      action: "request",
      name,
      phone: phoneDigits(phone),
      city,
      type,
      details,
      day,
      period: $("visit-period").selectedIndex,
      consent: $("visit-consent").checked,
    };
    function warn(id, ar, en) {
      notice.textContent = t(ar, en);
      $(id).focus();
    }
    if (name.length < 2 || name.length > 90) {
      return warn(
        "client-name",
        "أدخل الاسم من حرفين إلى ٩٠ حرفًا.",
        "Use 2–90 characters for your name.",
      );
    }
    if (!/^\+?[0-9]{8,15}$/.test(data.phone)) {
      return warn(
        "client-phone",
        "راجع رقم الهاتف.",
        "Check your phone number.",
      );
    }
    if (city.length < 2 || city.length > 100) {
      return warn("client-city", "راجع اسم المدينة.", "Check the city name.");
    }
    if (
      !day || day < cairoDay() ||
      Date.parse(day) - Date.parse(cairoDay()) > 90 * 86400000
    ) {
      return warn(
        "visit-day",
        "اختر تاريخًا خلال ٩٠ يومًا.",
        "Choose a date within 90 days.",
      );
    }
    if (!data.consent) {
      return warn(
        "visit-consent",
        "راجع الموافقة على حفظ الطلب أولًا.",
        "Review the consent box first.",
      );
    }
    if (details.length > 10000) {
      return warn(
        "project-details",
        "اختصر تفاصيل الطلب.",
        "Shorten the details.",
      );
    }
    const signature = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify(data)),
    );
    const tag = Array.from(new Uint8Array(signature)).join(".");
    if (button.disabled) return;
    if (attempt?.tag !== tag) {
      attempt = { tag, token: crypto.randomUUID().replaceAll("-", "") };
    }
    const { token } = attempt;
    button.disabled = true;
    notice.textContent = t("جارٍ التسجيل…", "Submitting…");
    try {
      const row = await visitAPI({ ...data, token });
      if (!row.id || !Object.hasOwn(stateNames, row.state)) throw Error();
      last = row;
      notice.textContent = t(
        "تم التسجيل. احتفظ بالرمز أدناه.",
        "Recorded. Keep your code below.",
      );
      $("copy-visit").textContent = t("نسخ الرمز", "Copy code");
      showTicket(token);
    } catch (err) {
      notice.textContent = err.status === 429
        ? t(
          "طلبات كثيرة. جرّب لاحقًا أو تواصل عبر واتساب.",
          "Too many requests. Try later or contact us by WhatsApp.",
        )
        : t(
          "لم نتحقق من التسجيل. أعد المحاولة بنفس البيانات أو تواصل عبر واتساب.",
          "Registration unverified. Retry with the same details or contact us on WhatsApp.",
        );
    } finally {
      button.disabled = false;
    }
  };
  document.addEventListener("languagechange", update);
  if (location.hash === "#book") {
    intent.selectedIndex = 1;
    refreshRequest();
    $("quote").scrollIntoView();
  }
})();
