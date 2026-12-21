// FRATELLI kitchens — GA4 conversion events (P0, 2026-12-21)
// Events: whatsapp_click, phone_click, quote_click, maps_click.
// No personal data is sent: no typed form values, no WhatsApp prefilled text.
(function () {
  "use strict";
  function send(name, params) {
    if (typeof window.gtag !== "function") return;
    params = params || {};
    params.page_path = window.location.pathname;
    params.page_title = document.title;
    window.gtag("event", name, params);
  }
  function marketOf(number) {
    if (number.indexOf("20") === 0) return "EG";
    if (number.indexOf("966") === 0) return "SA";
    return "other";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a,button") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var text = (a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80);
    var wa = href.match(/wa\.me\/(\d+)|api\.whatsapp\.com\/send\?phone=(\d+)/);
    if (wa || /whatsapp/i.test(href)) {
      var num = wa ? (wa[1] || wa[2] || "") : "";
      send("whatsapp_click", { market: marketOf(num), link_text: text });
      return;
    }
    if (/google\.com\/maps|maps\.app\.goo\.gl/.test(href)) {
      send("maps_click", { link_text: text });
      return;
    }
    if (href.indexOf("tel:") === 0) {
      var tel = href.replace(/[^\d]/g, "");
      send("phone_click", { market: marketOf(tel), link_text: text });
      return;
    }
    if (href === "#quote" || href.slice(-6) === "#quote" ||
        /عرض سعر|اطلب معاينة|request a quote/i.test(text)) {
      send("quote_click", { action: "click", link_text: text });
    }
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f && (f.id === "quote-form" || /quote/i.test(f.className || ""))) {
      send("quote_click", { action: "submit", form_id: f.id || "" });
    }
  }, true);
})();
