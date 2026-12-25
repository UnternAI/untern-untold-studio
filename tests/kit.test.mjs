// Every starter in kit/ has a stand in tests/fixtures/kit/. A maker copies the starter, so it has to pass what the maker has to pass.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stands = join(root, "tests/fixtures/kit");
const ids = readdirSync(stands).filter((f) => statSync(join(stands, f)).isDirectory());
const work = mkdtempSync(join(tmpdir(), "untold-kit-"));

before(() => {
  // Pages keep the starters beside themselves or in kit/, so both are there.
  for (const at of ["site", "site/kit"]) cpSync(join(root, "kit"), join(work, at), { recursive: true });
  cpSync(join(root, "shelf/three/three.min.js"), join(work, "site/three.min.js"));
  mkdirSync(join(work, "studio"), { recursive: true });
  cpSync(stands, join(work, "studio/stands"), { recursive: true });
  cpSync(join(root, "kit/stand.mjs"), join(work, "studio/stands/stand.mjs"));
  cpSync(join(root, "tests/fixtures/game-input.html"), join(work, "studio/stands/input/index.html"));
});
after(() => rmSync(work, { recursive: true, force: true }));

const stand = (id) => {
  const r = spawnSync(process.execPath, [join(root, "tools/stand.mjs"), work, "--id", id], { encoding: "utf8", timeout: 160000 });
  assert.equal(r.status, 0, r.stdout + r.stderr);
};
for (const id of ids)
  test(`${id}: every state can be seen and told apart, loops close, sounds are safe`, { timeout: 170000 }, () => stand(id));
test("the game hears thumb, keys and clicks, and is quiet when it should be", { timeout: 170000 }, () => stand("input"));
