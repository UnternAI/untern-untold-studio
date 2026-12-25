import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dice, Follower, path, span } from "../kit/motion.mjs";
import { problems, projects } from "../scripts/third-party.mjs";
import { checkAssets } from "../tools/assets.mjs";
import { options, sizes } from "../tools/browser.mjs";
import { gate } from "../tools/gate.mjs";
import { fingerprint } from "../tools/proof.mjs";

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

// The gates: evidence must exist and belong to the files that ship.
const run = () => {
  const work = mkdtempSync(join(tmpdir(), "untold-gate-"));
  const put = (name, value) => {
    mkdirSync(join(work, name, ".."), { recursive: true });
    writeFileSync(join(work, name), typeof value === "string" ? value : JSON.stringify(value));
  };
  return { work, put, site: () => fingerprint(join(work, "site")) };
};
test("a gate stays closed until its evidence is there", () => {
  const { work, put } = run();
  assert.match(gate(work, "read")[0], /facts.json is missing/);
  put("studio/facts.json", [
    { id: "a", fact: "It rains.", source: "line 1" },
    { id: "a", fact: "It stops." },
  ]);
  assert.deepEqual(gate(work, "read"), ['fact "a": id is missing or used twice', 'fact "a": has no source']);
  put("studio/facts.json", { facts: [{ id: "a", fact: "It rains.", source: "line 1" }] });
  assert.deepEqual(gate(work, "read"), []);
  put("studio/ideas/one.md", "an idea");
  assert.equal(gate(work, "story").length, 2);
  put("studio/ideas/two.md", "another");
  put("studio/ideas/choice.md", "the second, because …");
  assert.deepEqual(gate(work, "story"), []);
  put("studio/plan.md", "The story in one sentence.");
  assert.match(gate(work, "plan").join(), /"go" must be/);
});
test("only files that were pictured and checked as they are may ship", () => {
  const { work, put, site } = run();
  put("site/index.html", "<h1>one</h1>");
  put("studio/report.md", "Done.");
  const evidence = () => {
    put("studio/rounds/1/shots.json", { files: site(), sizes: ["375", "430", "1440"], errors: [] });
    put("studio/rounds/1/check.json", { files: site(), must: {} });
  };
  assert.equal(gate(work, "release").length, 4);
  evidence();
  assert.deepEqual(gate(work, "release"), []);
  put("site/index.html", "<h1>one!</h1>");
  assert.equal(gate(work, "release").length, 4, "one changed letter closes the gate");
  evidence();
  put("studio/rounds/1/check.json", { files: site(), must: { "text covered": ["x"] } });
  assert.deepEqual(gate(work, "release"), ["the fixed checks found: text covered"]);
});
test("an asset that changed after its stand must go back to it", () => {
  const { work, put } = run();
  put("site/kettle.mjs", "export const build = 1;");
  put("studio/assets.json", { assets: [{ id: "kettle", route: "model", files: ["kettle.mjs"], seen: "critic, round 1" }] });
  assert.match(gate(work, "assets")[0], /never on its stand/);
  const files = fingerprint(join(work, "site"), [join(work, "site/kettle.mjs")]);
  put("studio/stands/kettle/stand.json", { files, must: [] });
  assert.deepEqual(gate(work, "assets"), []);
  put("site/kettle.mjs", "export const build = 2;");
  assert.deepEqual(gate(work, "assets"), ["kettle: changed since it was on its stand"]);
});
test("the command installs, removes, starts a run and refuses to overwrite one", () => {
  const dir = mkdtempSync(join(tmpdir(), "untold-cli-"));
  const untold = (...args) => spawnSync(process.execPath, ["bin/untold.mjs", ...args], { encoding: "utf8" });
  assert.equal(untold("--version").stdout.trim(), readFileSync("VERSION", "utf8").trim());
  assert.equal(untold("install", "--project", dir).status, 0);
  for (const place of [".claude", ".agents"]) {
    const skill = readFileSync(join(dir, place, "skills/untern-story-site/SKILL.md"), "utf8");
    const studio = skill.match(/The studio is in `([^`]+)`/)[1];
    assert.ok(existsSync(join(studio, "studio/lead.md")), "the installed skill finds the studio");
  }
  assert.equal(untold("install", "--project", dir, "--to", "nothing").status, 2);
  untold("install", "--project", dir, "--remove");
  assert.ok(!existsSync(join(dir, ".claude/skills/untern-story-site")));
  writeFileSync(join(dir, "note.md"), "I mend umbrellas.");
  assert.match(untold("new", join(dir, "run"), "--from", join(dir, "note.md")).stdout, /Say this to your agent/);
  assert.equal(untold("status", join(dir, "run")).status, 1);
  assert.equal(untold("new", join(dir, "run"), "--from", join(dir, "note.md")).status, 2);
  assert.equal(untold("dance").status, 2);
});
