// The head, the face and the hair of a person of kit/figure.mjs.
import { clamp, dice, mix, smooth, span } from "../motion.mjs";
import { blend, bump, cross, EYE, HEAD, net, TAU, table, tube, unit } from "./shapes.mjs";

// ── the head, in parts of its own height: 0 chin … 1 crown; angle 0 is the nose ──────────────
const skull = table([
  [-0.012, 0.03, 0.29, -0.23],
  [0.004, 0.105, 0.352, -0.13],
  [0.05, 0.165, 0.385, -0.05],
  [0.11, 0.222, 0.378, 0.03],
  [0.19, 0.268, 0.375, 0.16],
  [0.28, 0.306, 0.372, 0.33],
  [0.38, 0.334, 0.366, 0.43],
  [0.47, 0.337, 0.366, 0.468],
  [0.56, 0.336, 0.384, 0.485],
  [0.66, 0.337, 0.388, 0.48],
  [0.76, 0.326, 0.362, 0.445],
  [0.86, 0.274, 0.29, 0.36],
  [0.94, 0.182, 0.18, 0.24],
  [0.985, 0.085, 0.07, 0.12],
  [1, 0.012, -0.005, 0.035],
]);
const lipLine = (q, x) => 0.192 + (0.004 + 0.032 * q.smile) * (x / 0.11) ** 2;
export function face(q, a, y, off = 0) {
  let [, w, front, back] = skull(clamp(y, -0.012, 1));
  w *= 1 + q.jaw * bump(y - 0.14, 0.12) + q.build * 0.06 * bump(y - 0.22, 0.14);
  const s = Math.sin(a),
    c = Math.cos(a),
    e = c > 0 ? 0.86 : 0.95,
    show = smooth(span(c, 0.02, 0.5));
  const x = Math.sign(s) * Math.abs(s) ** e * (w + off),
    ax = Math.abs(x),
    old = q.old;
  let h = 0;
  if (show > 0 && off < 0.02) {
    h += 0.016 * (1 - 0.6 * q.form) * bump(ax - 0.12, 0.07) * bump(y - 0.555, 0.026); // brow
    h -= 0.034 * bump(ax - EYE.x, 0.07) * bump(y - 0.468, 0.046) + 0.012 * bump(ax - 0.06, 0.02) * bump(y - 0.49, 0.03); // socket
    h += 0.008 * (0.2 + old) * bump(ax - EYE.x, 0.045) * bump(y - 0.405, 0.012); // bags under the eyes
    h += 0.021 * bump(ax - 0.21, 0.055) * bump(y - 0.385, 0.05) - 0.022 * old * (1 - q.build) * bump(ax - 0.2, 0.05) * bump(y - 0.24, 0.05); // cheekbone, hollow
    h += (0.012 * (1 - old) + 0.03 * q.smile) * bump(ax - 0.185, 0.06) * bump(y - 0.32, 0.055); // cheeks
    const bridge = smooth(span(y, 0.54, 0.335)) * smooth(span(y, 0.27, 0.315));
    h +=
      q.nose *
      (0.074 * bridge * bump(x, mix(0.026, 0.038, span(y, 0.45, 0.33))) +
        0.03 * bump(x, 0.032) * bump(y - 0.325, 0.026) +
        0.026 * bump(ax - 0.048, 0.018) * bump(y - 0.312, 0.02));
    h += 0.02 * bump(x, 0.09) * bump(y - 0.2, 0.05);
    const lip = smooth(span(0.12 - ax, 0, 0.05)) * mix(1.25, 0.7, old),
      line = lipLine(q, x);
    h += lip * (0.013 * bump(y - line - 0.02, 0.011) + 0.016 * bump(y - line + 0.02, 0.013) - 0.014 * bump(y - line, 0.006));
    h += 0.014 * bump(x, 0.06) * bump(y - 0.07, 0.035) - 0.011 * bump(x, 0.07) * bump(y - 0.132, 0.016); // chin
    h -= (0.003 + 0.011 * old + 0.006 * q.smile) * bump(ax - 0.095 - (0.3 - y) * 0.36, 0.014) * bump(y - 0.25, 0.05); // fold beside the mouth
    h -= 0.004 * old * bump(ax, 0.16) * (bump(y - 0.66, 0.008) + bump(y - 0.71, 0.008) + bump(y - 0.615, 0.008)); // forehead
  }
  return [
    x,
    y + off * smooth(span(y, 0.68, 1)),
    (front - back) / 2 + Math.sign(c) * Math.abs(c) ** e * ((front + back) / 2 + off) + h * show,
  ];
}

export function headParts(out, q, C, detail) {
  const place = ([x, y, z]) => [x * HEAD, 1 - HEAD - 0.013 + y * HEAD * q.long, z * HEAD + 0.013],
    onHead = () => [["head", 1]];
  const up = [
    [0, 1],
    [0.3, 0.6],
    [0.55, 0.34],
    [0.62, 0.26],
    [0.86, 0.14],
    [1, -0.012],
  ]; // rows: thin on the skull, dense at the mouth
  const turn = (u) => Math.PI * (0.4 * (u * 2 - 1) + 0.6 * (u * 2 - 1) ** 3),
    rose = blend(C.skin, [0.42, 0.07, 0.05], 0.42);
  net(out, Math.round(64 * detail), Math.round(56 * detail), true, (u, v) => place(face(q, turn(u), table(up)(v)[1])), {
    bones: onHead,
    grain: [0.00012, 420],
    paint(p, _u, v) {
      const y = table(up)(v)[1],
        x = p[0] / HEAD,
        ax = Math.abs(x),
        front = p[2] > 0.02 ? 1 : 0,
        d = y - lipLine(q, x),
        mouth = 0.108 * (1 + 0.2 * q.smile);
      let c = blend(
        C.skin,
        rose,
        front * (0.34 * bump(ax - 0.2, 0.07) * bump(y - 0.33, 0.06) + 0.3 * bump(ax, 0.06) * bump(y - 0.32, 0.04)),
      );
      const lips = smooth(span(1 - (ax / mouth) ** 2, 0, 0.5)) * front;
      c = blend(c, rose, 0.95 * lips * smooth(span(0.036 - Math.abs(d + 0.003), 0, 0.012)));
      const dark =
        front *
        (0.85 * smooth(span(mouth * 1.05 - ax, 0, 0.02)) * bump(d, 0.0045) +
          0.7 * bump(ax - 0.03, 0.013) * bump(y - 0.288, 0.008) +
          0.26 * bump(ax - EYE.x, 0.075) * bump(y - 0.475, 0.04));
      const beard = front * (1 - q.form) * 0.2 * smooth(span(0.3 - y, 0, 0.12)) * smooth(span(ax + Math.abs(y - 0.19), 0.06, 0.12));
      c = blend(
        blend(c, C.hair, beard),
        C.skin.map((n) => n * 0.16),
        dark,
      );
      return [...c.map((n) => n * (1 - 0.1 * q.old * bump(Math.sin(x * 40) + Math.sin(y * 55), 0.3))), 0.46 - 0.16 * lips];
    },
  });
  for (const k of [1, -1]) {
    const s = k > 0 ? "left" : "right",
      seat = [k * EYE.x, EYE.y, face(q, k * 0.4, EYE.y)[2] - 0.031],
      R = EYE.r;
    const ball = (x, y, z) => place([seat[0] + x, seat[1] + y, seat[2] + z]);
    out.at[`eye.${s}`] = out.at[`lid.${s}`] = ball(0, 0, 0);
    const rings = [0, 0.15, 0.17, 0.4, 0.47, 0.54, 0.9, 1.5],
      tones = [
        [0.004, 0.003, 0.003],
        [0.004, 0.003, 0.003],
        C.iris.map((n) => n * 0.7),
        C.iris,
        C.iris.map((n) => n * 0.25),
        [0.46, 0.41, 0.37],
        [0.4, 0.33, 0.29],
        [0.24, 0.15, 0.12],
      ];
    net(
      out,
      7,
      18,
      true,
      (u, v) => {
        const t = rings[Math.round(v * 7)];
        return ball(-Math.sin(t) * Math.sin(u * TAU) * R, Math.sin(t) * Math.cos(u * TAU) * R, Math.cos(t) * R);
      },
      { bones: () => [[`eye.${s}`, 1]], paint: (_, _u, v) => [...tones[Math.round(v * 7)], 0.04] },
    );
    // the light in the eye: without it nobody is at home
    net(out, 1, 8, true, (u, v) => ball(-0.02 - Math.sin(u * TAU) * 0.009 * v, 0.022 + Math.cos(u * TAU) * 0.009 * v, R * 1.012 - 0.004), {
      bones: onHead,
      paint: () => [2.6, 2.5, 2.3, 0.6],
    });
    // the lids are shells around the eye: the upper one turns, so the person can blink and look down
    const almond = (f, tall) => tall * Math.max(0, 1 - (f / (f * k > 0 ? 0.86 : 1.04)) ** 2) ** 0.62 + 0.09 * f * k;
    const shell = (r, low, high) => (u, v) => {
      const f = mix(-1.4, 1.4, u),
        e = mix(high(f), low(f), v);
      return ball(Math.sin(f) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(f) * Math.cos(e) * r);
    };
    const skinned = (edge) => (_, u, v) => [
      ...blend(
        C.skin.map((n) => n * 0.86),
        edge,
        v > 0.99 && Math.abs(u - 0.5) < 0.38 ? 0.9 : 0,
      ),
      0.4,
    ];
    net(
      out,
      6,
      16,
      false,
      shell(
        R * 1.09,
        (f) => almond(f, q.open),
        () => 1.45,
      ),
      { bones: () => [[`lid.${s}`, 1]], paint: skinned([0.012, 0.008, 0.006]) },
    );
    net(
      out,
      4,
      16,
      false,
      shell(
        R * 1.07,
        () => -1.4,
        (f) => almond(f, -q.open * 0.72) - 0.01,
      ),
      { bones: onHead, paint: (p, u, v) => skinned(C.skin)(p, u, 1 - v) },
    );
    const arch = [0, 0.3, 0.6, 1].map((t) => {
      const x = k * (0.055 + 0.185 * t),
        y = 0.545 + 0.03 * Math.sin((t * 0.75 + 0.15) * Math.PI) - 0.014 * q.old * t,
        p = place(face(q, Math.asin(clamp(x / 0.335, -1, 1)), y));
      return [p[0], p[1], p[2] + 0.0004, [0.0024, 0.0029, 0.0022, 0.0004][Math.round(t * 3)] * (1 - 0.35 * q.form), 0.0011];
    });
    tube(out, arch, {
      side: [0, 1, 0],
      sides: 6,
      steps: 5,
      shape: (a, v) => 1 + 0.22 * Math.sin(v * 60 + Math.sin(a) * 2),
      bones: onHead,
      paint: () => [...blend(C.hair, C.skin, 0.12), 0.8],
    });
    tube(
      out,
      [
        [0.352, 0.53, -0.06],
        [0.375, 0.5, -0.07],
        [0.372, 0.42, -0.055],
        [0.345, 0.35, -0.02],
      ].map(([x, y, z], i) => [...place([k * x, y, z]), 0.0032, [0.006, 0.0088, 0.0074, 0.0036][i]]),
      {
        ends: [1, 1],
        sides: 14,
        shape: (a) => 1 - 0.55 * bump(Math.sin(a) * k - 1, 0.25) * (Math.cos(a) > -0.3 ? 1 : 0.4),
        bones: onHead,
        paint: (_, a) => [...blend(C.skin, rose, 0.35).map((n) => n * (1 - 0.35 * bump(Math.sin(a) * k - 1, 0.3))), 0.5],
      },
    );
  }
  hairParts(out, q, C, place, detail);
}

// Hair is locks over a thin dark ground, each with its own length, lift and tone. One smooth shell reads as a cap.
function hairParts(out, q, C, place, detail) {
  const r = dice(q.seed * 31 + 7),
    { style } = q.hair,
    bones = () => [["head", 1]],
    wet = q.wet(0.95),
    tied = style === "bun",
    long = style === "long" || tied,
    bald = style === "bald";
  const edge = (a) => {
    const c = Math.cos(a),
      s = Math.abs(Math.sin(a));
    return c > 0
      ? mix(long ? 0.44 : 0.5, 0.8 - 0.03 * q.old + 0.012 * Math.sin(a * 9 + q.seed), smooth(span(c, 0.12, 0.7)))
      : mix(0.16, 0.5, s ** 5);
  };
  const turn = (u) => (u * 2 - 1) * Math.PI,
    top = bald ? 0.7 : 1,
    tone = (k) => [...C.hair.map((n) => n * k), mix(0.52, 0.16, wet)];
  net(
    out,
    10,
    Math.round(36 * detail),
    true,
    (u, v) => {
      const a = turn(u),
        low = Math.min(edge(a), top - 0.03);
      const p = face(
        { ...q, nose: 0 },
        a,
        mix(top, low, 1 - Math.cos((v * Math.PI) / 2)),
        bald ? 0.032 * smooth(v * 4) * smooth(span(Math.abs(a), 1.25, 1.7)) - 0.02 : 0.021 * smooth((1 - v) * 5) + 0.001,
      );
      return place(v || bald ? p : [0, p[1], -0.02]);
    },
    { bones, paint: () => tone(0.55) },
  );
  const lock = (points, wide, k, tip = 0.12) => {
    const p = points.map(place),
      a = unit(p[1].map((n, i) => n - p[0][i])),
      out0 = unit([p[1][0], p[1][1] - 0.92, p[1][2] - 0.01]);
    tube(
      out,
      p.map((n, i) => {
        const t = i / (p.length - 1),
          w = wide * (1 - (1 - tip) * t ** 2.2) * smooth(0.16 + t * 3);
        return [...n, w, w * 0.27];
      }),
      { side: cross(a, out0), sides: 5, steps: detail > 0.8 ? 2 : 1, bones, paint: (_, _a, v) => tone(k * mix(0.8, 1.15, v)) },
    );
  };
  const rows = bald ? [0.62] : long ? [1, 0] : [0.99, 0.95, 0.87, 0.76, 0.62],
    part = q.part;
  for (const [n, start] of rows.entries()) {
    const many = Math.round((bald ? 20 : long ? 40 : [11, 16, 22, 24, 22][n]) * mix(0.7, 1, detail));
    for (let i = 0; i < many; i++) {
      const a = turn((i + 0.5 * (n % 2) + 0.7 * (r() - 0.5)) / many),
        k = 0.72 + 0.62 * r(),
        lift = (0.02 + 0.022 * r()) * (1 - 0.55 * wet) * (1 - 0.25 * n * (long ? 0 : 0.5));
      if (bald && Math.abs(a) < 1.5) continue;
      if (long) {
        // row 0 starts at the parting, front to crown, row 1 at the hairline; tied hair goes on to the knot, open hair falls to the shoulder
        const e = i % 2 ? 1 : -1,
          t0 = (i + r()) / many,
          b0 = start ? 0.05 + (part * e + 1) * 0.07 : mix(0.25, 1.45, t0),
          y0 = start ? mix(0.8, 1.0, t0 ** 0.7) : edge(b0) + 0.004;
        const low = (tied ? 0.62 : 0.3) - 0.2 * r() * (tied ? 1 : 0),
          ends = tied ? Math.PI * 0.95 : mix(1.2, 3, t0);
        const l = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) =>
          face(
            q,
            e * mix(b0, ends, t ** (tied ? 1 : 0.62)),
            mix(y0, low, t ** (tied ? 1.7 : 1.25)),
            0.007 + ((start ? lift : 0.012) + 0.013 + 0.012 * Math.sin(t * Math.PI)) * smooth(t * 3 + (start ? 0.5 : 0)),
          ),
        );
        if (!tied) {
          const [x, , z] = l.at(-1),
            fall = -0.05 - 0.22 * r();
          l.push([x * 1.06, 0.12, z - 0.02], [x * (0.98 + 0.1 * r()), fall, z - 0.04]);
        }
        lock(l, 0.0084, k, tied ? 0.6 : 0.15);
      } else {
        const fall = (0.2 + 0.16 * r()) * q.hair.length,
          sweep = (part * 0.5 + 0.35 * (r() - 0.5)) * (0.5 + 0.5 * Math.cos(a)),
          low = Math.max(edge(a) - 0.05 - 0.05 * r(), start - fall);
        lock(
          [0, 0.35, 0.7, 1].map((t) =>
            face(
              q,
              a + sweep * t,
              mix(start, low, t),
              bald ? 0.012 + 0.008 * Math.sin(t * 2.6) : lift * (0.75 + 0.5 * Math.sin(t * 2.6)) + 0.012 * t * r() + 0.02,
            ),
          ),
          0.0092,
          k,
        );
      }
    }
  }
  if (tied)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        b = (f) => [
          Math.sin(a + f) * 0.13 * Math.sin(f * 1.05 + 0.1),
          0.5 + Math.cos(a + f) * 0.13 * Math.sin(f * 1.05 + 0.1),
          -0.42 - 0.17 * (f / 2.9),
        ];
      lock([0.1, 0.8, 1.5, 2.2, 2.9].map(b), 0.0105, 0.75 + 0.5 * r(), 0.6);
    }
  if (long)
    for (const k of [1, -1])
      lock(
        [0, 0.3, 0.65, 1].map((t) => face(q, k * mix(0.95, 1.3 + 0.1 * r(), t), mix(0.76, 0.2 + 0.1 * r(), t), 0.03 - 0.018 * wet)),
        0.0014,
        0.9,
      ); // what came loose
}
