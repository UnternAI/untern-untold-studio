#!/usr/bin/env node
// Checks the list of assets against the site. No browser, no model.
//   node tools/assets.mjs <work folder> [--stage plan|done]
// plan: the list is complete enough to start making. done: every asset exists, is used, credited, small enough and seen.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { options } from "./browser.mjs";

export const ROUTES = ["model", "drawing", "surface", "effect", "character", "photo", "painted", "diagram", "sound", "game", "type"];
const NEED_FALLBACK = ["model", "effect", "character", "sound", "game"];
const FREE = /^(CC0|public domain|CC BY(-SA)?( \d\.\d)?|OFL([ -]1\.1)?|MIT|Apache-2\.0)$/i;
const MEDIA = /\.(png|jpe?g|webp|avif|gif|svg|glb|gltf|hdr|mp3|wav|ogg|mp4|webm|woff2?)$/i;

export function checkAssets(work, { stage = "done" } = {}) {
  const must = [];
  const file = join(work, "studio", "assets.json");
  if (!existsSync(file)) return [`${file} is missing`];
  const { look, shared, assets } = JSON.parse(readFileSync(file, "utf8"));
  const say = (asset, text) => must.push(`${asset.id ?? "asset without id"}: ${text}`);

  for (const k of ["light", "colours", "detail"])
    if (!look?.[k]) must.push(`look: "${k}" is missing, so the assets cannot belong together`);
  if (shared?.files?.length && !(shared.budget_kb > 0)) must.push("shared: has no budget");
  if (!assets?.length) return [...must, "the list is empty"];
  if (assets.filter((a) => a.hero).length !== 1) must.push("exactly one asset is the hero");

  const ids = new Set();
  for (const a of assets) {
    if (!a.id || ids.has(a.id)) say(a, "id is missing or used twice");
    ids.add(a.id);
    if (!ROUTES.includes(a.route)) say(a, `route "${a.route}" is not one of ${ROUTES.join(", ")}`);
    if (!a.scenes?.length) say(a, "belongs to no scene");
    if (!a.fact && !a.why) say(a, "has neither a fact nor a reason");
    if (!a.states?.length) say(a, "names no state");
    if (["model", "character", "photo"].includes(a.route) && a.made !== "owner" && !a.example)
      say(a, "names no real example for its proportions");
    if (a.route === "character" && a.states?.length < 2) say(a, "a character needs more than one action");
    if (a.route === "game") {
      if (!a.rule) say(a, "a game needs its rule in one sentence (rule)");
      if (!a.fact) say(a, "a game needs the fact a player learns");
      for (const s of ["waiting", "done"]) if (!a.states?.includes(s)) say(a, `a game needs the state "${s}"`);
    }
    if (!(a.budget_kb > 0)) say(a, "has no budget");
    if (NEED_FALLBACK.includes(a.route) && !a.fallback) say(a, "has no fallback");
    if (!["own", "owner", "licensed", "generated"].includes(a.made)) say(a, `"made" must be own, owner, licensed or generated`);
    if (a.made === "licensed") {
      for (const k of ["author", "licence", "source"]) if (!a[k]) say(a, `licensed, but "${k}" is missing`);
      if (a.licence && !FREE.test(a.licence)) say(a, `licence "${a.licence}" is not on the list of open licences`);
    }
    if (a.made === "generated" && !a.label) say(a, "generated, but the page has no word for it (label)");
    if (a.made === "generated" && a.route === "photo") say(a, "a photo of something real is never generated; the route is painted");
  }
  if (stage === "plan") return must;

  const site = join(work, "site");
  const files = walk(site);
  const code = files.filter((f) => /\.(html|css|m?js|json)$/i.test(f));
  const text = new Map(code.map((f) => [f, readFileSync(f, "utf8")]));
  const credits = existsSync(join(site, "credits.txt")) ? readFileSync(join(site, "credits.txt"), "utf8").toLowerCase() : "";
  const listed = new Set((shared?.files ?? []).map((f) => join(site, f)));
  const missing = [...listed].filter((f) => !existsSync(f));
  for (const f of missing) must.push(`shared: ${relative(site, f)} does not exist`);
  const common = [...listed].filter((f) => existsSync(f)).reduce((sum, f) => sum + statSync(f).size, 0) / 1024;
  if (shared && common > shared.budget_kb) must.push(`shared: ${Math.round(common)} KB, the budget is ${shared.budget_kb} KB`);

  for (const a of assets) {
    if (a.status !== "done") say(a, `status is "${a.status}", not "done"`);
    if (!a.files?.length) say(a, "names no file");
    if (!a.seen) say(a, "nobody but the maker has looked at it (seen)");
    let bytes = 0;
    for (const name of a.files ?? []) if (shared?.files?.includes(name)) say(a, `${name} is shared; list it only there`);
    for (const name of [...(a.files ?? []), ...[a.fallback ?? []].flat().filter((f) => MEDIA.test(f))]) {
      const path = join(site, name);
      listed.add(path);
      if (!existsSync(path)) {
        say(a, `${name} does not exist`);
        continue;
      }
      if (a.files.includes(name)) bytes += statSync(path).size;
      const used = [...text].some(([f, t]) => f !== path && t.includes(basename(name)));
      if (!used) say(a, `${name} is not used by the page`);
    }
    if (bytes / 1024 > a.budget_kb) say(a, `${Math.round(bytes / 1024)} KB, the budget is ${a.budget_kb} KB`);
    if (!credits.includes(String(a.id).toLowerCase()) && !(a.files ?? []).some((f) => credits.includes(basename(f).toLowerCase())))
      say(a, "is not in credits.txt");
    if (a.made === "generated" && a.label && ![...text.values()].some((t) => t.toLowerCase().includes(a.label.toLowerCase())))
      say(a, `the page never says "${a.label}"`);
  }
  for (const f of files)
    if (MEDIA.test(f) && !listed.has(f) && !isIcon(f)) must.push(`${relative(site, f)}: in the site, but not in the list`);
  return must;
}

const isIcon = (f) => /icon/i.test(basename(f)) && [".svg", ".png"].includes(extname(f));
const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { flags, rest } = options(process.argv.slice(2));
  if (!rest[0]) {
    console.error("Usage: assets.mjs <work folder> [--stage plan|done]");
    process.exit(2);
  }
  const must = checkAssets(rest[0], { stage: flags.stage });
  console.log(must.length ? `MUST FIX\n${must.map((m) => `- ${m}`).join("\n")}` : "Assets: nothing to fix");
  process.exit(must.length ? 1 : 0);
}
