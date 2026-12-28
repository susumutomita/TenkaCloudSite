/**
 * Builds the site into `dist`: the files in `public`, Keep It Cold from `examples`, and what
 * TenkaCloud contributes from the commits in `tenkacloud.json`: the manuals, and the demos of both
 * portals. The demos stay at the last commit with the portals that they are built from.
 *
 *     bun scripts/build.ts                    everything, as Cloudflare Pages publishes it
 *     bun scripts/build.ts --quick            without the demos and Keep It Cold
 *     bun scripts/build.ts --from <checkout>  with the manuals of a checkout of TenkaCloud
 */

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { problemViews } from "../quests";
import source from "../tenkacloud.json";
import { dropRemovedGames } from "./demo-games";
import { renderDocs } from "./docs";
import { brokenLinks } from "./links";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");

const run = (command: string, args: string[], cwd: string) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

/** Fetches one commit alone. A checkout that is there already is brought to it. */
function fetchTenkaCloud(part: "manuals" | "demos"): string {
  const directory = join(ROOT, ".tenkacloud", part);
  const commit = source[part];
  if (!existsSync(join(directory, ".git"))) {
    mkdirSync(directory, { recursive: true });
    run("git", ["init", "--quiet"], directory);
  }
  run("git", ["fetch", "--quiet", "--depth", "1", source.repository, commit], directory);
  run("git", ["checkout", "--quiet", "--force", "--detach", commit], directory);
  return directory;
}

/** Adds a file or a directory to the site. Nothing there may already have the same name. */
function add(path: string, name = basename(path)): void {
  if (existsSync(join(DIST, name))) throw new Error(`The site already has ${name}.`);
  cpSync(path, join(DIST, name), { recursive: true });
}

/** Puts the quests of this repository in the place of those that came with the participant's page. */
function putQuests(checkout: string): void {
  const directory = join(checkout, "apps/participant-portal/src/auth");
  writeFileSync(join(directory, "quests.json"), JSON.stringify(problemViews()));
  const file = join(directory, "dev-mock-fixtures.ts");
  const fixtures = readFileSync(file, "utf8");
  const [begin, end] = ["\n  problems: [\n", "\n  ],\n  eventGate:"].map((it) =>
    fixtures.indexOf(it),
  );
  if (begin < 0 || end < begin) throw new Error(`${file} has no list of problems.`);
  const problems = `
  problems: (quests as unknown as ParticipantTeamView["problems"]).map((quest) => ({
    ...quest,
    expiresAt: DEPLOY_EXPIRES_AT,
    createdAt: iso(-25 * MIN),
  })),`;
  const changed = fixtures.slice(0, begin) + problems + fixtures.slice(end + "\n  ],".length);
  writeFileSync(file, `import quests from "./quests.json";\n${changed}`);
}

/** The two portals with made-up data, for a visitor to try without an installation. */
function addDemos(checkout: string): void {
  putQuests(checkout);
  const catalog = process.env.CATALOG_SOURCES || "catalog-sources.json";
  run("bun", ["run", "catalog", "download", catalog], checkout);
  run("bun", ["run", "catalog", "prepare"], checkout);
  for (const [app, name] of [
    ["participant-portal", "portal-demo"],
    ["application-admin-console", "admin-demo"],
  ]) {
    run("bun", ["run", "--filter", `@TenkaCloud/${app}`, "build:pages"], checkout);
    add(join(checkout, "apps", app, "dist"), name);
  }
  const config = [
    ["--cloud-mode", "mock"],
    ["--event-title", "TenkaCloud Battle Demo"],
    ["--out", join(DIST, "portal-demo/runtime-config.json")],
  ];
  run(
    "bun",
    ["run", "scripts/ops/participant-portal-runtime-config.ts", ...config.flat()],
    checkout,
  );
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
  options: { quick: { type: "boolean", default: false }, from: { type: "string" } },
});
const manuals = options.from ? resolve(options.from) : fetchTenkaCloud("manuals");

rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, "public"), DIST, { recursive: true });
await renderDocs(manuals, join(DIST, "docs"));

if (!options.quick) {
  const demos = fetchTenkaCloud("demos");
  dropRemovedGames(demos);
  run("bun", ["install", "--frozen-lockfile", "--ignore-scripts"], demos);
  addDemos(demos);
  addKeepItCold();
}

const missing = options.quick ? ["/portal-demo/", "/admin-demo/", "/keep-it-cold/"] : [];
const broken = brokenLinks(DIST, missing);
if (broken.length > 0) throw new Error(`Links that lead nowhere:\n${broken.join("\n")}`);
console.log(`The site is in ${DIST}.`);
