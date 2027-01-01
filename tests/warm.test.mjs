// kit/warm.mjs in a real browser, on the page in tests/fixtures/warm/: what goes live, and what stays a still picture when something breaks.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Browser } from "../tools/browser.mjs";
import { wall } from "./fixtures/warm/wall.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = mkdtempSync(join(tmpdir(), "untold-warm-"));
let browser;
before(async () => {
  cpSync(join(root, "tests/fixtures/warm"), site, { recursive: true });
  cpSync(join(root, "kit"), join(site, "kit"), { recursive: true });
  cpSync(join(root, "shelf/three/three.min.js"), join(site, "three.min.js"));
  wall(join(site, "wall.png"), 512);
  browser = await Browser.open();
});
after(async () => {
  await browser?.close();
  rmSync(site, { recursive: true, force: true });
});
// The runner of the repo has no graphics chip: every pixel is drawn by the processor. So the window is small, the things are few, and a
// page is closed before the next one opens, or both would be drawn.
const SMALL = { width: 200, height: 320, scale: 1, touch: true };
const open = async (t, ask = "", more = {}) => {
  const page = await browser.page({ size: SMALL, root: site, hand: false, ...more });
  t.after(() => page.close());
  await page.go(`http://localhost/?light${ask}`);
  return page;
};
const live = (page) => page.run(() => [...document.querySelectorAll(".still.is-live")].map((e) => e.dataset.still));
const until = async (look, what) => {
  for (let i = 0; i < 300; i++) {
    if (await look()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail(`30 s, and still not: ${what()}`);
};
const soon = async (page, names) => {
  let now = [];
  const same = async () => {
    now = await live(page);
    return String(now) === String(names);
  };
  await until(same, () => `${names} live, but ${now}. ${page.errors.join(" | ")}`);
};
const goTo = async (page, at, name) => {
  await page.run((k) => scrollTo(0, k * (document.documentElement.scrollHeight - innerHeight)), at);
  await until(
    () => page.run((id) => document.documentElement.dataset.at === id, name),
    () => `the reader at ${name}`,
  );
  await page.run(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
};

// The limit is long where it is not the question, so that a slow machine passes too.
test("three scenes go live with pictures of their own; a lost context brings the still pictures back, then all live again", {
  timeout: 120000,
}, async (t) => {
  const page = await open(t, "&limit=600");
  const names = ["pier", "crew", "wall"];
  await soon(page, names);
  assert.deepEqual(page.errors, []);
  const seen = [];
  for (const [i, name] of names.entries()) {
    await goTo(page, i / 2, name);
    const picture = (await page.shot()).toString("base64");
    seen.push(
      // The lower half has no words. A still picture there, or an empty canvas, is one colour.
      await page.run(async (data) => {
        const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
        const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
        const x = new OffscreenCanvas(50, 40).getContext("2d");
        x.drawImage(image, 0, image.height / 2, image.width, image.height / 2, 0, 0, 50, 40);
        return new Set(new Uint32Array(x.getImageData(0, 0, 50, 40).data.buffer)).size;
      }, picture),
    );
  }
  for (const colours of seen) assert.ok(colours > 20, `an empty picture: ${seen} colours`);

  await page.run(() => {
    window.lost = document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context");
    window.lost.loseContext();
  });
  await soon(page, []);
  await page.run(() => window.lost.restoreContext());
  await soon(page, names);
});
test("a program that does not build: its scene keeps the still picture, the others go live", { timeout: 120000 }, async (t) => {
  const page = await open(t, "&limit=600&break=program");
  await soon(page, ["pier", "wall"]);
  assert.match(page.errors.join("\n"), /"crew" keeps its still picture/);
});
test("a file that never comes: its scene keeps the still picture, the others go live", { timeout: 120000 }, async (t) => {
  const page = await open(t, "&limit=3&break=file");
  await goTo(page, 1, "wall"); // what is late goes live only out of sight
  await soon(page, ["pier", "crew"]);
  await until(
    () => /the files of "wall" have not come/.test(page.errors.join("\n")),
    () => `a word about the file. ${page.errors.join(" | ")}`,
  );
});
test("less motion: still pictures, and three.js is not loaded", { timeout: 60000 }, async (t) => {
  const page = await open(t, "", { reduced: true });
  assert.deepEqual(await live(page), []);
  assert.deepEqual(
    [...page.requests.values()].map((r) => r.url).filter((url) => /three|stage|warm/.test(url)),
    [],
  );
});
