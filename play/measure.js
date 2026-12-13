"use strict";
// Keep the surveyed direction of every segment. Only integer cm enter the saved plan.
const Survey = ((K, W) => {
  const direction = (e) => [Math.sign(e.a - e.x), Math.sign(e.b - e.y)];
  function solve(s, lengths) {
    const edges = K.edges(s.poly);
    if (
      lengths.length !== edges.length ||
      !lengths.every((n) => Number.isInteger(n) && n >= 10 && n <= 1200)
    )
      return { error: "input" };
    let x = 0,
      y = 0;
    const raw = edges.map((e, i) => {
      const point = [x, y],
        [dx, dy] = direction(e);
      x += dx * lengths[i];
      y += dy * lengths[i];
      return point;
    });
    const xs = raw.map((v) => v[0]),
      ys = raw.map((v) => v[1]),
      left = Math.min(...xs),
      top = Math.min(...ys);
    const w = Math.max(...xs) - left,
      d = Math.max(...ys) - top,
      poly = raw.map(([px, py]) => [px - left, py - top]);
    const out = { poly, w, d, x, y };
    if (x || y) {
      const fixes = [];
      edges.forEach((e, i) => {
        const [dx, dy] = direction(e),
          delta = dx * x + dy * y,
          next = lengths[i] - delta;
        if (delta && next >= 10 && next <= 1200) fixes.push({ i, next });
      });
      return { ...out, error: "open", fixes };
    }
    if (w < 180 || w > 1200 || d < 180 || d > 1200)
      return { ...out, error: "limits" };
    if (!K.validPolygon(poly, w, d)) return { ...out, error: "cross" };
    const area = (points) =>
      K.edges(points).reduce((n, e) => n + e.x * e.b - e.a * e.y, 0);
    if (area(s.poly) * area(poly) <= 0) return { ...out, error: "cross" };
    return out;
  }
  function resize(s, lengths) {
    const r = solve(s, lengths);
    if (r.error) return r;
    const { poly, w, d } = r,
      plan = { ...s, poly, w, d, units: [] };
    const before = W.list(s),
      after = W.list(plan);
    const moved = [],
      blocked = [];
    for (const u of s.units) {
      const b = K.box(u);
      const attached = before.findIndex(
        (a) => W.project(a, u).attached && a.r === u.r,
      );
      const i =
        attached >= 0
          ? attached
          : before.findIndex((a) => W.project(a, u).attached);
      let v = { ...u };
      if (i >= 0) {
        const a = before[i],
          next = after[i];
        // Retain physical offsets from the left/top of the plan. A flush end stays flush.
        if (a.vertical) {
          v.x += next.x - a.x;
          v.y +=
            b.y + b.d === a.bottom && b.y !== a.t
              ? next.bottom - a.bottom
              : next.t - a.t;
        } else {
          v.y += next.y - a.y;
          v.x +=
            b.x + b.w === a.end && b.x !== a.l
              ? next.end - a.end
              : next.l - a.l;
        }
        if (!W.project(next, v).attached)
          blocked.push({ id: u.id, why: "outside" });
      }
      if (v.x !== u.x || v.y !== u.y) moved.push({ id: u.id, from: u, to: v });
      plan.units.push(v);
    }
    plan.units.forEach((u, i) => {
      const why = K.issue(plan, u, i);
      if (why) blocked.push({ id: u.id, why });
    });
    return {
      ...r,
      plan,
      moved,
      blocked,
      error: blocked.length || !K.valid(plan) ? "blocked" : "",
    };
  }
  return { solve, resize };
})(
  typeof module === "undefined" ? Kitchen : require("./engine"),
  typeof module === "undefined" ? Walls : require("./walls"),
);
if (typeof module !== "undefined") module.exports = Survey;
