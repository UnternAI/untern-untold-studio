// What the starters promise in their first lines, without a browser. Their pictures are tested in kit.test.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { diagram } from "../kit/diagram.mjs";
import { hand } from "../kit/draw.mjs";
import { figure, group } from "../kit/figure.mjs";
import { play } from "../kit/game.mjs";
import { dice } from "../kit/motion.mjs";
import { finish, knock, recipe, silence } from "../kit/sound.mjs";
import { stage } from "../kit/stage.mjs";
import { warm } from "../kit/warm.mjs";
import { water } from "../kit/water.mjs";
import * as THREE from "../shelf/three/three.min.js";
import { fakeGL } from "./fixtures/fakegl.mjs";
import { nothing, right, rule, slow, wrong } from "./fixtures/kit/game/play.mjs";

test("a foot stays where it was put while the body walks on", () => {
  const p = figure(THREE, { height: 1.7, seed: 3, detail: 0.3 });
  const placed = {};
  for (let i = 0; i <= 200; i++) {
    const way = (i / 200) * 4 * p.step;
    p.pose("walk", way);
    for (const [side, half] of Object.entries({ left: 0, right: 0.5 })) {
      const cycle = way / (2 * p.step) + half;
      // The heel comes down first and rolls; then the ball of the foot carries until the foot lifts.
      if (cycle % 1 < 0.1 || cycle % 1 > 0.6) continue;
      const foot = p.bones[`foot.${side}`];
      foot.updateWorldMatrix(true, false);
      const ball = foot.localToWorld(new THREE.Vector3(0, -0.04, 0.064));
      const step = side + Math.floor(cycle);
      placed[step] ??= ball;
      const slip = ball.distanceTo(placed[step]);
      assert.ok(slip < 0.002, `${side} foot slides ${(slip * 1000).toFixed(1)} mm`);
    }
  }
});
test("a hand closes round a handle of any thickness", () => {
  const p = figure(THREE, { height: 1.6, build: 0.4, seed: 5, detail: 0.3 });
  for (const radius of [0.006, 0.02, 0.035])
    for (const side of ["left", "right"]) {
      p.pose("stand", 0);
      const missing = p.grip(side, [side === "left" ? 0.1 : -0.1, 1.05, 0.32], [0, 1, 0], { radius });
      assert.ok(missing < 0.001, `${side}, radius ${radius}: ${missing} m are missing`);
    }
});
test("a group is the same for the same seed, and nobody in it is somebody else again", () => {
  const people = () => group(THREE, { count: 5, near: 2, seed: 9, detail: 0.3 }).people;
  const [a, b] = [people(), people()];
  const shape = (p) => Array.from(p.mesh.geometry.attributes.position.array.slice(0, 3000));
  a.forEach((p, i) => {
    assert.deepEqual(shape(p), shape(b[i]));
  });
  assert.equal(new Set(a.map((p) => p.height.toFixed(3))).size, 5);
});

test("a new line in a drawing leaves all others as they were", () => {
  const draw = (more) => {
    const pen = hand({ seed: 4 });
    pen.form("pot", "M100 100 L200 100 L190 220 L110 220 Z", { wash: "#c8693f" });
    if (more) pen.line("crack", "M120 120 L140 180");
    pen.form("lid", "M90 80 L210 80 L210 100 L90 100 Z", { wash: "#c8693f" });
    return pen.svg(1, 300, 300).match(/ d="[^"]+"/g);
  };
  const [plain, more] = [draw(false), draw(true)];
  assert.ok(more.length > plain.length);
  assert.deepEqual(
    plain.filter((d) => !more.includes(d)),
    [],
  );
});

test("a diagram carries the fact of every number, and refuses one without", () => {
  const make = (fact, view = { form: "bars", by: "baked" }) =>
    diagram({
      width: 343,
      height: 300,
      colours: { rye: "#7a4a2b", white: "#c99a4b" },
      marks: [
        { id: "rye", name: "Rye", amounts: { baked: { value: 48, say: "48", fact: "f3" } } },
        { id: "white", name: "White", amounts: { baked: { value: 24, say: "24", fact } } },
      ],
      views: [view],
    });
  const svg = make("f4").svg(0);
  assert.match(svg, /data-fact="f3"/);
  assert.match(svg, /data-fact="f4"/);
  assert.match(make("f4").table(), /24/);
  assert.throws(() => make(undefined), /fact/);
  assert.throws(() => make("f4", { form: "change", by: "baked" }), /what became of it/);
});

test("a sound is as loud as it should be, and a recipe says what it cannot play", () => {
  const out = silence(44100, 0.5);
  knock(out, 44100, { at: 0.002, f: 900, modes: [[1, 0.05, 1]], roll: dice(1) });
  const peak = finish(out, 44100, -9).reduce((most, x) => Math.max(most, Math.abs(x)), 0);
  assert.ok(Math.abs(20 * Math.log10(peak) + 9) < 0.1, `${20 * Math.log10(peak)} dB`);
  assert.throws(() => recipe({ layers: [{ type: "tone", wave: "formant", freq: 200, d: 0.1 }] }, 44100), /formant/);
});

test("the game starter plays the same game twice, and only the right hand wins", () => {
  for (const [name, { inputs, options, end }] of Object.entries({ right, nothing, wrong, slow })) {
    const got = play(rule, inputs, options);
    assert.deepEqual(got, play(rule, inputs, options), `${name}: the same inputs give another game`);
    const { is, paused, said, state } = got;
    const { says, said: onTheWay, ...wanted } = end;
    for (const [key, value] of Object.entries(wanted)) assert.equal({ is, paused, ...state }[key], value, `${name}: ${key}`);
    if (says) assert.equal(said.at(-1), says, name);
    if (onTheWay) assert.ok(said.includes(onTheWay), `${name}: never said "${onTheWay}"`);
  }
  assert.equal(play(rule, right.inputs).is, "done");
  assert.notEqual(play(rule, nothing.inputs).is, "done");
});

test("the canvas keeps all its pixels at rest, and never changes size on the way", () => {
  const sizes = [];
  class Renderer {
    setPixelRatio(r) {
      sizes.push(r);
    }
    setSize() {}
  }
  class Thing {
    updateProjectionMatrix() {}
  }
  globalThis.devicePixelRatio = 2;
  const s = stage(
    { WebGLRenderer: Renderer, Scene: Thing, PerspectiveCamera: Thing },
    { getBoundingClientRect: () => ({ width: 375, height: 812 }) },
  );
  delete globalThis.devicePixelRatio;
  const way = (real, frames = 40) => {
    const before = [];
    for (let i = 0; i < frames; i++) {
      s.feel(real, true);
      before.push(s.ratio);
    }
    assert.equal(new Set(before).size, 1, "the size changed on the way");
    s.feel(real, false); // a short stop of the finger is not the end of the way
    assert.equal(s.ratio, before[0]);
    for (let i = 0; i < 20; i++) s.feel(1 / 60, false);
    assert.equal(s.ratio, 2, "at rest all pixels are back");
    return before[0];
  };
  assert.equal(way(1 / 60), 2, "nothing was slow yet");
  assert.equal(way(1 / 20), 2, "a slow way is not touched while it runs");
  const lighter = way(1 / 20);
  assert.ok(lighter < 2, "the next one is lighter");
  for (let i = 0; i < 6; i++) way(1 / 20);
  assert.equal(way(1 / 60), 0.75, "never under the least");
  for (let i = 0; i < 12; i++) way(1 / 60, 950);
  assert.equal(way(1 / 60), 2, "fast ways give the pixels back");
});

const calm = { at: () => ({ here: [] }), again() {} };
// Frames come when the test says so. Between two of them everything that waits for a promise has its turn.
const frames = () => {
  let queue = [];
  let time = 0;
  globalThis.requestAnimationFrame = (act) => queue.push(act);
  return async (n, ms = 16) => {
    for (let i = 0; i < n; i++) {
      await new Promise((r) => setTimeout(r, 0));
      const now = queue;
      queue = [];
      time += ms;
      for (const act of now) act(time);
    }
    await new Promise((r) => setTimeout(r, 0));
  };
};
const world = (renderer, name, more = {}) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  const texture = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  texture.needsUpdate = true;
  const box = new THREE.BoxGeometry();
  const inside = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ map: texture }));
  inside.position.z = -5;
  const beside = new THREE.Mesh(new THREE.SphereGeometry(), new THREE.MeshBasicMaterial());
  beside.position.x = 500;
  const hidden = new THREE.Mesh(new THREE.ConeGeometry(), new THREE.MeshPhongMaterial());
  hidden.visible = false;
  hidden.position.z = -5;
  scene.add(new THREE.DirectionalLight(), inside, beside, hidden);
  return { name, scene, camera, hidden, beside, draw: () => renderer.render(scene, camera), ...more };
};
const ASKS = /^(linkProgram|getProgramParameter|getProgramInfoLog|getShaderInfoLog|texImage|texSubImage|texStorage|bufferData)/;

test("after the warming the first real picture builds nothing, sends nothing and asks nothing", async () => {
  const run = frames();
  const { canvas, state } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const live = [];
  const list = ["gate", "yard"].map((name) => world(renderer, name, { live: (on) => live.push([name, on]) }));
  state.log.length = 0;
  const warmed = warm(renderer, list, { at: () => ({ here: "gate" }), again() {} });
  assert.ok(!warmed.has("gate"));
  await run(80);
  await warmed.all;
  const order = ["linkProgram", "fenceSync", "texSubImage2D", "drawElements"].map((call) => state.log.indexOf(call));
  assert.ok(!order.includes(-1), `${order}`);
  assert.deepEqual(
    order,
    order.toSorted((a, b) => a - b),
    "programs, a fence, textures, a drawing",
  );
  assert.deepEqual(live, [
    ["gate", true],
    ["yard", true],
  ]);
  assert.equal(list[0].hidden.visible, false, "what was hidden is hidden again");
  assert.ok(state.log.some((call) => ASKS.test(call)));
  state.log.length = 0;
  for (const s of list) {
    s.hidden.visible = true;
    s.beside.position.set(0, 0, -5);
    s.draw();
  }
  assert.deepEqual(
    state.log.filter((call) => ASKS.test(call)),
    [],
  );
});
test("water is warmed the way it is drawn: into its own target first", async () => {
  const late = {}; // programs that are built only in the drawing, all at once
  for (const own of [true, false]) {
    const run = frames();
    const { canvas, state } = fakeGL();
    const renderer = new THREE.WebGLRenderer({ canvas });
    const { scene, camera } = world(renderer, "gate");
    const sea = water(THREE, { renderer, scene, camera });
    const built = () => state.log.filter((call) => call === "linkProgram").length;
    const draw = () => {
      const before = built();
      sea.draw({ life: 1 });
      late[own] ??= built() - before;
    };
    const warmed = warm(renderer, [{ name: "gate", scene, camera, draw, ...(own && { target: sea.target }) }], calm);
    for (let i = 0; i < 80; i++) {
      await run(1);
      assert.equal(renderer.getRenderTarget(), null, "between two frames the page draws on its canvas");
    }
    await warmed.all;
    state.log.length = 0;
    sea.draw({ life: 2 });
    assert.equal(built(), 0);
  }
  assert.equal(late.true, 1, "only the pass of the water itself");
  assert.ok(late.false > 1, "without the target the scene is built a second time");
});
test("a late scene is prepared while the page rests, goes live out of sight, and holds up nobody", async () => {
  const run = frames();
  const { canvas, state } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const now = { here: ["gate"], moving: true };
  state.waits = 100; // a slow chip: the time is over before the first scene is done
  const list = ["gate", "yard", "barn"].map((name) => world(renderer, name));
  const warmed = warm(renderer, list, { at: () => now, again() {}, limit: 1 });
  await run(300);
  const before = state.log.length;
  await run(50);
  assert.equal(state.log.length, before, "nothing is done while the page moves");
  now.moving = false;
  await run(1200);
  await warmed.all;
  assert.ok(!warmed.has("gate"), "not under the eyes of the reader");
  assert.ok(warmed.has("yard") && warmed.has("barn"), "the others do not wait for it");
  now.here = ["yard", "barn"];
  await run(2);
  assert.ok(warmed.has("gate"));
});
test("the time a file needs counts: what comes after the limit goes live out of sight", async () => {
  const run = frames();
  const { canvas } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const now = { here: ["gate"] };
  const come = {};
  const file = (name) => new Promise((resolve) => (come[name] = () => resolve(world(renderer, name))));
  const list = ["gate", "yard"].map((name) => ({ name, load: () => file(name) }));
  const warmed = warm(renderer, list, { at: () => now, again() {}, limit: 1 });
  await run(100); // 1.6 s
  come.gate();
  await run(60);
  assert.ok(!warmed.has("gate"), "not under the eyes of the reader");
  now.here = ["yard"];
  await run(2);
  assert.ok(warmed.has("gate"), "it does not wait for the file of the next scene");
});
test("the limit is real time: slow frames do not make it longer, a hidden page does", async (t) => {
  const { canvas } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const said = t.mock.method(console, "error", () => {});
  const page = Object.assign(new EventTarget(), { hidden: false });
  globalThis.document = page;
  t.after(() => delete globalThis.document);
  const show = (on) => {
    page.hidden = !on;
    page.dispatchEvent(new Event("visibilitychange"));
  };
  const visit = () => {
    let come;
    const load = () => new Promise((resolve) => (come = () => resolve(world(renderer, "gate"))));
    const run = frames();
    const warmed = warm(renderer, [{ name: "gate", load }], { at: () => ({ here: ["gate"] }), again() {}, limit: 6 });
    return { run, warmed, come: () => come() };
  };
  // A weak machine: every frame takes a second and a half.
  const weak = visit();
  await weak.run(4, 1500);
  assert.equal(said.mock.callCount(), 0, "not before its time");
  await weak.run(3, 1500);
  assert.equal(said.mock.callCount(), 1, "after six seconds the reader hears that the file has not come");
  weak.come();
  await weak.run(40, 1500);
  assert.ok(!weak.warmed.has("gate"), "what is late does not go live in front of the reader");
  // The reader looks at another page for an hour. No frames come meanwhile.
  const away = visit();
  await away.run(10);
  show(false);
  await away.run(1, 3600e3);
  show(true);
  away.come();
  await away.run(40);
  assert.ok(away.warmed.has("gate"), "time that nobody saw does not count");
  assert.equal(said.mock.callCount(), 1);
});
test("a scene is on the canvas in the frame in which its still picture goes", async () => {
  const run = frames();
  const { canvas } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const now = { here: ["gate"] };
  const seen = []; // what the page painted last, each time a still picture goes
  let painted = "";
  const list = ["gate", "yard"].map((name) => {
    const it = world(renderer, name, { live: () => seen.push([name, painted]) });
    return { ...it, draw: () => (painted = `${name} at work`) };
  });
  const warmed = warm(renderer, list, { at: () => now, again: () => (painted = now.here.filter((name) => warmed.has(name)).join()) });
  await run(80);
  assert.deepEqual(seen, [
    ["gate", "gate"],
    ["yard", "gate"],
  ]);
});
const broken = (it) => {
  const m = new THREE.ShaderMaterial({ vertexShader: "void main() { gl_Position = vec4(0.0); }", fragmentShader: "not a shader" });
  it.scene.add(new THREE.Mesh(new THREE.BoxGeometry(), m));
  return it;
};
test("a scene that fails keeps its still picture and stops nobody", async (t) => {
  const run = frames();
  const { canvas } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const said = t.mock.method(console, "error", () => {});
  const list = [
    { name: "no file", load: async () => Promise.reject(new Error("404")) },
    world(renderer, "gate", {
      draw() {
        throw new Error("a fault of the page");
      },
    }),
    { name: "no camera", load: async () => ({ scene: new THREE.Scene(), camera: undefined }) },
    { name: "no program", load: async () => broken(world(renderer, "no program")) },
    { name: "yard", load: async () => world(renderer, "yard") },
  ];
  const warmed = warm(renderer, list, calm);
  await run(120);
  await warmed.all;
  assert.deepEqual(
    list.map((s) => warmed.has(s.name)),
    [false, false, false, false, true],
  );
  assert.equal(said.mock.callCount(), 4);
  assert.match(String(said.mock.calls[3].arguments[1]), /a program does not build/);
  assert.throws(() => warm(renderer, []), /at\(\) and again\(\)/);
});
test("a file that never comes holds up nobody, and one that comes late has its turn", async (t) => {
  const run = frames();
  const { canvas } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const said = t.mock.method(console, "error", () => {});
  let come;
  const list = [
    { name: "gate", load: () => new Promise(() => {}) },
    { name: "yard", load: () => new Promise((resolve) => (come = () => resolve(world(renderer, "yard")))) },
    world(renderer, "barn"),
  ];
  const warmed = warm(renderer, list, { ...calm, limit: 1 });
  await run(300);
  await warmed.all;
  assert.ok(warmed.has("barn"));
  assert.equal(said.mock.callCount(), 2, "the picture tools can read what is missing");
  await run(3);
  let asked = 0;
  const own = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (act) => asked++ && own(act);
  await run(3);
  assert.equal(asked, 0, "the page can rest while a file is missing");
  globalThis.requestAnimationFrame = own;
  come();
  await run(60);
  assert.ok(warmed.has("yard"));
  assert.ok(!warmed.has("gate"));
});
test("every world of a stage keeps the shape of the canvas", () => {
  class Renderer {
    setPixelRatio() {}
    setSize() {}
    render(...what) {
      this.last = what;
    }
  }
  const box = { width: 375, height: 750 };
  globalThis.devicePixelRatio = 1;
  const s = stage({ ...THREE, WebGLRenderer: Renderer }, { getBoundingClientRect: () => box });
  delete globalThis.devicePixelRatio;
  const yard = s.world();
  assert.equal(yard.camera.aspect, 0.5);
  box.width = 1500;
  s.fit();
  assert.deepEqual([s.camera.aspect, yard.camera.aspect], [2, 2]);
  s.render(yard);
  assert.deepEqual(s.renderer.last, [yard.scene, yard.camera]);
  s.render();
  assert.deepEqual(s.renderer.last, [s.scene, s.camera]);
});
test("a lost context ends the waiting, brings the still pictures back, and everything is warmed again", async () => {
  const run = frames();
  const { canvas, state } = fakeGL();
  const renderer = new THREE.WebGLRenderer({ canvas });
  const live = [];
  const warmed = warm(renderer, [world(renderer, "gate", { live: (on) => live.push(on) })], calm);
  await run(5);
  assert.ok(!warmed.has("gate"));
  canvas.say("webglcontextlost"); // in the middle of the work, and back at once: only the new round goes on
  canvas.say("webglcontextrestored");
  await run(60);
  assert.ok(warmed.has("gate"));
  assert.deepEqual(live, [true]);
  state.lost = true;
  canvas.say("webglcontextlost");
  assert.ok(!warmed.has("gate"));
  await run(5);
  state.lost = false;
  canvas.say("webglcontextrestored");
  await run(60);
  assert.ok(warmed.has("gate"));
  assert.deepEqual(live, [true, false, true]);
});
