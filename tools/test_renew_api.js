// Execute the deployed handler source against stubbed DB and provider, never a paid API.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
require("../renew/options.js");
const source = fs
  .readFileSync("backend/renew/index.js", "utf8")
  .replace(/^import .*$/gm, "")
  .replace("export async", "async");
let handle,
  key,
  attempts = 0,
  calls = 0;
const fake = {
  env: { get: (n) => (n === "FRATELLI_IMAGE_KEY" ? key : "") },
  serve: (f) => (handle = f),
};
const db = async ([sql]) =>
  sql.includes("reserve_image")
    ? [{ attempt: attempts >= 10 ? null : ++attempts }]
    : [{ attempts }];
const provider = async (url, opts) => {
  calls++;
  assert.equal(url, "https://api.openai.com/v1/images/edits");
  assert.equal(opts.body.get("n"), "1");
  assert.equal(opts.body.get("image").type, "image/jpeg");
  assert.ok(opts.body.get("prompt").includes("Modern"));
  return Response.json({ data: [{ b64_json: "mock" }] });
};
new Function("Deno", "postgres", "fetch", source)(fake, () => db, provider);
const jpeg = Buffer.concat([
  Buffer.from([255, 216, 255]),
  Buffer.alloc(1100),
  Buffer.from([255, 217]),
]).toString("base64");
function send(overrides = {}, origin = "https://mmfratelli.com") {
  return handle(
    new Request("https://test.invalid", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({
        code: "0-0-0-0-0-0-0",
        image: jpeg,
        consent: true,
        ...overrides,
      }),
    }),
  );
}
(async () => {
  assert.equal((await send()).status, 503);
  key = "test";
  assert.equal((await send({}, "https://example.org")).status, 403);
  for (const item of [
    { consent: false },
    { code: "99-0-0-0-0-0-0" },
    { code: "prompt" },
    { image: "bad" },
  ])
    assert.equal((await send(item)).status, 400);
  assert.equal(attempts, 0);
  for (let i = 0; i < 10; i++)
    assert.deepEqual(await (await send()).json(), { image: "mock" });
  assert.equal((await send()).status, 429);
  assert.equal(calls, 10);
  console.log("PASS consent, origin, fixed prompt, invalid choices and quota");
})();
