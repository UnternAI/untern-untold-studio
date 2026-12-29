#!/usr/bin/env node
// One command for people and for agents. Every subcommand is a thin call; the work is in tools/ and studio/.
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statfsSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser, options } from "./browser.mjs";

const home = join(dirname(fileURLToPath(import.meta.url)), "..");
const version = readFileSync(join(home, "VERSION"), "utf8").trim();
const SKILL = "untern-story-site"; // the one that starts a whole page
const SKILLS = readdirSync(join(home, "skills")).filter((n) => existsSync(join(home, "skills", n, "SKILL.md")));
// Where each tool looks for skills inside a project, from its documentation: docs/HARNESSES.md
const PLACES = { claude: ".claude/skills", codex: ".agents/skills" };

const HELP = `untold ${version}: one reference in, a finished scroll story out.

  untold doctor                          is everything here that a run needs?
  untold install [--to claude,codex]     put the ${SKILLS.length} skills into this project (--project <folder>, --user, --remove;
                                         --copy keeps a copy of the studio in your home folder)
  untold new <folder> --from <file>      a work folder with your reference, and the sentence to say to your agent
  untold status <folder>                 which gates are open, and what is missing
  untold packs                           the skill packs, and when a story wants each
  untold methods [--n 2]                 ways to come to an idea, drawn by chance, for a person who starts afresh

  untold look <site> [--sizes 375,430,1440] [--out shots]     pictures at every stop (--wait 4, --press "#start")
  untold round <work> <number> [--hold 1]                   snapshot a portfolio and collect evidence for one review
  untold trace <site> --scene "#scene" [--live] [--out folder] match down and up at five points on 375 and 430 px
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

// Where the studio stays. npx runs from a cache that is emptied one day, so from there it moves into a folder of its own.
function settled() {
  const here = home.replace(/[/\\]$/, "");
  if (!/[/\\]_npx[/\\]/.test(here) && !flags.copy) return here;
  const place = join(homedir(), ".untold-studio", version);
  if (here === place) return here;
  // --copy always brings what is here now, also when the version is the same.
  if (flags.copy || !existsSync(join(place, "studio/lead.md"))) {
    const half = `${place}.half`;
    rmSync(half, { recursive: true, force: true });
    cpSync(here, half, { recursive: true, filter: (f) => !/[/\\](\.git|node_modules)$/.test(f.slice(here.length)) });
    rmSync(place, { recursive: true, force: true });
    renameSync(half, place);
    console.log(`studio: ${place}`);
  }
  return place;
}

const commands = {
  round: () => run("round.mjs", true),
  trace: () => run("trace.mjs", true),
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
      `Say this to your agent:\n\n  Follow ${join(settled(), "skills", SKILL, "SKILL.md")}. Reference: ${reference}. Work folder: ${folder}.\n`,
    );
  },

  install() {
    const base = flags.user ? homedir() : resolve(flags.project ?? ".");
    const targets = String(flags.to ?? "claude,codex").split(",");
    for (const to of targets) if (!PLACES[to]) fail(`Unknown: ${to}. Known: ${Object.keys(PLACES).join(", ")}. Others: docs/HARNESSES.md`);
    const studio = flags.remove ? home : settled();
    for (const to of targets)
      for (const skill of SKILLS) {
        const folder = join(base, PLACES[to], skill);
        if (flags.remove) {
          rmSync(folder, { recursive: true, force: true });
          console.log(`removed ${folder}`);
          continue;
        }
        // A copied skill cannot find the studio by its own place, so it gets the full path.
        const source = readFileSync(join(home, "skills", skill, "SKILL.md"), "utf8");
        const text = source.replace(
          "The studio is in the folder two levels above this file, called `<studio>` below.",
          `The studio is in \`${studio}\`, called \`<studio>\` below.`,
        );
        if (text === source) fail(`${skill}: the skill file has changed and the installer does not know it any more.`);
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, "SKILL.md"), text);
        console.log(`${to}: ${join(folder, "SKILL.md")}`);
      }
    if (!flags.remove) console.log(`\nStart your agent in ${base} and say: make a story site from <your file>.`);
  },
};

if (!command || ["help", "--help", "-h"].includes(command)) console.log(HELP);
else if (["--version", "-v"].includes(command)) console.log(version);
else if (Object.hasOwn(commands, command)) commands[command]();
else fail(`Unknown command: ${command}\n\n${HELP}`);
