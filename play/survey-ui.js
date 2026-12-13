"use strict";
function showSurvey(source, start, accept) {
  const modal = $("survey"),
    map = $("measureMap"),
    list = $("lengthList"),
    info = $("measureInfo"),
    balance = $("balance"),
    moves = $("moveList");
  const walls = Walls.list(source),
    original = walls.map((w) => w.length);
  let active = start,
    inputs = [],
    result;
  const text = (tag, label) => {
    const n = document.createElement(tag);
    n.textContent = label;
    return n;
  };
  const wallName = (i) => t("حائط |Wall ") + (i + 1);
  const val = (str) =>
    !/^[0-9٠-٩۰-۹]+$/.test(str.trim())
      ? NaN
      : Number(
          str
            .trim()
            .replace(/[٠-٩]/g, (n) => n.charCodeAt(0) - 1632)
            .replace(/[۰-۹]/g, (n) => n.charCodeAt(0) - 1776),
        );
  const values = () => inputs.map((n) => val(n.value));
  const hints = {
    input:
      "اكتب طول كل حائط بالسنتيمتر الصحيح من ١٠ إلى ١٢٠٠.|Use whole centimetres from 10 to 1200 for each wall.",
    limits:
      "العرض والعمق الإجماليان من ١٨٠ إلى ١٢٠٠ سم.|Overall width and depth must each be 180–1200 cm.",
    cross:
      "الأطوال بتخلّي الحوائط تتقاطع. راجع القياسات.|Walls would intersect. Check the lengths.",
  };
  function focus(i) {
    inputs[i].focus();
    inputs[i].select();
  }
  function paint(r) {
    const shape = r.poly || source.poly,
      open = r.error === "open";
    const end = open ? [shape[0][0] + r.x, shape[0][1] + r.y] : shape[0];
    const xs = shape.map((p) => p[0]).concat(end[0]),
      ys = shape.map((p) => p[1]).concat(end[1]);
    const x = Math.min(...xs),
      y = Math.min(...ys),
      w = Math.max(...xs) - x,
      d = Math.max(...ys) - y;
    const m = Math.max(w, d) / 22;
    map.setAttribute(
      "viewBox",
      [x - 2 * m, y - 2 * m, w + 4 * m, d + 4 * m].join(" "),
    );
    let html = "";
    if (!open)
      html += '<polygon points="' + shape.join(" ") + '" fill="#f6eee0"/>';
    if (r.plan)
      for (const u of r.plan.units) {
        const b = K.box(u);
        html += rect(
          b.x,
          b.y,
          b.w,
          b.d,
          K.opening(u) ? "#4e9bbc" : K.point(u) ? "#a64739" : "#808c8077",
        );
      }
    if (open)
      html +=
        '<path d="M' +
        end.join(" ") +
        "L" +
        shape[0].join(" ") +
        '" stroke="#c53635" stroke-width="' +
        m * 0.16 +
        '" stroke-dasharray="' +
        m * 0.5 +
        '" fill="none"/>';
    for (const i of shape.keys()) {
      const p = shape[i],
        q = shape[i + 1] || end;
      const color = i === active ? "#b51226" : "#393b34";
      const cx = (p[0] + q[0]) / 2,
        cy = (p[1] + q[1]) / 2;
      html +=
        '<g data-edge="' +
        i +
        '"><path d="M' +
        p.join(" ") +
        "L" +
        q.join(" ") +
        '" stroke="' +
        color +
        '" stroke-width="' +
        m * 0.28 +
        '"/><circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="' +
        m * 0.82 +
        '" fill="' +
        color +
        '"/><text x="' +
        cx +
        '" y="' +
        (cy + m * 0.36) +
        '" text-anchor="middle" fill="white" font-size="' +
        m +
        '">' +
        (i + 1) +
        "</text></g>";
    }
    map.innerHTML = html;
  }
  function update() {
    const lengths = values();
    result = Survey.resize(source, lengths);
    const r = result;
    inputs.forEach((el, i) => {
      el.parentNode.classList.toggle("changed", lengths[i] !== original[i]);
      el.parentNode.classList.toggle("selectedEdge", i === active);
    });
    paint(r);
    balance.replaceChildren();
    moves.hidden = true;
    $("applyMeasure").disabled =
      !!r.error || lengths.every((n, i) => n === original[i]);
    info.classList.toggle("error", !!r.error);
    if (r.error === "open") {
      const msg = [];
      if (r.x) msg.push(t("أفقي |horizontal ") + Math.abs(r.x) + " cm");
      if (r.y) msg.push(t("رأسي |vertical ") + Math.abs(r.y) + " cm");
      info.textContent =
        t("فرق الإغلاق |Closure gap ") +
        msg.join(" · ") +
        t(
          ". راجع الأطوال أو اختَر تصحيحًا.|. Check dimensions or choose a correction.",
        );
      for (const fix of r.fixes.sort(
        (a, b) => Number(a.i === active) - Number(b.i === active),
      )) {
        const btn = text("button", wallName(fix.i) + " ← " + fix.next + " cm");
        btn.dataset.balance = fix.i;
        btn.onclick = () => {
          inputs[fix.i].value = fix.next;
          active = fix.i;
          update();
        };
        balance.append(btn);
      }
      return;
    }
    if (hints[r.error]) {
      info.textContent = t(hints[r.error]);
      return;
    }
    if (r.error === "blocked") {
      const problems = [
        ...new Set(r.blocked.map((v) => nameOf(v) + " · " + t(errors[v.why]))),
      ];
      info.textContent =
        t("حرّك القطع المتعارضة أولًا. |Move conflicting items first. ") +
        problems.slice(0, 3).join(" / ");
      const empty = text(
        "button",
        t("بدء رسم فارغ بهذه الأطوال|Start empty with these lengths"),
      );
      empty.id = "emptyMeasured";
      empty.onclick = () => {
        if (
          !confirm(
            t(
              "سيُستبدل محتوى الرسم الحالي بغرفة فارغة بهذه الأطوال، بما فيه الفتحات والخدمات. يمكن التراجع. النسخ المسماة محفوظة.|Replace this layout including openings and services with an empty room of these lengths? You can undo. Named copies stay saved.",
            ),
          )
        )
          return;
        finish({ ...r.plan, units: [] });
      };
      balance.append(empty);
    } else
      info.textContent =
        r.w + " × " + r.d + " cm · " + t("الرسم مغلق|Closed outline");
    if (r.moved.length) {
      moves.hidden = false;
      moves.querySelector("summary").textContent =
        t("قطع هيتغيّر مكانها |Items that move ") + r.moved.length;
      moves.querySelector("div").replaceChildren(
        ...r.moved.map(({ id, from, to }) => {
          const row = text("p", nameOf({ id }) + " ");
          const coords = text(
            "bdi",
            "(" +
              from.x +
              ", " +
              from.y +
              ") → (" +
              to.x +
              ", " +
              to.y +
              ") cm",
          );
          coords.dir = "ltr";
          row.append(coords);
          return row;
        }),
      );
    }
  }
  function finish(next) {
    if (!K.valid(next)) return;
    modal.close();
    accept(next);
  }
  list.replaceChildren();
  moves.open = false;
  $("measureHelp").textContent = t(
    walls.length === 4
      ? "اكتب الطول بالسنتيمتر. في المستطيل بيتغيّر الحائط المقابل تلقائيًا. مقاسات القطع ثابتة.|Enter centimetres. Opposite walls match automatically in rectangles. Unit sizes stay fixed."
      : "كل رقم على الرسم يقابل حائطًا. أدخل الأطوال بالسنتيمتر حتى يقفل الشكل بزوايا قائمة. مقاسات القطع ثابتة.|Match each numbered wall. Enter centimetres until the right-angled outline closes. Unit sizes stay fixed.",
  );
  walls.forEach((wall, i) => {
    const label = text("label", ""),
      title = text("span", wallName(i)),
      input = document.createElement("input");
    title.dir = en ? "ltr" : "rtl";
    input.type = "text";
    input.inputMode = "numeric";
    input.maxLength = 4;
    input.value = wall.length;
    input.dataset.length = i;
    input.setAttribute("aria-label", wallName(i) + " cm");
    label.append(title, input, text("small", wall.length + " cm"));
    list.append(label);
    inputs.push(input);
    input.onfocus = () => {
      active = i;
      update();
    };
    input.oninput = () => {
      active = i;
      if (walls.length === 4) inputs[(i + 2) % 4].value = input.value;
      update();
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        focus((i + 1) % inputs.length);
      }
    };
  });
  map.onclick = (e) => {
    const edge = e.target.closest("[data-edge]");
    if (edge) focus(+edge.dataset.edge);
  };
  $("restoreMeasure").onclick = () => {
    inputs.forEach((n, i) => (n.value = original[i]));
    update();
  };
  $("exitMeasure").onclick = () => modal.close();
  $("applyMeasure").onclick = () => {
    if (!result.error) finish(result.plan);
  };
  update();
  modal.showModal();
  modal.scrollTop = 0;
  focus(active);
}
$("lengths").onclick = () =>
  showSurvey(state, 0, (next) => {
    layer = 0;
    commit(next);
  });
