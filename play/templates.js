"use strict";
const Models = ((K) => {
  // Each family describes connected runs, not a static illustration.
  const types = [
    ["l", "حرف L|L kitchen", 440, 340, "R"],
    ["u", "حرف U|U kitchen", 440, 340, "LR"],
    ["g", "حرف G|G kitchen", 480, 370, "LRG"],
    ["line", "حائط واحد|Single wall", 400, 280, ""],
    ["compact", "مطبخ صغير|Compact kitchenette", 280, 220, ""],
    ["parallel", "متوازي|Galley", 390, 255, "B"],
    ["peninsula", "شبه جزيرة|Peninsula", 440, 350, "RP"],
    ["island", "حرف L بجزيرة|L + island", 520, 390, "RI"],
    ["straightIsland", "مستقيم بجزيرة|Single wall + island", 440, 365, "I"],
    ["uIsland", "حرف U بجزيرة|U + island", 570, 400, "LRI"],
    ["galleyIsland", "متوازي بجزيرة|Galley + island", 480, 450, "BI"],
    ["double", "جزيرتان|Twin islands", 710, 405, "II"],
    ["tee", "جزيرة حرف T|T island", 520, 490, "T"],
    ["doubleL", "ركنتان متقابلتان|Double L", 510, 410, "RD"],
    ["open", "بار إفطار|Breakfast bar", 450, 350, "A"],
    ["tallRun", "حائط تخزين وأفران|Pantry and oven wall", 460, 320, "S"],
    ["utility", "مطبخ وركن غسيل|Kitchen + laundry", 450, 360, "RW"],
    ["empty", "غرفة فارغة|Empty room", 440, 340, ""],
  ].map(([id, label, w, d, flags]) => ({ id, label, w, d, flags }));
  const variants = [
    "علوي وسفلي|Base + wall",
    "سفلي مع الأجهزة|Base + appliances",
    "علوي فقط|Wall only",
    "أرفف مفتوحة وسفلي|Shelves + base",
    "علوي مزدوج وسفلي|Stacked wall + base",
  ];
  function build(id, { turn = 0, mirror = false, mode = 0, room = null } = {}) {
    const type = types.find((x) => x.id === id);
    if (!type) throw Error("Unknown layout");
    if (room && room.poly.length !== 4) return { error: "shape" };
    const W = room?.w ?? (turn % 2 ? type.d : type.w),
      D = room?.d ?? (turn % 2 ? type.w : type.d);
    const w = turn % 2 ? D : W,
      d = turn % 2 ? W : D;
    const s = room
      ? { ...room, units: room.units.filter((u) => K.catalog[u.id].group >= 9) }
      : { ...K.room("empty"), w: W, d: D, poly: K.rectangle(W, D) };
    if (id === "empty") return { plan: s };
    const f = type.flags,
      L = f.includes("L"),
      R = f.includes("R"),
      full = f.includes("G"),
      pen = f.includes("P");
    const units = [];
    let invalid = false;
    const add = (id, x, y, r, width, color = 0, z, h, depth) => {
      const u = K.make(id, x, y, r, width, color);
      if (z != null) u.z = z;
      if (h != null) u.h = h;
      if (depth != null) u.d = depth;
      units.push(u);
      return u;
    };
    function run(r, p, length, options = {}) {
      if (length < 15) {
        invalid = true;
        return;
      }
      const n = Math.ceil(length / 90);
      let used = 0;
      for (let i = 0; i < n; i++) {
        const size = Math.round((length * (i + 1)) / n) - used;
        const kind =
          options.first && i === 0
            ? options.first
            : size < 30
              ? "spice"
              : size < 60
                ? "base"
                : i % 3 === 1
                  ? "drawers"
                  : "pair";
        const pos = p + used,
          depth = K.catalog[kind].depth;
        const x = [pos, w - depth, pos, 0][r],
          y = [0, pos, d - depth, pos][r];
        add(kind, x, y, r, size, options.color ?? (i % 3 === 2 ? 1 : 0));
        used += size;
      }
    }
    const start = L ? 90 : 0,
      end = w - (R ? 90 : 0),
      span = end - start;
    const fridge = L ? 0 : 60;
    const side = R && !pen && !f.includes("W") && span - fridge < 200;
    if (
      span < fridge + (side ? 90 : 200) ||
      d < 180 ||
      ((L || R) && d < 235) ||
      (f.includes("B") && d < 210)
    )
      return { error: "small" };
    if (L) add("corner", 0, 0, 0, 90);
    if (R) add("corner", w - 90, 0, 0, 90);
    if (!L) add("fridge", 0, 0, 0, 60, 3);
    const available = span - fridge;
    const sink = available >= 240 ? 80 : 60;
    function sideRun(length) {
      if (!side)
        return run(1, 90, length, { first: full ? undefined : "coffee" });
      if (length < 110) {
        invalid = true;
        return;
      }
      const gap = Math.floor((length - 60) / 2);
      run(1, 90, gap);
      add("hob", w - 60, 90 + gap, 1, 60, 3);
      run(1, 150 + gap, length - gap - 60);
    }
    if (side) {
      const gap = Math.floor((available - sink) / 2);
      run(0, start + fridge, gap);
      add("sink", start + fridge + gap, 0, 0, sink);
      run(0, start + fridge + gap + sink, available - gap - sink);
    } else {
      const mid = Math.min(
        90,
        Math.max(45, Math.floor((available - sink - 60) * 0.44)),
      );
      const margin = available - sink - 60 - mid;
      const left = margin >= 30 ? Math.floor(margin / 2) : 0;
      let cursor = start + fridge;
      if (left) {
        run(0, cursor, left);
        cursor += left;
      }
      add("sink", cursor, 0, 0, sink);
      cursor += sink;
      run(0, cursor, mid, { first: "drawers" });
      cursor += mid;
      add("hob", cursor, 0, 0, 60, 3);
      cursor += 60;
      run(0, cursor, end - cursor);
    }
    if (L) {
      add("fridge", 0, 90, 3, 60, 3);
      run(3, 150, d - 150, { first: "pantry" });
    }
    if (R) {
      if (full || pen) {
        if (d < 290 || w < (full ? 300 : 360)) return { error: "small" };
        const edge = full ? d : d - 95;
        sideRun(edge - 180);
        add("corner", w - 90, edge - 90, 1, 90);
        const length = Math.min(220, w - 255);
        if (full)
          run(2, w - 90 - length, length, { first: "coffee", color: 1 });
        else add("bar", w - 90 - length, edge - 60, 2, length, 1, 0, 90, 60);
      } else if (f.includes("W")) {
        if (d < 270) return { error: "small" };
        add("washer", w - 60, 90, 1, 60, 3);
        add("dryer", w - 60, 150, 1, 60, 3);
        run(1, 210, d - 210, { first: "utility" });
      } else sideRun(d - 90);
    }
    if (f.includes("B")) run(2, 0, w, { first: "tower", color: 1 });
    if (f.includes("S")) {
      if (d < 225) return { error: "small" };
      const n = Math.min(7, Math.floor(w / 60)),
        offset = Math.floor((w - n * 60) / 2);
      for (let i = 0; i < n; i++)
        add(
          i === 1 ? "tower" : i === n - 1 ? "display" : "tall",
          offset + 60 * i,
          d - (i === n - 1 ? 40 : 60),
          2,
          60,
          1,
        );
    }
    if (f.includes("D")) {
      if (d < 335 || w < 390) return { error: "small" };
      add("corner", 0, d - 90, 2, 90);
      run(3, 165, d - 255);
      run(2, 90, w - 255, { first: "tower" });
    }
    if (f.includes("I") || f.includes("A") || f.includes("T")) {
      const count = f === "II" ? 2 : 1,
        bar = f === "A",
        tee = f === "T";
      const x0 = L ? 160 : 90,
        x1 = w - (R ? 160 : 90),
        y0 = 155,
        y1 = d - (f.includes("B") ? 155 : 90);
      const depth = tee ? 200 : bar ? 45 : 85;
      const width = Math.min(
        tee ? 220 : 180,
        Math.floor((x1 - x0 - (count - 1) * 100) / count),
      );
      if (width < (tee ? 180 : 120) || y1 - y0 < depth)
        return { error: "small" };
      for (let i = 0; i < count; i++) {
        const x =
          x0 +
          Math.floor((x1 - x0 - width * count - 100 * (count - 1)) / 2) +
          i * (width + 100);
        const y = y0 + Math.floor((y1 - y0 - depth) / 2);
        add(bar ? "bar" : "island", x, y, 0, width, 1);
        if (tee)
          add(
            "bar",
            x + Math.floor(width / 2) - 30,
            y + 85,
            1,
            115,
            1,
            0,
            90,
            60,
          );
      }
    }
    if (invalid) return { error: "small" };
    const uppers = [];
    for (const u of units) {
      const b = K.box(u),
        r = u.r;
      if (u.id === "island" || u.id === "bar" || u.h > 110) continue;
      if (u.id === "corner" && pen && u.y > 0) continue;
      const hood = u.id === "hob";
      const kind = hood
        ? "hood"
        : u.id === "corner"
          ? "highcorner"
          : mode === 3
            ? "shelf"
            : u.w > 60
              ? "doubleWall"
              : u.id === "drawers"
                ? "glass"
                : "wall";
      const width = kind === "highcorner" ? 60 : u.w;
      const depth = K.catalog[kind].depth;
      let x = r === 1 ? u.x + b.w - depth : u.x,
        y = r === 2 ? u.y + b.d - depth : u.y;
      if (kind === "highcorner") {
        if (u.x + b.w === w) x = w - 60;
        if (u.y + b.d === d) y = d - 60;
      }
      const v = K.make(kind, x, y, r, width, hood ? 3 : 2);
      if (!hood && u.w < 30 && kind !== "highcorner") continue;
      uppers.push(v);
      if (mode === 4 && !hood)
        uppers.push({
          ...v,
          id: kind === "highcorner" ? kind : "lift",
          z: 220,
          h: 40,
          color: 1,
        });
    }
    let skipped = 0;
    for (const u of [
      ...(mode === 2 ? [] : units),
      ...(mode === 1 ? [] : uppers),
    ]) {
      const v = { ...u };
      if (mode === 1 && u.h > 110 && u.id !== "fridge") {
        v.id = "pair";
        v.h = 90;
      }
      if (mirror) {
        v.x = w - u.x - K.box(u).w;
        v.r = (4 - u.r) % 4;
      }
      let height = d,
        length = w;
      for (let i = 0; i < turn; i++) {
        const b = K.box(v);
        v.x = height - b.y - b.d;
        v.y = b.x;
        v.r = (v.r + 1) % 4;
        [height, length] = [length, height];
      }
      const issue = K.issue(s, v);
      if (issue) {
        if (
          room &&
          u.z > 0 &&
          u.id !== "hood" &&
          issue === "collision" &&
          K.issue(
            { ...s, units: s.units.filter((a) => a.id !== "window") },
            v,
          ) === ""
        ) {
          skipped++;
          continue;
        }
        return { error: issue === "height" ? "height" : "conflict", unit: v };
      }
      if (
        v.id === "hob" &&
        s.units.some(
          (a) =>
            a.id === "window" &&
            a.r === v.r &&
            (v.r % 2
              ? Math.max(a.y, v.y) < Math.min(a.y + a.w, v.y + v.w)
              : Math.max(a.x, v.x) < Math.min(a.x + a.w, v.x + v.w)),
        )
      )
        return { error: "window" };
      s.units.push(v);
    }
    return K.valid(s) ? { plan: s, skipped } : { error: "small" };
  }
  return { types, build, variants };
})(typeof module === "undefined" ? Kitchen : require("./engine"));
if (typeof module !== "undefined") module.exports = Models;
