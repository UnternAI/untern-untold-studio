// What the starters promise in their first lines, without a browser. Their pictures are tested in kit.test.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { diagram } from "../kit/diagram.mjs";
import { hand } from "../kit/draw.mjs";
import { figure, group } from "../kit/figure.mjs";
import { play } from "../kit/game.mjs";
import { dice } from "../kit/motion.mjs";
import { finish, knock, recipe, silence } from "../kit/sound.mjs";
import * as THREE from "../shelf/three/three.min.js";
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
