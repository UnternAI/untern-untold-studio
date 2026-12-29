#!/usr/bin/env node
// Fixed checks that need no model. They run before anyone judges taste.
//   node tools/check.mjs <folder or address> [--sizes 375,430,1440] [--stops 9] [--facts facts.json] [--json out.json]
// Exit code 1 when something in the "must" list fails.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { Browser, options, place, sizes, wait } from "./browser.mjs";
import { lab } from "./lab.mjs";
import { proof } from "./proof.mjs";
import { moments } from "./shoot.mjs";

const { flags, rest } = options(process.argv.slice(2));
if (!rest[0]) {
  console.error("Usage: check.mjs <folder or address> [--sizes …] [--stops n] [--facts file] [--json file]");
  process.exit(2);
}
const site = place(rest[0]),
  before = site.root && proof(site.root, { tool: "check" }),
  must = new Map(),
  should = new Map();
const note = (list, key, text) => {
  const v = list.get(key) ?? new Set();
  if (v.size < 6) v.add(text);
  list.set(key, v);
};

// Visible lines of text with the box, colour and size a reader gets.
const readText = () => {
  const out = [],
    w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  // Copies kept for screen readers only: clipped away, or in a box of a pixel or two.
  const unseen = (node) => {
    for (let e = node; e && e !== document.body; e = e.parentElement) {
      // Chromium may return text rects inside a closed disclosure. Only its first summary paints.
      if (e instanceof HTMLDetailsElement && !e.open && !e.querySelector(":scope > summary")?.contains(node)) return true;
      const s = getComputedStyle(e),
        b = e.getBoundingClientRect();
      if (
        /inset\((4[5-9]|[5-9]\d|100)%/.test(s.clipPath) ||
        /rect\((0|1)px,? (0|1)px/.test(s.clip) ||
        (s.overflow !== "visible" && (b.width <= 2 || b.height <= 2))
      )
        return true;
    }
    return false;
  };
  const alpha = (e) => {
    let a = 1;
    for (; e; e = e.parentElement) a *= +getComputedStyle(e).opacity;
    return a;
  };
  while (w.nextNode()) {
    const n = w.currentNode,
      t = n.data.trim();
    if (!t) continue;
    const e = n.parentElement,
      s = getComputedStyle(e);
    if (s.visibility !== "visible" || e.closest("[aria-hidden=true],script,style,noscript,svg title")) continue;
    const a = alpha(e);
    if (a < 0.5 || unseen(e)) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const m = s.color.match(/[\d.]+/g).map(Number),
      scale = e.offsetWidth ? e.getBoundingClientRect().width / e.offsetWidth : 1;
    for (const b of r.getClientRects()) {
      if (b.width < 4 || b.height < 4 || b.bottom < 4 || b.top > innerHeight - 4 || b.right < 0 || b.left > innerWidth) continue;
      let over = 0;
      for (const [x, y] of [
        [0.12, 0.5],
        [0.5, 0.5],
        [0.88, 0.5],
      ]) {
        const h = document.elementFromPoint(b.left + b.width * x, b.top + b.height * y);
        if (h && h !== e && !e.contains(h) && !h.contains(e)) over++;
      }
      out.push({
        t: t.slice(0, 60),
        x: b.left,
        y: b.top,
        w: b.width,
        h: b.height,
        size: parseFloat(s.fontSize) * scale,
        weight: +s.fontWeight,
        para: !!e.closest("p,li,dd,blockquote,td"),
        color: [m[0], m[1], m[2], (m[3] ?? 1) * a],
        over,
        fixed: !!e.closest("button,nav,header"),
      });
    }
  }
  return out;
};

const browser = await Browser.open(),
  desk = await lab(browser),
  words = {},
  weight = {};
try {
  await Promise.all(
    sizes(flags.sizes).map(async (size) => {
      const page = await browser.page({ size, root: site.root });
      await page.go(site.url, { settle: 1200 });
      const first = [...page.requests.values()];
      weight[size.name] = Math.round(first.reduce((s, r) => s + r.bytes, 0) / 1024);
      for (const r of first)
        if (site.root && !r.url.startsWith("http://localhost/") && !/^(data|blob):/.test(r.url))
          note(must, "asks another host", r.url.slice(0, 90));
      const base = await page.run(() => {
        const q = (s) => document.querySelector(s),
          d = document;
        return {
          wide: d.documentElement.scrollWidth - innerWidth,
          h1: d.querySelectorAll("h1").length,
          lang: d.documentElement.lang,
          title: d.title,
          desc: q("meta[name=description]")?.content,
          view: !!q("meta[name=viewport]"),
          alt: [...d.images].filter((i) => !i.hasAttribute("alt")).length,
          text: d.body.innerText.replace(/\s+/g, " ").trim(),
          long: d.documentElement.scrollHeight / innerHeight,
          small: [...d.querySelectorAll("a[href],button,input,select,[role=button]")]
            .filter((e) => {
              const b = e.getBoundingClientRect(),
                s = getComputedStyle(e);
              return (
                b.width && s.visibility === "visible" && !(s.display === "inline" && e.closest("p,li")) && (b.width < 24 || b.height < 24)
              );
            })
            .map((e) => (e.innerText || e.ariaLabel || e.tagName).trim().slice(0, 30)),
        };
      });
      if (base.wide > 1) note(must, "wider than the screen", `${size.name}: ${base.wide} px too wide`);
      if (base.h1 !== 1) note(should, "one h1", `${base.h1} found`);
      if (!base.lang || !base.title || !base.desc) note(should, "page data", "lang, title or description missing");
      if (!base.view) note(must, "not made for phones", "meta viewport is missing");
      if (base.alt) note(must, "pictures without alt", `${base.alt}`);
      for (const s of base.small) note(must, "too small to tap", `${size.name}: ${s}`);
      if (base.long > 22) note(should, "very long", `${size.name}: ${base.long.toFixed(0)} screens`);
      words[size.name] = base.text;
      await page.hand();
      await page.tick(16, 60);
      const list = await moments(page, Number(flags.stops ?? 0)),
        pics = [];
      for (const m of list) {
        await page.scrollTo(m.y);
        const lines = await page.run(readText),
          at = `${size.name} at ${m.name}`;
        pics.push(await page.shot({}));
        for (const l of lines) {
          if (l.para && l.size < 15.5) note(must, "body text under 16 px", `${at}: ${l.size.toFixed(1)} px “${l.t}”`);
          else if (l.size < 12.5) note(must, "label under 13 px", `${at}: ${l.size.toFixed(1)} px “${l.t}”`);
          if (l.over >= 2) note(must, "text covered", `${at}: “${l.t}”`);
          if ((l.x < -2 || l.x + l.w > size.width + 2) && l.para) note(must, "text cut at the side", `${at}: “${l.t}”`);
        }
        for (let i = 0; i < lines.length; i++)
          for (let j = i + 1; j < lines.length; j++) {
            const a = lines[i],
              b = lines[j];
            if (a.t === b.t || a.fixed || b.fixed) continue;
            const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
              h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
            if (w > 12 && h > Math.min(a.h, b.h) * 0.45) note(must, "text over text", `${at}: “${a.t}” and “${b.t}”`);
          }
        if (m === list[0] || /→$/.test(m.name) === false) {
          await page.run(() => {
            const s = document.createElement("style");
            s.id = "__bare";
            s.textContent = "*{-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}";
            document.head.append(s);
          });
          const bare = await page.shot();
          await page.run(() => document.querySelector("#__bare").remove());
          const c = await desk.contrast(bare, lines, size.scale);
          lines.forEach((l, i) => {
            const big = l.size >= 24 || (l.size >= 18.6 && l.weight >= 700),
              need = big ? 3 : 4.5;
            if (c[i] !== null && c[i] < need) note(must, "contrast too low", `${at}: ${c[i]} of ${need} “${l.t}”`);
          });
        }
      }
      let dead = 0;
      for (let i = 1; i < pics.length; i++) if ((await desk.difference(pics[i - 1], pics[i])).changed < 0.004) dead++;
      if (dead) note(should, "scroll that changes nothing", `${size.name}: ${dead} of ${pics.length - 1} steps`);
      if ((await desk.spread(pics.at(-1))) < 3) note(must, "empty ending", size.name);
      // Three minutes alone on the hand clock, then two more: a page that woke once for a good reason has gone back to rest by then.
      const awake = () => page.run(() => window.__hand.waiting());
      await page.tick(100, 1800);
      if (await awake()) {
        await page.tick(100, 1200);
        await wait(50);
      }
      if (await awake()) note(should, "never rests", `${size.name}: still drawing after five minutes alone`);
      for (const e of new Set(page.errors)) note(must, "page errors", `${size.name}: ${e.slice(0, 140)}`);
      await page.close();
    }),
  );
  const size = sizes("375")[0];
  const still = await browser.page({ size, root: site.root, reduced: true, hand: false });
  await still.go(site.url, { settle: 1500 });
  const moving = [];
  for (const f of [0, 0.35, 0.7]) {
    await still.run((x) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * x, behavior: "instant" }), f);
    await wait(1200);
    const a = await still.shot();
    let changed = 0;
    for (const ms of [370, 610]) {
      await wait(ms);
      changed = Math.max(changed, (await desk.difference(a, await still.shot())).changed);
    }
    if (changed > 0.002) moving.push(`${f * 100}%`);
  } // two uneven waits: a turning shape may look the same after one
  if (moving.length) note(must, "moves although the reader asked for less motion", moving.join(", "));
  await still.close();
  const plain = await browser.page({ size, root: site.root, script: false });
  await plain.go(site.url, { settle: 600 });
  if ((await desk.spread(await plain.shot())) < 3) note(should, "blank without scripts", "first screen");
  await plain.close();
} finally {
  await browser.close();
}

if (before && before.files !== proof(site.root).files) {
  console.error("The site changed while it was checked. Check again.");
  process.exit(2);
}
// Every number on the page must stand in the fact sheet, so nothing is invented on the way.
if (flags.facts) {
  const sheet = readFileSync(flags.facts, "utf8"),
    have = new Set((sheet.match(/\d[\d.,:/]*/g) ?? []).map((n) => n.replace(/[.,:]+$/, "").replace(/[.,](?=\d{3}\b)/g, "")));
  for (const n of new Set(
    (Object.values(words)[0].match(/\d[\d.,:/]*/g) ?? []).map((x) => x.replace(/[.,:]+$/, "").replace(/[.,](?=\d{3}\b)/g, "")),
  ))
    if (!have.has(n)) note(must, "number not in the fact sheet", n);
}
// Every picture, font, model and sound needs a line in credits.txt.
if (site.root) {
  const credits = existsSync(join(site.root, "credits.txt")) ? readFileSync(join(site.root, "credits.txt"), "utf8") : "";
  if (!credits) note(must, "credits.txt missing", "list every asset, also your own");
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  for (const f of walk(site.root).filter((f) => /\.(png|jpe?g|webp|avif|gif|glb|mp3|wav|ogg|woff2?|hdr)$/i.test(f))) {
    const n = relative(site.root, f),
      stem = n
        .split("/")
        .pop()
        .replace(/\.\w+$/, "")
        .split("-")
        .slice(0, 2)
        .join("-");
    if (credits && !credits.includes(n.split("/").pop()) && !credits.toLowerCase().includes(stem.toLowerCase()))
      note(must, "asset without credit", n);
  }
}
const print = (list) => [...list].map(([k, v]) => `- ${k}\n${[...v].map((x) => `    ${x}`).join("\n")}`).join("\n");
console.log(must.size ? `MUST FIX\n${print(must)}` : "MUST FIX: nothing");
console.log(should.size ? `LOOK AT\n${print(should)}` : "LOOK AT: nothing");
console.log(
  `First load: ${Object.entries(weight)
    .map(([k, v]) => `${k} ${v} KB`)
    .join(", ")}`,
);
if (flags.json)
  writeFileSync(
    flags.json,
    JSON.stringify(
      {
        ...before,
        sizes: sizes(flags.sizes).map((s) => s.name),
        must: Object.fromEntries([...must].map(([k, v]) => [k, [...v]])),
        should: Object.fromEntries([...should].map(([k, v]) => [k, [...v]])),
        weight,
      },
      null,
      2,
    ),
  );
process.exit(must.size ? 1 : 0);
