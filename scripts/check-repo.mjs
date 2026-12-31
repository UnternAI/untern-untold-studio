#!/usr/bin/env node
// Rules of this repo that need no model: nothing private, no dead links, one version, prompts that point at files that exist.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { drift } from "./manifests.mjs";
import { problems } from "./third-party.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."),
  read = (f) => readFileSync(join(root, f), "utf8"),
  bad = [];
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" })
  .trim()
  .split("\n")
  .filter((f) => existsSync(join(root, f)));
const text = files.filter(
  (f) =>
    /\.(md|mjs|js|sh|json|yml|yaml|html|css|txt|py)$|^(LICENSE|VERSION|\.gitignore)$/.test(f) &&
    !f.startsWith("shelf/") &&
    !f.startsWith("third_party/"),
);

// Nothing private: home folders, addresses of people, session ids, keys.
const secret = [
  [/\/(Users|home)\/[a-z][\w.-]+\//, "home folder"],
  [/[\w.+-]+@(?!example\.|users\.noreply\.github\.com)[\w-]+\.(com|ai|net|org|io|dev|vn|jp)\b/i, "e-mail address"],
  [/\blocal_[0-9a-f]{8}-|\b[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/, "session id"],
  [/\b(sk-[\w-]{16,}|gh[pousr]_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,})|-----BEGIN [A-Z ]*PRIVATE KEY/, "key"],
];
for (const f of text)
  read(f)
    .split("\n")
    .forEach((l, i) => {
      for (const [re, what] of secret) if (re.test(l)) bad.push(`${f}:${i + 1}: ${what}`);
    });

// Links in documents, and files that prompts send an agent to.
for (const f of text.filter((f) => f.endsWith(".md"))) {
  const s = read(f);
  for (const [, to] of s.matchAll(/\]\((?!https?:|#|mailto:)([^)\s#]+)/g))
    if (!existsSync(join(root, normalize(join(dirname(f), to))))) bad.push(`${f}: dead link ${to}`);
  if (f.startsWith("studio/"))
    for (const [, to] of s.matchAll(/`((?:roles|craft|kit|tools)\/[\w./-]+\.\w+)`/g))
      if (!existsSync(join(root, "studio", to)) && !existsSync(join(root, to))) bad.push(`${f}: names ${to}, which does not exist`);
}
// One version and one description everywhere, and skills every harness can load.
bad.push(...drift());
const HERE = "The studio is in the folder two levels above this file, called `<studio>` below.";
for (const f of files.filter((f) => /^skills\/.+\/SKILL\.md$/.test(f))) {
  const s = read(f),
    name = s.match(/^name: (.+)$/m)?.[1],
    d = s.match(/^description: (.+)$/m)?.[1] ?? "";
  if (name !== f.split("/")[1]) bad.push(`${f}: name must equal the folder`);
  if (!d || d.length > 1024) bad.push(`${f}: description must have 1 to 1024 letters`);
  if (Buffer.byteLength(s) > 8192) bad.push(`${f}: more than 8 KB, Codex cuts it`);
  if (!s.includes(HERE)) bad.push(`${f}: must say "${HERE}", the installer replaces this sentence`);
}
// The prompts must not know the stories they are tested on, or the test measures memory.
const TESTED = /ferry|laundr|the washing|watch ?mend|balance (wheel|spring)|hair ?spring|puppet|salt ?pan|rope ?(walk|mak)/i;
for (const f of files)
  if (/^studio\/.*\.md$/.test(f) && TESTED.test(read(f)))
    bad.push(`${f}: "${read(f).match(TESTED)[0]}" is the subject of a test in evals/; use another example`);

// Every fixed check is explained, and nothing is explained that does not exist.
const known = [...read("tools/check.mjs").matchAll(/note\(\s*(?:must|should),\s*"([^"]+)"/g)].map((m) => m[1]);
const explained = [...read("docs/CHECKS.md").matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((k) => !/^(Check|-+)$/.test(k));
for (const k of new Set(known)) if (!explained.includes(k)) bad.push(`docs/CHECKS.md: "${k}" is not explained`);
for (const k of explained) if (!known.includes(k)) bad.push(`docs/CHECKS.md: "${k}" is not a check`);

// Skill packs: listed, short, with both one-liners; every embedded file is used, every file they send a reader to exists.
const index = read("studio/packs/README.md");
const packs = [...new Set(files.filter((f) => /^studio\/packs\/[^/]+\//.test(f)).map((f) => f.split("/")[2]))];
for (const [, name] of index.matchAll(/\]\(([a-z0-9-]+)\/PACK\.md\)/g))
  if (!packs.includes(name)) bad.push(`studio/packs/README.md: pack ${name} does not exist`);
for (const name of packs) {
  const at = `studio/packs/${name}`;
  if (!index.includes(`(${name}/PACK.md)`)) bad.push(`${at}: not in the index`);
  if (!existsSync(join(root, at, "PACK.md"))) {
    bad.push(`${at}: no PACK.md`);
    continue;
  }
  const s = read(`${at}/PACK.md`);
  for (const key of ["name", "use_when", "not_when"]) if (!new RegExp(`^${key}: .+`, "m").test(s)) bad.push(`${at}/PACK.md: no ${key}`);
  embeds(at, "PACK.md");
}
embeds("studio/process", "README.md");

// Whoever embeds a file says in its guide who opens it and when. In studio/process the paths start in third_party/.
function embeds(at, guide) {
  // A pack may keep a rare way in a page of its own; the guide says when to open it.
  const pages = readdirSync(join(root, at)).filter((f) => f.endsWith(".md") && f !== guide);
  for (const page of pages) if (!read(`${at}/${guide}`).includes(page)) bad.push(`${at}/${page}: ${guide} never sends anybody there`);
  for (const page of [guide, ...pages])
    if (read(`${at}/${page}`).trimEnd().split("\n").length > 110) bad.push(`${at}/${page}: longer than 110 lines`);
  const s = [guide, ...pages].map((page) => read(`${at}/${page}`)).join("\n");
  const named = [...s.matchAll(/third_party\/([\w./-]+\w)|`([\w.-]+__[\w.-]+\/[\w./-]+\w)`/g)].map((m) => m[1] ?? m[2]);
  for (const to of new Set(named))
    if (!existsSync(join(root, "third_party", to))) bad.push(`${at}/${guide}: third_party/${to} does not exist`);
  const sources = existsSync(join(root, at, "sources.json")) ? JSON.parse(read(`${at}/sources.json`)) : [];
  for (const source of sources)
    for (const file of source.files) {
      // Named by its full path, or by its last part once the pack has introduced the project.
      const parts = file.split("/");
      const tail = /^(SKILL|README|index)\./.test(parts.at(-1)) ? parts.slice(-2).join("/") : parts.at(-1);
      if (!s.includes(tail) && !/^LICEN[SC]E/.test(parts.at(-1)))
        bad.push(`${at}: embeds ${source.repo}/${file}, but ${guide} never sends anybody there`);
    }
}
bad.push(...problems());

if (bad.length) {
  console.error(bad.join("\n"));
  process.exit(1);
}
console.log(`${files.length} files, repo rules hold`);
