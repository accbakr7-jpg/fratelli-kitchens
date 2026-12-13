const K = require("../play/engine"),
  M = require("../play/templates"),
  D = require("../play/share"),
  assert = require("node:assert/strict");
for (const { id, w, d } of M.types)
  for (let mode = 0; mode < 5; mode++)
    for (let turn = 0; turn < 4; turn++)
      for (const mirror of [false, true]) {
        const { plan: s, error } = M.build(id, { mode, turn, mirror });
        assert.ok(s && K.valid(s), id + mode + turn + mirror + error);
        assert.equal(s.w, turn % 2 ? d : w);
        assert.deepEqual(D.decode(D.encode(s)), s);
        if (mode === 1)
          assert(
            s.units.every((u) => !u.z && (u.h <= 110 || u.id === "fridge")),
          );
        if (mode === 2) assert(s.units.every((u) => u.z > 0));
        if (id !== "empty") assert(s.units.length);
      }
let room = { ...K.room("empty"), w: 300, d: 300, poly: K.rectangle(300, 300) };
for (const id of ["l", "u", "g"]) {
  const { plan } = M.build(id, { room });
  assert(plan && K.valid(plan), id);
  assert(plan.units.some((u) => u.id === "hob" && u.r === 1));
  assert.equal(
    new Set(plan.units.map((u) => u.r)).size,
    { l: 2, u: 3, g: 4 }[id],
  );
}
room = K.room("empty");
room.units = [K.make("door", 0, 0)];
assert(M.build("line", { room }).error);
room.units = [K.make("window", 120, 0), K.make("water", 140, 0)];
const snapshot = JSON.stringify(room);
const fit = M.build("line", { room });
assert(fit.skipped > 0 && K.valid(fit.plan));
assert.deepEqual(fit.plan.units.slice(0, 2), room.units);
assert.equal(JSON.stringify(room), snapshot);
console.log("PASS gallery geometry and sharing");
