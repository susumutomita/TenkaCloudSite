/**
 * Builds the site into `dist`: the files in `public`, Keep It Cold from `examples`, and what
 * TenkaCloud contributes as `tenkacloud.json` names it: the manuals of one commit, and the page of
 * one release in which a visitor plays.
 *
 *     bun scripts/build.ts                    everything, as Cloudflare Pages publishes it
 *     bun scripts/build.ts --quick            without Keep It Cold
 *     bun scripts/build.ts --from <checkout>  with the manuals of a checkout of TenkaCloud
 *     bun scripts/build.ts --page <directory> with the page that `make page` wrote there
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import source from "../tenkacloud.json";
import { renderDocs } from "./docs";
import { brokenLinks } from "./links";
import { withHomeLink } from "./play";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");

const run = (command: string, args: string[], cwd: string) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

/** Fetches one commit alone. A checkout that is there already is brought to it. */
function fetchManuals(): string {
  const directory = join(ROOT, ".tenkacloud/manuals");
  if (!existsSync(join(directory, ".git"))) {
    mkdirSync(directory, { recursive: true });
    run("git", ["init", "--quiet"], directory);
  }
  run("git", ["fetch", "--quiet", "--depth", "1", source.repository, source.manuals], directory);
  run("git", ["checkout", "--quiet", "--force", "--detach", source.manuals], directory);
  return directory;
}

/** Adds a file or a directory to the site. Nothing there may already have the same name. */
function add(path: string, name = basename(path)): void {
  if (existsSync(join(DIST, name))) throw new Error(`The site already has ${name}.`);
  cpSync(path, join(DIST, name), { recursive: true });
}

/** The archive of a release of TenkaCloud. The download stays, for the next build here. */
async function fetchPage(): Promise<string> {
  const { release, sha256 } = source.page;
  const name = `tenkacloud-${release}-page.tar.gz`;
  const file = join(ROOT, ".tenkacloud", name);
  if (!existsSync(file)) {
    const address = `${source.repository}/releases/download/${release}/${name}`;
    const answer = await fetch(address);
    if (!answer.ok) throw new Error(`${address} answered ${answer.status}.`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(await answer.arrayBuffer()));
  }
  const found = createHash("sha256").update(readFileSync(file)).digest("hex");
  if (found !== sha256) {
    rmSync(file);
    throw new Error(`${name} has the SHA-256 ${found}, not the one in tenkacloud.json.`);
  }
  return file;
}

/** TenkaCloud itself, which runs in the browser of the visitor. Nothing answers behind it. */
async function addPlay(): Promise<void> {
  if (options.page) return add(resolve(options.page), "play");
  const directory = join(ROOT, ".tenkacloud/page");
  rmSync(directory, { recursive: true, force: true });
  mkdirSync(directory, { recursive: true });
  run("tar", ["--extract", "--gzip", "--file", await fetchPage()], directory);
  add(join(directory, "page"), "play");
}

/** Only stacks and battles can be selected with the release's `?play=` links. */
function playableIds(): Set<string> {
  type Problem = { problemId: string };
  const catalog: { stacks: Problem[]; battles: Problem[] } = JSON.parse(
    readFileSync(join(DIST, "play/catalog.txt"), "utf8"),
  );
  return new Set([...catalog.stacks, ...catalog.battles].map((problem) => problem.problemId));
}

/** The exercise with the machines that run it, from the archive that the script names. */
function addKeepItCold(): void {
  run("bash", ["scripts/landing/stamp-pages-assets.sh"], ROOT);
  const landing = join(ROOT, "landing");
  add(join(landing, "keep-it-cold"));
  add(join(landing, "_routes.json"));
  if (existsSync(join(landing, "_headers"))) add(join(landing, "_headers"));
}

const { values: options } = parseArgs({
  options: {
    quick: { type: "boolean", default: false },
    from: { type: "string" },
    page: { type: "string" },
  },
});
const manuals = options.from ? resolve(options.from) : fetchManuals();

rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, "public"), DIST, { recursive: true });
await renderDocs(manuals, join(DIST, "docs"));
await addPlay();
const play = join(DIST, "play/index.html");
writeFileSync(play, withHomeLink(readFileSync(play, "utf8")));
if (!options.quick) addKeepItCold();

const missing = options.quick ? ["/keep-it-cold/"] : [];
const broken = brokenLinks(DIST, missing, playableIds());
if (broken.length > 0) throw new Error(`Links that lead nowhere:\n${broken.join("\n")}`);
console.log(`The site is in ${DIST}.`);
