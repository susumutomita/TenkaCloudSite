import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";

/**
 * Cloudflare can keep a changed file for a while in each region. So a page names the content of
 * what it loads in a `?v=`: a changed file gets another address, an unchanged one stays cached.
 * Run `bun run stamp` after a change to a script, a style sheet, a film or a text; the tests check it.
 */
const site = join(import.meta.dir, "../public");

/** Not a security control: it only has to change when the bytes do. */
export function assetVersion(content: string | Buffer): string {
  return createHash("sha1").update(content).digest("hex").slice(0, 10);
}

/** The games load their modules from each other, so all files of a game share one version. */
export const GAMES = ["cloud-master", "mail-detective", "work-dm"];

/** Other files that pages load, from the root of the site. */
const ASSETS = [
  "styles/main.css",
  "styles/platform.css",
  "styles/pricing.css",
  "app.js",
  "entry-scenes.js",
  "install-app.js",
  "platform-motion.js",
  "platform-page.js",
  "pricing-page.js",
  "videos/lp/tenkacloud-60s.mp4",
  "videos/lp/tenkacloud-60s.en.mp4",
  "assets/lp-motion/film.jpg",
  "assets/lp-motion/film.en.jpg",
  "assets/lp-motion/participant.mp4",
  "assets/lp-motion/organizer.mp4",
  "assets/lp-motion/game.mp4",
  "assets/lp-motion/simulator.mp4",
];
export const PAGES = [
  "index.html",
  "index.ja.html",
  "pricing.html",
  "pricing.en.html",
  "ss-bootcamp4-2026-11/index.html",
];

export function currentVersions(): Record<string, string> {
  return Object.fromEntries(
    ASSETS.map((asset) => [asset, assetVersion(readFileSync(join(site, asset)))]),
  );
}

export function stampPage(html: string, versions: Record<string, string>): string {
  return Object.entries(versions).reduce((stamped, [asset, version]) => {
    const escaped = asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const reference = new RegExp(`(["'])((?:\\.{1,2}/)*/?${escaped})(?:\\?v=[a-f0-9]*)?\\1`, "g");
    return stamped.replaceAll(reference, `$1$2?v=${version}$1`);
  }, html);
}

const REFERENCE = /(["'])(\.\/[^"'?\s]+\.(?:js|css))(?:\?v=[a-f0-9]{10})?\1/g;

export function gameVersion(files: Record<string, string>): string {
  return assetVersion(
    Object.keys(files)
      .sort((a, b) => a.localeCompare(b, "en"))
      .map(
        (name) =>
          `${name}\0${files[name].replace(/(\.\/[^"'?\s]+\.(?:js|css))\?v=[a-f0-9]{10}/g, "$1")}`,
      )
      .join("\0"),
  );
}

export function stampGameFile(
  source: string,
  name: string,
  files: Record<string, string>,
  version: string,
): string {
  return source.replace(REFERENCE, (match, quote: string, path: string) => {
    const target = posix.join(posix.dirname(name), path);
    return Object.hasOwn(files, target) ? `${quote}${path}?v=${version}${quote}` : match;
  });
}

export function gameFiles(directory: string): Record<string, string> {
  const files: Record<string, string> = {};
  function visit(relative = "") {
    for (const entry of readdirSync(join(directory, relative), { withFileTypes: true })) {
      const name = posix.join(relative, entry.name);
      if (entry.isDirectory()) visit(name);
      else if (/\.(?:js|css)$/.test(name))
        files[name] = readFileSync(join(directory, name), "utf8");
    }
  }
  visit();
  return files;
}

function stampGame(directory: string) {
  const files = gameFiles(directory);
  const version = gameVersion(files);
  const targets = { ...files, "index.html": readFileSync(join(directory, "index.html"), "utf8") };
  for (const [name, source] of Object.entries(targets))
    writeFileSync(join(directory, name), stampGameFile(source, name, files, version));
}

if (import.meta.main) {
  for (const game of GAMES) stampGame(join(site, game));
  const versions = currentVersions();
  // The language dictionary also serves film URLs. Stamp it before pages name the script.
  for (const page of ["app.js", ...PAGES]) {
    const path = join(site, page);
    const stamped = stampPage(readFileSync(path, "utf8"), versions);
    writeFileSync(path, stamped);
    if (page === "app.js") versions[page] = assetVersion(stamped);
  }
}
