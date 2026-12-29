// Freeze one draft before taking any pictures. A maker can continue working in site/ during the capture.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { options } from "./browser.mjs";
import { fingerprint, reviewId } from "./proof.mjs";

export function snapshot(folder, n) {
  if (!/^[1-9]\d*$/.test(n)) throw Error("Use a positive round number.");
  const site = join(folder, "site"),
    studio = join(folder, "studio"),
    version = join(studio, "versions", n),
    out = join(studio, "rounds", n);
  if (!existsSync(join(site, "index.html"))) throw Error("The site needs an index.html.");
  const { scene } = JSON.parse(readFileSync(join(studio, "portfolio.json"), "utf8"));
  if (typeof scene !== "string" || !scene.trim()) throw Error("Choose a scene in portfolio.json.");
  for (const dir of [studio, join(studio, "versions"), join(studio, "rounds")]) {
    if (existsSync(dir) && lstatSync(dir).isSymbolicLink()) throw Error("Use local studio directories.");
  }
  if (existsSync(version) || existsSync(out)) throw Error("Round already exists. Use a new number.");
  for (const dest of [version, out]) {
    mkdirSync(dirname(dest), { recursive: true });
    mkdirSync(dest);
  }
  cpSync(site, version, {
    recursive: true,
    filter: (f) => {
      const st = lstatSync(f);
      if (!st.isDirectory() && !st.isFile()) throw Error("Only regular files and folders belong in the site.");
      return true;
    },
  });
  const files = fingerprint(version);
  if (files !== fingerprint(site)) throw Error("The site changed during the copy. Take a fresh round.");
  return { version, out, files, scene };
}

function main() {
  const {
    rest: [work, n],
    flags,
  } = options(process.argv.slice(2));
  if (!work || !n) throw Error("Usage: untold round <work> <number> [--hold seconds]");
  const hold = Number(flags.hold ?? 1);
  if (!Number.isFinite(hold) || hold < 0 || hold > 30) throw Error("--hold must be 0 to 30 seconds.");
  const root = resolve(work);
  const { version, out, files, scene } = snapshot(root, n);
  const run = (name, args) => {
    const tool = join(dirname(fileURLToPath(import.meta.url)), `${name}.mjs`);
    const r = spawnSync(process.execPath, [tool, version, ...args], { stdio: "inherit" });
    if (r.status !== 0 && !(name === "check" && r.status === 1))
      throw Error(`${name} failed. Keep the partial capture outside judged rounds before retrying.`);
    return r.status;
  };
  run("shoot", ["--each", "--out", out]);
  run("trace", ["--scene", scene, "--hold", String(hold), "--out", out]);
  const status = run("check", ["--facts", join(root, "studio", "facts.json"), "--json", join(out, "check.json")]);
  const id = reviewId(out);
  if (
    !id ||
    fingerprint(version) !== files ||
    ["shots", "check", "trace"].some((name) => JSON.parse(readFileSync(join(out, `${name}.json`), "utf8")).files !== files)
  )
    throw Error("Incomplete round or mixed versions. Recapture.");
  writeFileSync(join(out, "review.txt"), `review: ${id}\n`);
  console.log(`Review the sheets in ${out} together. Include "review: ${id}" below the verdict.`);
  process.exitCode = status;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    main();
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
