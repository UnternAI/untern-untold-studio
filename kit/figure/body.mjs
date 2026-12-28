// The trunk, the limbs, the clothes and the hands of a person of kit/figure.mjs.
import { clamp, mix, smooth, span } from "../motion.mjs";
import { blend, bump, FINGERS, SIDE, TAU, table, tube } from "./shapes.mjs";

// ── the body, in parts of the whole height; the arms hang straight down only while it is built ──────────────
export function bodyParts(out, q, C, detail) {
  const f = q.build,
    w = q.form,
    fat = Math.max(0, f),
    limb = 1 + 0.17 * f - 0.09 * w - 0.05 * q.old,
    sides = Math.round(26 * detail),
    few = Math.round(14 * detail),
    { top, bottom, shoes, apron, coat } = q.clothes,
    over = coat?.sleeves === false ? top : (coat ?? top);
  const trunk = table([
    // height, half width, half depth, middle
    [0.44, 0.088 + 0.006 * w, 0.062, -0.002],
    [0.5, 0.098 + 0.009 * w, 0.072 + 0.004 * w, -0.005],
    [0.55, 0.094 + 0.006 * w, 0.069 + 0.016 * fat, 0.002 + 0.008 * fat],
    [0.61, 0.083 - 0.004 * w + 0.008 * fat, 0.063 + 0.026 * fat, 0.005 + 0.014 * fat],
    [0.67, 0.089 - 0.005 * w, 0.065 + 0.013 * fat, 0.005 + 0.006 * fat],
    [0.725, 0.1 - 0.009 * w, 0.069 + 0.009 * w, 0.006 + 0.006 * w],
    [0.765, 0.1 - 0.011 * w, 0.06, 0],
    [0.792, 0.084 - 0.009 * w, 0.052, -0.007],
    [0.813, 0.062 - 0.007 * w, 0.045, -0.011],
    [0.832, 0.045 - 0.004 * w, 0.041, -0.01],
    [0.845, 0.04 - 0.004 * w, 0.038, -0.006],
  ]);
  const wide = 1 + 0.13 * f,
    sw = q.shoulder,
    swing = q.seed * 1.7;
  const legs = (x, y, hold) => {
    const l = smooth(span(x, -0.05, 0.05)),
      knee = 0.6 * smooth(span(y, 0.3, 0.22)),
      go = 1 - hold;
    return [
      ["hips", hold],
      ["thigh.left", go * l * (1 - knee)],
      ["thigh.right", go * (1 - l) * (1 - knee)],
      ["shin.left", go * l * knee],
      ["shin.right", go * (1 - l) * knee],
    ].sort((a, b) => b[1] - a[1]);
  };
  const spine = ([x, y]) => {
    if (y < 0.53) return legs(x, y, smooth(span(y, 0.44, 0.53)));
    const a = smooth(span(y, 0.53, 0.61)),
      b = smooth(span(y, 0.63, 0.73));
    return [
      ["hips", 1 - a],
      ["waist", a * (1 - b)],
      ["chest", a * b],
    ];
  };
  // wet cloth is darker, shines, and lies closer; the border runs unevenly
  const cloth = (hex, fold = 0.2) => {
    const c = q.rgb(hex);
    return (p, a, v) => {
      const n = Math.sin(p[0] * 70 + p[1] * 31 + swing) * Math.sin(p[2] * 63 - p[1] * 47),
        wet = clamp(q.wet(p[1] + 0.035 * n) * 1.1 - 0.05 + 0.1 * n),
        k = (1 + fold * 0.5 * Math.sin(a * 3 + v * 17 + swing)) * mix(1, 0.4, wet);
      return [...c.map((m) => m * k), mix(1, 0.1, wet)];
    };
  };
  const skin =
    (tone = 1) =>
    (p) => [
      ...C.skin.map((n) => n * tone * (1 + 0.1 * Math.sin(p[1] * 160 + p[0] * 90) * Math.sin(p[2] * 130))),
      mix(0.55, 0.25, q.wet(p[1])),
    ];
  const crease = (much) => (a, v) =>
    1 + much * (0.5 * Math.sin(a * 3 + v * 15 + swing) + 0.35 * Math.sin(a * 7 - v * 23 + swing * 2) + 0.2 * Math.sin(a * 13 + v * 9));
  const weave = [0.0016, 34],
    slack = (y) => (0.004 + 0.012 * (top.loose ?? 0.5)) * (1 - 0.75 * q.wet(y));
  tube(
    out,
    [
      [0, 0.885, 0.01, 0.03, 0.034],
      [0, 0.85, 0.001, 0.0335 - 0.004 * w, 0.034],
      [0, 0.825, -0.009, 0.038 - 0.004 * w, 0.0355],
      [0, 0.79, -0.012, 0.05, 0.036],
    ].map((p) => [...p.slice(0, 3), p[3] * (1 + 0.12 * f), p[4] * (1 + 0.1 * f)]),
    {
      sides: few + 4,
      shape: (a) => 1 + 0.06 * q.old * Math.sin(a * 6) * bump(a - Math.PI * (a > Math.PI ? 2 : 0), 1),
      grain: [0.0003, 300],
      paint: skin(0.86),
      bones: ([, y]) => {
        const a = smooth(span(y, 0.8, 0.835)),
          b = smooth(span(y, 0.845, 0.875));
        return [
          ["chest", 1 - a],
          ["neck", a * (1 - b)],
          ["head", a * b],
        ];
      },
    },
  );
  const hem = top.tucked ? 0.585 : (top.hem ?? 0.47),
    high = 0.834,
    levels = Math.round((high - hem) / 0.024);
  const shirt = (extra, from, to, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const y = mix(from, to, i / n),
        [, a, b, z] = trunk(Math.max(y, 0.44)),
        s =
          extra +
          slack(y) * smooth(span(y, 0.8, 0.7)) -
          0.006 * smooth(span(y, 0.82, 0.834)) +
          (top.tucked ? 0 : 0.011) * smooth(span(y, 0.57, 0.48)) +
          0.075 * (top.flare ?? 0.25) * smooth(span(y, 0.56, 0.25));
      return [0, y, z, a * wide + s, b * wide + s];
    });
  tube(out, shirt(0.003, high, hem, levels), {
    sides: sides + 4,
    bones: spine,
    level: true,
    paint: cloth(top.colour),
    grain: weave,
    // folds hang from the shoulder and gather above the waist, more on the side that carries less
    shape: (a, v) =>
      crease(0.018)(a, v) +
      0.024 * bump(v - 0.62, 0.2) * Math.sin(v * 38 + 4 * Math.cos(a) + swing) * Math.abs(Math.sin(a)) +
      0.03 * smooth(span(v, 0.6, 1)) * Math.sin(a * 5 + swing),
  });
  tube(
    out,
    Array.from({ length: 9 }, (_, i) => {
      const a = mix(0.25, TAU - 0.25, i / 8);
      return [
        Math.sin(a) * (0.0415 - 0.004 * w) * (1 + 0.1 * f),
        0.838 - 0.016 * Math.cos(a),
        -0.006 + Math.cos(a) * 0.0405,
        0.0085,
        0.0028,
      ];
    }),
    {
      side: [0, 1, 0],
      sides: 6,
      ends: [1, 1],
      bones: () => [
        ["chest", 0.8],
        ["neck", 0.2],
      ],
      paint: cloth(top.trim ?? top.colour),
      grain: weave,
    },
  );
  tube(
    out,
    shirt(0.0095, 0.812, top.tucked ? 0.615 : Math.max(hem, 0.47) + 0.004, 18).map((p) => [
      0.003,
      p[1],
      p[2] + p[4] - 0.0015,
      0.009,
      0.0018,
    ]),
    { sides: 6, bones: spine, paint: cloth(top.trim ?? top.colour), grain: weave },
  );
  for (const s of ["left", "right"]) {
    const k = SIDE[s],
      x = k * sw,
      sleeve = mix(0.7, 0.482, clamp((top.sleeve ?? 0.9) * 1.55 - 0.55)),
      short = top.sleeve < 0.36 ? mix(0.76, 0.7, top.sleeve / 0.36) : sleeve;
    const arm = ([px, y]) => {
      const c = y > 0.72 ? smooth(span(Math.abs(px), sw - 0.036, sw + 0.004)) : 1,
        e = smooth(span(y, 0.632, 0.588)),
        h = smooth(span(y, 0.478, 0.456));
      return [
        ["chest", 1 - c],
        [`arm.${s}`, c * (1 - e)],
        [`fore.${s}`, c * e * (1 - h)],
        [`hand.${s}`, c * e * h],
      ];
    };
    const flesh = table([
      [0.45, 0.0118, 0.0158],
      [0.475, 0.0128, 0.0166],
      [0.52, 0.018, 0.0205],
      [0.57, 0.0232, 0.0245],
      [0.61, 0.0222, 0.0238],
      [0.66, 0.0245, 0.0262],
      [0.72, 0.0252, 0.0282],
      [0.76, 0.0248, 0.0305],
      [0.79, 0.018, 0.028],
    ]);
    const down = (from, to, n, more) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const y = mix(from, to, i / n),
          [, a, b] = flesh(y);
        return [
          x,
          y,
          -0.006,
          a * limb + more * mix(1, 0.4, smooth(span(y, 0.7, 0.77))),
          b * limb + more * mix(1, 0.4, smooth(span(y, 0.7, 0.77))),
        ];
      });
    tube(out, down(Math.min(0.76, short + 0.03), 0.452, 10, 0), { sides: few, bones: arm, paint: skin(), grain: [0.0002, 300] });
    const room = 0.002 + 0.6 * slack(0.6),
      n = Math.max(3, Math.round((0.75 - short) / 0.022));
    tube(
      out,
      [[k * (sw - 0.056), 0.79, -0.008, 0.012, 0.03], [k * (sw - 0.02), 0.788, -0.007, 0.02, 0.035], ...down(0.764, short, n, room)],
      {
        sides: few + 4,
        bones: arm,
        paint: cloth(over.colour),
        grain: weave,
        ends: [0, 0.15],
        shape: (a, v) =>
          crease(0.04)(a, v) + 0.07 * bump(v - 0.55, 0.13) * Math.sin(v * 62 + 2 * Math.sin(a + swing)) + 0.03 * smooth(span(v, 0.9, 1)),
      },
    );
    handParts(out, s, [x, 0.466, -0.006], skin, detail);
    const hx = k * 0.052,
      leg = ([, y]) => {
        const h = smooth(span(y, 0.44, 0.53)),
          a = smooth(span(y, 0.255, 0.31)),
          g = smooth(span(y, 0.03, 0.06));
        return [
          ["hips", h],
          [`thigh.${s}`, (1 - h) * a],
          [`shin.${s}`, (1 - h) * (1 - a) * g],
          [`foot.${s}`, (1 - h) * (1 - a) * (1 - g)],
        ];
      };
    const calf = table([
      [0.03, 0.0185, 0.023],
      [0.06, 0.0175, 0.0215],
      [0.13, 0.024, 0.027],
      [0.2, 0.0305, 0.034],
      [0.27, 0.0305, 0.0325],
      [0.32, 0.036, 0.039],
      [0.4, 0.043, 0.05],
      [0.47, 0.045, 0.057],
      [0.54, 0.038, 0.05],
    ]);
    const stand = (from, to, n, more) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const y = mix(from, to, i / n),
          [, a, b] = calf(y);
        return [hx, y, -0.004 - 0.006 * bump(y - 0.19, 0.05), a * limb + more, b * limb + more];
      });
    const end = mix(0.36, 0.045, clamp(bottom.length ?? 1)),
      skirt = bottom.kind === "skirt",
      loose = (0.003 + 0.012 * (bottom.loose ?? 0.5)) * (1 - 0.7 * q.wet(0.25));
    tube(out, stand(0.4, 0.034, 12, 0), { sides: few, bones: leg, paint: skin(0.95), grain: [0.0002, 300] });
    if (!skirt)
      tube(out, stand(0.54, end, 13, loose), {
        sides: few + 4,
        bones: leg,
        paint: cloth(bottom.colour),
        grain: weave,
        ends: [0, 0.1],
        shape: (a, v) =>
          crease(0.03)(a, v) +
          0.05 * bump(v - 0.55, 0.09) * Math.sin(v * 58 + 2 * Math.sin(a)) +
          0.06 * smooth(span(v, 0.8, 1)) * Math.sin(v * 50 + 1.5 * Math.sin(a + swing)),
      });
    const bare = !shoes,
      fx = hx + k * 0.002,
      sole = [
        [-0.038, 0.013, 0.012, 0.011],
        [-0.026, 0.019, 0.019, 0.018],
        [0, 0.026, 0.02, 0.025],
        [0.03, 0.02, 0.024, 0.019],
        [0.062, 0.0125, 0.0285, 0.0125],
        [0.086, 0.0085, 0.026, 0.0085],
      ].map(([z, y, a, b]) => [fx + k * 0.06 * Math.max(0, z), y, z, a + (bare ? 0 : 0.002), b]);
    tube(out, sole, {
      sides: 14,
      ends: [0.8, 0.9],
      bones: () => [[`foot.${s}`, 1]],
      paint: bare
        ? skin(0.92)
        : (p) => [...q.rgb(shoes.colour ?? 0x2a211c).map((n) => n * (p[1] < 0.007 ? 0.4 : 1)), mix(0.5, 0.12, q.wet(0))],
      grain: [0.0005, 200],
    });
  }
  if (bottom.kind === "skirt")
    tube(
      out,
      shirt(0.002, 0.56, mix(0.36, 0.06, clamp(bottom.length ?? 0.8)), 14).map((p) => [
        0,
        p[1],
        p[2],
        p[3] + 0.05 * smooth(span(p[1], 0.5, 0.1)),
        p[4] + 0.05 * smooth(span(p[1], 0.5, 0.1)),
      ]),
      {
        sides: sides + 10,
        bones: spine,
        level: true,
        paint: cloth(bottom.colour, 0.4),
        grain: weave,
        shape: (a, v) => 1 + 0.07 * v * Math.sin(a * 9 + swing) + 0.03 * v * Math.sin(a * 4 + swing),
      },
    );
  if (top.tucked)
    tube(out, shirt(0.004 - slack(0.5), 0.6, 0.45, 6), {
      sides: sides + 4,
      bones: spine,
      level: true,
      paint: cloth(bottom.colour),
      grain: weave,
    });
  // an open coat or waistcoat: the same body once more, a little wider, without its front
  if (coat)
    tube(out, shirt(0.017, 0.822, coat.hem ?? 0.42, 16), {
      arc: [0.42, TAU - 0.42],
      sides: sides + 6,
      bones: spine,
      level: true,
      paint: cloth(coat.colour),
      grain: weave,
      shape: (a, v) => crease(0.02)(a, v) + 0.05 * v * Math.sin(a * 2 + swing) ** 2,
    });
  if (apron) {
    tube(
      out,
      shirt(0.013, apron.bib === false ? 0.6 : 0.75, apron.hem ?? 0.3, 12).map((p) => [0, p[1], p[2], p[3] + 0.002, p[4] + 0.004]),
      {
        arc: [-1.15, 1.15],
        sides: 20,
        bones: spine,
        level: true,
        paint: cloth(apron.colour, 0.3),
        grain: weave,
        shape: (a, v) => 1 + 0.02 * Math.sin(a * 6 + swing + v * 3) * v - 0.012 * bump(v - 0.36, 0.04),
      },
    );
    tube(out, shirt(0.015, 0.607, 0.585, 2), {
      sides: sides + 4,
      bones: spine,
      level: true,
      paint: cloth(apron.colour, 0.3),
      grain: weave,
    });
  }
}
// The hand hangs from the wrist: palm toward the thigh, first finger in front. Every finger has three joints.
function handParts(out, s, wrist, skin, detail) {
  const k = SIDE[s],
    hand = () => [[`hand.${s}`, 1]],
    at = (x, y, z) => [wrist[0] + x, wrist[1] + y, wrist[2] + z],
    grain = [0.0002, 300];
  tube(
    out,
    [
      [0, 0.012, 0, 0.0118, 0.0155],
      [0, -0.012, 0.001, 0.0112, 0.019],
      [k * 0.001, -0.036, 0.001, 0.0112, 0.0232],
      [k * 0.001, -0.058, 0.0005, 0.0085, 0.0215],
    ].map(([x, y, z, ...r]) => [...at(x, y, z), ...r]),
    { sides: 14, ends: [0, 0.6], bones: hand, paint: skin(), grain },
  );
  const chain = (name, base, parts, r) => {
    let y = base[1];
    const stops = [y];
    parts.forEach((n, i) => {
      out.at[`${name}${i}.${s}`] = at(base[0], y, base[2]);
      y -= n;
      stops.push(y);
    });
    const pts = [
      [base[0], base[1] + 0.006, r * 1.08],
      ...stops.slice(0, 3).flatMap((v, i) => [
        [base[0], v, r * (1.06 - 0.07 * i)],
        [base[0], mix(v, stops[i + 1], 0.5), r * (0.95 - 0.06 * i)],
      ]),
      [base[0], y + r * 0.7, r * 0.8],
    ];
    tube(
      out,
      pts.map(([x, v, w]) => [...at(x, v, base[2]), w * 0.93, w]),
      {
        sides: detail > 0.8 ? 9 : 5,
        steps: detail > 0.8 ? 2 : 1,
        ends: [0, 0.9],
        grain,
        bones: ([, py]) => {
          const d = py - wrist[1],
            a = smooth(span(d, stops[1] + 0.003, stops[1] - 0.003)),
            b = smooth(span(d, stops[2] + 0.003, stops[2] - 0.003)),
            c = smooth(span(d, stops[0] + 0.004, stops[0] - 0.004));
          return [
            [`hand.${s}`, 1 - c],
            [`${name}0.${s}`, c * (1 - a)],
            [`${name}1.${s}`, a * (1 - b)],
            [`${name}2.${s}`, b],
          ];
        },
        paint: (p, a) => {
          const d = p[1] - wrist[1],
            back = Math.sin(a) * k,
            nail = smooth(span(back, 0.55, 0.75)) * smooth(span(d, y + r * 3, y + r * 2.4)),
            c = skin(1 - 0.22 * bump(d - stops[1], 0.0014) - 0.18 * bump(d - stops[2], 0.0012))(p);
          return [...blend(c.slice(0, 3), [0.75, 0.5, 0.42], 0.55 * nail), mix(c[3], 0.3, nail)];
        },
      },
    );
  };
  for (const [i, f] of FINGERS.entries())
    chain(
      `finger${i}`,
      [0, -0.054, f.z],
      [0.45, 0.3, 0.25].map((n) => n * f.long),
      f.thick,
    );
  chain("thumb", [-k * 0.004, -0.014, 0.0165], [0.027, 0.02, 0.0165], 0.0071);
}
