// A drawing made by one hand: lines that swell and thin out, hatching that follows the form, colour that slips off the line,
// shadows from one light, and a sheet that fills up in the order a hand would fill it. SVG text or canvas, no dependency.
//
//   const pen = hand({ seed: 4, light: [-0.6, -0.8], ink: "#1f2a30", paper: "#f3ecdd", width: 3 });
//   pen.cast("pot", pot, { ground: 610 });                                  // things are added from the back to the front
//   pen.form("pot", pot, { wash: "#c8693f", hatch: { bend: 6 } });
//   pen.line("crack", "M210 480 C 216 500, 208 520, 214 540", { width: 1.4 });
//   pen.paint(context, t)   or   element.innerHTML = pen.svg(t, 720, 720)   // t from 0, bare paper, to 1, finished
//
// A shape is a path string (M L H V C Q Z, first piece only) or a list of points; `curve` and `oval` make lists.
// Every mark has a name, and its chance comes from that name: a new mark, or one that is moved, leaves all others as they were.
// Nothing here is a style. Width, wobble, slip, hatching and colours are yours; `flat: true` in form() leaves the line out.
import { clamp, dice, mix, smooth, span } from "./motion.mjs";

const TAU = Math.PI * 2;
const round = (v) => Math.round(v * 10) / 10;
const add = (p, n, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const unit = ([x, y]) => [x / (Math.hypot(x, y) || 1), y / (Math.hypot(x, y) || 1)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const poly = (points) => `M${points.map((p) => `${round(p[0])} ${round(p[1])}`).join("L")}Z`;

const seedOf = (name, seed) => {
  let h = 2166136261 ^ seed;
  for (const c of name) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
};
// A slow wave without a pattern: how a hand drifts and how it presses.
const waver = (roll) => {
  const a = Array.from({ length: 64 }, () => roll() * 2 - 1);
  return (x) => mix(a[Math.floor(x) & 63], a[(Math.floor(x) + 1) & 63], smooth(x - Math.floor(x)));
};

// ---- shapes: everything becomes a list of points

export function trace(shape, step = 5) {
  if (typeof shape !== "string") return shape;
  const tokens = shape.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)/gi);
  const out = [];
  let i = 0,
    command = "",
    at = [0, 0];
  const pair = (from) => [Number(tokens[i++]) + from[0], Number(tokens[i++]) + from[1]];
  const go = (p) => {
    at = p;
    out.push(p);
  };
  const bend = (...p) => {
    const n = Math.max(2, Math.ceil(p.slice(1).reduce((sum, q, k) => sum + far(q, p[k]), 0) / step));
    for (let k = 1; k <= n; k++) {
      let row = p;
      while (row.length > 1) row = row.slice(1).map((q, j) => [mix(row[j][0], q[0], k / n), mix(row[j][1], q[1], k / n)]);
      out.push(row[0]);
    }
    at = p.at(-1);
  };
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) command = tokens[i++];
    const from = command === command.toLowerCase() ? at : [0, 0];
    const kind = command.toUpperCase();
    if (kind === "Z") break;
    else if (kind === "M" && out.length) break;
    else if (kind === "M") {
      go(pair(from));
      command = command === "m" ? "l" : "L";
    } else if (kind === "L") go(pair(from));
    else if (kind === "H") go([Number(tokens[i++]) + from[0], at[1]]);
    else if (kind === "V") go([at[0], Number(tokens[i++]) + from[1]]);
    else if (kind === "Q") bend(at, pair(from), pair(from));
    else if (kind === "C") bend(at, pair(from), pair(from), pair(from));
    else throw new Error(`trace() does not know the command ${command}`);
  }
  return out;
}
// A soft line through points you place by hand.
export function curve(points, { closed = false, step = 6 } = {}) {
  const n = points.length,
    p = (k) => (closed ? points[(k + n) % n] : points[clamp(k, 0, n - 1)]),
    out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const parts = Math.max(2, Math.ceil(far(b, c) / step));
    for (let k = 0; k < parts; k++) {
      const t = k / parts;
      const q = (j) =>
        0.5 *
        (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([q(0), q(1)]);
    }
  }
  if (!closed) out.push(points.at(-1));
  return out;
}
export const oval = (x, y, rx, ry = rx, tilt = 0, from = 0, to = TAU) => {
  const n = Math.max(8, Math.ceil((Math.max(rx, ry) * Math.abs(to - from)) / 6)),
    whole = Math.abs(to - from) > TAU - 0.01;
  return Array.from({ length: whole ? n : n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n,
      [u, v] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [x + u * Math.cos(tilt) - v * Math.sin(tilt), y + u * Math.sin(tilt) + v * Math.cos(tilt)];
  });
};
const lengthOf = (line) => line.reduce((sum, p, i) => (i ? sum + far(p, line[i - 1]) : 0), 0);
function even(line, step) {
  const total = lengthOf(line),
    n = Math.max(2, Math.round(total / step)),
    out = [line[0]];
  let i = 1,
    done = 0;
  for (let k = 1; k < n; k++) {
    const want = (total * k) / n;
    while (i < line.length - 1 && done + far(line[i], line[i - 1]) < want) done += far(line[i], line[i++ - 1]);
    const t = clamp((want - done) / (far(line[i], line[i - 1]) || 1));
    out.push([mix(line[i - 1][0], line[i][0], t), mix(line[i - 1][1], line[i][1], t)]);
  }
  out.push(line.at(-1));
  return out;
}
const area = (p) => p.reduce((sum, a, i) => sum + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0) / 2;
const boxOf = (p) => {
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

// ---- the hand

export function hand({
  seed = 1, // another number, another hand
  light = [-0.6, -0.8], // from the middle of the sheet towards the lamp. One for the whole page
  ink = "#1f2a30",
  paper = "#f4efe4", // also covers what lies behind a form, so a drawing with depth needs no clipping
  width = 3, // the main line. Lines inside a form: about half of it
  wobble = 1, // how far the hand drifts, in pixels
  weight = 0.45, // how much thicker the line is on the side away from the lamp
  angle = 52, // one angle for all hatching, in degrees
  gap = 6,
  slip = 3, // how far colour misses the line
  take = 0, // 0, 1, 2: the same drawing, drawn again. Changed five times a second it lives without moving
  order = "pass", // "pass": all lines, then all hatching, then all colour. "thing": one thing after the other
} = {}) {
  const lit = unit(light),
    dark = [-lit[0], -lit[1]],
    marks = [];
  let clock = null;
  const chance = (name) => dice(seedOf(name, seed));
  const put = (pass, cost, ops) => {
    marks.push({ pass, cost, ops, z: marks.length });
    clock = null;
  };

  // One stroke as a filled shape. `t` ends it early, with a tip, where the pen is now.
  function ribbon(name, points, { thick = width, tip = 0.25, taper = 26, drift = wobble, outside = false }) {
    const line = even(points, 4),
      total = lengthOf(line),
      roll = chance(name),
      [off, press] = [waver(roll), waver(roll)],
      n = line.length,
      ends = Math.min(taper, total / 2.5);
    const sides = line.map((p, i) => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n - 1, i + 1)]];
      const across = unit([b[1] - a[1], a[0] - b[0]]),
        s = (total * i) / (n - 1),
        lean = dot(across, dark);
      const w =
        thick *
        mix(tip, 1, smooth(Math.min(s, total - s) / ends)) *
        (1 + 0.24 * press(s / 34 + take * 5.1)) *
        (1 + weight * (outside ? lean : Math.abs(lean) - 0.4));
      const middle = add(p, across, drift * off(s / 46 + take * 7.7));
      return [add(middle, across, Math.max(0.35, w / 2)), add(middle, across, -Math.max(0.35, w / 2)), middle];
    });
    return (t) => {
      const last = Math.round((n - 1) * t);
      if (last < 1) return "";
      const part = sides.slice(0, last + 1);
      return poly([...part.map((s) => s[0]), part.at(-1)[2], ...part.reverse().map((s) => s[1])]);
    };
  }

  // An outline is several strokes: one ends at a corner or where the light eats it, the next begins a little early.
  function pieces(name, shape, over) {
    let p = even([...shape, shape[0]], 4).slice(0, -1);
    if (area(p) < 0) p = p.reverse(); // now "across" points outwards everywhere
    const n = p.length,
      at = (i) => p[((i % n) + n) % n],
      roll = chance(`${name} pieces`);
    let cuts = [];
    for (let i = 0; i < n; i++) {
      const turn = (k) =>
        dot(unit([at(k)[0] - at(k - 2)[0], at(k)[1] - at(k - 2)[1]]), unit([at(k + 2)[0] - at(k)[0], at(k + 2)[1] - at(k)[1]]));
      if (turn(i) < 0.72 && turn(i) <= turn(i - 1) && turn(i) < turn(i + 1) && !(i - cuts.at(-1) < 4)) cuts.push(i);
    }
    const corners = cuts.length > 1;
    if (!corners) {
      let best = 0;
      for (let i = 0; i < n; i++) if (dot(at(i), lit) > dot(at(best), lit)) best = i;
      cuts = [best, best + Math.round(n * mix(0.3, 0.42, roll())), best + Math.round(n * mix(0.62, 0.74, roll()))];
    }
    return cuts.map((from, k) => {
      const to = k + 1 < cuts.length ? cuts[k + 1] : cuts[0] + n,
        open = !corners && k === cuts.length - 1 ? Math.min(3, Math.floor((to - from) / 4)) : 0;
      const line = [];
      for (let i = from; i <= to - open; i++) line.push(at(i));
      const reach = (a, b) => add(a, unit([a[0] - b[0], a[1] - b[1]]), over * mix(0.3, 1, roll()));
      return line.length < 3 ? line : [reach(line[0], line[2]), ...line, reach(line.at(-1), line.at(-3))];
    });
  }

  const pen = {
    // Any stroke. Its width changes with the ends, the pressure and the light.
    line(name, shape, { width: thick = width, colour = ink, alpha = 1, ...rest } = {}) {
      const points = trace(shape),
        cut = ribbon(name, points, { thick, ...rest });
      put(0, lengthOf(points) ** 0.8 + 12, (t) => [{ d: cut(t), fill: colour, alpha }]);
      return pen;
    },
    outline(name, shape, { over = 2, ...rest } = {}) {
      for (const [i, piece] of pieces(name, trace(shape), over).entries())
        if (piece.length > 1) pen.line(`${name} ${i}`, piece, { outside: true, ...rest });
      return pen;
    },
    // Parallel strokes inside a shape. Where it is darker there are more of them, and `bend` bows them round the form.
    // tone: a number, or (x, y) => 0…1. Without it the form is taken as round and turns away from the lamp.
    hatch(name, shape, { tone, bend = 0, turn = 0, gap: space = gap, width: thick = width * 0.42, colour = ink, alpha = 0.9 } = {}) {
      const p = trace(shape),
        box = boxOf(p),
        [cx, cy] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2],
        [rx, ry] = [(box[2] - box[0]) / 2 || 1, (box[3] - box[1]) / 2 || 1];
      const deep =
        typeof tone === "function"
          ? tone
          : tone !== undefined
            ? () => tone
            : (x, y) => 0.42 + 0.62 * dot([(x - cx) / rx, (y - cy) / ry], dark);
      const a = ((angle + turn) * Math.PI) / 180,
        [u, v] = [
          [Math.cos(a), -Math.sin(a)],
          [Math.sin(a), Math.cos(a)],
        ],
        roll = chance(name),
        reach = Math.hypot(rx, ry),
        strokes = [];
      for (let k = 0, h = -reach; h < reach; h += space, k++) {
        const o = add([cx, cy], v, h + (roll() - 0.5) * space * 0.35),
          hits = [];
        for (let i = 0; i < p.length; i++) {
          const [q, r] = [p[i], p[(i + 1) % p.length]],
            [s, e] = [dot([q[0] - o[0], q[1] - o[1]], v), dot([r[0] - o[0], r[1] - o[1]], v)];
          if (s > 0 !== e > 0) hits.push(mix(dot([q[0] - o[0], q[1] - o[1]], u), dot([r[0] - o[0], r[1] - o[1]], u), s / (s - e)));
        }
        hits.sort((x, y) => x - y);
        const need = [0.28, 0.72, 0.48, 0.88][k % 4]; // light tone keeps every fourth line, full tone all of them
        for (let i = 0; i + 1 < hits.length; i += 2) {
          const [from, to] = [hits[i] + 1.5 + roll() * 3, hits[i + 1] - 1.5 - roll() * 3];
          let run = [];
          const end = () => {
            if (run.length > 2)
              strokes.push(ribbon(`${name} ${k} ${strokes.length}`, run, { thick, tip: 0.3, taper: 12, drift: wobble * 0.4 }));
            run = [];
          };
          for (let s = from; s <= to; s += 4) {
            const bow = 1 - (2 * span(s, from, to) - 1) ** 2,
              q = add(add(o, u, s), v, bend * bow);
            if (deep(...q) > need) run.push(q);
            else end();
          }
          end();
        }
      }
      put(1, strokes.length * 9 + 1, (t) => {
        const upto = strokes.length * t;
        return [{ d: strokes.map((s, i) => (i < upto ? s(clamp(upto - i)) : "")).join(""), fill: colour, alpha }];
      });
      return pen;
    },
    // Flat colour. It slips off the line, its edge is not the line's edge, and it is laid from the lit side to the dark one.
    wash(name, shape, colour, { slip: miss = slip, alpha = 1, rough = 1.4 } = {}) {
      const p = even([...trace(shape), trace(shape)[0]], 9).slice(0, -1),
        roll = chance(`${name} wash`),
        way = add([0, 0], unit([roll() - 0.3, roll() + 0.2]), miss),
        body = poly(p.map(([x, y]) => [x + way[0] + (roll() - 0.5) * 2 * rough, y + way[1] + (roll() - 0.5) * 2 * rough]));
      put(2, lengthOf(p) * 0.35, (t) => [{ d: body, fill: colour, alpha, clips: sweep(name, p, t) }]);
      return pen;
    },
    // The side away from the lamp, as one flat shape: what the form does not share with itself, moved towards the light.
    shade(name, shape, { colour = ink, alpha = 0.22, depth = 0.24 } = {}) {
      const p = trace(shape),
        [x0, y0, x1, y1] = boxOf(p),
        by = Math.min(x1 - x0, y1 - y0) * depth,
        rim = poly([
          [x0 - by * 3, y0 - by * 3],
          [x1 + by * 3, y0 - by * 3],
          [x1 + by * 3, y1 + by * 3],
          [x0 - by * 3, y1 + by * 3],
        ]);
      const d = rim + poly(p.map((q) => add(q, lit, by)));
      put(2, (x1 - x0 + y1 - y0) * 0.3, (t) => [
        { d, fill: colour, alpha, rule: "evenodd", clips: [poly(p), ...sweep(`${name} shade`, p, t)] },
      ]);
      return pen;
    },
    // The shadow a standing form throws on its ground: the outline laid down, away from the lamp. Add it before the form.
    cast(name, shape, { ground, length = 0.7, fall = -0.16, colour = ink, alpha = 0.18, hatch = null } = {}) {
      const p = trace(shape).map(([x, y]) => {
        const h = Math.max(0, ground - y);
        return [x + h * length * (dark[0] / Math.max(0.35, Math.abs(dark[1]))), ground + h * fall];
      });
      if (hatch) return pen.hatch(`${name} cast`, p, { tone: 0.8, ...hatch });
      put(2, lengthOf(p) * 0.2, (t) => [{ d: poly(p), fill: colour, alpha, clips: sweep(`${name} cast`, p, t) }]);
      return pen;
    },
    // The usual thing: hides what is behind it, then colour, shadow, hatching and line, each of them only if you ask.
    form(name, shape, { wash, shade, hatch, line = {}, flat = false } = {}) {
      const p = trace(shape);
      marks.push({ pass: -1, cost: 0, z: marks.length, ops: () => [{ d: poly(p), fill: paper, alpha: 1 }] });
      if (wash) pen.wash(name, p, wash, flat ? { slip: 0, rough: 0 } : {});
      if (shade) pen.shade(name, p, shade === true ? {} : shade);
      if (hatch) pen.hatch(`${name} hatch`, p, hatch === true ? {} : hatch);
      if (!flat && line) pen.outline(name, p, line);
      return pen;
    },
    // Fibres in the paper, so that the bare parts are a surface and not a hole.
    sheet(w, h, { fibres = 260, colour = ink, alpha = 0.07 } = {}) {
      const roll = chance("paper");
      const d = Array.from({ length: fibres }, () => {
        const [x, y, a, l] = [roll() * w, roll() * h, roll() * TAU, 3 + roll() * 11],
          tip = [x + Math.cos(a) * l, y + Math.sin(a) * l];
        return poly([[x, y], tip, [(x + tip[0]) / 2 + roll() * 2, (y + tip[1]) / 2 + 0.6 + roll()]]);
      }).join("");
      const all = [
        { d: `M0 0H${w}V${h}H0Z`, fill: paper, alpha: 1 },
        { d, fill: colour, alpha },
      ];
      marks.unshift({ pass: -1, cost: 0, z: -1, ops: () => all });
      return pen;
    },
    // What to fill at moment t, from the back to the front.
    at(t = 1) {
      time();
      return marks.flatMap((m) => {
        if (m.cost && t <= m.from) return [];
        if (m.cost && t < m.to) return m.ops(span(t, m.from, m.to)).filter((o) => o.d);
        if (!m.done) m.done = m.ops(1).filter((o) => o.d);
        return m.done;
      });
    },
    paint(g, t = 1) {
      for (const o of pen.at(t)) {
        g.save();
        for (const c of o.clips ?? []) g.clip(new Path2D(c));
        g.globalAlpha *= o.alpha;
        g.fillStyle = o.fill;
        if (!o.path) o.path = new Path2D(o.d);
        g.fill(o.path, o.rule ?? "nonzero");
        g.restore();
      }
    },
    // `id` starts every name inside: two drawings on one page need two of them. `label` is what the drawing says, in words.
    svg(t, w, h, { id = "draw", label = "" } = {}) {
      let [defs, n] = ["", 0];
      const body = pen.at(t).map((o) => {
        let s = `<path d="${o.d}" fill="${o.fill}"${o.alpha < 1 ? ` opacity="${o.alpha}"` : ""}${o.rule ? ` fill-rule="${o.rule}"` : ""}/>`;
        for (const c of o.clips ?? []) {
          defs += `<clipPath id="${id}-${++n}"><path d="${c}"/></clipPath>`;
          s = `<g clip-path="url(#${id}-${n})">${s}</g>`;
        }
        return s;
      });
      const says = label ? `role="img" aria-label="${label.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"` : `aria-hidden="true"`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${says}><defs>${defs}</defs>${body.join("")}</svg>`;
    },
  };
  return pen;

  // Colour is laid with a wet edge that crosses the form, not faded in.
  function sweep(name, p, t) {
    if (t >= 1) return [];
    const off = waver(chance(`${name} sweep`)),
      side = [-dark[1], dark[0]],
      along = p.map((q) => dot(q, dark)),
      across = p.map((q) => dot(q, side)),
      [a, b, c, d] = [Math.min(...along) - 8, Math.max(...along) + 12, Math.min(...across) - 12, Math.max(...across) + 12];
    const spot = (l, s) => [dark[0] * l + side[0] * s, dark[1] * l + side[1] * s];
    const edge = Array.from({ length: 13 }, (_, i) => spot(mix(a, b, t) + off(i / 1.7) * 9, mix(c, d, i / 12)));
    return [poly([spot(a - 20, c), ...edge, spot(a - 20, d)])];
  }
  // Every mark gets its part of the time by its length: long lines take longer, but not as much longer as they are.
  function time() {
    if (clock) return;
    const turn = [...marks].sort((x, y) => (order === "pass" ? x.pass - y.pass : 0) || x.z - y.z),
      all = turn.reduce((sum, m) => sum + m.cost, 0) || 1;
    let now = 0;
    for (const m of turn) {
      m.from = now / all;
      now += m.cost;
      m.to = now / all;
    }
    clock = turn;
  }
}
