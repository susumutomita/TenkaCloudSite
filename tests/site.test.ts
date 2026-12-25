import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import source from "../public/exercise/SOURCE.json";
import { brokenLinks, htmlFiles } from "../scripts/links";
import { folder, hashes, sha256 } from "../scripts/refresh-exercise";
import {
  assetVersion,
  currentVersions,
  GAMES,
  gameFiles,
  gameVersion,
  PAGES,
  stampGameFile,
  stampPage,
} from "../scripts/stamp";
import {
  EXERCISE_LOCALES,
  exercisePagePath,
  generateExercisePage,
} from "../scripts/stop-the-leak-pages.mjs";

const SITE = join(import.meta.dir, "../public");
const read = (path: string) => readFileSync(join(SITE, path), "utf8");
const page = (path: string) => new JSDOM(read(path)).window.document;
/** What the build adds from TenkaCloud. The build checks the links again with these in place. */
const FROM_TENKACLOUD = ["/docs/", "/portal-demo/", "/admin-demo/", "/keep-it-cold/"];

test("no link leads nowhere", () => {
  expect(brokenLinks(SITE, FROM_TENKACLOUD)).toEqual([]);
});

test("no file is too large for Cloudflare Pages", () => {
  const large = readdirSync(SITE, { recursive: true, encoding: "utf8" }).filter(
    (path) => statSync(join(SITE, path)).size > 25 * 1024 * 1024,
  );
  expect(large).toEqual([]);
});

describe("the front page and the prices, in both languages", () => {
  const PAIRS = [
    ["index.html", "index.en.html", "https://tenkacloud.com/?lang=ja"],
    ["pricing.html", "pricing.en.html", "https://tenkacloud.com/pricing.html"],
  ] as const;

  test.each(PAIRS)("%s and %s have the same parts and name each other", (ja, en, canonical) => {
    const [japanese, english] = [page(ja), page(en)];
    const outline = (document: Document) =>
      [
        ...document.querySelectorAll(
          "section, h1, h2, h3, h4, form, iframe, figure, dt, [data-part]",
        ),
      ].map((node) => `${node.tagName} ${node.id} ${node.getAttribute("data-part") ?? ""}`.trim());
    expect(outline(english)).toEqual(outline(japanese));
    expect([japanese.documentElement.lang, english.documentElement.lang]).toEqual(["ja", "en"]);
    const address = (document: Document) =>
      document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    expect(address(japanese)).toBe(canonical);
    expect(address(english)).toBe(`https://tenkacloud.com/${en}`);
    for (const document of [japanese, english])
      for (const [language, href] of [
        ["ja", canonical],
        ["en", `https://tenkacloud.com/${en}`],
      ])
        expect(
          document
            .querySelector(`link[rel="alternate"][hreflang="${language}"]`)
            ?.getAttribute("href"),
        ).toBe(href as string);
    // The excerpts of the problem and the names of other pages stay as they are.
    for (const node of english.querySelectorAll("pre, footer, [hreflang]")) node.remove();
    expect(english.body.textContent).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  });

  test("the front page says what the software is, for search engines as well", () => {
    for (const path of ["index.html", "index.en.html"]) {
      const text = page(path).querySelector('script[type="application/ld+json"]')?.textContent;
      const { "@graph": graph } = JSON.parse(text ?? "{}") as { "@graph": { "@type": string }[] };
      expect(graph.map((entry) => entry["@type"]).sort()).toEqual([
        "Organization",
        "SoftwareApplication",
        "WebSite",
      ]);
    }
  });

  test("the prices agree with the legal disclosure", () => {
    const plain = (path: string) => (page(path).body.textContent ?? "").replace(/\s+/g, "");
    for (const [path, amounts] of [
      ["pricing.html", ["50万円", "150万円", "600万円〜"]],
      ["legal.html", ["50万円", "150万円", "600万円"]],
      ["pricing.en.html", ["¥500K", "¥1.5M", "¥6M+"]],
      ["legal.en.html", ["¥500,000", "¥1,500,000", "¥6,000,000"]],
    ] as const)
      for (const amount of amounts) expect(plain(path), path).toContain(amount);
  });
});

describe("the exercise of the front page", () => {
  const directory = join(SITE, "exercise", source.folder);

  test("is what its record says, in a folder named after its content", () => {
    expect(readdirSync(join(SITE, "exercise")).sort()).toEqual(
      ["SOURCE.json", source.folder].sort(),
    );
    expect(hashes(directory)).toEqual(source.files);
    expect(folder(source.files)).toBe(source.folder);
    expect(source.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  test("is loaded from that folder, and brings the licenses of what it contains", () => {
    const loads = [...read("play.js").matchAll(/\.\/exercise\/([^/]+)\//g)].map(([, name]) => name);
    expect(new Set(loads)).toEqual(new Set([source.folder]));
    for (const path of ["index.html", "index.en.html"])
      for (const name of ["THIRD-PARTY", "PYTHON", "RUST-STANDARD-LIBRARY"])
        expect(read(path)).toContain(`./exercise/${source.folder}/${name}-NOTICES.`);
    expect(readFileSync(join(directory, "THIRD-PARTY-NOTICES.txt"), "utf8")).toContain(
      "wasm-bindgen",
    );
  });

  test("loads nothing before the visitor asks for it", () => {
    for (const path of ["index.html", "index.en.html"]) {
      const document = page(path);
      const loaded = [...document.querySelectorAll("script[src], link[rel~=preload], iframe[src]")];
      expect(loaded.map((node) => node.outerHTML).join()).not.toContain("exercise");
    }
  });
});

describe("caches", () => {
  test("pages name the current content of what they load", () => {
    const versions = currentVersions();
    for (const path of PAGES) expect(stampPage(read(path), versions), path).toBe(read(path));
    expect(read("index.html")).toContain(`site.css?v=${versions["site.css"]}`);
    expect(assetVersion("a")).toMatch(/^[0-9a-f]{10}$/);
  });

  test.each(GAMES)("%s loads all of its files in one version", (game) => {
    const files = gameFiles(join(SITE, game));
    const version = gameVersion(files);
    for (const [name, text] of Object.entries({
      ...files,
      "index.html": read(`${game}/index.html`),
    }))
      expect(stampGameFile(text, name, files, version), name).toBe(text);
  });

  test("the pages of the exercise in other languages match their source", () => {
    for (const locale of EXERCISE_LOCALES)
      expect(readFileSync(exercisePagePath(locale), "utf8")).toBe(generateExercisePage(locale));
  });
});

describe("what search engines and agents read", () => {
  test("the site map names pages that exist, with the same address as the page itself", () => {
    const { document } = new JSDOM(read("sitemap.xml"), { contentType: "text/xml" }).window;
    const entries = [...document.querySelectorAll("url")];
    expect(entries.length).toBeGreaterThan(10);
    for (const entry of entries) {
      const url = new URL(entry.querySelector("loc")?.textContent ?? "");
      if (FROM_TENKACLOUD.some((part) => url.pathname.startsWith(part))) continue;
      const path = url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname;
      expect(existsSync(join(SITE, path)), url.href).toBe(true);
      const canonical = page(path).querySelector('link[rel="canonical"]')?.getAttribute("href");
      if (canonical) expect(canonical).toBe(url.href);
    }
  });

  test("crawlers may search and answer, not train", () => {
    const robots = read("robots.txt");
    for (const line of [
      "User-agent: OAI-SearchBot",
      "User-agent: PerplexityBot",
      "User-agent: GPTBot\nDisallow: /",
      "Content-Signal: search=yes,ai-input=yes,ai-train=no",
      "Sitemap: https://tenkacloud.com/sitemap.xml",
    ])
      expect(robots).toContain(line);
  });

  test("the text for agents starts a competition, and gives no answer away", () => {
    const full = read("llms-full.txt");
    for (const part of [
      "Instructions for the agent reading this",
      "https://tenkacloud.com/portal-demo/?demo=1&goto=start",
      "make local",
      "tenkacloud cloud deploy",
      "tenkacloud cloud remove",
      "Apache 2.0",
    ])
      expect(full).toContain(part);
    expect(full).not.toMatch(/TENKA\{[A-Z0-9-]+\}/);
    expect(read("llms.txt")).toContain("https://tenkacloud.com/llms-full.txt");
    for (const text of [full, read("llms.txt")])
      for (const book of [
        "https://zenn.dev/bull/books/cloud-competition",
        "https://leanpub.com/build-your-own-cloud-competition",
      ])
        expect(text).toContain(book);
  });
});

describe("talks and films", () => {
  test("every talk in the list opens, and none carries the notes of its speaker", () => {
    const list = page("presentations/index.html");
    expect(list.querySelectorAll(".talk-card").length).toBeGreaterThan(0);
    for (const path of htmlFiles(SITE).filter((name) => /jaws|bootcamp|tenkacloud-ug/.test(name)))
      expect(read(path), path).not.toMatch(
        /speaker-notes|presenter-tools|発表原稿|読み上げない|目安 \d+秒|Nで原稿/,
      );
  });

  test("the recordings are the ones that their record describes", () => {
    const record = readFileSync(join(SITE, "../records/stop-the-leak.md"), "utf8");
    for (const locale of ["ja", "en", "es"])
      expect(record).toContain(
        sha256(readFileSync(join(SITE, `videos/lp/stop-the-leak.${locale}.mp4`))),
      );
  });
});

test("a missing page answers for itself at any depth, and leads back into a demo", () => {
  const html = read("404.html");
  expect(html).toContain("portal-demo|admin-demo");
  expect(html).toContain('"/?goto=" + encodeURIComponent');
  expect(html).not.toMatch(/(?:href|src)="\.\.?\//);
  expect(html).not.toContain('rel="stylesheet"');
  expect(html).toContain('name="robots" content="noindex"');
});
