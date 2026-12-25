#!/usr/bin/env node
// The gates of studio/lead.md, as far as code can check them. No browser, no model.
//   node tools/gate.mjs <work folder> <read|story|plan|build|assets|judge|release|all>
// It never says that something is good. It says that the evidence is there and belongs to these exact files.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { checkAssets } from "./assets.mjs";
import { options } from "./browser.mjs";
import { fingerprint } from "./proof.mjs";

export const STAGES = ["read", "story", "plan", "build", "assets", "judge", "release"];
const SIZES = ["375", "430", "1440"];
const PICTURED = ["model", "drawing", "surface", "effect", "character", "painted", "game"];

export function gate(work, stage) {
  const studio = join(work, "studio");
  const missing = [];
  const need = (ok, text) => {
    if (!ok) missing.push(text);
    return !!ok;
  };
  const read = (name) => (existsSync(join(studio, name)) ? readFileSync(join(studio, name), "utf8") : "");
  const json = (path) => {
    try {
      return JSON.parse(readFileSync(path, "utf8"));
    } catch {
      return null;
    }
  };
  const words = (name) => read(name).split(/\s+/).filter(Boolean).length;
  const site = join(work, "site");
  const now = existsSync(join(site, "index.html")) ? fingerprint(site) : null;
  const rounds = existsSync(join(studio, "rounds"))
    ? readdirSync(join(studio, "rounds"))
        .filter((n) => /^\d+$/.test(n))
        .sort((a, b) => a - b)
        .map((n) => {
          const at = (f) => join(studio, "rounds", n, f);
          return { n, shots: json(at("shots.json")), check: json(at("check.json")), critic: existsSync(at("critic.md")) };
        })
    : [];

  if (stage === "read") {
    const sheet = json(join(studio, "facts.json"));
    const facts = Array.isArray(sheet) ? sheet : sheet?.facts;
    if (!facts?.length) return ["studio/facts.json is missing or holds no facts"];
    const ids = new Set();
    for (const f of facts) {
      need(f.id && !ids.has(f.id), `fact "${f.id ?? f.fact ?? "?"}": id is missing or used twice`);
      ids.add(f.id);
      need(f.source, `fact "${f.id}": has no source`);
    }
  }
  if (stage === "story") {
    const people = existsSync(join(studio, "ideas"))
      ? readdirSync(join(studio, "ideas")).filter((f) => f.endsWith(".md") && f !== "choice.md")
      : [];
    need(people.length >= 2, `studio/ideas/ holds ${people.length} idea files; two people at least, each alone`);
    need(words("ideas/choice.md") || words("choice.md"), "studio/ideas/choice.md is missing: no written choice");
  }
  if (stage === "plan") {
    need(words("plan.md"), "studio/plan.md is missing");
    need(words("plan.md") < 1200, `studio/plan.md has ${words("plan.md")} words; the owner reads it in two minutes`);
    const go = json(join(studio, "state.json"))?.go;
    need(
      ["owner", "without"].includes(go),
      'studio/state.json: "go" must be "owner" (the owner said yes) or "without" (started as "go on without me")',
    );
    missing.push(...checkAssets(work, { stage: "plan" }));
  }
  if (stage === "build") {
    const phone = rounds.filter((r) => r.shots?.sizes?.some((s) => Number.parseInt(s, 10) < 600));
    need(phone.length, "no round has pictures at a phone size (studio/rounds/<n>/shots.json, written by tools/look.sh --out)");
    if (phone.length) need(!phone.at(-1).shots.errors?.length, `round ${phone.at(-1).n}: page errors: ${phone.at(-1).shots.errors?.[0]}`);
  }
  if (stage === "assets") {
    const list = json(join(studio, "assets.json"))?.assets ?? [];
    need(list.length, "studio/assets.json is missing or empty");
    for (const a of list.filter((a) => PICTURED.includes(a.route) || a.route === "sound")) {
      const seen = json(join(studio, "stands", String(a.id), "stand.json"));
      if (!need(seen, `${a.id}: was never on its stand (tools/stand.sh)`)) continue;
      need(!seen.must?.length, `${a.id}: the stand found ${seen.must?.length} faults`);
      need(
        seen.files ===
          fingerprint(
            site,
            (a.files ?? []).map((f) => join(site, f)),
          ),
        `${a.id}: changed since it was on its stand`,
      );
      need(a.seen, `${a.id}: nobody but the maker has looked at it (seen)`);
    }
  }
  if (stage === "judge") {
    need(rounds.length >= 2, `${rounds.length} rounds on disk; two at least`);
    for (const r of rounds) {
      need(r.shots, `round ${r.n}: no pictures (shots.json)`);
      need(r.critic, `round ${r.n}: no word of a critic (critic.md)`);
      need(r.check, `round ${r.n}: no fixed checks (check.json)`);
      if (r.shots && r.check) need(r.shots.files === r.check.files, `round ${r.n}: pictures and checks are of different files`);
    }
  }
  if (stage === "release") {
    if (!now) return ["site/index.html is missing"];
    const pictured = rounds.filter((r) => r.shots?.files === now);
    const sizes = new Set(pictured.flatMap((r) => r.shots.sizes));
    for (const s of SIZES) need(sizes.has(s), `these files were never pictured at ${s} px`);
    need(!pictured.some((r) => r.shots.errors?.length), "these files have page errors");
    const checked = rounds.filter((r) => r.check?.files === now);
    if (need(checked.length, "these files never went through the fixed checks"))
      need(
        checked.some((r) => !Object.keys(r.check.must ?? {}).length),
        `the fixed checks found: ${Object.keys(checked.at(-1).check.must).join(", ")}`,
      );
    if (existsSync(join(studio, "assets.json"))) missing.push(...checkAssets(work));
    need(words("report.md"), "studio/report.md is missing");
  }
  return missing;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { rest } = options(process.argv.slice(2));
  const [work, stage = "all"] = rest;
  if (!work || !(stage === "all" || STAGES.includes(stage))) {
    console.error(`Usage: gate.mjs <work folder> <${STAGES.join("|")}|all>`);
    process.exit(2);
  }
  let open = 0;
  for (const s of stage === "all" ? STAGES : [stage]) {
    const missing = gate(work, s);
    open += missing.length;
    console.log(missing.length ? `${s}: CLOSED\n${missing.map((m) => `  - ${m}`).join("\n")}` : `${s}: open`);
  }
  if (stage === "all") console.log(`\n${relative(process.cwd(), work) || work}: ${open ? `${open} things missing` : "every gate is open"}`);
  process.exit(open ? 1 : 0);
}
