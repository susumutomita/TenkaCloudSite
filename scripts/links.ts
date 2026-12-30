import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { JSDOM } from "jsdom";

const SITE = "https://tenkacloud.com";

interface Page {
  readonly ids: ReadonlySet<string>;
  readonly links: readonly string[];
}

/** What a page has to offer to a `#…`, and the addresses in it. */
function readHtml(path: string): Page {
  const { window } = new JSDOM(readFileSync(path, "utf8"));
  const { document } = window;
  const ids = new Set(
    [...document.querySelectorAll("[id], a[name]")].flatMap((node) => [
      node.id,
      node.getAttribute("name") ?? "",
    ]),
  );
  const links = [...document.querySelectorAll("*")].flatMap((node) => {
    // A preconnect names a host, not a page.
    if (node.getAttribute("rel")?.includes("preconnect")) return [];
    const found = ["href", "src", "poster"].map((name) => node.getAttribute(name));
    const shared = /^(?:og|twitter):(?:image|url)$/.test(
      node.getAttribute("property") ?? node.getAttribute("name") ?? "",
    );
    const set = (node.getAttribute("srcset") ?? "").split(",").map((part) => part.trim());
    return [
      ...found,
      ...set.map((part) => part.split(/\s+/)[0]),
      shared ? node.getAttribute("content") : null,
    ].filter((link): link is string => Boolean(link));
  });
  window.close();
  return { ids, links };
}

/** The file that answers for a path of the site, as Cloudflare Pages finds it. */
function fileFor(root: string, path: string): string | undefined {
  return [path, posix.join(path, "index.html"), `${path}.html`]
    .map((candidate) => join(root, candidate))
    .find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
}

export function htmlFiles(root: string): string[] {
  return readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".html"))
    .map((path) => path.replaceAll("\\", "/"))
    .sort();
}

function missingProblem(path: string, query: URLSearchParams, ids?: ReadonlySet<string>): boolean {
  if (!ids || !["/play/", "/play", "/play/index.html"].includes(path)) return false;
  return query.getAll("play").some((id) => !ids.has(id));
}

/**
 * The addresses in the pages below `root` that lead nowhere inside the site.
 * `elsewhere` names the parts that this folder does not hold.
 */
export function brokenLinks(
  root: string,
  elsewhere: readonly string[] = [],
  playableIds?: ReadonlySet<string>,
): string[] {
  const pages = new Map(htmlFiles(root).map((path) => [path, readHtml(join(root, path))]));
  const leadsNowhere = (page: string, link: string) => {
    if (/^(?:data|mailto|javascript|blob):/.test(link)) return false;
    const url = new URL(link, `${SITE}/${page}`);
    const path = decodeURIComponent(url.pathname);
    if (url.origin !== SITE) return false;
    if (missingProblem(path, url.searchParams, playableIds)) return true;
    if (elsewhere.some((part) => path.startsWith(part))) return false;
    const file = fileFor(root, path);
    if (!file) return true;
    const section = decodeURIComponent(url.hash.slice(1));
    // The presentations number their slides, and `#6` opens one.
    if (!section || /^\d+$/.test(section)) return false;
    return pages.get(posix.relative(root, file))?.ids.has(section) === false;
  };
  return [...pages].flatMap(([page, { links }]) =>
    [...new Set(links)]
      .filter((link) => leadsNowhere(page, link))
      .map((link) => `${page}: ${link}`),
  );
}
