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
  function best(s, a, u, whole = false) {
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
    if (whole) {
      for (const [l, r] of free(s, a, u.z, u.h, u.d)) {
        if (r - l < u.w) continue;
        candidates.add(Math.round((l + r - u.w) / 2));
        for (const offset of [60, 90]) {
          if (l + offset + u.w <= r) {
            candidates.add(l + offset);
            candidates.add(r - offset - u.w);
          }
        }
      }
    }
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
      whole && !target && ["sink", "hob"].includes(u.id)
        ? Math.abs(p + u.w / 2 - a.length / 2)
        : u.id === "fridge"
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
      if (!K.issue(s, v) && (!whole || compatible(s, v))) return v;
    }
  }
  function suggest(s, a, whole = false) {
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
      if (whole || has(ids)) continue;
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
            if (
              !K.issue(next, piece) &&
              (!whole || upper || compatible(next, piece))
            )
              dp[j] = [...dp[i], piece];
          }
        }
        for (const piece of dp.filter(Boolean).at(-1)) add(piece);
      }
    }
    return next;
  }
  // Reserve a working aisle for new base units. Do not move existing pieces.
  function clearFront(s, u) {
    if (K.point(u) || K.opening(u) || u.z >= 110 || K.catalog[u.id].group === 9)
      return true;
    const b = K.box(u),
      r = u.r;
    const path = {
      x: b.x + [0, -90, 0, b.w][r],
      y: b.y + [b.d, 0, -90, 0][r],
      w: r % 2 ? 90 : b.w,
      d: r % 2 ? b.d : 90,
    };
    if (!K.inside(s.poly, path)) return false;
    return !s.units.some((v) => {
      if (v === u || K.point(v) || K.opening(v) || v.z >= 110) return false;
      const q = K.box(v);
      if (!(
        path.x < q.x + q.w &&
        path.x + path.w > q.x &&
        path.y < q.y + q.d &&
        path.y + path.d > q.y
      ))
        return false;
      // A perpendicular run may meet a corner, but never block an island aisle.
      return (
        [
          "hob",
          "range",
          "sink",
          "twinSink",
          "fridge",
          "washer",
          "dishwasher",
        ].includes(u.id) ||
        v.r % 2 === r % 2 ||
        [u, v].some((x) => ["island", "bar", "column"].includes(x.id))
      );
    });
  }
  function compatible(s, piece) {
    if (!clearFront(s, piece)) return false;
    return !s.units.some(
      (v) =>
        [
          "hob",
          "range",
          "sink",
          "twinSink",
          "fridge",
          "washer",
          "dishwasher",
          "island",
          "bar",
        ].includes(v.id) &&
        !clearFront({ ...s, units: [piece] }, v) &&
        clearFront({ ...s, units: [] }, v),
    );
  }
  const core = [["sink", "twinSink"], ["hob", "range"], ["fridge"], ["washer"]];
  function review(s) {
    const missing = core
      .filter((ids) => !s.units.some((v) => ids.includes(v.id)))
      .map((ids) => ids[0]);
    const narrow = s.units.some((u) => !clearFront(s, u));
    const walls = list(s);
    const used = walls.filter((a) =>
      s.units.some((u) => K.catalog[u.id].group < 9 && project(a, u).attached),
    ).length;
    const service = core.slice(0, 2).some(([id, alt], i) => {
      const v = s.units.find((u) => [id, alt].includes(u.id));
      if (!v) return false;
      const anchors = s.units.filter((u) =>
        (i ? ["gas", "vent"] : ["water", "drain"]).includes(u.id),
      );
      return (
        !anchors.length ||
        anchors.some(
          (u) =>
            !walls.some((a) => {
              const p = project(a, v),
                q = project(a, u);
              return (
                p.attached &&
                q.attached &&
                q.p + q.width / 2 >= p.p &&
                q.p + q.width / 2 <= p.p + p.width
              );
            }),
        )
      );
    });
    return { missing, narrow, used, total: walls.length, service };
  }
  function complete(s) {
    const walls = list(s),
      has = (plan, ids) => plan.units.some((u) => ids.includes(u.id));
    // Compare different appliance priorities before filling gaps with storage.
    function trial(order, reverse) {
      const plan = { ...s, units: s.units.slice() };
      let cost = 0;
      for (const i of order) {
        if (has(plan, core[i]) || plan.units.length >= 150) continue;
        const id = core[i][0],
          targets = [
            ["water", "drain"],
            ["gas", "vent"],
            [],
            ["water", "drain"],
          ][i];
        const markers = s.units.filter((u) => targets.includes(u.id));
        let choice,
          lowest = Infinity;
        for (const wall of walls) {
          const anchors = markers
            .map((u) => project(wall, u))
            .filter((q) => q.attached);
          if (markers.length && !anchors.length) continue;
          const windowHere = s.units.some(
            (u) => u.id === "window" && project(wall, u).attached,
          );
          for (const width of [[80, 60], [60], [75, 60], [60, 45]][i]) {
            if (!K.catalog[id].widths.includes(width)) continue;
            const v = best(plan, wall, K.make(id, 0, 0, 0, width), true);
            if (!v) continue;
            const p = project(wall, v),
              mid = p.p + width / 2;
            const crowd = plan.units.filter(
              (u) =>
                project(wall, u).attached &&
                u.z < 110 &&
                K.catalog[u.id].group < 9,
            ).length;
            const value =
              anchors.reduce(
                (acc, q) => acc + Math.abs(mid - q.p - q.width / 2) * 4,
                0,
              ) +
              crowd * 30 +
              (i === 0 && windowHere ? -90 : 0) -
              width * 0.4 -
              wall.length * 0.04 +
              (reverse ? -1 : 1) * walls.indexOf(wall) * 0.5;
            if (value < lowest) {
              lowest = value;
              choice = v;
            }
          }
        }
        if (choice) {
          plan.units.push(choice);
          cost += lowest;
        } else cost += i === 3 ? 2000 : 10000;
      }
      return { plan, cost };
    }
    let next = [
      trial([0, 1, 2, 3], false),
      trial([1, 0, 2, 3], true),
      trial([2, 0, 1, 3], true),
    ].sort((a, b) => a.cost - b.cost)[0].plan;
    for (const wall of walls) {
      if (!wall.right || wall.length < 90 || next.units.length >= 150) continue;
      const corner = place(
        wall,
        K.make("corner", 0, 0, 0, 90),
        wall.length - 90,
      );
      if (!K.issue(next, corner) && compatible(next, corner))
        next.units.push(corner);
    }
    for (const wall of walls) {
      if (next.units.length >= 150) break;
      next = suggest(next, wall, true);
    }
    return next;
  }
  return { list, place, project, free, best, suggest, complete, review };
})(typeof module === "undefined" ? Kitchen : require("./engine"));
if (typeof module !== "undefined") module.exports = Walls;
