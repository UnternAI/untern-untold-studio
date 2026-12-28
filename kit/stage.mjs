// A three.js stage that stays smooth: it lowers the number of pixels first, then rests, then tries again later.
export function stage(THREE, canvas, { far = 1200, near = 0.05, exposure = 1, most = 2, least = 0.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(40, 1, near, far);
  let ratio = Math.min(devicePixelRatio || 1, most),
    slow = 0,
    fast = 0,
    w = 0,
    h = 0;
  const top = ratio;
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(box.width));
    h = Math.max(1, Math.round(box.height));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  fit();
  return {
    renderer,
    scene,
    camera,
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
    // Give it the real time between two frames, in seconds, while something moves.
    feel(real) {
      if (real <= 0 || real > 0.5) return;
      if (real > 1 / 38) {
        slow++;
        fast = 0;
      } else {
        fast++;
        slow = Math.max(0, slow - 0.5);
      }
      if (slow >= 6 && ratio > least) {
        ratio = Math.max(least, ratio * 0.8);
        slow = 0;
        fit();
      }
      if (fast > 900 && ratio < top) {
        ratio = Math.min(top, ratio * 1.15);
        fast = 0;
        fit();
      }
    },
    render() {
      renderer.render(scene, camera);
    },
  };
}
