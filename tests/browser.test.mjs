// The fixed checks must pass a good page and catch every fault of a bad one. Needs an installed Chrome, Edge or Chromium.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { fingerprint } from "../tools/proof.mjs";

const root = fileURLToPath(new URL("..", import.meta.url)),
  work = mkdtempSync(join(tmpdir(), "untold-test-"));
cpSync(join(root, "tests/fixtures"), work, { recursive: true });
for (const f of ["story.mjs", "motion.mjs"]) cpSync(join(root, "kit", f), join(work, "good", f));
const check = (page, ...more) => {
  const out = join(work, `${page}.json`),
    r = spawnSync(process.execPath, [join(root, "tools/check.mjs"), join(work, page), "--json", out, ...more], {
      encoding: "utf8",
      timeout: 170000,
    });
  assert.ok(r.status === 0 || r.status === 1, r.stderr);
  return { code: r.status, text: r.stdout, ...JSON.parse(readFileSync(out, "utf8")) };
};

test("a good page passes, also with words kept for screen readers", { timeout: 180000 }, () => {
  const r = check("good", "--sizes", "375,1440", "--facts", join(work, "good.facts.json"));
  assert.deepEqual(r.must, {}, r.text);
  assert.deepEqual(r.should, {}, r.text);
  assert.equal(r.code, 0);
});
test("a bad page is caught on every count", { timeout: 180000 }, () => {
  const r = check("bad", "--sizes", "375", "--stops", "5", "--facts", join(work, "good.facts.json"));
  assert.equal(r.code, 1);
  for (const k of [
    "body text under 16 px",
    "contrast too low",
    "text over text",
    "text covered",
    "too small to tap",
    "wider than the screen",
    "pictures without alt",
    "page errors",
    "credits.txt missing",
    "number not in the fact sheet",
    "moves although the reader asked for less motion",
    "empty ending",
    "not made for phones",
  ])
    assert.ok(r.must[k], `not caught: ${k}\n${r.text}`);
  for (const k of ["one h1", "page data", "never rests"]) assert.ok(r.should[k], `not noted: ${k}\n${r.text}`);
});

test("one control is pictured before and after a tap, and that is no proof for the whole page", { timeout: 110000 }, () => {
  const site = join(work, "press");
  mkdirSync(site);
  writeFileSync(
    join(site, "index.html"),
    '<!doctype html><title>One</title><div style="height:1500px"></div><button id="start" onclick="this.textContent=`Pressed`">Start</button>',
  );
  const look = (...more) => {
    const args = [join(root, "tools/shoot.mjs"), site, "--out", join(work, "pressed"), "--sizes", "375,1440", "--each", ...more];
    return spawnSync(process.execPath, args, { encoding: "utf8", timeout: 100000 });
  };
  const r = look("--press", "#start");
  assert.equal(r.status, 0, r.stderr);
  for (const size of [375, 1440]) {
    const [before, after] = [0, 1].map((n) => readFileSync(join(work, `pressed/pressed-${size}-0${n}.png`)));
    assert.ok(!before.equals(after), `${size}: the tap changed nothing`);
  }
  assert.ok(!existsSync(join(work, "pressed/shots.json")), "a picture of one button counts as a picture of the page");
  assert.match(look("--press", "#nothing").stderr, /nothing on the page fits/);
});

// Single assets on their stands.
cpSync(join(root, "kit", "stand.mjs"), join(work, "work/studio/stands/stand.mjs"));
const look = (id) => {
  const r = spawnSync(process.execPath, [join(root, "tools/stand.mjs"), join(work, "work"), "--id", id], {
    encoding: "utf8",
    timeout: 100000,
  });
  return { code: r.status, text: r.stdout + r.stderr };
};
test("complete assets pass on their stands", { timeout: 110000 }, () => {
  const r = look("lamp,walker,bell");
  assert.equal(r.code, 0, r.text);
  for (const f of ["lamp/sheet.jpg", "lamp/small.jpg", "walker/sheet.jpg", "bell/sheet.jpg"])
    assert.ok(existsSync(join(work, "work/studio/stands", f)), `${f} missing`);
  assert.deepEqual(JSON.parse(readFileSync(join(work, "work/studio/stands/lamp/stand.json"), "utf8")).must, []);
});
test("faults of an asset are caught on its stand", { timeout: 110000 }, () => {
  const { code, text } = look("broken");
  assert.equal(code, 1, text);
  for (const fault of [
    'state "nothing" is empty',
    'states "left" and "again" look the same',
    'loop "slide" jumps at the end',
    'loop "frozen" does not move',
    'change "stuck" ends where it began',
    "frame 1: cut off",
    'lane "wait", frame 2: empty',
    'lane "walk": the feet leave the ground line',
    'sound "nothing" is silent',
    'sound "shout" is too loud',
    'sound "late" starts',
    'sound "seam" clicks where the loop closes',
  ])
    assert.ok(text.includes(fault), `not caught: ${fault}\n${text}`);
});

test("pictures and checks carry the fingerprint of the files they saw", { timeout: 120000 }, () => {
  const out = join(work, "shots");
  const r = spawnSync(
    process.execPath,
    [join(root, "tools/shoot.mjs"), join(work, "good"), "--sizes", "375", "--stops", "2", "--wait", "1", "--out", out],
    {
      encoding: "utf8",
      timeout: 110000,
    },
  );
  assert.equal(r.status, 0, r.stderr);
  const shots = JSON.parse(readFileSync(join(out, "shots.json"), "utf8"));
  assert.deepEqual([shots.sizes, shots.errors], [["375"], []]);
  assert.equal(shots.files, fingerprint(join(work, "good")));
  assert.equal(JSON.parse(readFileSync(join(work, "good.json"), "utf8")).files, shots.files);
});
