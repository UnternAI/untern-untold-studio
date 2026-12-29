// Approach the same positions twice, from opposite sides. Keep these separate from whole-page proof.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { Browser, options, place, sizes } from "./browser.mjs";
import { lab } from "./lab.mjs";
import { fingerprint, proof } from "./proof.mjs";

const stops = [5, 25, 50, 75, 95];

async function bounds(page, selector) {
  return page.run((css) => {
    const nodes = document.querySelectorAll(css);
    if (nodes.length !== 1) return null;
    const box = nodes[0].getBoundingClientRect();
    return [
      Math.max(0, Math.round(box.top + scrollY)),
      Math.min(document.documentElement.scrollHeight, Math.round(box.bottom + scrollY)) - innerHeight,
    ];
  }, selector);
}

async function capture(browser, desk, site, size, scene, wait, hold, live) {
  const { url, root } = place(site);
  const page = await browser.page({ size, root, hand: !live });
  try {
    // A QA pass should not inflate visitor counts on sites that respect privacy preferences.
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source:
        "Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'});Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>true});",
    });
    await page.go(url, { settle: 900 + wait * 1000 });
    if (!live) {
      await page.hand();
      await page.tick(16, 60);
    }
    const span = await bounds(page, scene);
    if (!span) throw Error("Select exactly one scene with --scene");
    const [start, end] = span;
    if (end - start < 20) throw Error("Select the outer scrolling section, taller than the viewport.");
    const move = async (y) => {
      if (live) {
        await page.run(
          async (to, ms) => {
            const from = scrollY;
            for (let i = 1; i <= 16; i++) {
              await new Promise((r) => requestAnimationFrame(r));
              scrollTo({ top: from + ((to - from) * i) / 16, behavior: "instant" });
            }
            await new Promise((r) => setTimeout(r, ms));
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          },
          y,
          hold * 1000,
        );
      } else await page.scrollTo(y, { steps: 16, settle: Math.round(hold * 62.5) });
      const actual = await page.run(() => scrollY);
      if (Math.abs(actual - y) > 1) throw Error(`Scroll moved to ${actual} instead of ${y}. Check snap points and scroll locks.`);
    };
    const positions = stops.map((percent) => ({ percent, y: Math.round(start + ((end - start) * percent) / 100) }));
    await move(start);
    for (const p of positions) {
      await move(p.y);
      p.down = await page.shot();
    }
    await move(end);
    for (const p of [...positions].reverse()) {
      await move(p.y);
      p.up = await page.shot();
    }
    const last = await bounds(page, scene);
    if (!last || last.some((y, i) => Math.abs(y - span[i]) > 1))
      throw Error("Scene bounds changed. Let assets load with --wait before tracing.");
    const pairs = [];
    for (const { down, up, y, percent } of positions) pairs.push({ percent, y, ...(await desk.difference(down, up)) });
    const sheet = await desk.sheet(
      ["down", "up"].flatMap((dir) => positions.map((p) => ({ picture: p[dir], label: `${dir}  ${p.percent}%   y=${p.y}` }))),
      { columns: stops.length, width: size.touch ? 300 : 420, title: `${size.name} px   /   down & back` },
    );
    return { sheet, record: { start, end, pairs, errors: [...new Set(page.errors)] } };
  } finally {
    await page.close();
  }
}

function publish(file, data) {
  const temp = mkdtempSync(join(dirname(file), ".trace-"));
  try {
    writeFileSync(join(temp, "piece"), data);
    renameSync(join(temp, "piece"), file);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

async function main() {
  const {
    flags,
    rest: [site],
  } = options(process.argv.slice(2));
  const hold = Number(flags.hold ?? 1);
  const scene = flags.scene,
    wait = Number(flags.wait ?? 0);
  if (
    !site ||
    typeof scene !== "string" ||
    !scene.trim() ||
    !Number.isFinite(wait) ||
    wait < 0 ||
    !Number.isFinite(hold) ||
    hold < 0 ||
    hold > 30
  )
    throw Error('Usage: untold trace <site> --scene "#scene" [--sizes 375,430] [--wait seconds] [--hold 0..30] [--live] [--out folder]');
  const { root } = place(site),
    out = resolve(flags.out ?? "trace");
  if (root && (out === root || out.startsWith(root + sep))) throw Error("Put trace output outside the site.");
  mkdirSync(out, { recursive: true });
  if (root) {
    const dir = realpathSync(out),
      siteDir = realpathSync(root);
    if (dir === siteDir || dir.startsWith(siteDir + sep)) throw Error("Put trace output outside the site.");
  }
  if (existsSync(join(out, "critic.md"))) throw Error("That round has been judged. Use a new folder.");
  const file = join(out, "trace.json");
  rmSync(file, { force: true });
  const list = String(flags.sizes ?? "375,430");
  if (!/^\d+(?:x\d+)?(?:,\d+(?:x\d+)?)*$/.test(list)) throw Error("Use --sizes 375,430 or widthxheight.");
  const views = sizes(list);
  const report = { ...(root ? proof(root) : { at: new Date().toISOString() }), tool: "trace", live: !!flags.live, hold, scene, sizes: {} };
  const browser = await Browser.open();
  try {
    const desk = await lab(browser);
    for (const size of views) {
      const { sheet, record } = await capture(browser, desk, site, size, scene, wait, hold, !!flags.live);
      const picture = join(out, `trace-${size.name}.jpg`);
      publish(picture, sheet);
      report.sizes[size.name] = { ...record, picture: fingerprint(out, [picture]) };
      console.log(
        size.name,
        "changed pixels by pair",
        record.pairs.map((p) => p.changed),
      );
      if (record.errors.length) {
        process.exitCode = 1;
        console.error(record.errors);
      }
    }
    if (root && report.files !== proof(root).files) throw Error("The site changed during capture. Trace again.");
    publish(file, `${JSON.stringify(report, null, 2)}\n`);
  } finally {
    await browser.close();
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
