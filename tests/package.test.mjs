// What people install is the package and not this checkout: pack it, install it somewhere else, use it from there.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const work = mkdtempSync(join(tmpdir(), "untold-package-"));
const npm = (args, cwd = work) => {
  const r = spawnSync("npm", args, { cwd, encoding: "utf8", env: { ...process.env, npm_config_cache: join(work, "cache") } });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
};
const list = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? list(join(dir, f)) : [join(dir, f)]));

let home;
const untold = (args, options = {}) =>
  spawnSync(process.execPath, [join(home, "tools/untold.mjs"), ...args], { cwd: work, encoding: "utf8", ...options });

before(() => {
  const [{ filename }] = JSON.parse(npm(["pack", "--json", "--pack-destination", work], root));
  mkdirSync(join(work, "app"));
  writeFileSync(join(work, "app/package.json"), "{}");
  npm(["install", "--no-audit", "--no-fund", "--offline", join(work, filename)], join(work, "app"));
  home = join(work, "app/node_modules/@unternai/untold-studio");
});
after(() => rmSync(work, { recursive: true, force: true }));

test("the package holds the whole studio, every licence, and nothing of ours that is not meant for others", () => {
  for (const f of [
    "studio/lead.md",
    "studio/craft/portfolio.md",
    "tools/trace.mjs",
    "tools/round.mjs",
    "skills/untern-story-site/SKILL.md",
    ".claude-plugin/plugin.json",
    ".codex-plugin/plugin.json",
    "LICENSE",
  ])
    assert.ok(existsSync(join(home, f)), `${f} is missing`);
  const sums = JSON.parse(readFileSync(join(root, "third_party/checksums.json"), "utf8"));
  assert.deepEqual(
    Object.keys(sums).filter((f) => !existsSync(join(home, "third_party", f))),
    [],
    "work of others arrives without a file, perhaps its licence",
  );
  const files = list(home).map((f) => f.slice(home.length + 1));
  assert.deepEqual(
    files.filter((f) => /^(evals|tests(?!\/fixtures\/(kit|warm)\/)|scripts|\.github)\/|^AGENTS\.md$|look-lock|\.DS_Store/.test(f)),
    [],
  );
});

test("every file its prompts send an agent to is in the package", () => {
  const dead = [];
  for (const f of list(home).filter((f) => f.endsWith(".md") && !f.includes("third_party")))
    for (const [, to] of readFileSync(f, "utf8").matchAll(
      /`((?:\.\.\/)*(?:studio|kit|tools|shelf|tests|third_party)\/[\w./@-]+(?:\.\w+|\/))`/g,
    ))
      if (
        !existsSync(join(home, to)) &&
        !existsSync(join(home, "studio", to)) &&
        !/^studio\/(state|facts|assets|plan|findings|stands|rounds|ideas|versions|briefs|report|STOP|STEER)/.test(to)
      )
        dead.push(`${f.slice(home.length + 1)}: ${to}`);
  assert.deepEqual(dead, []);
});

test("the installed command works, and its skills find the studio", () => {
  assert.equal(untold(["--version"]).stdout.trim(), readFileSync(join(root, "VERSION"), "utf8").trim());
  assert.match(untold(["packs"]).stdout, /mini-game/);
  assert.match(untold(["methods"]).stdout, /BMAD/);
  const project = join(work, "project");
  mkdirSync(project);
  assert.equal(untold(["install", "--project", project]).status, 0);
  for (const skill of readdirSync(join(root, "skills"))) {
    const text = readFileSync(join(project, ".claude/skills", skill, "SKILL.md"), "utf8");
    assert.ok(existsSync(join(text.match(/The studio is in `([^`]+)`/)[1], "studio/lead.md")), `${skill} does not find the studio`);
  }
  writeFileSync(join(work, "note.md"), "I mend umbrellas.");
  assert.equal(untold(["new", join(work, "run"), "--from", join(work, "note.md")]).status, 0);
  assert.match(untold(["status", join(work, "run")]).stdout, /read: CLOSED/);
});

test("from a cache that is emptied one day, the studio moves to a place of its own", () => {
  const person = join(work, "person");
  const project = join(work, "other");
  mkdirSync(person);
  mkdirSync(project);
  const r = untold(["install", "--copy", "--project", project], { env: { ...process.env, HOME: person, USERPROFILE: person } });
  assert.equal(r.status, 0, r.stderr);
  const text = readFileSync(join(project, ".agents/skills/untern-story-site/SKILL.md"), "utf8");
  const studio = text.match(/The studio is in `([^`]+)`/)[1];
  assert.ok(studio.startsWith(person), studio);
  assert.ok(existsSync(join(studio, "studio/lead.md")) && existsSync(join(studio, "third_party/checksums.json")));
});

test("installed portfolio commands explain how to start without launching a browser", () => {
  assert.match(untold(["trace", "--help"]).stderr, /Usage: untold trace/);
  assert.match(untold(["round", "--help"]).stderr, /Usage: untold round/);
  for (const skill of ["untern-story-site", "untern-story-review"]) {
    assert.match(readFileSync(join(home, "skills", skill, "SKILL.md"), "utf8"), /portfolio/);
  }
});
