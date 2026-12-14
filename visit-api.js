"use strict";
const visitsEndpoint =
  "https://eqkvijbqesmxmmuuycrb.supabase.co/functions/v1/fratelli-visits";
async function visitAPI(payload, access) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 22000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (access) headers.Authorization = "Bearer " + access;
    const res = await fetch(visitsEndpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    if (!res.ok) {
      throw Object.assign(new Error("Request failed"), { status: res.status });
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
const cairoDay = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo" }).format(
    new Date(),
  );
const phoneDigits = (value) =>
  value.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 15)).replace(
    /[\s()-]/g,
    "",
  );
