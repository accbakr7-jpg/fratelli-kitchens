const assert = require("node:assert/strict"),
  K = require("../play/engine"),
  W = require("../play/walls");
function check(s) {
  const snapshot = JSON.stringify(s),
    r = W.complete(s);
  assert.equal(JSON.stringify(s), snapshot);
  assert(K.valid(r));
  assert.deepEqual(r.units.slice(0, s.units.length), s.units);
  assert.deepEqual(W.complete(s), r);
  return r;
}
for (const name of ["empty", "island", "open", "line", "u", "l", "parallel"]) {
  const s = K.room(name),
    r = check(s),
    audit = W.review(r);
  assert.equal(audit.used, 4);
  assert.deepEqual(audit.missing, []);
  assert.equal(audit.narrow, W.review(s).narrow);
  assert.deepEqual(W.complete(r), r);
}
const room = K.room("empty"),
  [top, right, bottom, left] = W.list(room);
room.units = [
  W.place(top, K.make("water"), 186),
  W.place(top, K.make("window"), 150),
  W.place(right, K.make("gas"), 145),
  W.place(bottom, K.make("door"), 170),
  W.place(left, K.make("column"), 160),
];
const r = check(room);
for (const [id, a, x] of [
  ["sink", top, 193],
  ["hob", right, 152],
]) {
  const piece = r.units.find((u) => u.id === id),
    q = W.project(a, piece);
  assert(q.attached && q.p <= x && q.p + piece.w >= x);
}
assert(!W.review(r).service);
for (const depth of [180, 190, 200, 210, 220, 260, 400, 1200]) {
  const s = {
    ...K.room("empty"),
    w: 440,
    d: depth,
    poly: K.rectangle(440, depth),
  };
  assert(!W.review(check(s)).narrow);
}
for (const reverse of [true, false]) {
  const s = K.room("empty");
  s.poly = [
    [0, 0],
    [440, 0],
    [440, 130],
    [240, 130],
    [240, 340],
    [0, 340],
  ];
  if (reverse) s.poly.reverse();
  check(s);
}
console.log(
  "PASS whole-room packing, services, clearances, openings, concavity and idempotence",
);
