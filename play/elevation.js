"use strict";
(() => {
  const W = Walls,
    svg = $("elevation"),
    dialog = $("wallEditor");
  let draft, walls, a, index, stack, moving;
  const count = Object.values(K.catalog)
    .filter((c) => c.group < 9)
    .reduce((n, c) => n + c.widths.length, 0);
  $("presetCount").textContent = count;
  function message(label, bad = false) {
    $("wallNote").textContent = t(label);
    $("wallNote").classList.toggle("error", bad);
  }
  function change(next, i) {
    if (!K.valid(next)) return message(errors.invalid, true);
    stack.push([draft, walls.indexOf(a), index]);
    if (stack.length > 60) stack.shift();
    const currentWall = walls.indexOf(a);
    draft = next;
    syncWalls(currentWall);
    index = i;
    draw();
  }
  function edit(u) {
    const pos = W.project(a, u).p;
    if (
      K.catalog[u.id].group === 3 &&
      !((a.left && pos === 0) || (a.right && pos + u.w === a.length))
    )
      return message(
        "ثبّت الركنة عند طرف داخلي للحائط|Place a corner at an inside end",
        true,
      );
    const issue = K.issue(draft, u, index);
    if (issue) {
      message(errors[issue], true);
      return;
    }
    const next = clone(draft);
    next.units[index] = u;
    change(next, index);
  }
  function syncWalls(n) {
    walls = W.list(draft);
    a = walls[n];
    $("wallPick").innerHTML = walls
      .map(
        (w, i) =>
          '<option value="' +
          i +
          '">' +
          t("حائط |Wall ") +
          (i + 1) +
          " · " +
          w.length +
          " cm</option>",
      )
      .join("");
  }
  $("editLength").onclick = () =>
    showSurvey(draft, walls.indexOf(a), (next) => change(next, index));
  $("facade").onclick = () => {
    draft = clone(state);
    stack = [];
    walls = W.list(draft);
    moving = null;
    const u = draft.units[selected];
    a = walls.find((w) => u && W.project(w, u).attached) || walls[0];
    index = u && W.project(a, u).attached ? selected : -1;
    syncWalls(walls.indexOf(a));
    $("kindWall").innerHTML = [9, 0, 1, 2, 3, 4, 5, 6, 8, 10]
      .map(
        (g) =>
          '<optgroup label="' +
          t(groups[g]) +
          '">' +
          Object.values(K.catalog)
            .filter((c) => c.group === g)
            .map(
              (c) => '<option value="' + c.id + '">' + nameOf(c) + "</option>",
            )
            .join("") +
          "</optgroup>",
      )
      .join("");
    dialog.showModal();
    draw();
  };
  $("exitWall").onclick = () => dialog.close();
  $("applyWall").onclick = () => {
    if (JSON.stringify(draft) !== JSON.stringify(state)) {
      layer = 0;
      if (!commit(draft, index)) return;
    }
    dialog.close();
  };
  function switchWall(n) {
    a = walls[n];
    index = -1;
    moving = null;
    draw();
  }
  $("wallPick").onchange = (e) => switchWall(+e.target.value);
  $("wallMap").onclick = (e) => {
    if (e.target.dataset.wall) switchWall(+e.target.dataset.wall);
  };
  $("undoWall").onclick = () => {
    if (stack.length) {
      let n;
      [draft, n, index] = stack.pop();
      syncWalls(n);
      draw();
    }
  };
  $("allWalls").onclick = () => {
    const next = W.complete(draft),
      n = next.units.length - draft.units.length;
    if (!n) return message("لا توجد إضافات مناسبة|No suitable additions");
    change(next, -1);
    const result = W.review(next);
    message(
      "أضفنا " +
        n +
        " قطع. الحوائط المستخدمة " +
        result.used +
        " / " +
        result.total +
        "|Added " +
        n +
        " pieces. Walls used " +
        result.used +
        " / " +
        result.total,
    );
  };
  $("autoWall").onclick = () => {
    const next = W.suggest(draft, a),
      n = next.units.length - draft.units.length;
    if (!n) return message(errors.full, true);
    change(next, -1);
    message(
      "تم اقتراح " +
        n +
        " قطع. راجعها قبل الاعتماد.|Added " +
        n +
        " suggested pieces. Review before applying.",
    );
  };
  function cornerAt(right) {
    if (right ? !a.right : !a.left) return;
    for (const width of [90, 85, 80]) {
      const piece = W.place(
        a,
        K.make("corner", 0, 0, 0, width),
        right ? a.length - width : 0,
      );
      if (width <= a.length && !K.issue(draft, piece)) return piece;
    }
  }
  for (const right of [true, false])
    $("corner" + (right ? "Right" : "Left")).onclick = () => {
      const piece = cornerAt(right);
      if (piece)
        change(
          { ...draft, units: [...draft.units, piece] },
          draft.units.length,
        );
    };
  $("addWall").onclick = () => {
    const u = fresh($("kindWall").value);
    const v = W.best(draft, a, u);
    if (!v || draft.units.length >= 150) return message(errors.full, true);
    change({ ...draft, units: [...draft.units, v] }, draft.units.length);
  };
  $("hingeWall").onclick = () =>
    edit({ ...draft.units[index], flip: !draft.units[index].flip });
  $("dropWall").onclick = () =>
    change({ ...draft, units: draft.units.filter((u, i) => i !== index) }, -1);
  $("wallForm").onsubmit = (e) => {
    e.preventDefault();
    const u = { ...draft.units[index] };
    const data = new FormData(e.target);
    for (const k of ["w", "h", "d", "z"]) if (data.has(k)) u[k] = +data.get(k);
    const p = +data.get("offset");
    if (p + u.w > a.length) return message(errors.outside, true);
    edit(W.place(a, u, p));
  };
  function label(x, y, str, size = 10, color = "#332c26") {
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-size="' +
      size +
      '" text-anchor="middle" fill="' +
      color +
      '" stroke="none">' +
      str +
      "</text>"
    );
  }
  function front(u, i, p) {
    const { w, h, z, id } = u,
      c = K.catalog[id],
      g = c.group;
    const ink = "#343937",
      glass = "#b7d6de",
      metal = "#bcc4c6";
    const y = draft.height - z - h;
    const fill =
      id === "window"
        ? glass
        : id === "door"
          ? "#c79a72"
          : g === 5
            ? metal
            : g === 9
              ? "#c6bdb1"
              : K.colors[u.color];
    let s = rect(0, 0, w, h, fill);
    if (K.point(u))
      s =
        circle(7, 0, 7, "#a62032") +
        label(7, 3, id[0].toUpperCase(), 8, "white");
    else if (id === "door")
      s += line(4, 2, 4, h) + circle(u.flip ? 9 : w - 9, h / 2, 2, ink);
    else if (id === "window")
      s += line(w / 2, 0, w / 2, h) + line(0, h * 0.55, w, h * 0.55);
    else if (g === 4) {
      const n = id === "four" ? 4 : id === "deep" ? 2 : 3;
      for (let j = 0; j < n; j++)
        s +=
          line(0, (h * j) / n, w, (h * j) / n) +
          rect(w * 0.28, (h * (j + 0.2)) / n, w * 0.44, 2, ink);
    } else if (g === 5) {
      if (id === "washer" || id === "dryer")
        s +=
          circle(w / 2, h * 0.56, Math.min(w, h) * 0.36, ink) +
          circle(w / 2, h * 0.56, Math.min(w, h) * 0.28, "#72848d");
      else if (c.art === "fridge")
        s += line(0, h * 0.68, w, h * 0.68) + rect(5, 30, 2, h * 0.27, ink);
      else if (id === "hood") s += rect(0, h - 6, w, 6, ink);
      else
        s +=
          rect(
            4,
            h * 0.24,
            w - 8,
            h * 0.53,
            id === "dishwasher" ? "#929e9f" : ink,
          ) + rect(4, h * 0.14, w - 8, 3, ink);
    } else if (g !== 9) {
      if (g === 2 || c.art === "pair" || w > 60) s += line(w / 2, 0, w / 2, h);
      if (id === "tower") s += rect(3, h * 0.3, w - 6, h * 0.27, ink);
      if (c.art === "glass") s += rect(4, 4, w - 8, h - 8, "#537680");
      if (!z && h <= 110)
        s += rect(0, 0, w, 4, "#fdf8ee") + rect(0, h - 6, w, 6, ink);
      s += rect(w * 0.3, z ? h - 8 : 8, w * 0.4, 2, "#c59959");
      if (c.art === "sink")
        s +=
          line(w * 0.45, 0, w * 0.45, -16) + line(w * 0.45, -16, w * 0.56, -16);
    }
    if (!K.point(u) && w > 24 && h > 24) {
      const size = Math.min(10, w / (nameOf(u).length * 0.61));
      s +=
        rect(1, h * 0.48 - 8, w - 2, 19, "#fffc") +
        label(w / 2, h * 0.48, nameOf(u), size) +
        label(w / 2, h * 0.48 + 9, w, 8);
    }
    if (index === i)
      s +=
        '<rect width="' +
        w +
        '" height="' +
        Math.max(h, 8) +
        '" stroke="#b51226" stroke-width="2.5" fill="none"/>';
    return (
      '<g data-piece="' +
      i +
      '" transform="translate(' +
      p +
      " " +
      y +
      ')" stroke="' +
      ink +
      '" stroke-width=".7">' +
      s +
      "</g>"
    );
  }
  function draw() {
    const H = draft.height,
      L = a.length;
    $("wallPick").value = walls.indexOf(a);
    $("cornerLeft").disabled = !cornerAt(false);
    $("cornerRight").disabled = !cornerAt(true);
    $("undoWall").disabled = !stack.length;
    const map = $("wallMap");
    map.setAttribute(
      "viewBox",
      [-20, -20, draft.w + 40, draft.d + 40].join(" "),
    );
    map.innerHTML =
      '<polygon points="' +
      draft.poly.join(" ") +
      '" fill="#efe9dc"/>' +
      draft.units
        .filter((u) => !K.point(u))
        .map((u) => {
          const b = K.box(u);
          return rect(b.x, b.y, b.w, b.d, "#858e8466");
        })
        .join("") +
      walls
        .map(
          (e, i) =>
            '<path data-wall="' +
            i +
            '" d="M' +
            e.x +
            " " +
            e.y +
            "L" +
            e.a +
            " " +
            e.b +
            '" stroke="' +
            (e === a ? "#b51226" : "#534f49") +
            '" stroke-width="12"/>',
        )
        .join("");
    svg.setAttribute("viewBox", [-20, -27, L + 40, H + 52].join(" "));
    let html =
      '<defs><pattern id="stripe" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#99795d"/></pattern></defs>' +
      rect(0, 0, L, H, "#efece4");
    for (let x = 0; x < L; x += 30)
      html +=
        '<path d="M' +
        x +
        " 0V" +
        H +
        '" stroke="#ddd7ce" stroke-dasharray="3 4"/>';
    html += label(L / 2, -9, L + " × " + H + " cm", 12);
    const parts = [];
    draft.units.forEach((u, i) => {
      const q = W.project(a, u),
        b = K.footprint(u);
      if (q.attached) parts.push({ u, i, p: q.p });
      else if (!K.point(u)) {
        const { p, width, gap } = W.project(a, u, true),
          l = Math.max(0, p),
          r = Math.min(L, p + width);
        if (gap < 60 && gap + (a.vertical ? b.w : b.d) > 0 && r > l)
          html += rect(l, H - u.h - u.z, r - l, u.h, "url(#stripe)");
      }
    });
    html += parts
      .sort((x, y) => Number(K.point(x.u)) - Number(K.point(y.u)))
      .map((v) => front(v.u, v.i, v.p))
      .join("");
    const corner = t("ركنة|Corner"),
      step = t("بروز|Return");
    svg.innerHTML =
      html +
      label(17, H + 16, a.left ? corner : step) +
      label(L - 17, H + 16, a.right ? corner : step);
    $("wallGaps").textContent =
      t("فراغات أرضية بعمق ٦٠ سم |Base gaps at 60 cm depth ") +
      (W.free(draft, a, 0, 90, 60)
        .map(([l, r]) => r - l + " cm")
        .join(" · ") || "0");
    $("wallGaps").textContent +=
      t(" • علوية بعمق ٣٥ سم | • Upper at 35 cm depth ") +
      (W.free(draft, a, 150, 70, 35)
        .map(([l, r]) => r - l + " cm")
        .join(" · ") || "0");
    const u = draft.units[index];
    $("wallForm").hidden = !u;
    if (!u) {
      message(
        "اختَر الحائط من القائمة أو المخطط الصغير|Choose a wall from the list or mini plan",
      );
      return;
    }
    const p = W.project(a, u).p;
    $("hingeWall").hidden = u.id !== "door";
    $("wallName").textContent = nameOf(u);
    $("wallFields").innerHTML =
      "<label>" +
      t("من يسار الواجهة|From left") +
      '<input type="number" name="offset" min="0" max="' +
      L +
      '" required value="' +
      p +
      '"></label>' +
      (K.point(u) ? ["z"] : ["w", "d", "h", "z"])
        .map((k) => field(k, u[k], k === "z" ? 0 : k === "h" ? 1 : 10))
        .join("");
    message(nameOf(u) + " · " + p + " cm|" + nameOf(u) + " · " + p + " cm");
  }
  const position = (e) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    ).x;
  svg.onpointerdown = (e) => {
    const hit = e.target.closest("[data-piece]");
    if (!hit || !e.isPrimary) return;
    index = +hit.dataset.piece;
    const u = draft.units[index];
    moving = { pid: e.pointerId, x: position(e), p: W.project(a, u).p };
    svg.setPointerCapture(e.pointerId);
    draw();
  };
  svg.onpointermove = (e) => {
    if (!moving || moving.pid !== e.pointerId) return;
    const u = draft.units[index],
      x = Math.round(moving.p + position(e) - moving.x);
    const p = Math.max(0, Math.min(a.length - u.w, x));
    moving.next = W.place(a, u, p);
    const why = K.issue(draft, moving.next, index);
    svg
      .querySelector('[data-piece="' + index + '"]')
      .setAttribute(
        "transform",
        "translate(" + p + " " + (draft.height - u.z - u.h) + ")",
      );
    message(why ? errors[why] : p + " cm|" + p + " cm", !!why);
  };
  svg.onpointerup = (e) => {
    if (!moving || moving.pid !== e.pointerId) return;
    const next = moving.next;
    moving = null;
    draw();
    if (next && JSON.stringify(next) !== JSON.stringify(draft.units[index]))
      edit(next);
  };
  svg.onpointercancel = () => {
    moving = null;
    draw();
  };
})();
