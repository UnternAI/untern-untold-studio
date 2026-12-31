// kit/warm.mjs in a real browser, on the page in tests/fixtures/warm/: what goes live, and what stays a still picture when something breaks.
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Browser, SIZES } from "../tools/browser.mjs";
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
const open = async (ask = "", more = {}) => {
  const page = await browser.page({ size: SIZES[375], root: site, hand: false, ...more });
  await page.go(`http://localhost/${ask}`);
  return page;
};
const live = (page) => page.run(() => [...document.querySelectorAll(".still.is-live")].map((e) => e.dataset.still));
// The limit is long, so that a slow machine without a graphics chip passes too.
const soon = async (page, names) => {
  for (let i = 0; i < 300; i++) {
    if (String(await live(page)) === String(names)) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.deepEqual(await live(page), names);
};

test("three scenes go live, each with a picture of its own", { timeout: 120000 }, async () => {
  const page = await open("?limit=60");
  await soon(page, ["pier", "crew", "wall"]);
  assert.deepEqual(page.errors, []);
  const desk = await browser.page({ size: SIZES[1440], hand: false });
  const seen = [];
  for (const at of [0, 0.5, 1]) {
    await page.run((k) => scrollTo(0, k * (document.documentElement.scrollHeight - innerHeight)), at);
    await new Promise((r) => setTimeout(r, 2500));
    const picture = (await page.shot()).toString("base64");
    seen.push(
      await desk.run(async (data) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const x = new OffscreenCanvas(40, 60).getContext("2d");
        x.drawImage(image, 0, image.height * 0.2, image.width, image.height * 0.8, 0, 0, 40, 60);
        return new Set(new Uint32Array(x.getImageData(0, 0, 40, 60).data.buffer)).size;
      }, picture),
    );
  }
  for (const colours of seen) assert.ok(colours > 200, `an empty picture: ${seen} colours`);
});
test("a program that does not build: its scene keeps the still picture, the others go live", { timeout: 120000 }, async () => {
  const page = await open("?limit=60&break=program");
  await soon(page, ["pier", "wall"]);
  assert.match(page.errors.join("\n"), /"crew" keeps its still picture/);
});
test("a file that never comes: its scene keeps the still picture, the others go live", { timeout: 120000 }, async () => {
  const page = await open("?limit=6&break=file");
  await page.run(() => scrollTo(0, 1e6)); // what is late goes live only out of sight
  await soon(page, ["pier", "crew"]);
  assert.match(page.errors.join("\n"), /the files of "wall" have not come/);
});
test("a lost context: every still picture is back at once, and all scenes live again after it", { timeout: 120000 }, async () => {
  const page = await open("?limit=60");
  await soon(page, ["pier", "crew", "wall"]);
  await page.run(() => {
    window.lost = document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context");
    window.lost.loseContext();
  });
  await soon(page, []);
  await page.run(() => window.lost.restoreContext());
  await soon(page, ["pier", "crew", "wall"]);
});
test("less motion: still pictures, and three.js is not loaded", { timeout: 60000 }, async () => {
  const page = await open("", { reduced: true });
  assert.deepEqual(await live(page), []);
  assert.deepEqual(
    [...page.requests.values()].map((r) => r.url).filter((url) => /three|stage|warm/.test(url)),
    [],
  );
});
