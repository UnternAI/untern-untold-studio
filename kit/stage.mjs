// A three.js stage that stays smooth: all pixels at rest, fewer of them while the page moves if the last way was slow.
//   draw({ real, moving }) { …; s.feel(real, moving); s.render(); }          with draw from kit/story.mjs
// One canvas for the page. Every further scene is a world of its own: const yard = s.world(); then s.render(yard) or water(THREE, yard).
export function stage(THREE, canvas, { far = 1200, near = 0.05, exposure = 1, most = 2, least = 0.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const worlds = [];
  let ratio = Math.min(devicePixelRatio || 1, most),
    slow = 0,
    fast = 0,
    w = 0,
    h = 0;
  const top = ratio;
  let light = ratio, // the ratio for the next way
    going = false,
    rest = 0;
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(box.width));
    h = Math.max(1, Math.round(box.height));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    for (const { camera } of worlds) shape(camera);
  };
  const shape = (camera) => {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const world = () => {
    const it = { renderer, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(40, 1, near, far) };
    if (w) shape(it.camera);
    worlds.push(it);
    return it;
  };
  const size = (to) => {
    if (to === ratio) return;
    ratio = to;
    fit();
  };
  const first = world();
  fit();
  return {
    ...first,
    world,
    fit,
    get width() {
      return w;
    },
    get height() {
      return h;
    },
    get ratio() {
      return ratio;
    },
    get tall() {
      return h > w;
    },
    // Call it in every frame, before render(): the real time since the last frame in seconds, and whether the page is moving.
    // Slow frames on one way make the next way lighter. The size changes only as a way begins and when it has ended, never in between.
    feel(real, moving) {
      if (moving && !going) {
        going = true;
        size(light);
      } else if (going && !moving) {
        rest += real;
        if (rest > 0.25) {
          going = false;
          size(top);
        }
      }
      if (!moving || real <= 0 || real > 0.5) return;
      rest = 0;
      if (real > 1 / 38) {
        slow++;
        fast = 0;
      } else {
        fast++;
        slow = Math.max(0, slow - 0.5);
      }
      if (slow >= 6 && light > least) {
        light = Math.max(least, light * 0.8);
        slow = 0;
      }
      if (fast > 900 && light < top) {
        light = Math.min(top, light * 1.15);
        fast = 0;
      }
    },
    render({ scene, camera } = first) {
      renderer.render(scene, camera);
    },
  };
}
