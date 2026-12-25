/**
 * Puts the problem of the front page and the Simulator that runs it into `public/exercise`:
 *
 *     bun scripts/refresh-exercise.ts <checkout of TenkaCloud>
 *
 * The checkout needs Rust, a C compiler and its packages. The folder is named after its content,
 * so a browser never combines a file of one version with a file of another.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

const PROBLEM = "kintone-aruaru";
const FILES = ["metadata.json", "template.yaml"];
const PUBLIC = join(import.meta.dir, "../public");

export const sha256 = (content: Uint8Array | string) =>
  createHash("sha256").update(content).digest("hex");

/** Every file below a folder with the hash of its content. */
export function hashes(directory: string): Record<string, string> {
  const files = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(directory.length + 1))
    .sort();
  return Object.fromEntries(
    files.map((name) => [name, sha256(readFileSync(join(directory, name)))]),
  );
}

/** The name of the folder that holds these files. */
export const folder = (files: Record<string, string>) => sha256(JSON.stringify(files)).slice(0, 12);

/** The licenses of what the Simulator contains, collected by the code that packs the executable. */
async function writeNotices(checkout: string, directory: string): Promise<void> {
  const rust = join(checkout, "rust");
  const run = (command: string, args: string[]) =>
    execFileSync(command, args, { cwd: rust, encoding: "utf8", maxBuffer: 1 << 28 }).trim();
  const { crates, notices } = (await import(
    join(checkout, "scripts/release/executable-notices.ts")
  )) as {
    crates: (metadata: unknown, roots: string[]) => unknown[];
    notices: (components: unknown[]) => string;
  };
  const metadata = run("cargo", [
    ...["metadata", "--format-version", "1", "--locked"],
    ...["--filter-platform", "wasm32-unknown-unknown"],
  ]);
  const components = crates(JSON.parse(metadata), ["tenkacloud-browser"]);
  const standardLibrary = join(run("rustc", ["--print", "sysroot"]), "share/doc/rust");
  const python = readFileSync(join(rust, "crates/python/assets/notices.txt.gz"));
  writeFileSync(join(directory, "THIRD-PARTY-NOTICES.txt"), notices(components));
  writeFileSync(join(directory, "PYTHON-NOTICES.txt"), gunzipSync(python));
  cpSync(
    join(standardLibrary, "COPYRIGHT-library.html"),
    join(directory, "RUST-STANDARD-LIBRARY-NOTICES.html"),
  );
  cpSync(join(checkout, "LICENSE"), join(directory, "LICENSE.txt"));
}

async function refresh(checkout: string): Promise<void> {
  const git = (args: string[]) =>
    execFileSync("git", args, { cwd: checkout, encoding: "utf8" }).trim();
  const changed = git(["status", "--porcelain", "--untracked-files=no"]);
  if (changed) throw new Error(`The checkout has changes that no commit names:\n${changed}`);
  const work = mkdtempSync(join(tmpdir(), "tenkacloud-exercise-"));
  try {
    execFileSync(
      "cargo",
      ["run", "--quiet", "--locked", "-p", "tenkacloud-wasm-bundle", "--", "exercise", work],
      { cwd: join(checkout, "rust"), stdio: "inherit" },
    );
    const problem = join(
      checkout,
      "scripts/problem-pack/test/fixtures/ci-catalog/current/challenges",
      PROBLEM,
    );
    for (const name of FILES)
      cpSync(join(problem, `${name}.fixture`), join(work, PROBLEM, name), { recursive: true });
    await writeNotices(checkout, work);

    const files = hashes(work);
    const version = folder(files);
    const exercise = join(PUBLIC, "exercise");
    rmSync(exercise, { recursive: true, force: true });
    cpSync(work, join(exercise, version), { recursive: true });
    writeFileSync(
      join(exercise, "SOURCE.json"),
      `${JSON.stringify({ commit: git(["rev-parse", "HEAD"]), folder: version, files }, null, 2)}\n`,
    );
    for (const page of ["play.js", "index.html", "index.en.html"]) {
      const path = join(PUBLIC, page);
      const text = readFileSync(path, "utf8");
      writeFileSync(
        path,
        text.replaceAll(/\.\/exercise\/(?:[0-9a-f]{12}\/)?/g, `./exercise/${version}/`),
      );
    }
    console.log(`public/exercise/${version} — now run bun run stamp`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const [checkout] = process.argv.slice(2);
  if (!checkout) throw new Error("Usage: bun scripts/refresh-exercise.ts <checkout of TenkaCloud>");
  await refresh(resolve(checkout));
}
