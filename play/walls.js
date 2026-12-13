"use strict";
// Wall coordinates run left to right as seen from the room. Facing is independent of polygon winding.
const Walls = ((K) => {
  function list(s) {
    const edges = K.edges(s.poly),
      sign = Math.sign(
        edges.reduce((sum, e) => sum + e.x * e.b - e.a * e.y, 0),
      );
    const turn = (u, v) =>
      sign * ((u.a - u.x) * (v.b - v.y) - (u.b - u.y) * (v.a - v.x)) > 0;
    return edges.map((e, i) => {
      const before = turn(edges.at(i - 1), e),
        after = turn(e, edges[(i + 1) % edges.length]);
      const r = e.vertical
        ? sign * (e.b - e.y) > 0
          ? 1
          : 3
        : sign * (e.a - e.x) > 0
          ? 0
          : 2;
      return {
        ...e,
        r,
        length: e.r - e.l + e.bottom - e.t,
        end: e.r,
        left: sign > 0 ? before : after,
        right: sign > 0 ? after : before,
      };
    });
  }
  function place(a, u, p) {
    const { w, d } = u;
    return {
      ...u,
      r: a.r,
      x: [a.l + p, a.x - d, a.end - p - w, a.x][a.r],
      y: [a.y, a.t + p, a.y - d, a.bottom - p - w][a.r],
    };
  }
  function project(a, u, reserve = false) {
    const b = reserve ? K.footprint(u) : K.box(u);
    const p = [b.x - a.l, b.y - a.t, a.end - b.x - b.w, a.bottom - b.y - b.d][
      a.r
    ];
    const gap = [b.y - a.y, a.x - b.x - b.w, a.y - b.y - b.d, b.x - a.x][a.r];
    const width = a.vertical ? b.d : b.w;
    return {
      p,
      gap,
      width,
      attached:
        gap === 0 &&
        p >= 0 &&
        p + width <= a.length &&
        (u.r === a.r || K.point(u) || ["beam", "column"].includes(u.id)),
    };
  }
  function free(s, a, z, h, d, skip = -1) {
    let gaps = [[0, a.length]];
    s.units.forEach((u, i) => {
      if (i === skip || K.point(u) || u.z >= z + h || u.z + u.h <= z) return;
      const { p, width, gap } = project(a, u, true),
        b = K.footprint(u);
      if (gap >= d || gap + (a.vertical ? b.w : b.d) <= 0) return;
      gaps = gaps.flatMap(([l, r]) =>
        [
          [l, Math.min(r, p)],
          [Math.max(l, p + width), r],
        ].filter(([x, y]) => x < y),
      );
    });
    return gaps;
  }
  function best(s, a, u) {
    const pref = {
      twinSink: ["water", "drain", "window"],
      range: ["gas", "vent"],
      sink: ["water", "drain", "window"],
      hob: ["gas", "vent"],
      washer: ["water", "drain"],
      dishwasher: ["water", "drain"],
      hood: ["hob", "range"],
      bridge: ["fridge"],
    };
    const items = s.units
      .map((v) => ({ ...project(a, v), id: v.id }))
      .filter((v) => v.attached);
    const target = pref[u.id]
      ?.map((id) => items.find((v) => v.id === id))
      .find(Boolean);
    const matches = items.filter((v) => v.id === "window");
    const candidates = new Set([0, a.length - u.w]);
    for (const [l, r] of free(
      s,
      a,
      u.z,
      u.h,
      u.id === "door" ? Math.max(u.w, u.d) : u.d,
    )) {
      if (r - l < u.w) continue;
      candidates.add(l);
      candidates.add(r - u.w);
      if (target)
        candidates.add(
          Math.max(
            l,
            Math.min(r - u.w, Math.round(target.p + (target.width - u.w) / 2)),
          ),
        );
    }
    for (const v of matches) {
      candidates.add(v.p - u.w);
      candidates.add(v.p + v.width);
    }
    if (K.point(u))
      for (let p = 0; p + u.w <= a.length; p += 14) candidates.add(p);
    const corner = K.catalog[u.id].group === 3;
    const choices = [...candidates].filter(
      (p) =>
        p >= 0 &&
        p + u.w <= a.length &&
        (!corner || (a.left && p === 0) || (a.right && p + u.w === a.length)),
    );
    if (["hob", "range"].includes(u.id)) {
      for (const v of items)
        for (const step of [40, 60]) {
          choices.push(v.p + v.width + step, v.p - step - u.w);
        }
    }
    const score = (p) =>
      u.id === "fridge"
        ? -p
        : target
          ? Math.abs(p + u.w / 2 - target.p - target.width / 2)
          : p;
    for (const p of choices.sort((x, y) => score(x) - score(y))) {
      if (p < 0 || p + u.w > a.length) continue;
      if (
        ["fridge", "sink", "twinSink", "freezer"].includes(u.id) &&
        items.some(
          (v) =>
            ["hob", "range"].includes(v.id) &&
            p < v.p + v.width + 40 &&
            p + u.w > v.p - 40,
        )
      )
        continue;
      if (["hob", "range"].includes(u.id)) {
        if (
          items.some(
            (v) =>
              ["window", "fridge", "freezer", "sink", "twinSink"].includes(
                v.id,
              ) &&
              p < v.p + v.width + (v.id === "window" ? 0 : 40) &&
              p + u.w > v.p - (v.id === "window" ? 0 : 40),
          )
        )
          continue;
        const hood = place(a, K.make("hood", 0, 0, 0, u.w), p);
        if (K.issue(s, hood)) continue;
      }
      const v = place(a, u, p);
      if (!K.issue(s, v)) return v;
    }
  }
  function suggest(s, a) {
    const next = { ...s, units: s.units.slice() };
    const add = (u) => {
      if (!u || next.units.length >= 150) return false;
      next.units.push(u);
      return true;
    };
    const has = (ids) => next.units.some((v) => ids.includes(v.id));
    for (const [ids, w] of [
      [["sink", "twinSink"], 80],
      [["fridge"], 70],
      [["hob", "range"], 60],
      [["washer"], 60],
    ]) {
      if (has(ids)) continue;
      const service =
        ids[0] === "hob"
          ? ["gas", "vent"]
          : ids[0] === "fridge"
            ? []
            : ["water", "drain"];
      const anchors = s.units.filter((v) => service.includes(v.id));
      if (anchors.length && !anchors.some((v) => project(a, v).attached))
        continue;
      for (const size of [
        ...new Set([w, ...K.catalog[ids[0]].widths.filter((x) => x < w)]),
      ]) {
        if (add(best(next, a, K.make(ids[0], 0, 0, 0, size)))) break;
      }
    }
    for (const u of next.units.slice()) {
      const { p, attached } = project(a, u);
      if (attached && ["hob", "range"].includes(u.id)) {
        const hood = place(a, K.make("hood", 0, 0, 0, u.w), p);
        if (!K.issue(next, hood)) add(hood);
      }
    }
    // Pack the remaining runs by exact centimetre width, preferring fewer pieces and a drawer stack.
    for (const upper of [false, true]) {
      const ids = upper
        ? ["doubleWall", "wall"]
        : ["drawers", "pair", "base", "spice"];
      const options = ids.flatMap((id) =>
        K.catalog[id].widths.map((w) => K.make(id, 0, 0, 0, w, upper ? 2 : 0)),
      );
      for (const [l, r] of free(
        next,
        a,
        upper ? 150 : 0,
        upper ? 70 : 90,
        upper ? 35 : 60,
      )) {
        const dp = Array(r - l + 1);
        dp[0] = [];
        for (let i = 0; i < dp.length; i++) {
          if (!dp[i]) continue;
          for (const v of options) {
            const j = i + v.w;
            if (j >= dp.length || (dp[j] && dp[j].length <= dp[i].length + 1))
              continue;
            const piece = place(a, v, l + i);
            if (
              upper &&
              next.units.some((v) => {
                const q = project(a, v);
                return (
                  q.attached &&
                  ["hob", "range"].includes(v.id) &&
                  q.p < l + j &&
                  q.p + q.width > l + i
                );
              })
            )
              continue;
            if (!K.issue(next, piece)) dp[j] = [...dp[i], piece];
          }
        }
        for (const piece of dp.filter(Boolean).at(-1)) add(piece);
      }
    }
    return next;
  }
  return { list, place, project, free, best, suggest };
})(typeof module === "undefined" ? Kitchen : require("./engine"));
if (typeof module !== "undefined") module.exports = Walls;
