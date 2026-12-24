// The fixed checks must pass a good page and catch every fault of a bad one. Needs an installed Chrome, Edge or Chromium.
import assert from "node:assert/strict"; import { spawnSync } from "node:child_process"; import { cpSync, mkdtempSync, readFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { test } from "node:test"; import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url)), work = mkdtempSync(join(tmpdir(), "untold-test-"));
cpSync(join(root, "tests/fixtures"), work, { recursive: true }); for (const f of ["story.mjs", "motion.mjs"]) cpSync(join(root, "kit", f), join(work, "good", f));
const check = (page, ...more) => { const out = join(work, `${page}.json`), r = spawnSync(process.execPath, [join(root, "tools/check.mjs"), join(work, page), "--json", out, ...more], { encoding: "utf8", timeout: 170000 }); assert.ok(r.status === 0 || r.status === 1, r.stderr); return { code: r.status, text: r.stdout, ...JSON.parse(readFileSync(out, "utf8")) }; };

test("a good page passes, also with words kept for screen readers", { timeout: 180000 }, () => { const r = check("good", "--sizes", "375,1440", "--facts", join(work, "good.facts.json")); assert.deepEqual(r.must, {}, r.text); assert.deepEqual(r.should, {}, r.text); assert.equal(r.code, 0); });
test("a bad page is caught on every count", { timeout: 180000 }, () => {
  const r = check("bad", "--sizes", "375", "--stops", "5", "--facts", join(work, "good.facts.json")); assert.equal(r.code, 1);
  for (const k of ["body text under 16 px", "contrast too low", "text over text", "text covered", "too small to tap", "wider than the screen", "pictures without alt", "page errors", "credits.txt missing", "number not in the fact sheet", "moves although the reader asked for less motion", "empty ending"]) assert.ok(r.must[k], `not caught: ${k}\n${r.text}`);
  for (const k of ["one h1", "page data", "never rests"]) assert.ok(r.should[k], `not noted: ${k}\n${r.text}`);
});
