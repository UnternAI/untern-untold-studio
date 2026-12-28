// The nets a person of kit/figure.mjs is made of, and the measures its parts share. All in parts of the body height.
import { clamp, mix, path } from "../motion.mjs";

export const TAU = Math.PI * 2;
export const HEAD = 1 / 7.3; // the head in parts of the height; all shapes below are in parts of the height too
export const SIDE = { left: 1, right: -1 };
export const FINGERS = [0.0172, 0.006, -0.0052, -0.016].map((z, i) => ({
  z,
  long: [0.046, 0.051, 0.047, 0.038][i],
  thick: [0.0057, 0.0058, 0.0055, 0.0049][i],
}));
export const PALM = { deep: 0.0105, at: 0.041, tilt: 0.22 }; // half its thickness; where a held thing lies; how slanted it lies
export const EYE = { x: 0.146, y: 0.462, r: 0.066 }; // in parts of the head
export const bump = (x, s) => Math.exp(-(x * x) / (2 * s * s));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => a.map((n) => n / (Math.hypot(...a) || 1));
export const blend = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
export const table = (rows) => (y) => {
  let i = 0;
  while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
  return path(rows, i + clamp((y - rows[i][0]) / (rows[i + 1][0] - rows[i][0])));
};

// ── shapes: every one is a net of rows and columns, written into the same lists ──────────────
// point(u, v) gives a place, bones(p, v) who moves it, paint(p, u, v) → [r, g, b, dry]; dry 1 is matt cloth, 0 shines like water
export function net(out, rows, cols, round, point, { bones, paint, grain = [0, 1] }) {
  const first = out.pos.length / 3,
    wide = round ? cols : cols + 1;
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j < wide; j++) {
      const p = point(j / cols, i / rows),
        list = bones(p, i / rows).filter((b) => b[1] > 1e-3);
      out.pos.push(...p);
      out.colour.push(...paint(p, j / cols, i / rows));
      out.grain.push(...grain);
      for (let k = 0; k < 4; k++) {
        out.bone.push(list[k] ? out.names.indexOf(list[k][0]) : 0);
        out.weight.push(list[k] ? list[k][1] : 0);
      }
      if (i && j < cols) {
        const e = first + i * wide + j,
          n = first + i * wide + ((j + 1) % wide);
        out.index.push(e - wide, e, n - wide, e, n, n - wide);
      }
    }
}
// A soft tube through [x, y, z, across, deep]. Angle 0 is the front of a tube that runs downward. ends: how round it closes; level: rings stay flat, so that layers of cloth do not cross.
export function tube(
  out,
  points,
  { sides = 12, steps = out.steps, side = [1, 0, 0], arc = null, ends = [0, 0], shape = () => 1, level = false, ...skin },
) {
  const last = points.length - 1,
    rings = [];
  let u = side;
  for (let i = 0; i <= last * steps; i++) {
    const x = i / steps,
      a = path(points, Math.max(0, x - 0.05)),
      b = path(points, Math.min(last, x + 0.05)),
      along = level ? [0, -1, 0] : unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
      d = dot(u, along);
    u = unit(u.map((n, k) => n - along[k] * d));
    rings.push({ p: path(points, x), along, u, w: cross(along, u), v: x / last });
  }
  const dome = (r, way, round) =>
    [0.6, 0.9, 1].map((h) => {
      const far = Math.min(r.p[3], r.p[4]) * h * round * way,
        thin = Math.sqrt(1.0001 - h * h);
      return { ...r, p: [...[0, 1, 2].map((k) => r.p[k] + r.along[k] * far), r.p[3] * thin, r.p[4] * thin] };
    });
  if (ends[0]) rings.unshift(...dome(rings[0], -1, ends[0]).reverse());
  if (ends[1]) rings.push(...dome(rings.at(-1), 1, ends[1]));
  const ring = (v) => rings[Math.round(v * (rings.length - 1))],
    angle = (c) => (arc ? mix(arc[0], arc[1], c) : c * TAU);
  net(
    out,
    rings.length - 1,
    sides,
    !arc,
    (c, v) => {
      const { p, u, w, v: at } = ring(v),
        a = angle(c),
        f = shape(a, at),
        s = Math.sin(a) * p[3] * f,
        t = Math.cos(a) * p[4] * f;
      return [p[0] + u[0] * s + w[0] * t, p[1] + u[1] * s + w[1] * t, p[2] + u[2] * s + w[2] * t];
    },
    { ...skin, bones: (p, v) => skin.bones(p, ring(v).v), paint: (p, c, v) => skin.paint(p, angle(c), ring(v).v) },
  );
}
