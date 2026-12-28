#!/usr/bin/env node
// Work of other projects, embedded unchanged at a fixed commit with its licence.
//   node scripts/third-party.mjs fetch [name]   download what studio/packs/*/sources.json and studio/process/sources.json name
//   node scripts/third-party.mjs check          no network: nothing edited, nothing missing, every licence there
// Our own changes never go into third_party/. They go into the pack, or into studio/process/, that uses the file.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packs = join(root, "studio", "packs");
const home = join(root, "third_party");
const sumsFile = join(home, "checksums.json");
const OPEN = ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "CC0-1.0", "OFL-1.1", "Unlicense", "Zlib"];
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const folder = (repo) => repo.replace("/", "__").toLowerCase();

// Who embeds something: every pack, and the way we work.
const users = () => [...readdirSync(packs).map((pack) => [pack, join(packs, pack)]), ["process", join(root, "studio", "process")]];

// One entry per project, joined from all that use it.
export function projects() {
  const all = new Map();
  for (const [pack, at] of users().sort()) {
    const file = join(at, "sources.json");
    if (!existsSync(file)) continue;
    for (const s of JSON.parse(readFileSync(file, "utf8"))) {
      for (const key of ["repo", "commit", "licence", "licence_file", "files", "why"])
        if (!s[key]) throw new Error(`${pack}: ${s.repo ?? "a source"} has no "${key}"`);
      if (!/^[0-9a-f]{40}$/.test(s.commit)) throw new Error(`${pack}: ${s.repo} needs a full commit id`);
      if (!OPEN.includes(s.licence)) throw new Error(`${pack}: ${s.repo} is under ${s.licence}, which is not on the list`);
      const p = all.get(s.repo) ?? { ...s, files: [], licences: [], packs: [], whys: [] };
      if (p.commit !== s.commit) throw new Error(`${s.repo}: two of our folders ask for different commits`);
      p.files = [...new Set([...p.files, ...s.files])].sort();
      p.licences = [...new Set([...p.licences, s.licence_file, s.notice_file].filter(Boolean))].sort();
      p.packs.push(pack);
      p.whys.push(s.why);
      all.set(s.repo, p);
    }
  }
  return [...all.values()].sort((a, b) => a.repo.localeCompare(b.repo));
}

const plan = (list) =>
  list.flatMap((p) =>
    [...new Set([...p.licences, ...p.files])].map((path) => ({ repo: p.repo, commit: p.commit, path, to: join(folder(p.repo), path) })),
  );

const walk = (dir) =>
  existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)])) : [];

async function fetchAll(only) {
  const list = projects();
  if (only && !list.some((p) => p.packs.includes(only))) throw new Error(`no pack is called ${only}`);
  const wanted = plan(only ? list.filter((p) => p.packs.includes(only)) : list);
  const sums = existsSync(sumsFile) ? JSON.parse(readFileSync(sumsFile, "utf8")) : {};
  for (let i = 0; i < wanted.length; i += 12) {
    await Promise.all(
      wanted.slice(i, i + 12).map(async ({ repo, commit, path, to }) => {
        const url = `https://raw.githubusercontent.com/${repo}/${commit}/${path.split("/").map(encodeURIComponent).join("/")}`;
        const answer = await fetch(url);
        if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
        const bytes = Buffer.from(await answer.arrayBuffer());
        mkdirSync(dirname(join(home, to)), { recursive: true });
        writeFileSync(join(home, to), bytes);
        sums[to] = `${commit} ${hash(bytes)}`;
      }),
    );
  }
  const keep = new Set(plan(list).map((f) => f.to));
  // What nobody is sent to any more goes, and the folders it leaves empty.
  for (const file of walk(home).filter((f) => f !== sumsFile && !keep.has(relative(home, f)))) {
    rmSync(file);
    console.log(`removed third_party/${relative(home, file)}: named in no sources.json`);
  }
  const prune = (dir) => {
    for (const f of readdirSync(dir)) if (statSync(join(dir, f)).isDirectory()) prune(join(dir, f));
    if (dir !== home && !readdirSync(dir).length) rmdirSync(dir);
  };
  prune(home);
  const sorted = Object.fromEntries(
    Object.entries(sums)
      .filter(([k]) => keep.has(k))
      .sort(),
  );
  writeFileSync(sumsFile, `${JSON.stringify(sorted, null, 2)}\n`);
  writeFileSync(join(root, "THIRD_PARTY_NOTICES.md"), notices(list));
  console.log(`${wanted.length} files from ${only ?? `${list.length} projects`}`);
}

function notices(list) {
  const rows = list.map(
    (p) =>
      `| [${p.repo}](https://github.com/${p.repo}/tree/${p.commit}) | ${p.author ?? ""} | ${p.licence} | ${p.packs.map((n) => `\`${n}\``).join(", ")} | ${[...new Set(p.whys)].join("; ")} |`,
  );
  return `# Thanks, and third-party notices

This studio stands on the work of other people: their craft, their code, and their way of working. Their files are in \`third_party/\`, unchanged, at the commit in the link, each with its licence. "Used in" names the [pack](studio/packs/README.md) that says what we do with them; \`process\` is [the page about our way of working](studio/process/README.md), which says what we learned from whom and at which moment we use it. Thank you.

None of these projects had a part in this studio or endorses it. Names and marks belong to their owners.

| Project | By | Licence | Used in | For |
|---|---|---|---|---|
${rows.join("\n")}
| three.js r188, the library itself | three.js authors | MIT, text in \`shelf/three/LICENSE\` | \`shelf/three/\` | 3D in the browser; minified by us |

Projects we learned from without copying: [docs/PRIOR-ART.md](docs/PRIOR-ART.md).

This file is written by \`node scripts/third-party.mjs fetch\`.
`;
}

export function problems() {
  const list = projects();
  if (!list.length) return [];
  const bad = [];
  const sums = existsSync(sumsFile) ? JSON.parse(readFileSync(sumsFile, "utf8")) : {};
  const files = plan(list);
  const wanted = new Set(files.map((f) => f.to));
  for (const { to, commit } of files) {
    const file = join(home, to);
    const [from, sum] = (sums[to] ?? "").split(" ");
    if (!existsSync(file)) bad.push(`missing third_party/${to}`);
    else if (from !== commit) bad.push(`third_party/${to} is not from the commit in sources.json: run node scripts/third-party.mjs fetch`);
    else if (hash(readFileSync(file)) !== sum) bad.push(`edited third_party/${to}: our changes belong in the pack`);
  }
  for (const file of walk(home))
    if (file !== sumsFile && !wanted.has(relative(home, file))) bad.push(`third_party/${relative(home, file)} is named in no sources.json`);
  if (readFileSync(join(root, "THIRD_PARTY_NOTICES.md"), "utf8") !== notices(list))
    bad.push("THIRD_PARTY_NOTICES.md is not up to date: run node scripts/third-party.mjs fetch");
  return bad;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv[2] === "fetch") await fetchAll(process.argv[3]);
  else {
    const bad = problems();
    console.log(bad.length ? bad.join("\n") : `${projects().length} projects embedded, unchanged, with licences`);
    process.exit(bad.length ? 1 : 0);
  }
}
