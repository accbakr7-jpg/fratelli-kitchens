const K = require("../play/engine"),
  D = require("../play/share"),
  W = require("../play/walls"),
  assert = require("node:assert/strict");
for (const layout of [
  "line",
  "l",
  "u",
  "parallel",
  "island",
  "empty",
  "open",
]) {
  const s = W.complete(K.room(layout));
  s.looks = {
    finish: 3,
    pull: 2,
    light: 1,
    frontStyle: 1,
    floorType: 2,
    backsplash: 1,
    stone: 1,
    led: 0,
  };
  const code = D.encode(s);
  assert.deepEqual(D.decode(code), s);
  for (const bad of [
    code.slice(0, -2),
    code + "x",
    "?",
    "a".repeat(2300),
    code.slice(0, 10) + "!" + code.slice(11),
  ])
    assert.throws(() => D.decode(bad));
}
const s = K.room("empty");
for (let i = 0; i < 150; i++)
  s.units.push(K.make("spice", (i % 20) * 15, Math.floor(i / 20) * 15, 0, 15));
s.units.forEach((u) => (u.d = 15));
assert.deepEqual(D.decode(D.encode(s)), s);
console.log("PASS compact links, checksum, 150 units and finish settings");
