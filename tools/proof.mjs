// Ties a picture or a check to the exact files it was made from. A gate then compares files, not words.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const walk = (dir) =>
  readdirSync(dir)
    .filter((f) => f !== ".DS_Store")
    .flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));

// One fingerprint for a list of files: names and contents, in a fixed order.
export function fingerprint(dir, files = walk(dir)) {
  const hash = createHash("sha256");
  for (const f of files.map((f) => relative(dir, f).split(sep).join("/")).sort()) {
    const path = join(dir, f);
    hash
      .update(`${f}\0`)
      .update(existsSync(path) ? readFileSync(path) : "missing")
      .update("\0");
  }
  return hash.digest("hex").slice(0, 16);
}

export const proof = (dir, more, files) => ({ files: fingerprint(dir, files), at: new Date().toISOString(), ...more });

// Replacing a sheet or re-running a capture invalidates the earlier blind review.
export function reviewId(dir) {
  const names = [
    "shots.json",
    "trace.json",
    "check.json",
    "sheet-375.jpg",
    "sheet-430.jpg",
    "sheet-1440.jpg",
    "trace-375.jpg",
    "trace-430.jpg",
  ];
  const paths = names.map((name) => join(dir, name));
  return paths.every((f) => existsSync(f) && statSync(f).isFile()) ? fingerprint(dir, paths) : null;
}
