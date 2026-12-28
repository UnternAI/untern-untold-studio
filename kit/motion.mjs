// Small motion pieces, no dependencies. All of them give the same result at any frame rate.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const span = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const smoother = (x) => {
  x = clamp(x);
  return x * x * x * (x * (6 * x - 15) + 10);
};

// Rises, stays, falls: how present something is around its own moment.
export const during = (x, a, b, soft = 0.08) => smooth(span(x, a - soft, a)) * (1 - smooth(span(x, b, b + soft)));

// Critically damped follower with the exact solution, so a slow frame cannot overshoot.
export class Follower {
  constructor(value = 0, { pull = 9, end = 1e-4 } = {}) {
    this.x = value;
    this.v = 0;
    this.pull = pull;
    this.end = end;
  }
  step(target, dt) {
    const w = this.pull,
      d = this.x - target,
      c = this.v + w * d,
      e = Math.exp(-w * dt);
    this.x = target + (d + c * dt) * e;
    this.v = (c - w * (d + c * dt)) * e;
    if (Math.abs(this.x - target) < this.end && Math.abs(this.v) < this.end * w) {
      this.x = target;
      this.v = 0;
    }
    return this.x;
  }
  jump(value) {
    this.x = value;
    this.v = 0;
  }
  get still() {
    return this.v === 0;
  }
}

// A spring for things that answer a hand. As it is, it goes about 7% past the target and comes back.
// damp 22 stops metal and stone without that. With another stiff: damp = 2 * sqrt(stiff).
export class Spring {
  constructor(value = 0, { stiff = 120, damp = 14 } = {}) {
    this.x = value;
    this.v = 0;
    this.stiff = stiff;
    this.damp = damp;
  }
  step(target, dt) {
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      this.v += (this.stiff * (target - this.x) - this.damp * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  push(v) {
    this.v += v;
  }
}

// Repeatable randomness: the same seed gives the same picture on every visit.
export function dice(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Slow wandering that never repeats in sight: three sines with unrelated periods.
export const drift = (t, seed = 0) =>
  0.5 * Math.sin(t * 0.61 + seed * 1.7) + 0.31 * Math.sin(t * 1.13 + seed * 2.9 + 1) + 0.19 * Math.sin(t * 2.07 + seed * 4.1 + 2);

// Smooth path through points of any dimension (centripetal Catmull-Rom is not needed for camera keys this far apart).
export function path(points, x) {
  const n = points.length - 1,
    i = clamp(Math.floor(x), 0, n - 1),
    t = clamp(x - i),
    p = (k) => points[clamp(k, 0, n)];
  const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  return b.map(
    (_, k) =>
      0.5 *
      (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
  );
}
