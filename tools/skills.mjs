// Which of the skills we keep a copy of are installed on this machine? It only looks. It never installs or changes one.
// The installed one is newer and belongs to its owner's harness; ours is pinned, was read, and is always there.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// What cannot be read is left out: a broken link, a folder without rights, a file that is none.
const attempt = (what, otherwise) => {
  try {
    return what();
  } catch {
    return otherwise;
  }
};
const folders = (dir) =>
  attempt(() => readdirSync(dir), []).filter(
    (n) => !/^(\.git|node_modules)$/.test(n) && attempt(() => statSync(join(dir, n)).isDirectory(), false),
  );
function* walk(dir, depth, seen) {
  const real = attempt(() => realpathSync(dir), null);
  if (!real || seen.has(real)) return;
  seen.add(real);
  if (attempt(() => statSync(join(dir, "SKILL.md")).isFile(), false)) yield join(dir, "SKILL.md");
  if (depth) for (const n of folders(dir)) yield* walk(join(dir, n), depth - 1, seen);
}
const find = (dir, depth = 8) => [...walk(dir, depth, new Set())];
function open(file) {
  const text = attempt(() => readFileSync(file, "utf8"), "").replaceAll("\r\n", "\n");
  const head = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const field = (name) => head.match(new RegExp(`^\\s*${name}:\\s*["'>|-]*\\s*(.+?)["']?$`, "m"))?.[1];
  // Two projects may use one name. The first words of the description tell them apart.
  return { file, name: field("name"), start: field("description")?.slice(0, 40).toLowerCase(), version: field("version"), text };
}
const print = (text) => `text ${createHash("sha256").update(text).digest("hex").slice(0, 8)}`;

export function skills({ project = process.cwd(), env = process.env, home = homedir() } = {}) {
  const claude = env.CLAUDE_CONFIG_DIR || join(home, ".claude");
  const codex = env.CODEX_HOME || join(home, ".codex");
  const found = [];
  for (const [tool, dir] of [
    ["Claude Code", join(project, ".claude/skills")],
    ["Claude Code", join(claude, "skills")],
    ["Codex", join(project, ".agents/skills")],
    ["Codex", join(home, ".agents/skills")],
    ["Codex", join(codex, "skills")],
  ])
    for (const file of find(dir, 2)) found.push({ tool, ...open(file) });
  for (const [tool, base] of [
    ["Claude Code", join(claude, "plugins/cache")],
    ["Codex", join(codex, "plugins/cache")],
  ])
    for (const market of folders(base))
      for (const plugin of folders(join(base, market)).filter((n) => n !== "untern-untold-studio")) {
        const at = join(base, market, plugin);
        const version = folders(at).sort((a, b) => statSync(join(at, b)).mtimeMs - statSync(join(at, a)).mtimeMs)[0];
        for (const file of version ? find(join(at, version)) : []) found.push({ tool, plugin, ...open(file), version });
      }
  return find(join(root, "third_party"))
    .map(open)
    .map((ours) => ({
      name: ours.name,
      ours: relative(root, ours.file),
      installed: found
        .filter((s) => s.name === ours.name && s.start === ours.start)
        .map((s) => ({
          tool: s.tool,
          call: s.plugin ? `${s.plugin}:${s.name}` : s.name,
          version: s.version ?? print(s.text),
          same: s.text === ours.text,
        })),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
