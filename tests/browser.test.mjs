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

test("trace matches both directions, keeps page evidence separate and rejects stale results", { timeout: 120000 }, () => {
  const site = join(work, "reverse"),
    out = join(work, "review"),
    report = join(out, "trace.json");
  mkdirSync(site);
  mkdirSync(out);
  writeFileSync(join(out, "shots.json"), "unchanged");
  writeFileSync(
    join(site, "index.html"),
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
 <style>body{margin:0}section{height:300vh}div{position:sticky;top:0;height:100vh;background:#fff}</style>
 <section><div></div></section><script>let prev=0;addEventListener('scroll',()=>{if(prev!==scrollY)document.querySelector('div').style.backgroundColor=prev>scrollY && scrollY===innerHeight?'orange':'blue';prev=scrollY})</script>`,
  );
  const trace = (scene) =>
    spawnSync(process.execPath, [join(root, "tools/untold.mjs"), "trace", site, "--scene", scene, "--out", out], {
      encoding: "utf8",
      timeout: 55000,
    });
  const result = trace("section");
  assert.equal(result.status, 0, result.stderr);
  const record = JSON.parse(readFileSync(report, "utf8"));
  assert.equal(record.files, fingerprint(site));
  for (const width of ["375", "430"]) {
    const { pairs, errors } = record.sizes[width];
    assert.equal(record.sizes[width].picture, fingerprint(out, [join(out, `trace-${width}.jpg`)]));
    assert.deepEqual(errors, []);
    assert.deepEqual(
      pairs.map((x) => x.percent),
      [5, 25, 50, 75, 95],
    );
    assert.ok(pairs.every((p) => (p.percent === 50 ? p.changed > 0.95 : p.changed === 0)));
    assert.ok(existsSync(join(out, `trace-${width}.jpg`)));
  }
  assert.equal(readFileSync(join(out, "shots.json"), "utf8"), "unchanged");
  assert.match(trace("div").stderr, /taller than the viewport/);
  assert.ok(!existsSync(report));
});

test("a live trace waits for a real timer at the target", { timeout: 60000 }, () => {
  const site = join(work, "hold"),
    out = join(work, "timed");
  mkdirSync(site);
  writeFileSync(
    join(site, "index.html"),
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
 <style>body{margin:0}section{height:300vh}</style><section></section>
 <script>let timer,prev=0;addEventListener('scroll',()=>{
   clearTimeout(timer);
   const back=scrollY<prev;prev=scrollY;document.body.style.background='white';
   if(back&&scrollY===innerHeight)timer=setTimeout(()=>{document.body.style.background='black'},110);
 })</script>`,
  );
  const r = spawnSync(
    process.execPath,
    [join(root, "tools/untold.mjs"), "trace", site, "--scene", "section", "--sizes", "375", "--out", out, "--hold", "0.23", "--live"],
    { encoding: "utf8", timeout: 50000 },
  );
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(readFileSync(join(out, "trace.json"), "utf8"));
  assert.equal(report.live, true);
  assert.ok(report.sizes["375"].pairs[2].changed > 0.95);
});
