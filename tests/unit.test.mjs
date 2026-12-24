import assert from "node:assert/strict"; import { test } from "node:test";
import { dice, Follower, path, span } from "../kit/motion.mjs"; import { options, sizes } from "../tools/browser.mjs";

test("the follower arrives without passing its target, at any frame rate", () => { for (const dt of [1 / 120, 1 / 60, 1 / 20, 0.1]) { const f = new Follower(0); let most = 0; for (let t = 0; t < 4; t += dt) most = Math.max(most, f.step(1, dt)); assert.ok(most <= 1 + 1e-9, `passed at ${dt}`); assert.ok(f.still && f.x === 1, `did not arrive at ${dt}`); } });
test("the same time gives the same place at any frame rate", () => { const run = (dt, n) => { const f = new Follower(0); for (let i = 0; i < n; i++) f.step(1, dt); return f.x; }; assert.ok(Math.abs(run(1 / 120, 60) - run(1 / 30, 15)) < 1e-9); });
test("a camera path goes through its points", () => { const p = [[0, 0], [1, 4], [3, 2], [4, 4]]; p.forEach((q, i) => path(p, i).forEach((v, k) => assert.ok(Math.abs(v - q[k]) < 1e-9))); });
test("chance is repeatable", () => { const a = dice(7), b = dice(7); for (let i = 0; i < 50; i++) assert.equal(a(), b()); });
test("span stays between 0 and 1", () => { assert.equal(span(-3, 0, 1), 0); assert.equal(span(9, 0, 1), 1); });
test("options and sizes", () => { assert.deepEqual(options(["site", "--stops", "9", "--each", "--out=a=b"]), { flags: { stops: "9", each: true, out: "a=b" }, rest: ["site"] }); assert.equal(sizes("800x600")[0].scale, 2); assert.throws(() => sizes("wide")); });
