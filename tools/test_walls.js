const assert = require("node:assert/strict"),
  K = require("../play/engine"),
  W = require("../play/walls");
for (const reverse of [false, true]) {
  const s = K.room("empty");
  s.poly = [
    [0, 0],
    [440, 0],
    [440, 200],
    [240, 200],
    [240, 340],
    [0, 340],
  ];
  if (reverse) s.poly.reverse();
  const walls = W.list(s);
  assert.equal(walls.filter((w) => !w.left).length, 1);
  for (const a of walls) {
    const v = W.place(a, K.make("window"), 15);
    assert.equal(K.issue(s, v), "");
    assert.equal(W.project(a, v).p, 15);
    assert(W.project(a, v).attached);
    const n = W.suggest(s, a);
    assert(K.valid(n));
    assert.equal(s.units.length, 0);
  }
}
const s = K.room("empty"),
  [a, b] = W.list(s);
s.units.push(W.place(a, K.make("corner", 0, 0, 0, 90), 350));
assert.deepEqual(W.free(s, b, 0, 90, 60), [[90, 340]]);
s.units.push(W.place(a, K.make("door"), 0), W.place(a, K.make("window"), 100));
assert.deepEqual(W.free(s, a, 0, 90, 60), [[80, 350]]);
assert.deepEqual(W.free(s, a, 150, 70, 35), [
  [80, 100],
  [190, 440],
]);
const n = W.suggest(s, a);
assert.deepEqual(n.units.slice(0, 3), s.units);
assert(K.valid(n));
const sink = n.units.find((v) => v.id === "sink");
assert.equal(sink.x + sink.w / 2, 145);
const r = K.room("empty");
r.units = [W.place(a, K.make("water"), 200), W.place(a, K.make("gas"), 80)];
const q = W.suggest(r, a);
assert(K.valid(q));
assert.equal(q.units.find((v) => v.id === "sink").x, 167);
assert.equal(q.units.find((v) => v.id === "hob").x, 57);
assert.equal(q.units.find((v) => v.id === "hood").x, 57);
for (const layout of [
  "island",
  "line",
  "u",
  "l",
  "parallel",
  "empty",
  "open",
]) {
  let test = K.room(layout);
  for (const wall of W.list(test)) {
    test = W.suggest(test, wall);
    assert(K.valid(test));
  }
}
console.log(
  "PASS corners, reversed plans, projections, door swing, windows, utilities and packing",
);
assert(
  !W.suggest(r, b).units.some((v) => ["sink", "washer", "hob"].includes(v.id)),
);
const result = W.suggest(K.room("empty"), a);
const cook = result.units.find((v) => v.id === "hob");
for (const v of result.units.filter((v) => ["sink", "fridge"].includes(v.id))) {
  assert(cook.x >= v.x + v.w + 40 || v.x >= cook.x + cook.w + 40);
}
