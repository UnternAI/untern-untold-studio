#!/usr/bin/env node
// One command for people and for agents. Every subcommand is a thin call; the work is in tools/ and studio/.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statfsSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser, options } from "../tools/browser.mjs";

const home = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = "untern-story-site";
// Where each tool looks for skills inside a project, from its documentation: docs/HARNESSES.md
const PLACES = { claude: ".claude/skills", codex: ".agents/skills" };

const HELP = `untold ${readFileSync(join(home, "VERSION"), "utf8").trim()}: one reference in, a finished scroll story out.

  untold doctor                          is everything here that a run needs?
  untold install [--to claude,codex]     put the skill into this project (--project <folder>, --user, --remove)
  untold new <folder> --from <file>      a work folder with your reference, and the sentence to say to your agent
  untold status <folder>                 which gates are open, and what is missing
  untold packs                           the skill packs, and when a story wants each
  untold methods [--n 2]                 ways to come to an idea, drawn by chance, for a person who starts afresh

  untold look <site> [--sizes 375,430,1440] [--out shots]     pictures at every stop
  untold check <site> [--facts facts.json] [--json out.json]  fixed checks, exit code 1 when something must be fixed
  untold stand <folder> [--id name]                           single assets in all their states
  untold assets <folder> [--stage plan|done]                  the asset list against the site
  untold gate <folder> <stage>                                one gate, exit code 1 while it is closed
`;

const [command, ...args] = process.argv.slice(2);
const { flags, rest } = options(args);
const run = (tool, browser) => {
  const queue = browser && process.platform !== "win32";
  const [program, list] = queue ? ["sh", [join(home, "tools/one-at-a-time.sh"), tool]] : [process.execPath, [join(home, "tools", tool)]];
  process.exit(spawnSync(program, [...list, ...args], { stdio: "inherit" }).status ?? 1);
};
const fail = (text) => {
  console.error(text);
  process.exit(2);
};

const commands = {
  look: () => run("shoot.mjs", true),
  check: () => run("check.mjs", true),
  stand: () => run("stand.mjs", true),
  assets: () => run("assets.mjs"),
  gate: () => run("gate.mjs"),
  status: () => run("gate.mjs"),

  doctor() {
    const lines = [];
    const say = (ok, text, cure) => lines.push([ok, text, cure]);
    say(Number(process.versions.node.split(".")[0]) >= 22, `Node ${process.versions.node}`, "Node 22 or newer is needed");
    try {
      say(true, `Browser: ${basename(findBrowser())}`);
    } catch (e) {
      say(false, "Browser", e.message);
    }
    const { bavail, bsize } = statfsSync(process.cwd());
    const free = (bavail * bsize) / 2 ** 30;
    say(free > 2, `Disk: ${free.toFixed(1)} GB free`, "a run needs about 2 GB of room for the browser and pictures");
    say(
      existsSync(join(home, "studio/lead.md")) && existsSync(join(home, "third_party/checksums.json")),
      "Studio files",
      "this copy is not complete: clone the whole repo",
    );
    for (const [ok, text, cure] of lines) console.log(`${ok ? "ok  " : "MISSING"} ${text}${ok ? "" : `: ${cure}`}`);
    process.exit(lines.every(([ok]) => ok) ? 0 : 1);
  },

  packs() {
    const at = join(home, "studio/packs");
    for (const name of readdirSync(at).filter((n) => existsSync(join(at, n, "PACK.md"))))
      console.log(`${name}\n    ${readFileSync(join(at, name, "PACK.md"), "utf8").match(/^use_when: (.+)$/m)[1]}\n`);
  },

  // A model asked to choose "at random" chooses the same few again. So chance chooses.
  methods() {
    const file = "third_party/bmad-code-org__bmad-method/skills/core-tools/bmad-brainstorming/assets/brain-methods.csv";
    const rows = readFileSync(join(home, file), "utf8")
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => (m[1] ?? m[2] ?? "").replaceAll('""', '"')))
      .filter((row) => row[6] !== "group");
    for (let n = Number(flags.n ?? 2); n > 0 && rows.length; n--) {
      const [, name, how] = rows.splice(Math.floor(Math.random() * rows.length), 1)[0];
      console.log(`${name}: ${how}`);
    }
    console.log("\nFrom the brainstorming methods of the BMAD-METHOD project, MIT, (c) BMad Code, LLC.");
  },

  new() {
    const folder = resolve(rest[0] ?? fail("Usage: untold new <folder> --from <file>"));
    if (existsSync(join(folder, "studio/state.json"))) fail(`${folder} already holds a run. Go on with it, or choose another folder.`);
    if (!flags.from || !existsSync(flags.from)) fail("Name your reference: --from <file> (a CV, a note, a price list, in any text format)");
    mkdirSync(join(folder, "studio"), { recursive: true });
    const reference = join(folder, `reference${flags.from.match(/\.\w+$/)?.[0] ?? ".md"}`);
    copyFileSync(flags.from, reference);
    writeFileSync(
      join(folder, "studio/state.json"),
      `${JSON.stringify({ stage: "read", round: 0, go: flags.without ? "without" : null }, null, 2)}\n`,
    );
    console.log(
      `Say this to your agent:\n\n  Follow ${join(home, "skills", SKILL, "SKILL.md")}. Reference: ${reference}. Work folder: ${folder}.\n`,
    );
  },

  install() {
    const base = flags.user ? homedir() : resolve(flags.project ?? ".");
    const source = readFileSync(join(home, "skills", SKILL, "SKILL.md"), "utf8");
    // A copied skill cannot find the studio by its own place, so it gets the full path.
    const text = source.replace(
      "The studio is in the folder two levels above this file, called `<studio>` below.",
      `The studio is in \`${home.replace(/[/\\]$/, "")}\`, called \`<studio>\` below.`,
    );
    if (text === source) fail("The skill file has changed and the installer does not know it any more.");
    for (const to of String(flags.to ?? "claude,codex").split(",")) {
      if (!PLACES[to]) fail(`Unknown: ${to}. Known: ${Object.keys(PLACES).join(", ")}. Others: docs/HARNESSES.md`);
      const folder = join(base, PLACES[to], SKILL);
      if (flags.remove) {
        rmSync(folder, { recursive: true, force: true });
        console.log(`removed ${folder}`);
        continue;
      }
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, "SKILL.md"), text);
      console.log(`${to}: ${join(folder, "SKILL.md")}`);
    }
    if (!flags.remove) console.log(`\nStart your agent in ${base} and say: make a story site from <your file>.`);
  },
};

if (!command || ["help", "--help", "-h"].includes(command)) console.log(HELP);
else if (["--version", "-v"].includes(command)) console.log(readFileSync(join(home, "VERSION"), "utf8").trim());
else if (Object.hasOwn(commands, command)) commands[command]();
else fail(`Unknown command: ${command}\n\n${HELP}`);
