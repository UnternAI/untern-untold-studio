#!/usr/bin/env node
// Pictures of a site as a reader sees it, at the same moments every time.
//   node tools/shoot.mjs <folder or address> [--out shots] [--sizes 375,430,1440] [--stops 10] [--from 0 --to 1] [--wait 4] [--press "#start"]
// A picture is taken about one second after arriving. --wait adds seconds, for what happens later.
// --press goes to one control, such as the start of a game: a picture before the tap, one right after, one --wait seconds later.
// Moments: elements marked data-stop when the page has them (the kit marks them), else equal steps down the page.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Browser, options, place, sizes } from "./browser.mjs";
import { lab } from "./lab.mjs";
import { proof } from "./proof.mjs";

// All scroll positions worth a picture: the page can name them, or we take equal steps.
export async function moments(page, stops, from = 0, to = 1) {
  return page.run(
    (n, a, b) => {
      const end = document.documentElement.scrollHeight - innerHeight;
      const named = window.__stops?.() ?? [];
      if (named.length && !n) return [{ y: 0, name: "start" }, ...named.filter((s) => s.y > 4 && s.y < end - 4), { y: end, name: "end" }];
      const k = n || 10;
      return Array.from({ length: k }, (_, i) => {
        const f = a + ((b - a) * i) / Math.max(1, k - 1);
        return { y: Math.round(end * f), name: `${Math.round(f * 100)}%` };
      });
    },
    stops,
    from,
    to,
  );
}

export async function shoot(
  browser,
  site,
  size,
  { stops = 0, from = 0, to = 1, reduced = false, script = true, wait = 0, press = "" } = {},
) {
  const { url, root } = place(site);
  const page = await browser.page({ size, root, reduced, script });
  try {
    await page.go(url, { settle: 900 });
    if (script) {
      await page.hand();
      await page.tick(16, 60);
    }
    const shots = [];
    if (press) {
      const y = await page.run((css) => {
        const box = document.querySelector(css)?.getBoundingClientRect();
        return box && Math.max(0, box.top + scrollY + box.height / 2 - innerHeight / 2);
      }, press);
      if (y == null) throw new Error(`nothing on the page fits --press ${press}`);
      await page.scrollTo(y);
      shots.push({ y, name: "before", picture: await page.shot() });
      const at = await page.run((css) => {
        const box = document.querySelector(css).getBoundingClientRect();
        return [box.left + box.width / 2, box.top + box.height / 2];
      }, press);
      await page.tap(...at);
      await page.tick(16, 20);
      shots.push({ y, name: "pressed", picture: await page.shot() });
      await page.tick(16, Math.round((wait || 2) * 62.5));
      shots.push({ y, name: `${wait || 2} s later`, picture: await page.shot() });
    }
    const list = press ? [] : await moments(page, stops, from, to);
    for (const m of list) {
      if (script) await page.scrollTo(m.y, { settle: 60 + Math.round(wait * 62.5) });
      else await page.run((y) => scrollTo(0, y), m.y);
      shots.push({ ...m, picture: await page.shot() });
    }
    return { shots, errors: page.errors, height: await page.run(() => document.documentElement.scrollHeight) };
  } finally {
    await page.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { flags, rest } = options(process.argv.slice(2));
  if (!rest[0]) {
    console.error(
      "Usage: shoot.mjs <folder or address> [--out shots] [--sizes 375,430,1440] [--stops n] [--from 0 --to 1] [--wait seconds] [--press css]",
    );
    process.exit(2);
  }
  const out = resolve(flags.out ?? "shots");
  mkdirSync(out, { recursive: true });
  const { root } = place(rest[0]);
  const before = root && proof(root, { tool: "look" });
  const faults = new Set();
  const browser = await Browser.open();
  try {
    const desk = await lab(browser);
    // One shared contact sheet canvas. Finish one viewport before another can replace its frames.
    for (const size of sizes(flags.sizes)) {
      const { shots, errors } = await shoot(browser, rest[0], size, {
        stops: Number(flags.stops ?? 0),
        from: Number(flags.from ?? 0),
        to: Number(flags.to ?? 1),
        reduced: !!flags.reduced,
        wait: Number(flags.wait ?? 0),
        press: flags.press,
      });
      // Names of their own: pictures of one control must not take the place of pictures of the page.
      const [one, sheets] = flags.press ? [`pressed-${size.name}`, `pressed-${size.name}.jpg`] : [size.name, `sheet-${size.name}.jpg`];
      if (flags.each) for (const [i, s] of shots.entries()) writeFileSync(join(out, `${one}-${String(i).padStart(2, "0")}.png`), s.picture);
      for (const e of errors) faults.add(`${size.name}: ${e.slice(0, 140)}`);
      const phone = size.width < 900,
        sheet = await desk.sheet(
          shots.map((s) => ({ picture: s.picture, label: s.name })),
          { columns: phone ? 6 : 3, width: phone ? 300 : 560, title: `${size.name}` },
        );
      writeFileSync(join(out, sheets), sheet);
      console.log(
        `${size.name}: ${shots.length} pictures, ${join(out, sheets)}${errors.length ? `\n  errors: ${[...new Set(errors)].join("\n  ")}` : ""}`,
      );
    }
    // What was pictured: the gate for the release compares these files with the ones that ship. One control is not the page.
    if (before && !flags.press) {
      if (before.files !== proof(root).files) throw new Error("The site changed while it was pictured. Take the pictures again.");
      const whole = Number(flags.from ?? 0) === 0 && Number(flags.to ?? 1) === 1;
      const record = { ...before, sizes: whole ? sizes(flags.sizes).map((s) => s.name) : [], errors: [...faults] };
      writeFileSync(join(out, "shots.json"), `${JSON.stringify(record, null, 2)}\n`);
    }
  } finally {
    await browser.close();
  }
}
