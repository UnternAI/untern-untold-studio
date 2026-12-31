import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { dice, Follower, path, span } from "../kit/motion.mjs";
import { problems, projects } from "../scripts/third-party.mjs";
import { checkAssets, ROUTES } from "../tools/assets.mjs";
import { options, sizes } from "../tools/browser.mjs";
import { gate } from "../tools/gate.mjs";
import { fingerprint, reviewId } from "../tools/proof.mjs";
import { snapshot } from "../tools/round.mjs";
import { skills } from "../tools/skills.mjs";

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
test("a chosen pack that no brief names keeps the build closed", () => {
  const { work, put } = run();
  put("studio/state.json", { go: "without", packs: ["look", "juggling"] });
  assert.match(gate(work, "plan").join(), /there is no pack "juggling"/);
  put("studio/state.json", { go: "without", packs: ["look", "sound"] });
  put("studio/rounds/0/shots.json", { files: "x", sizes: ["375"], errors: [] });
  assert.match(gate(work, "build").join(), /briefs\/ is empty/);
  put("studio/briefs/builder.md", "Read studio/packs/look/PACK.md and third_party/obra__superpowers/nothing.md");
  assert.deepEqual(gate(work, "build"), [
    'pack "sound" was chosen, but no brief names packs/sound/PACK.md',
    "studio/briefs/builder.md: third_party/obra__superpowers/nothing.md does not exist",
  ]);
  put("studio/briefs/builder.md", "Read studio/packs/look/PACK.md");
  put("studio/briefs/maker-bell.md", "Read studio/packs/sound/PACK.md");
  assert.deepEqual(gate(work, "build"), []);
});
test("a round counts only with a verdict, and a repair only when a later round saw that it is gone", () => {
  const { work, put } = run();
  const round = (n, critic) => {
    put(`studio/rounds/${n}/shots.json`, { files: "x", sizes: ["375"], errors: [] });
    put(`studio/rounds/${n}/check.json`, { files: "x", must: {} });
    if (critic) put(`studio/rounds/${n}/critic.md`, critic);
  };
  round(0); // the riskiest part needs no critic
  round(1, "NO VERDICT: one folder was empty.");
  round(2, "disposition: recapture\nThe folder X is empty.");
  assert.deepEqual(gate(work, "judge"), [
    'round 1: critic.md must start with "disposition: " and one of ship, fix, rebuild, recapture',
    "round 2: the critic had no usable pictures; take them again and ask a new critic",
    'round 2: critic.md has no line "pick: X", "pick: Y" or "pick: no difference"',
  ]);
  round(1, "disposition: fix\nThe lid floats.");
  round(2, "disposition: ship\npick: Y\nThe kettle is heavier now.");
  assert.deepEqual(gate(work, "judge"), ["round 1: the critic asked for changes, but studio/findings.json holds none of them"]);
  const lid = { id: "lid", round: 1, kind: "repair", what: "the lid floats", state: "open" };
  put("studio/findings.json", [lid]);
  assert.deepEqual(gate(work, "judge"), ['finding "lid": still open']);
  put("studio/findings.json", [{ ...lid, state: "done", gone_in: 1 }]);
  assert.match(gate(work, "judge")[0], /no later round saw/);
  put("studio/findings.json", [{ ...lid, state: "parked" }]);
  assert.match(gate(work, "judge")[0], /without a reason/);
  put("studio/findings.json", [
    { ...lid, state: "done", gone_in: 2 },
    { id: "steam", round: 1, kind: "polish", state: "open" },
  ]);
  assert.deepEqual(gate(work, "judge"), []);
  put("site/index.html", "<h1>one</h1>");
  assert.match(gate(work, "release").join(), /finding "steam": still open/);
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
  const pond = { id: "pond", route: "effect", stand: "page" };
  put("studio/assets.json", { assets: [pond] });
  assert.match(gate(work, "assets")[0], /must name the round/);
  put("studio/assets.json", { assets: [{ ...pond, seen: "critic, round 1" }] });
  assert.deepEqual(gate(work, "assets"), []);
});
test("every route whose result somebody makes ends on a stand", () => {
  const { work, put } = run();
  for (const route of ROUTES.filter((r) => !["photo", "type"].includes(r))) {
    put("studio/assets.json", { assets: [{ id: "one", route, files: ["one.mjs"], seen: "critic, round 1" }] });
    assert.match(gate(work, "assets").join(), /never on its stand/, route);
  }
});
test("the command installs, removes, starts a run and refuses to overwrite one", () => {
  const dir = mkdtempSync(join(tmpdir(), "untold-cli-"));
  const untold = (...args) => spawnSync(process.execPath, ["tools/untold.mjs", ...args], { encoding: "utf8" });
  assert.equal(untold("--version").stdout.trim(), readFileSync("VERSION", "utf8").trim());
  assert.equal(untold("install", "--project", dir).status, 0);
  const skills = ["untern-story-site", "untern-story-asset", "untern-story-review"];
  for (const place of [".claude/skills", ".agents/skills"].flatMap((p) => skills.map((s) => join(p, s)))) {
    const skill = readFileSync(join(dir, place, "SKILL.md"), "utf8");
    const studio = skill.match(/The studio is in `([^`]+)`/)[1];
    assert.ok(existsSync(join(studio, "studio/lead.md")), "the installed skill finds the studio");
  }
  assert.match(readFileSync(join(dir, ".claude/agents/untold_critic.md"), "utf8"), /^name: untold_critic$/m);
  const toml = readFileSync(join(dir, ".codex/agents/untold_critic.toml"), "utf8");
  assert.match(toml, /^name = "untold_critic"$/m);
  assert.match(toml, /^shell_tool = false$/m, "in Codex the critic is blind only because it has no shell");
  assert.doesNotMatch(readFileSync(join(dir, ".codex/agents/untold_builder.toml"), "utf8"), /shell_tool/);
  assert.equal(untold("install", "--project", dir, "--to", "nothing").status, 2);
  untold("install", "--project", dir, "--remove");
  assert.ok(!existsSync(join(dir, ".claude/skills/untern-story-site")));
  assert.ok(!existsSync(join(dir, ".codex/agents/untold_critic.toml")));
  assert.equal(untold("install", "--project", dir, "--to", "codex", "--agents").status, 0);
  assert.ok(existsSync(join(dir, ".codex/agents/untold_maker.toml")) && !existsSync(join(dir, ".agents/skills/untern-story-site")));
  writeFileSync(join(dir, "note.md"), "I mend umbrellas.");
  assert.match(untold("new", join(dir, "run"), "--from", join(dir, "note.md")).stdout, /Say this to your agent/);
  assert.equal(untold("status", join(dir, "run")).status, 1);
  assert.equal(untold("new", join(dir, "run"), "--from", join(dir, "note.md")).status, 2);
  assert.equal(untold("methods", "--n", "3").stdout.trim().split("\n").length, 5, "three methods, an empty line, the credit");
  const all = untold("methods", "--n", "500").stdout;
  assert.match(all, /^Assumption Reversal: /m);
  assert.doesNotMatch(all, /^Idea Hot Potato: /m, "methods that need a group are left out");
  assert.equal(untold("dance").status, 2);
});

test("a portfolio needs a sourced decision and both directions reviewed on the winning files", () => {
  const { work, put, site } = run();
  const dir = "studio/rounds/2";
  put("site/index.html", "story");
  put("studio/state.json", { portfolio: true });
  put("studio/facts.json", [{ id: "a", source: "line 1" }]);
  assert.match(gate(work, "plan").join(), /portfolio.json needs title/);
  put("studio/portfolio.json", {
    fact: "a",
    title: "A second look",
    decision: "Ask first",
    action: "Reveal the first clue",
    return: "Show the original",
    scene: "#scene",
  });
  assert.doesNotMatch(gate(work, "plan").join(), /portfolio/);
  put("studio/report.md", "Checked.");
  put(`${dir}/shots.json`, { files: site(), sizes: ["375", "430", "1440"], errors: [] });
  put(`${dir}/check.json`, { files: site(), must: {} });
  const row = { start: 0, end: 100, errors: [], pairs: [5, 25, 50, 75, 95].map((y) => ({ percent: y, y })) };
  const view = (size) => {
    put(`${dir}/trace-${size}.jpg`, "sheet");
    return { ...row, picture: fingerprint(join(work, dir), [join(work, dir, `trace-${size}.jpg`)]) };
  };
  const record = { files: site(), tool: "trace", scene: "#scene", sizes: { 375: view(375), 430: view(430) } };
  put(`${dir}/trace.json`, record);

  assert.match(gate(work, "release").join(), /motion:/);
  for (const size of [375, 430, 1440]) put(`${dir}/sheet-${size}.jpg`, "sheet");
  const reviewed = () => reviewId(join(work, dir));
  const judge = (comment) => put(`${dir}/critic.md`, `disposition: ship\nreview: ${reviewed()}\nmotion: ${comment}`);
  judge("8/10");
  assert.match(gate(work, "release").join(), /motion:/);
  judge("375 px at 50% the clue returns on both phones.");
  put(`${dir}/sheet-1440.jpg`, "replacement");
  assert.match(gate(work, "release").join(), /review:/);
  put(`${dir}/sheet-1440.jpg`, "sheet");
  assert.deepEqual(gate(work, "release"), []);
  put(`${dir}/trace-375.jpg`, "wrong");
  assert.match(gate(work, "release").join(), /trace.json/);
  put(`${dir}/trace-375.jpg`, "sheet");
  for (const patch of [
    { files: "old" },
    { scene: "#other" },
    { sizes: { 375: row } },
    { sizes: { 375: record.sizes[375], 430: { ...record.sizes[430], pairs: [] } } },
    { sizes: { 375: record.sizes[375], 430: { ...record.sizes[430], errors: ["broken"] } } },
  ]) {
    put(`${dir}/trace.json`, { ...record, ...patch });
    judge("375 px at 50% the clue returns on both phones.");
    assert.match(gate(work, "release").join(), /trace.json/);
  }
});

test("a portfolio round freezes the draft and never reuses a review folder", () => {
  const { work, put } = run();
  put("studio/portfolio.json", { scene: "#decision" });
  put("site/index.html", "first");
  assert.throws(() => snapshot(work, "../site"), /positive/);
  const { version, files } = snapshot(work, "1");
  put("site/index.html", "edited");
  assert.equal(fingerprint(version), files);
  assert.throws(() => snapshot(work, "1"), /already exists/);
  assert.notEqual(snapshot(work, "2").files, files);
});

test("install finds its hook in a folder of any name, and leaves alone what is not ours", () => {
  const dir = mkdtempSync(join(tmpdir(), "untold-odd-"));
  const odd = join(dir, 'it\'s "a" $HOME $(touch oops) `x` $& folder');
  mkdirSync(odd);
  for (const f of ["tools", "studio", "skills", "VERSION"]) cpSync(f, join(odd, f), { recursive: true });
  mkdirSync(join(odd, "third_party"));
  const untold = (...args) =>
    spawnSync(process.execPath, [join(odd, "tools/untold.mjs"), "install", "--to", "claude", "--project", dir, ...args], {
      encoding: "utf8",
    });
  const first = untold();
  assert.equal(first.status, 0, first.stderr);
  const command = (file) => JSON.parse(readFileSync(join(dir, file), "utf8").match(/command: (".+")/)[1]);
  const ask = (text) =>
    spawnSync("/bin/sh", ["-c", text], {
      cwd: dir,
      encoding: "utf8",
      input: JSON.stringify({ agent_type: "untold_critic", tool_name: "Read", tool_input: { file_path: "/w/plan.md" } }),
    });
  assert.match(ask(command(".claude/agents/untold_critic.md")).stdout, /pictures only/);
  assert.match(command(".claude/skills/untern-story-site/SKILL.md"), /hook\.sh' stop \|\| true$/);
  assert.ok(!existsSync(join(dir, "oops")));
  const moved = ask(command(".claude/agents/untold_critic.md").replace("folder", "gone"));
  assert.equal(moved.status, 0, "the studio was moved away: nobody is held");

  writeFileSync(join(dir, ".claude/skills/untern-story-site/notes.md"), "mine");
  const clone = join(dir, "clone");
  mkdirSync(clone);
  writeFileSync(join(clone, "SKILL.md"), "the clone itself");
  rmSync(join(dir, ".claude/skills/untern-story-asset"), { recursive: true });
  symlinkSync(clone, join(dir, ".claude/skills/untern-story-asset"));
  assert.match(untold().stdout, /left alone, it is a link/);
  untold("--remove");
  assert.equal(readFileSync(join(clone, "SKILL.md"), "utf8"), "the clone itself");
  assert.equal(readFileSync(join(dir, ".claude/skills/untern-story-site/notes.md"), "utf8"), "mine");
  assert.ok(!existsSync(join(dir, ".claude/skills/untern-story-review")) && !existsSync(join(dir, ".claude/agents/untold_critic.md")));
});

test("an installed skill that was used stands in the end report", () => {
  const work = mkdtempSync(join(tmpdir(), "untold-report-"));
  mkdirSync(join(work, "studio"));
  mkdirSync(join(work, "site"));
  writeFileSync(join(work, "site/index.html"), "<h1>x</h1>");
  writeFileSync(join(work, "studio/state.json"), JSON.stringify({ skills: { choreograph: "installed 1.2.0", gestures: "ours" } }));
  writeFileSync(join(work, "studio/report.md"), "A page about x.");
  const missing = () => gate(work, "release").filter((m) => m.includes("installed skill"));
  assert.deepEqual(missing(), ['studio/report.md does not name the installed skill "choreograph" (installed 1.2.0)']);
  writeFileSync(join(work, "studio/report.md"), "A page about x. Used: choreograph 1.2.0, installed.");
  assert.deepEqual(missing(), []);
});

test("a skill that is installed is found by its name and its words, and nothing is installed or changed", () => {
  const home = mkdtempSync(join(tmpdir(), "untold-skills-"));
  const project = join(home, "project");
  const put = (f, text) => {
    mkdirSync(dirname(join(home, f)), { recursive: true });
    writeFileSync(join(home, f), text);
  };
  const ours = readFileSync("third_party/anthropics__skills/skills/frontend-design/SKILL.md", "utf8");
  put(".claude/plugins/cache/shop/frontend-design/1.0.0/skills/frontend-design/SKILL.md", `${ours}\nOne line more.\n`);
  put(".agents/skills/frontend-design/SKILL.md", ours);
  symlinkSync(join(home, "nowhere"), join(home, ".agents/skills/broken"));
  symlinkSync(home, join(home, ".agents/skills/frontend-design/up"));
  mkdirSync(join(home, ".agents/skills/odd/SKILL.md"), { recursive: true });
  put("project/.claude/skills/retro/SKILL.md", "---\nname: retro\ndescription: Old games on old screens.\n---\n");
  put(".claude/plugins/cache/x/untern-untold-studio/9.9.9/third_party/a/SKILL.md", ours);
  const list = skills({ project, env: {}, home });
  assert.equal(list.length, 17, "docs and process/README.md speak of seventeen");
  for (const s of list) assert.ok(s.name && existsSync(s.ours), s.ours);
  const by = Object.fromEntries(list.map((s) => [s.name, s.installed]));
  assert.deepEqual(
    by["frontend-design"].map(({ tool, call, same }) => [tool, call, same]),
    [
      ["Codex", "frontend-design", true],
      ["Claude Code", "frontend-design:frontend-design", false],
    ],
  );
  assert.equal(by["frontend-design"][1].version, "1.0.0");
  assert.match(by["frontend-design"][0].version, /^text [0-9a-f]{8}$/, "without a version the text itself is the version");
  assert.deepEqual(by.retro, [], "the same name from somebody else is another skill");
});
