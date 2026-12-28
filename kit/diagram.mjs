// One figure that carries several facts, one after another. The marks stay the same marks: they move, they are never replaced.
//
//   const fig = diagram({
//     width: 343, height: 420, colours: { rye: "#7a4a2b", white: "#c99a4b" },
//     marks: [{ id: "rye", name: "Rye", amounts: { baked: { value: 48, say: "48", fact: "f3" }, left: { … } } }, …],
//     views: [{ form: "bars", by: "baked" }, { form: "units", by: "baked" }, { form: "change", by: "baked", to: "left" }],
//   });
//   fig.svg(0)   the first view, finished.   fig.svg(0.5)   half way to the second.   fig.table()   the same facts as a table.
//   const draw = mount(element, options)   then   draw(at, { still })   from the page's own scroll. No loop, no listener here.
//
// Forms: bars    lengths from zero             units   one square for each, to be counted
//        whole   parts of one band             change  before and after, on the scale of the bars
//        spots   places on a line              flow    what goes in, what is lost, what comes out
// It refuses an amount without a fact id, a length that does not start at zero, parts that are more than their whole, and a
// line that starts elsewhere without a sentence that says why. That sentence stands in the picture.
// A number never counts up: on its way it would show amounts that nobody has measured. It fades, and the true one comes.
import { clamp, mix, smooth, smoother } from "./motion.mjs";

const safe = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const r1 = (v) => Math.round(v * 10) / 10;
const UNSEEN = "position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";

// Widths of words: measured in a browser. Without one they are estimated from groups of letters, a little too wide.
const NARROW = /[iljtfrI.,:;'’|!()\s-]/;
const WIDE = /[mwMWÆŒ—%@]/;
const letter = (c) => (NARROW.test(c) ? 0.31 : WIDE.test(c) ? 0.88 : c !== c.toLowerCase() ? 0.7 : 0.57);
export function ruler(family = "system-ui, sans-serif") {
  const g = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  return (text, size, bold = false) => {
    if (!g) return [...String(text)].reduce((sum, c) => sum + letter(c), 0) * size * (bold ? 1.06 : 1);
    g.font = `${bold ? 700 : 400} ${size}px ${family}`;
    return g.measureText(text).width;
  };
}

export function diagram({
  marks,
  views,
  width = 343,
  height = 420,
  colours = {}, // one colour for a mark, the same in every view
  ink = "#1d2327",
  family = "system-ui, sans-serif",
  ground = null, // colour behind the figure. Given, words keep a rim of it and stay readable while marks pass under them
  type = 15, // size of the words. Not below 14 on a phone
  bar = null, // height of a bar. Without it the bars fill the height of the figure
  measure = ruler(family),
  skin = null, // (cell, mark, colour) => svg text, to draw the marks with a pen of your own
} = {}) {
  const W = width - 4, // room for a line at the edge
    big = type + 1,
    line = Math.ceil(type * 1.35),
    index = new Map(marks.map((m, i) => [m.id, i]));
  if (index.size !== marks.length) throw new Error("two marks have the same id");
  const amount = (m, key) => {
    const a = m.amounts?.[key];
    if (!a) return null;
    if (!a.fact) throw new Error(`${m.id}: "${key}" has no fact id`);
    if (!Number.isFinite(a.value) || a.value < 0) throw new Error(`${m.id}: "${key}" is not an amount`);
    return { ...a, say: a.say ?? String(a.value) };
  };
  const paint = (id) => colours[id] ?? ink;
  const having = (view) => {
    const list = marks.filter((m) => amount(m, view.by));
    if (!list.length) throw new Error(`no mark has "${view.by}"`);
    return view.sort ? [...list].sort((a, b) => amount(b, view.by).value - amount(a, view.by).value) : list;
  };
  // Views of the same amount share one scale, so a length keeps its meaning when the view changes.
  const alike = (view) => views.filter((v) => v.by === view.by && ["bars", "change", "flow"].includes(v.form));
  const scale = (view) => {
    const all = alike(view)
        .flatMap((v) => having(v).flatMap((m) => [v.by, v.to].filter(Boolean).map((k) => amount(m, k))))
        .filter(Boolean),
      most = Math.max(...alike(view).map((v) => v.max ?? 0), ...all.map((a) => a.value)),
      two = alike(view).some((v) => v.form === "change") ? 2 : 1,
      room = two * Math.max(...all.map((a) => measure(a.say, big, true))) + (two > 1 ? 36 : 10);
    return (W - room) / (most || 1);
  };
  // Rows of a word and a bar under it, spread over the height.
  const spread = (n) => {
    const thick = bar ?? clamp(height / n - line - 24, 18, 56);
    return { thick, step: Math.min(height / n, line + thick + 30) };
  };
  const ones = views.filter((v) => v.form === "units");
  const count = new Map(
    marks.map((m) => [m.id, Math.max(1, ...ones.map((v) => Math.ceil((amount(m, v.by)?.value ?? 0) / (v.one ?? 1) - 1e-9)))]),
  );
  if ([...count.values()].reduce((a, b) => a + b, 0) > 500) throw new Error("more than 500 squares: raise `one`");

  // A length made of the mark's own squares, close together: it looks like one bar and can come apart later.
  const cell = (x, y, w, h, r = 0, a = 1) => ({ x, y, w, h, r, a });
  const along = (id, x, y, w, h) => {
    const n = count.get(id),
      one = w / n;
    return Array.from({ length: n }, (_, i) => cell(x + one * i, y, one + (i < n - 1 ? Math.min(1.2, one) : 0), h));
  };
  const word = (id, kind, text, x, y, more = {}) => {
    const size = kind === "value" ? big : kind === "why" ? type - 1 : type;
    return { id, kind, text, x, y, size, w: measure(text, size, kind === "value"), ...more };
  };
  const wrap = (text, size) => {
    const rows = [];
    for (const w of text.split(" ")) {
      const longer = `${rows.at(-1) ?? ""} ${w}`.trim();
      if (rows.length && measure(longer, size) <= W) rows[rows.length - 1] = longer;
      else rows.push(w);
    }
    return rows;
  };
  // Words under marks that stand on one line, each with a thin line up to its mark. No word touches another word, or the line
  // of another mark. All places are tried, in as few rows as possible; if none is left, each word gets a row of its own.
  const rows = (items, top) => {
    const under = (a, b) => b.row > a.row && b.at > a.x - 5 && b.at < a.x + a.w + 5;
    const free = (a, b) => (a.row !== b.row || a.x + a.w + 12 < b.x || b.x + b.w + 12 < a.x) && !under(a, b) && !under(b, a);
    const spot = (item, row, side) => {
      const w = Math.max(...item.words.map((k) => k.w));
      return { ...item, row, side, w, x: clamp(item.at + [-w / 2, 6, -w - 6][side], 0, W - w) };
    };
    const place = (done, deep) => {
      if (done.length === items.length) return done;
      for (let k = 0; k < deep * 3 && left-- > 0; k++) {
        const me = spot(items[done.length], Math.floor(k / 3), k % 3);
        const all = done.every((o) => free(o, me)) && place([...done, me], deep);
        if (all) return all;
      }
      return null;
    };
    let [set, left] = [null, 6000]; // tries for each number of rows, so that a phone never waits
    for (let deep = 1; !set && deep <= items.length; deep++, left = 6000) set = place([], deep);
    return (set ?? items.map((item, i) => spot(item, i, 0))).map((s) => {
      const y = top + s.row * (line * s.words.length + 14);
      return { at: s.at, end: s.side ? y + 2 : y - type - 2, words: s.words.map((k, i) => ({ ...k, x: s.x, y: y + i * line })) };
    });
  };

  const forms = {
    // With `to`, the length is what is left and the old one stays behind it as a ghost.
    bars(view) {
      const list = having(view),
        k = scale(view),
        { thick, step } = spread(list.length),
        now = (m) => amount(m, view.to ?? view.by);
      const words = list.flatMap((m, i) => {
        const [a, b] = [amount(m, view.by), now(m)];
        if (!b) throw new Error(`${m.id}: no "${view.to}" to compare with`);
        const end = word(m.id, "value", b.say, Math.max(a.value, b.value) * k + 8, i * step + line + thick / 2 + big * 0.36, {
            fact: b.fact,
          }),
          name = word(m.id, "name", m.name, 0, i * step + type);
        if (!view.to) return [name, end];
        const start = word(m.id, "before", `${a.say} →`, end.x, end.y, { fact: a.fact });
        end.x += start.w + 6;
        return [name, start, end];
      });
      return {
        words,
        cells: list.map((m, i) => [m.id, along(m.id, 0, i * step + line, now(m).value * k, thick)]),
        ghosts: view.to ? list.map((m, i) => [m.id, { x: 0, y: i * step + line, w: amount(m, view.by).value * k, h: thick }]) : [],
        rules: list.map((_, i) => [0, i * step + line - 3, 0, i * step + line + thick + 3]),
      };
    },
    change(view) {
      if (!view.to) throw new Error("change: say what became of it, with `to`");
      return forms.bars(view);
    },
    units(view) {
      const list = having(view),
        one = view.one ?? 1,
        used = (m) => Math.ceil(amount(m, view.by).value / one - 1e-9);
      let s = 26,
        across = 1;
      const tall = () => list.reduce((sum, m) => sum + line + 14 + Math.ceil(used(m) / across) * s, 0);
      do across = Math.floor(W / --s);
      while (s > 5 && tall() > height);
      let y = 0;
      const out = { cells: [], words: [], rules: [] };
      for (const m of list) {
        const a = amount(m, view.by),
          n = used(m),
          top = y + line + 2;
        out.words.push(
          word(m.id, "name", m.name, 0, y + type),
          word(m.id, "value", a.say, measure(m.name, type) + 10, y + type, { fact: a.fact }),
        );
        const last = a.value / one - (n - 1); // the last square is cut when the amount is not even
        const square = (i, seen) =>
          cell((i % across) * s, top + Math.floor(i / across) * s, (s - 3) * (i === n - 1 ? last : 1), s - 3, Math.min(3, s * 0.18), seen);
        out.cells.push([m.id, Array.from({ length: count.get(m.id) }, (_, i) => (i < n ? square(i, 1) : square(n - 1, 0)))]);
        y = top + Math.ceil(n / across) * s + 12;
      }
      return out;
    },
    whole(view) {
      const list = having(view),
        sum = list.reduce((t, m) => t + amount(m, view.by).value, 0),
        all = view.of ? amount({ id: "whole", amounts: { of: view.of } }, "of") : null;
      if (all && sum > all.value * 1.0001) throw new Error(`the parts of "${view.by}" are more than the whole`);
      const k = W / (all?.value ?? sum),
        h = bar ? bar * 2.4 : clamp(height * 0.3, 48, 150),
        top = all ? line + 4 : 0;
      let x = 0;
      const parts = list.map((m) => {
        const w = amount(m, view.by).value * k,
          from = x;
        x += w;
        return { m, from, w };
      });
      const set = rows(
        parts.map(({ m, from, w }) => {
          const a = amount(m, view.by);
          return {
            id: m.id,
            at: from + w / 2,
            words: [word(m.id, "name", m.name, 0, 0), word(m.id, "value", a.say, 0, 0, { fact: a.fact })],
          };
        }),
        top + h + 18 + type,
      );
      return {
        cells: parts.map(({ m, from, w }) => [m.id, along(m.id, from, top, w && Math.max(0.5, w - 2), h)]),
        words: [...set.flatMap((s) => s.words), ...(all ? [word("", "value", all.say, 0, type, { fact: all.fact })] : [])],
        rules: [...set.map((s) => [s.at, top + h + 3, s.at, s.end]), ...(all ? [[0, top + h, W, top + h]] : [])],
      };
    },
    spots(view) {
      const list = having(view),
        values = list.map((m) => amount(m, view.by).value),
        from = view.from ?? 0,
        most = view.max ?? Math.max(...values),
        r = clamp(W / 28, 10, 16),
        place = (v) => r + ((v - from) / (most - from || 1)) * (W - 2 * r);
      const high = [];
      const set = list.map((m, i) => {
        const x = place(values[i]),
          level = high.filter((h) => Math.abs(h - x) < 2 * r + 1).length; // same place: one stands on the other
        high.push(x);
        return { m, x, level };
      });
      const base = 3 * r + 2 * r * Math.max(...set.map((s) => s.level));
      const laid = rows(
        set.map(({ m, x }) => {
          const a = amount(m, view.by);
          return { id: m.id, at: x, words: [word(m.id, "name", m.name, 0, 0), word(m.id, "value", a.say, 0, 0, { fact: a.fact })] };
        }),
        base + 24 + type,
      );
      const low = Math.max(...laid.flatMap((s) => s.words.map((k) => k.y))) + line + 12;
      return {
        cells: set.map(({ m, x, level }) => [
          m.id,
          along(m.id, x - r, base - 2 * r - level * (2 * r + 1), 2 * r, 2 * r).map((c) => ({ ...c, x: x - r, w: 2 * r, r })),
        ]),
        words: [
          ...laid.flatMap((s) => s.words),
          ...(from ? wrap(view.why, type - 1).map((t, i) => word("", "why", t, 0, low + i * line)) : []),
        ],
        rules: [[0, base + 1, W, base + 1], ...laid.map((s) => [s.at, base + 4, s.at, s.end])],
      };
    },
    flow(view) {
      const list = having(view),
        k = scale(view),
        thick = bar ?? clamp(height / list.length / 3, 18, 44),
        step = Math.min((height - thick - line) / Math.max(1, list.length - 1), thick * 4),
        w = (m) => amount(m, view.by).value * k;
      return {
        cells: list.map((m, i) => [m.id, along(m.id, (W - w(m)) / 2, i * step + line, w(m), thick)]),
        words: list.flatMap((m, i) => {
          const a = amount(m, view.by),
            [n, v] = [word(m.id, "name", m.name, 0, i * step + type), word(m.id, "value", a.say, 0, i * step + type, { fact: a.fact })];
          n.x = (W - n.w - v.w - 8) / 2;
          v.x = n.x + n.w + 8;
          return [n, v];
        }),
        rules: [],
        bands: list.slice(1).map((m, i) => {
          const [p, q, y] = [w(list[i]) / 2, w(m) / 2, i * step + line + thick];
          return {
            id: list[i].id,
            d: `M${r1(W / 2 - p)} ${y}L${r1(W / 2 + p)} ${y}L${r1(W / 2 + q)} ${r1(y + step - thick)}L${r1(W / 2 - q)} ${r1(y + step - thick)}Z`,
          };
        }),
      };
    },
  };

  let tall = height; // more, when the words need it
  const laid = views.map((view, i) => {
    if (!forms[view.form]) throw new Error(`view ${i}: there is no form "${view.form}"`);
    if (view.from && view.form !== "spots") throw new Error(`view ${i}: lengths start at zero. Use "spots" for a part of a scale`);
    if (view.from && !view.why) throw new Error(`view ${i}: the scale starts at ${view.from}. Say why, in words the reader sees`);
    const l = forms[view.form](view);
    // A low figure stands a little above the middle of its height, instead of hanging from the top.
    const low = Math.max(...l.cells.flatMap(([, c]) => c.map((o) => o.y + o.h)), ...l.words.map((w) => w.y)),
      drop = ["whole", "spots"].includes(view.form) ? Math.max(0, (height - low) * 0.4) : 0;
    tall = Math.max(tall, Math.ceil(low + drop + 8));
    for (const o of [...l.cells.flatMap(([, c]) => c), ...l.words]) o.y += drop;
    for (const o of l.rules) for (const k of [1, 3]) o[k] += drop;
    return { ...l, cells: new Map(l.cells), ghosts: new Map(l.ghosts ?? []), focus: view.focus };
  });

  // Everything that is seen at x: 0 is the first view, 1 the second. Whole numbers are finished pictures.
  function at(x) {
    const i = clamp(Math.floor(x), 0, Math.max(0, laid.length - 2)),
      t = clamp(x - i),
      [a, b] = [laid[i], laid[Math.min(i + 1, laid.length - 1)]];
    const turn = (id, part = 0) => smoother(t * 1.4 - 0.4 * (((index.get(id) ?? 0) + part) / marks.length)); // one mark after the other
    const loud = (v, id) => (!v.focus || v.focus.includes(id) ? 1 : 0.35),
      quiet = new Map(marks.map((m) => [m.id, mix(loud(a, m.id), loud(b, m.id), turn(m.id))]));
    const cells = marks.flatMap((m) => {
      const [p, q] = [a.cells.get(m.id), b.cells.get(m.id)];
      if (!p && !q) return [];
      const gone = (o) => o.map((c) => ({ ...c, a: 0 }));
      const [from, to] = [p ?? gone(q), q ?? gone(p)];
      return from.map((c, n) => {
        const s = turn(m.id, n / from.length),
          out = { mark: m.id };
        for (const k of ["x", "y", "w", "h", "r", "a"]) out[k] = mix(c[k], to[n][k], s);
        return out;
      });
    });
    const twin = (w, list) => list.find((o) => o.id === w.id && o.kind === w.kind && o.text === w.text);
    const words = a.words.map((w) => {
      const [to, s] = [twin(w, b.words), turn(w.id)];
      return to ? { ...w, x: mix(w.x, to.x, s), y: mix(w.y, to.y, s), a: 1 } : { ...w, a: 1 - smooth(t / 0.35) };
    });
    if (t > 0) words.push(...b.words.filter((w) => !twin(w, a.words)).map((w) => ({ ...w, a: smooth((t - 0.65) / 0.35) })));
    // On the way two words may meet. The later one steps back, as far as the first can be seen, and comes again.
    for (const [n, w] of words.entries())
      for (const o of words.slice(0, n)) {
        const apart = Math.max(w.x - o.x - o.w, o.x - w.x - w.w, w.y - w.size - o.y, o.y - o.size - w.y);
        w.a *= (1 - o.a * (1 - clamp((apart - 1) / 3))) ** 2;
      }
    const out = 1 - smooth(t / 0.4),
      come = smooth((t - 0.6) / 0.4);
    const both = (key) =>
      [...[...(a[key] ?? [])].map((v) => [v, out]), ...(t > 0 ? [...(b[key] ?? [])].map((v) => [v, come]) : [])].filter(
        ([, s]) => s > 0.01,
      );
    return {
      quiet,
      cells: cells.filter((c) => c.a > 0.01 && c.w > 0.05),
      words: words.filter((w) => w.a > 0.01),
      rules: both("rules"),
      ghosts: both("ghosts"),
      bands: both("bands"),
    };
  }

  function svg(x) {
    const now = at(x),
      fade = (s) => (s < 0.995 ? ` opacity="${r1(s * 100) / 100}"` : "");
    const body = [
      ...now.bands.map(([b, s]) => `<path d="${b.d}" fill="${paint(b.id)}" opacity="${r1(s * 16) / 100}"/>`),
      ...now.ghosts.map(
        ([[id, g], s]) =>
          `<rect x="${g.x + 0.75}" y="${r1(g.y + 0.75)}" width="${r1(Math.max(0, g.w - 1.5))}" height="${g.h - 1.5}" fill="${paint(id)}" fill-opacity=".1" stroke="${paint(id)}" stroke-width="1.5" stroke-dasharray="4 3"${fade(s)}/>`,
      ),
      // Quiet as a group: many squares on one spot would add up to a loud one.
      ...marks.map((m) => {
        const own = now.cells.filter((c) => c.mark === m.id);
        const each = (c) =>
          skin?.(c, m, paint(m.id)) ??
          `<rect x="${r1(c.x)}" y="${r1(c.y)}" width="${r1(c.w)}" height="${r1(c.h)}"${c.r ? ` rx="${r1(c.r)}"` : ""}${fade(c.a)}/>`;
        return own.length
          ? `<g data-mark="${safe(m.id)}" fill="${paint(m.id)}"${fade(now.quiet.get(m.id))}>${own.map(each).join("")}</g>`
          : "";
      }),
      ...now.rules.map(
        ([l, s]) => `<path d="M${r1(l[0])} ${r1(l[1])}L${r1(l[2])} ${r1(l[3])}" stroke="${ink}" stroke-width="1"${fade(s)}/>`,
      ),
      ...now.words.map(
        (w) =>
          `<text x="${r1(w.x)}" y="${r1(w.y)}" font-size="${w.size}"${w.kind === "value" ? ' font-weight="700"' : ""} fill="${ink}"${ground ? ` stroke="${ground}" stroke-width="4" paint-order="stroke"` : ""}${w.fact ? ` data-fact="${safe(w.fact)}"` : ""}${fade(w.a)}>${safe(w.text)}</text>`,
      ),
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${tall}" viewBox="-2 0 ${width} ${tall}" font-family="${safe(family)}" aria-hidden="true"${ground ? ` stroke-linejoin="round"` : ""}>${body.join("")}</svg>`;
  }

  // The same facts for ears, and for a page without scripts. The sentence of each view belongs to the page.
  function table({ caption = "", heads = {} } = {}) {
    const keys = [...new Set(views.flatMap((v) => [v.by, v.to].filter(Boolean)))];
    const cell = (a) => (a ? `<td data-fact="${safe(a.fact)}">${safe(a.say)}</td>` : "<td></td>");
    const row = (m) => `<tr><th scope="row">${safe(m.name)}</th>${keys.map((k) => cell(amount(m, k))).join("")}</tr>`;
    const top = keys.map((k) => `<th scope="col">${safe(heads[k] ?? k)}</th>`).join("");
    return `<table><caption>${safe([caption, ...views.map((v) => v.why)].filter(Boolean).join(". "))}</caption><tr><td></td>${top}</tr>${marks.map(row).join("")}</table>`;
  }
  return { at, svg, table, count: laid.length };
}

// Puts the figure into an element and keeps it as wide as that element. Words keep their size: the figure is laid out again, not scaled.
export function mount(element, { caption, heads, ...options }) {
  element.innerHTML = `<div data-picture></div><div style="${UNSEEN}"></div>`;
  const [picture, text] = element.children;
  let [fig, wide, last] = [null, 0, ""];
  return (x, { still = false } = {}) => {
    if ((element.clientWidth || 343) !== wide) {
      wide = element.clientWidth || 343;
      fig = diagram({ ...options, width: wide });
      text.innerHTML = fig.table({ caption, heads });
    }
    const now = fig.svg(still ? Math.round(x) : x);
    if (now !== last) picture.innerHTML = last = now;
    return fig;
  };
}
