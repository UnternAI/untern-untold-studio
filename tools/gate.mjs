#!/usr/bin/env node
// The gates of studio/lead.md, as far as code can check them. No browser, no model.
//   node tools/gate.mjs <work folder> <read|story|plan|build|assets|judge|release|all>
// It never says that something is good. It says that the evidence is there and belongs to these exact files.
// Where the ideas behind these gates come from: studio/process/README.md
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkAssets } from "./assets.mjs";
import { options, started } from "./browser.mjs";
import { fingerprint, reviewId } from "./proof.mjs";

export const STAGES = ["read", "story", "plan", "build", "assets", "judge", "release"];
const HOME = join(dirname(fileURLToPath(import.meta.url)), "..");
const SIZES = ["375", "430", "1440"];
const PICTURED = ["model", "drawing", "diagram", "surface", "effect", "character", "painted", "game"];

// The note that says which run a session of a harness works on. It lies outside the run and is gone with the next restart.
// tools/hook.sh looks for it in the same place.
const noteOf = (id) => (/^[\w-]+$/.test(id ?? "") ? join(process.env.TMPDIR || "/tmp", `untold-studio-${id}`) : null);

// A finding is closed when a critic saw in a later round that it is gone, or when the lead parked it and says why.
function open(findings, which) {
  const missing = [];
  for (const f of findings.filter(which)) {
    const name = `finding "${f.id ?? f.what ?? "?"}"`;
    if (f.state === "done") {
      if (!(f.gone_in > f.round)) missing.push(`${name}: "done", but no later round saw that it is gone (gone_in)`);
    } else if (f.state === "parked") {
      if (!f.why) missing.push(`${name}: parked without a reason (why)`);
    } else missing.push(`${name}: still open`);
  }
  return missing;
}

// Only named, scroll-driven portfolio scenes opt in. Ordinary stories keep their existing gates.
function motionProof(round, scene, folder) {
  const trace = round.trace;
  if (
    !round.n ||
    trace?.tool !== "trace" ||
    trace.files !== round.shots.files ||
    trace.scene !== scene ||
    !/^motion: (?=.*\b(?:375|430)\b)(?=.*\b(?:5|25|50|75|95)%).+/im.test(round.critic) ||
    !/^disposition: ship[ \t]*(?:\r?\n|$)/i.test(round.critic.trim())
  )
    return false;
  const dir = join(folder, "rounds", String(round.n));
  const id = reviewId(dir);
  if (
    !id ||
    !round.critic.split(/\r?\n/).includes(`review: ${id}`) ||
    round.check?.files !== trace.files ||
    Object.keys(round.check.must ?? {}).length
  )
    return false;
  return ["375", "430"].every((size) => {
    const row = trace.sizes?.[size];
    const stops = [5, 25, 50, 75, 95];
    const sheet = join(dir, `trace-${size}.jpg`);
    return (
      row?.errors?.length === 0 &&
      row.end - row.start >= 20 &&
      row.pairs?.length === stops.length &&
      stops.every(
        (pct, i) => row.pairs[i]?.percent === pct && row.pairs[i].y === Math.round(row.start + ((row.end - row.start) * pct) / 100),
      ) &&
      existsSync(sheet) &&
      row.picture === fingerprint(dir, [sheet])
    );
  });
}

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
          return {
            n: Number(n),
            shots: json(at("shots.json")),
            trace: json(at("trace.json")),
            check: json(at("check.json")),
            critic: read(`rounds/${n}/critic.md`),
          };
        })
    : [];
  const packs = json(join(studio, "state.json"))?.packs ?? [];
  const ledger = json(join(studio, "findings.json"));
  const findings = Array.isArray(ledger) ? ledger : (ledger?.findings ?? []);

  const portfolio = json(join(studio, "portfolio.json"));
  if (
    (json(join(studio, "state.json"))?.portfolio === true || existsSync(join(studio, "portfolio.json"))) &&
    ["plan", "release"].includes(stage)
  ) {
    const sheet = json(join(studio, "facts.json"));
    const facts = Array.isArray(sheet) ? sheet : sheet?.facts;
    for (const key of ["title", "decision", "action", "return", "scene"])
      need(typeof portfolio?.[key] === "string" && portfolio[key].trim(), `studio/portfolio.json needs ${key}`);
    need(
      portfolio?.fact && Array.isArray(facts) && facts.some((f) => f?.id === portfolio.fact && f.source),
      "studio/portfolio.json needs a fact id with a source in facts.json",
    );
    if (stage === "release" && now)
      need(
        rounds.some((r) => r.shots?.files === now && motionProof(r, portfolio?.scene, studio)),
        "portfolio needs matching trace.json and sheets at 375/430 with a ship verdict, review: ID and motion: width and percentage in the same round",
      );
  }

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
    need(words("plan.md") <= 1500, `studio/plan.md has ${words("plan.md")} words; at most 1500, so that the owner reads it`);
    const go = json(join(studio, "state.json"))?.go;
    need(
      ["owner", "without"].includes(go),
      'studio/state.json: "go" must be "owner" (the owner said yes) or "without" (started as "go on without me")',
    );
    need(packs.length, 'studio/state.json: "packs" is empty; name the base packs and the ones on top');
    for (const p of packs)
      need(existsSync(join(HOME, "studio/packs", p, "PACK.md")), `studio/state.json: there is no pack "${p}" (untold packs lists them)`);
    missing.push(...checkAssets(work, { stage: "plan" }));
  }
  if (stage === "build") {
    // A guide whose path is in no brief is not read by anybody.
    const at = join(studio, "briefs");
    const briefs = existsSync(at) ? readdirSync(at).filter((f) => f.endsWith(".md")) : [];
    if (need(briefs.length, "studio/briefs/ is empty: every brief is a file, so that others can see what a helper was told"))
      for (const p of packs)
        need(
          briefs.some((f) => read(`briefs/${f}`).includes(`packs/${p}/PACK.md`)),
          `pack "${p}" was chosen, but no brief names packs/${p}/PACK.md`,
        );
    for (const f of briefs)
      for (const [, path] of read(`briefs/${f}`).matchAll(/third_party\/([\w./-]*\w)/g))
        need(existsSync(join(HOME, "third_party", path)), `studio/briefs/${f}: third_party/${path} does not exist`);
    const phone = rounds.filter((r) => r.shots?.sizes?.some((s) => Number.parseInt(s, 10) < 600));
    need(phone.length, "no round has pictures at a phone size (studio/rounds/<n>/shots.json, written by untold look --out)");
    if (phone.length) need(!phone.at(-1).shots.errors?.length, `round ${phone.at(-1).n}: page errors: ${phone.at(-1).shots.errors?.[0]}`);
  }
  if (stage === "assets") {
    const list = json(join(studio, "assets.json"))?.assets ?? [];
    need(list.length, "studio/assets.json is missing or empty");
    for (const a of list.filter((a) => PICTURED.includes(a.route) || a.route === "sound")) {
      if (a.stand === "page") {
        // Water, a stage, a sky: the world of the page has no life of its own on a stand.
        need(/round \d/.test(a.seen ?? ""), `${a.id}: is looked at on the page; "seen" must name the round and who looked`);
        continue;
      }
      const seen = json(join(studio, "stands", String(a.id), "stand.json"));
      if (!need(seen, `${a.id}: was never on its stand (untold stand)`)) continue;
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
    const judged = rounds.filter((r) => r.n > 0); // round 0 is the riskiest part on a phone, before there is a page
    need(judged.length >= 2, `${judged.length} rounds on disk; two at least`);
    for (const [i, r] of judged.entries()) {
      need(r.shots, `round ${r.n}: no pictures (shots.json)`);
      if (need(r.critic.trim(), `round ${r.n}: no word of a critic (critic.md)`)) {
        const word = r.critic.trim().match(/^disposition: (ship|fix|rebuild|recapture)\s*$/im);
        need(word?.index === 0, `round ${r.n}: critic.md must start with "disposition: " and one of ship, fix, rebuild, recapture`);
        need(
          word?.[1].toLowerCase() !== "recapture",
          `round ${r.n}: the critic had no usable pictures; take them again and ask a new critic`,
        );
        need(
          !i || /^pick: (X|Y|no difference)\b/im.test(r.critic),
          `round ${r.n}: critic.md has no line "pick: X", "pick: Y" or "pick: no difference"`,
        );
        need(
          !/^disposition: (fix|rebuild)/i.test(r.critic.trim()) || findings.some((f) => f.round === r.n),
          `round ${r.n}: the critic asked for changes, but studio/findings.json holds none of them`,
        );
      }
      need(r.check, `round ${r.n}: no fixed checks (check.json)`);
      if (r.shots && r.check) need(r.shots.files === r.check.files, `round ${r.n}: pictures and checks are of different files`);
    }
    missing.push(...open(findings, (f) => f.kind === "repair"));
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
    missing.push(...open(findings, () => true));
    need(words("report.md"), "studio/report.md is missing");
    // Nobody of us has read an installed skill, so its owner has to see that it was used.
    for (const [name, from] of Object.entries(json(join(studio, "state.json"))?.skills ?? {}))
      if (from !== "ours") need(read("report.md").includes(name), `studio/report.md does not name the installed skill "${name}" (${from})`);
  }
  return missing;
}

if (started(import.meta.url)) {
  const { rest } = options(process.argv.slice(2));
  const [work, stage = "all"] = rest;
  if (!work || !(stage === "all" || STAGES.includes(stage))) {
    console.error(`Usage: gate.mjs <work folder> <${STAGES.join("|")}|all>`);
    process.exit(2);
  }
  // Who asks for one gate works on this run. tools/hook.mjs holds only this session to it, wherever the folder lies.
  if (stage !== "all" && existsSync(join(work, "studio/state.json")))
    for (const file of [process.env.CLAUDE_CODE_SESSION_ID, process.env.CODEX_SESSION_ID].map(noteOf).filter(Boolean))
      try {
        const note = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
        if (note.work !== resolve(work)) writeFileSync(file, JSON.stringify({ work: resolve(work) }));
      } catch {
        // A sandbox may forbid it. Then nobody is held at the end, and the lead asks the gates as always.
      }
  let count = 0;
  for (const s of stage === "all" ? STAGES : [stage]) {
    const missing = gate(work, s);
    count += missing.length;
    console.log(missing.length ? `${s}: CLOSED\n${missing.map((m) => `  - ${m}`).join("\n")}` : `${s}: open`);
  }
  if (stage === "all")
    console.log(`\n${relative(process.cwd(), work) || work}: ${count ? `${count} things missing` : "every gate is open"}`);
  process.exit(count ? 1 : 0);
}
