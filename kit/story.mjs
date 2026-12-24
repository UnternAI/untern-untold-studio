// The scroll story: turns the page's scroll into one smooth number and tells the page when to draw.
//
//   story({ scenes: "[data-scene]", draw({ at, scene, local, life, dt, still }) { ... } })
//
// at     0 … n-1. A whole number is a stop: a complete picture with its text. The page owns the pace: `hold` keeps the picture
//        still around a stop, the way between two stops is travelled quickly in the middle.
// y      the smoothed scroll position in pixels, for things that must travel exactly with the paper.
// life   seconds of gentle motion. It never jumps or resets, and runs down when nobody has touched the page for a while.
// breath 1 while somebody is there, runs to 0 when nobody has touched the page for a while. Use it to let things lie down.
// still  true when the reader prefers less motion: draw the finished picture of the nearest stop, nothing moves.
//
// No scroll event is cancelled and nothing is scrolled for the reader, except by a link they press.
import { clamp, Follower, smoother } from "./motion.mjs";

export function story({ scenes = "[data-scene]", draw, hold = 0.32, pull = 8, idle = 60, onScene } = {}) {
  const list = [...document.querySelectorAll(scenes)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const follow = new Follower(0, { pull });
  let tops = [],
    life = 0,
    breath = 1,
    last = 0,
    frame = 0,
    touched = performance.now(),
    now = -1,
    stopped = false;

  // Each scene stops where its middle meets the middle of the window; the first and last stop at the page ends.
  const measure = () => {
    const end = document.documentElement.scrollHeight - innerHeight;
    tops = list.map((s, i) =>
      i === 0 ? 0 : i === list.length - 1 ? end : clamp(s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, 0, end),
    );
    wake();
  };
  const raw = () => {
    const y = scrollY;
    let i = 0;
    while (i < tops.length - 2 && y > tops[i + 1]) i++;
    return clamp(i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]), 0, list.length - 1);
  };
  const pace = (x) => {
    const i = Math.min(Math.floor(x), list.length - 2),
      t = x - i,
      h = hold / 2;
    return i + smoother(clamp((t - h) / (1 - hold)));
  };

  const step = (time) => {
    frame = 0;
    const real = last ? (time - last) / 1000 : 0,
      dt = Math.min(real, 0.1);
    last = time;
    const still = calm.matches,
      target = raw();
    if (still) follow.jump(Math.round(target));
    else follow.step(target, dt);
    const quiet = (time - touched) / 1000 > idle;
    breath = still ? 0 : clamp(breath + (quiet ? -dt / 4 : dt / 1.5));
    life += dt * breath;
    const at = pace(follow.x),
      scene = clamp(Math.round(at), 0, list.length - 1);
    if (scene !== now) {
      now = scene;
      for (const [i, s] of list.entries()) s.classList.toggle("is-here", i === scene);
      document.documentElement.dataset.at = list[scene].id || String(scene);
      onScene?.(scene, list[scene]);
    }
    const way = Math.min(Math.floor(follow.x), list.length - 2),
      y = tops[way] + (tops[way + 1] - tops[way]) * (follow.x - way);
    draw({ at, y, scene, local: at - scene, life, breath, dt, real, still, moving: !follow.still, speed: follow.v });
    if (!stopped && (breath > 0 || !follow.still)) wake();
    else last = 0; // a hidden tab gets no frames by itself
  };
  function wake() {
    if (!frame) frame = requestAnimationFrame(step);
  }
  const touch = () => {
    touched = performance.now();
    wake();
  };

  addEventListener("scroll", touch, { passive: true });
  for (const e of ["pointermove", "pointerdown", "keydown"]) addEventListener(e, touch, { passive: true });
  document.addEventListener("visibilitychange", () => {
    last = 0;
    if (!document.hidden) touch();
  });
  addEventListener("resize", measure);
  calm.addEventListener("change", touch);
  new ResizeObserver(measure).observe(document.body);
  document.fonts?.ready.then(measure);
  measure();
  follow.jump(raw());

  // The picture tools ask here for the moments worth looking at: every stop and the middle of every way.
  window.__stops = () =>
    tops.flatMap((y, i) => [
      { y: Math.round(y), name: list[i].id || `scene ${i}` },
      ...(i < tops.length - 1 ? [{ y: Math.round((y + tops[i + 1]) / 2), name: `${list[i].id || i} →` }] : []),
    ]);
  return {
    touch,
    wake,
    measure,
    stop() {
      stopped = true;
    },
    get at() {
      return pace(follow.x);
    },
    go: (i) => scrollTo({ top: tops[i], behavior: calm.matches ? "instant" : "smooth" }),
  };
}
