/**
 * Builds the site into `dist`: the files in `public`, and what TenkaCloud contributes from the
 * commit in `tenkacloud.json` — the manuals, the demos of both portals and Keep It Cold.
 *
 *     bun scripts/build.ts                    everything, as Cloudflare Pages publishes it
 *     bun scripts/build.ts --quick            without the demos and Keep It Cold
 *     bun scripts/build.ts --from <checkout>  from a checkout of TenkaCloud with its packages
 */

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import source from "../tenkacloud.json";
import { renderDocs } from "./docs";
import { brokenLinks } from "./links";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");

const run = (command: string, args: string[], cwd: string) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

/** Fetches the commit alone. A checkout that is there already is brought to it. */
function fetchTenkaCloud(directory: string): string {
  if (!existsSync(join(directory, ".git"))) {
    mkdirSync(directory, { recursive: true });
    run("git", ["init", "--quiet"], directory);
  }
  run("git", ["fetch", "--quiet", "--depth", "1", source.repository, source.commit], directory);
  run("git", ["checkout", "--quiet", "--force", "--detach", source.commit], directory);
  return directory;
}

/** Adds files to the site. Nothing there may already have the same name. */
function add(directory: string): void {
  for (const name of readdirSync(directory)) {
    if (existsSync(join(DIST, name))) throw new Error(`The site already has ${name}.`);
    cpSync(join(directory, name), join(DIST, name), { recursive: true });
  }
}

const { values: options } = parseArgs({
  options: { quick: { type: "boolean", default: false }, from: { type: "string" } },
});
const checkout = options.from ? resolve(options.from) : fetchTenkaCloud(join(ROOT, ".tenkacloud"));

rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, "public"), DIST, { recursive: true });
await renderDocs(checkout, join(DIST, "docs"));

if (!options.quick) {
  const work = mkdtempSync(join(tmpdir(), "tenkacloud-site-"));
  try {
    if (!options.from) run("bun", ["install", "--frozen-lockfile", "--ignore-scripts"], checkout);
    run("bun", ["run", "build:site", join(work, "parts")], checkout);
    add(join(work, "parts"));
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const missing = options.quick ? ["/portal-demo/", "/admin-demo/", "/keep-it-cold/"] : [];
const broken = brokenLinks(DIST, missing);
if (broken.length > 0) throw new Error(`Links that lead nowhere:\n${broken.join("\n")}`);
console.log(`The site is in ${DIST}.`);
