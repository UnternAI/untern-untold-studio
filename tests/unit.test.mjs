import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dice, Follower, path, span } from "../kit/motion.mjs";
import { problems, projects } from "../scripts/third-party.mjs";
import { checkAssets } from "../tools/assets.mjs";
import { options, sizes } from "../tools/browser.mjs";

test("the follower arrives without passing its target, at any frame rate", () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 20, 0.1]) {
    const f = new Follower(0);
    let most = 0;
    for (let t = 0; t < 4; t += dt) most = Math.max(most, f.step(1, dt));
    assert.ok(most <= 1 + 1e-9, `passed at ${dt}`);
    assert.ok(f.still && f.x === 1, `did not arrive at ${dt}`);
  }
});
test("the same time gives the same place at any frame rate", () => {
  const run = (dt, n) => {
    const f = new Follower(0);
    for (let i = 0; i < n; i++) f.step(1, dt);
    return f.x;
  };
  assert.ok(Math.abs(run(1 / 120, 60) - run(1 / 30, 15)) < 1e-9);
});
test("a camera path goes through its points", () => {
  const p = [
    [0, 0],
    [1, 4],
    [3, 2],
    [4, 4],
  ];
  for (const [i, q] of p.entries()) for (const [k, v] of path(p, i).entries()) assert.ok(Math.abs(v - q[k]) < 1e-9);
});
test("chance is repeatable", () => {
  const a = dice(7),
    b = dice(7);
  for (let i = 0; i < 50; i++) assert.equal(a(), b());
});
test("span stays between 0 and 1", () => {
  assert.equal(span(-3, 0, 1), 0);
  assert.equal(span(9, 0, 1), 1);
});
test("options and sizes", () => {
  assert.deepEqual(options(["site", "--stops", "9", "--each", "--out=a=b"]), {
    flags: { stops: "9", each: true, out: "a=b" },
    rest: ["site"],
  });
  assert.equal(sizes("800x600")[0].scale, 2);
  assert.throws(() => sizes("wide"));
});

// The asset list: a complete one passes, and every kind of gap is named.
const work = fileURLToPath(new URL("fixtures/work", import.meta.url));
const spoiled = (change) => {
  const dir = mkdtempSync(join(tmpdir(), "untold-assets-"));
  cpSync(work, dir, { recursive: true });
  const file = join(dir, "studio/assets.json");
  const list = JSON.parse(readFileSync(file, "utf8"));
  change(list, dir);
  writeFileSync(file, JSON.stringify(list));
  return checkAssets(dir).join("\n");
};
test("a complete asset list passes", () => assert.deepEqual(checkAssets(work), []));
test("gaps in the asset list are named", () => {
  const cases = [
    [(l) => delete l.look.light, /look: "light"/],
    [(l) => delete l.assets[0].hero, /exactly one asset is the hero/],
    [(l) => (l.assets[1].states = ["stand"]), /walker: a character needs more than one action/],
    [(l) => delete l.assets[2].fallback, /bell: has no fallback/],
    [(l) => delete l.assets[1].example, /walker: names no real example/],
    [(l) => Object.assign(l.assets[1], { route: "game", fact: "f1", states: ["waiting", "done"] }), /walker: a game needs its rule/],
    [
      (l) => Object.assign(l.assets[1], { route: "game", fact: "f1", rule: "Catch it.", states: ["playing"] }),
      /walker: a game needs the state "waiting"/,
    ],
    [(l) => (l.shared = { files: ["lamp.mjs"], budget_kb: 5 }), /lamp.mjs is shared; list it only there/],
    [(l) => (l.shared = { files: ["look.mjs"], budget_kb: 5 }), /shared: look.mjs does not exist/],
    [(l) => delete l.assets[0].seen, /lamp: nobody but the maker/],
    [(l) => (l.assets[0].budget_kb = 0.1), /lamp: 1 KB, the budget is 0.1 KB/],
    [(l) => (l.assets[0].files = ["gone.mjs"]), /gone.mjs does not exist/],
    [
      (l) => Object.assign(l.assets[1], { made: "licensed", author: "A. Person", source: "https://example.com", licence: "CC BY-NC 4.0" }),
      /not on the list of open licences/,
    ],
    [(l) => Object.assign(l.assets[1], { made: "generated", label: "watercolour" }), /the page never says "watercolour"/],
    [(l) => Object.assign(l.assets[0], { route: "photo", made: "generated", label: "illustration" }), /never generated/],
    [(_, dir) => writeFileSync(join(dir, "site/extra.png"), "x"), /extra.png: in the site, but not in the list/],
    [(_, dir) => writeFileSync(join(dir, "site/credits.txt"), "nothing"), /lamp: is not in credits.txt/],
  ];
  for (const [change, says] of cases) assert.match(spoiled(change), says);
});
test("a made picture of something real under an open licence is fine", () =>
  assert.equal(
    spoiled((l) =>
      Object.assign(l.assets[1], { made: "licensed", author: "A. Person", source: "https://example.com", licence: "CC BY-SA 4.0" }),
    ),
    "",
  ));

test("work of other projects is whole, unchanged, licensed and thanked", () => {
  assert.deepEqual(problems(), []);
  const notices = readFileSync("THIRD_PARTY_NOTICES.md", "utf8");
  for (const p of projects()) assert.ok(p.licences.length && notices.includes(`github.com/${p.repo}/tree/${p.commit}`), p.repo);
});
