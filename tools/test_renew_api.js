const assert = require("node:assert/strict"),
  fs = require("node:fs");
const app = fs.readFileSync("renew/renew.js", "utf8");
assert.doesNotMatch(app, /fetch\(|XMLHttpRequest|sendBeacon|https?:/);
assert.match(fs.readFileSync("renew/index.html", "utf8"), /connect-src 'none'/);
let serve;
new Function("Deno", fs.readFileSync("backend/renew/index.js", "utf8"))({
  serve: (fn) => (serve = fn),
});
(async () => {
  assert.equal((await serve({ method: "GET" }).json()).ready, false);
  assert.equal(serve({ method: "POST" }).status, 410);
  console.log("PASS retired provider and local-only CSP");
})();
