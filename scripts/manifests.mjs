#!/usr/bin/env node
// One source, all wrappers: package.json says what this is, VERSION says which one. The rest is written from them.
//   node scripts/manifests.mjs write    after a change of name, description or version (the release does it)
//   node scripts/manifests.mjs check    nothing was edited by hand
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");
const text = (value) => `${JSON.stringify(value, null, 2)}\n`;

export function manifests() {
  const version = read("VERSION").trim();
  const pack = JSON.parse(read("package.json"));
  const name = "untern-untold-studio";
  const { description, homepage, keywords } = pack;
  const author = { name: pack.author.name, url: pack.author.url };
  const plugin = {
    name,
    version,
    description,
    author,
    homepage,
    repository: homepage,
    license: pack.license,
    keywords,
    skills: "./skills/",
  };
  const { skills, ...claude } = plugin; // Claude Code finds skills/ and assets/icon.png by itself
  // The role files are the agents: nothing is copied and nothing can drift.
  const agents = readdirSync(join(root, "studio/roles"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => `./studio/roles/${f}`);
  // tools/hook.sh looks whether it is about us before it starts anything.
  const ask = (what) => [{ type: "command", command: `sh "\${CLAUDE_PLUGIN_ROOT}/tools/hook.sh" ${what} || true`, timeout: 10 }];
  const before = (matcher) => ({ PreToolUse: [{ matcher, hooks: ask("tool") }] });
  return {
    "package.json": read("package.json").replace(/^( {2}"version": )"[^"]*"/m, `$1"${version}"`),
    ".claude-plugin/plugin.json": text({ ...claude, agents, hooks: before("^(Read|Write)$") }),
    ".claude-plugin/marketplace.json": text({
      name,
      owner: author,
      metadata: { description, version },
      plugins: [{ name, source: "./", description, version, author }],
    }),
    ".codex-plugin/plugin.json": text({
      ...plugin,
      // In Claude Code the stop belongs to the skill, so it costs nothing before the skill is called. Codex has no such place.
      hooks: {
        hooks: {
          ...before("^(view_image|apply_patch|.*spawn_agent)$"),
          Stop: [{ hooks: ask("stop") }],
        },
      },
      interface: {
        displayName: "Untold studio",
        shortDescription: "Story websites from one reference",
        longDescription: description,
        developerName: author.name,
        category: "Design",
        capabilities: ["Interactive", "Read", "Write"],
        defaultPrompt: [
          "Make a story site from note.md",
          "Is this landing page good? Look at it like a stranger",
          "Make me a 3D model of this lamp for my page",
        ],
        websiteURL: homepage,
        logo: "./assets/icon.png",
      },
    }),
    ".agents/plugins/marketplace.json": text({
      name,
      interface: { displayName: "Untold studio" },
      plugins: [
        {
          name,
          source: { source: "local", path: "./" },
          policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
          category: "Design",
        },
      ],
    }),
    ".cursor-plugin/plugin.json": text({ ...plugin, displayName: "Untold studio", logo: "assets/icon.png" }),
  };
}

export const drift = () =>
  Object.entries(manifests())
    .filter(([f, wanted]) => !existsSync(join(root, f)) || read(f) !== wanted)
    .map(([f]) => `${f}: does not follow package.json and VERSION: run node scripts/manifests.mjs write`);

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv[2] === "write") {
    for (const [f, wanted] of Object.entries(manifests())) {
      mkdirSync(dirname(join(root, f)), { recursive: true });
      writeFileSync(join(root, f), wanted);
    }
  } else {
    const bad = drift();
    console.log(bad.join("\n") || "every wrapper follows package.json and VERSION");
    process.exit(bad.length ? 1 : 0);
  }
}
