const assert = require("node:assert/strict"),
  K = require("../play/engine"),
  W = require("../play/walls"),
  S = require("../play/measure"),
  D = require("../play/share");
const s = K.room(),
  snap = JSON.stringify(s);
const grown = S.resize(s, [487, 363, 487, 363]);
assert.equal(grown.error, "");
assert(K.valid(grown.plan));
assert.equal(grown.plan.units[9].x, 427);
assert.deepEqual(
  grown.plan.units.map((u) => [u.w, u.d, u.h]),
  s.units.map((u) => [u.w, u.d, u.h]),
);
assert.equal(S.resize(s, [320, 320, 320, 320]).error, "blocked");
assert.equal(JSON.stringify(s), snap);
for (const reverse of [false, true]) {
  const r = K.room("empty");
  r.poly = [
    [0, 0],
    [440, 0],
    [440, 200],
    [240, 200],
    [240, 340],
    [0, 340],
  ];
  if (reverse) r.poly.reverse();
  const walls = W.list(r),
    a = walls.find((w) => w.x === 240 && w.vertical);
  r.units = [W.place(a, K.make("window"), 15)];
  const target = [
    [0, 0],
    [463, 0],
    [463, 181],
    [267, 181],
    [267, 366],
    [0, 366],
  ];
  if (reverse) target.reverse();
  const lengths = W.list({ ...r, poly: target }).map((a) => a.length);
  const result = S.resize(r, lengths);
  assert.equal(result.error, "");
  assert.deepEqual(result.plan.poly, target);
  assert.equal(result.plan.units[0].x, 257);
  assert.equal(result.plan.units[0].y, 196);
  assert.deepEqual(D.decode(D.encode(result.plan)), result.plan);
  lengths[0] += 5;
  const gap = S.solve(r, lengths);
  assert.equal(gap.error, "open");
  assert(gap.fixes.some((f) => f.i === 0 && f.next === lengths[0] - 5));
}
assert.equal(S.solve(s, [300.5, 240, 300.5, 240]).error, "input");
assert.equal(S.solve(s, [150, 240, 150, 240]).error, "limits");
assert.equal(S.solve(s, [301, 240, 300, 241]).error, "open");
console.log(
  "PASS exact dimensions, closure errors, obstacles, both windings, returns and sharing",
);
