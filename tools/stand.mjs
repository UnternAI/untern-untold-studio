#!/usr/bin/env node
// Looks at single assets on their stands: a picture of every state, and measures for what the eye misses.
//   node tools/stand.mjs <work folder> [--id watch] [--out folder] [--size 720]
// Each stand is studio/stands/<id>/index.html and uses kit/stand.mjs. Exit code 1 when something must be fixed.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Browser, options } from "./browser.mjs";
import { lab } from "./lab.mjs";
import { proof } from "./proof.mjs";

const { flags, rest } = options(process.argv.slice(2));
if (!rest[0]) {
  console.error("Usage: stand.mjs <work folder> [--id name] [--out folder] [--size 720]");
  process.exit(2);
}
const root = resolve(rest[0]);
const home = join(root, "studio", "stands");
const ids = flags.id ? String(flags.id).split(",") : readdirSync(home).filter((d) => existsSync(join(home, d, "index.html")));
const side = Number(flags.size ?? 720);
const out = resolve(flags.out ?? join(root, "studio", "stands"));
const LOOP = [0, 0.25, 0.5, 0.75];
const CHANGE = [0, 0.33, 0.67, 1];
const listed = existsSync(join(root, "studio/assets.json"))
  ? JSON.parse(readFileSync(join(root, "studio/assets.json"), "utf8")).assets
  : [];
let failed = false;

const browser = await Browser.open();
const desk = await lab(browser);
try {
  for (const id of ids) {
    const asset = listed.find((a) => a.id === id);
    const files = asset?.files?.map((f) => join(root, "site", f));
    const before = files && proof(join(root, "site"), { tool: "stand" }, files);
    const must = await look(id);
    if (before) {
      mkdirSync(join(out, id), { recursive: true });
      writeFileSync(join(out, id, "stand.json"), `${JSON.stringify({ ...before, must }, null, 2)}\n`);
    }
    failed ||= must.length > 0;
    console.log(`${id}: ${must.length ? `MUST FIX\n${must.map((m) => `  - ${m}`).join("\n")}` : "nothing to fix"}`);
  }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);

async function look(id) {
  const must = [];
  const page = await browser.page({ size: { width: side, height: side, scale: 1 }, root, hand: false });
  await page.go(`http://localhost/studio/stands/${id}/index.html?bare`, { settle: 500 });
  const info = await page.run(
    () =>
      window.__stand && {
        names: __stand.names,
        loops: __stand.loops,
        changes: __stand.changes ?? [],
        moments: __stand.moments ?? {},
        sounds: __stand.sounds,
        sprite: !!__stand.sprite,
      },
  );
  if (!info) return ["the page does not call stand()", ...page.errors];

  const pictures = [];
  const at = async (name, t) => {
    await page.run((n, x) => __stand.show(n, x), name, t);
    return page.shot();
  };
  const still = new Map();
  for (const name of info.names) {
    const loop = info.loops.includes(name);
    const change = info.changes.includes(name);
    const times = info.moments[name] ?? (loop ? LOOP : change ? CHANGE : [0]);
    const shots = [];
    for (const t of times) shots.push(await at(name, t));
    pictures.push(...shots.map((picture, i) => ({ picture, label: loop || change ? `${name} ${times[i]}` : name })));
    if ((await desk.spread(shots.at(change ? -1 : 0))) < 1.5) must.push(`state "${name}" is empty`);
    if (loop) {
      const start = await at(name, 0);
      const moves = Math.max(...(await Promise.all(shots.map(async (s) => (await desk.difference(start, s)).changed))));
      if (moves < 0.0005) must.push(`loop "${name}" does not move`);
      const seam = (await desk.difference(start, await at(name, 1))).changed;
      if (seam > 0.002 && seam > moves * 0.1)
        must.push(`loop "${name}" jumps at the end: ${(seam * 100).toFixed(1)}% of the picture changes`);
    } else if (change) {
      if ((await desk.difference(await at(name, 0), await at(name, 1))).changed < 0.0005) must.push(`change "${name}" ends where it began`);
    } else {
      for (const [other, picture] of still)
        if ((await desk.difference(picture, shots[0])).changed < 0.0005) must.push(`states "${other}" and "${name}" look the same`);
      still.set(name, shots[0]);
    }
  }

  if (info.sprite) {
    const sprite = await page.run(measureSprite);
    must.push(...sprite.must);
    pictures.push(
      ...sprite.lanes.map(({ name, frames, picture }) => ({ picture: Buffer.from(picture, "base64"), label: `${name}, ${frames} frames` })),
    );
  }
  for (const name of info.sounds) {
    const s = await page.run(measureSound, name);
    must.push(...s.must.map((m) => `sound "${name}" ${m}`));
    pictures.push({ picture: Buffer.from(s.wave, "base64"), label: `♪ ${name}: loudest ${s.peak} dB, average ${s.average} dB` });
  }
  must.push(...new Set(page.errors));
  await page.close();

  if (pictures.length) {
    mkdirSync(join(out, id), { recursive: true });
    writeFileSync(join(out, id, "sheet.jpg"), await desk.sheet(pictures, { columns: Math.min(4, pictures.length), width: 420, title: id }));
    // The same states as small as on a phone: an asset that is only clear when large is not finished.
    writeFileSync(
      join(out, id, "small.jpg"),
      await desk.sheet(pictures, { columns: Math.min(8, pictures.length), width: 120, title: `${id}, small` }),
    );
  }
  return must;
}

// Runs in the page. Cells of a sheet: empty, cut off at an edge, feet off the ground line, a body that changes size.
async function measureSprite() {
  const { src, columns, rows, lanes } = __stand.sprite;
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
  const g = canvas.getContext("2d");
  g.drawImage(image, 0, 0);
  const w = canvas.width / columns;
  const h = canvas.height / rows;
  if (w % 1 || h % 1)
    return { must: [`sheet of ${canvas.width} x ${canvas.height} does not divide into ${columns} x ${rows} cells`], lanes: [] };
  const must = [];
  const pictures = [];
  for (const [row, [lane, frames]] of lanes.entries()) {
    const seen = [];
    pictures.push({ name: lane, frames, picture: await strip(row, frames) });
    for (let column = 0; column < frames; column++) {
      const { data } = g.getImageData(column * w, row * h, w, h);
      let [x0, y0, x1, y1, area] = [w, h, -1, -1, 0];
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 24) continue;
        const x = ((i - 3) / 4) % w;
        const y = Math.floor((i - 3) / 4 / w);
        area++;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      const where = `sheet, lane "${lane}", frame ${column + 1}`;
      if (!area) {
        must.push(`${where}: empty`);
        continue;
      }
      if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) must.push(`${where}: cut off at the edge of its cell`);
      seen.push({ feet: y1, area });
    }
    if (seen.length < 2) continue;
    // Jumps lift the feet on purpose; name such a lane jump, hop or fly.
    const feet = seen.map((s) => s.feet);
    if (!/jump|hop|fly|fall/.test(lane) && Math.max(...feet) - Math.min(...feet) > h * 0.03)
      must.push(`sheet, lane "${lane}": the feet leave the ground line by ${Math.max(...feet) - Math.min(...feet)} px`);
    const areas = seen.map((s) => s.area).sort((a, b) => a - b);
    if (areas.at(-1) > areas[0] * 1.6)
      must.push(`sheet, lane "${lane}": the body changes size between frames (${(areas.at(-1) / areas[0]).toFixed(1)} times)`);
  }
  return { must, lanes: pictures };

  // All frames of a lane in one row on a middle grey, for people to judge.
  async function strip(row, frames) {
    const scale = Math.min(1, 1600 / (w * frames));
    const c = new OffscreenCanvas(Math.round(w * frames * scale), Math.round(h * scale));
    const p = c.getContext("2d");
    p.fillStyle = "#c4c9c4";
    p.fillRect(0, 0, c.width, c.height);
    p.drawImage(image, 0, row * h, w * frames, h, 0, 0, c.width, c.height);
    const bytes = new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer());
    let text = "";
    for (const byte of bytes) text += String.fromCharCode(byte);
    return btoa(text);
  }
}

// Runs in the page. Renders a sound without playing it: silence, clipping, a late start, a click at the end or at the loop.
async function measureSound(name) {
  const { samples, rate, loop } = await __stand.render(name);
  const must = [];
  let peak = 0;
  let sum = 0;
  let start = -1;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    if (v > peak) peak = v;
    if (start < 0 && v > 0.01) start = i;
    sum += v * v;
  }
  const db = (v) => (v > 0 ? Math.round(20 * Math.log10(v)) : -99);
  const average = Math.sqrt(sum / samples.length);
  const step = Math.max(...Array.from(samples.subarray(1, 2000), (v, i) => Math.abs(v - samples[i])), 0.02);
  if (peak < 0.01) must.push("is silent");
  if (peak > 0.98) must.push("is too loud and clips");
  if (!loop && start > rate * 0.12) must.push(`starts ${Math.round((start / rate) * 1000)} ms late`);
  if (!loop && Math.abs(samples.at(-1)) > 0.02) must.push("ends in a click");
  if (loop && Math.abs(samples.at(-1) - samples[0]) > Math.max(0.05, step * 2)) must.push("clicks where the loop closes");

  const canvas = new OffscreenCanvas(720, 720);
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 720, 720);
  g.fillStyle = "#1b1b1b";
  const bin = samples.length / 720;
  for (let x = 0; x < 720; x++) {
    let most = 0;
    for (let i = Math.floor(x * bin); i < (x + 1) * bin; i++) most = Math.max(most, Math.abs(samples[i] ?? 0));
    g.fillRect(x, 360 - most * 340, 1, Math.max(1, most * 680));
  }
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
  return { must, peak: db(peak), average: db(average), wave: btoa(String.fromCharCode(...bytes)) };
}
