import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { brokenLinks, htmlFiles } from "../scripts/links";
import { generateEnglishLanding, generatePricingPage } from "../scripts/locales";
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
const sha256 = (content: Buffer) => createHash("sha256").update(content).digest("hex");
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
    [
      "index.ja.html",
      "index.html",
      "https://tenkacloud.com/index.ja.html",
      "https://tenkacloud.com/",
    ],
    [
      "pricing.html",
      "pricing.en.html",
      "https://tenkacloud.com/pricing.html",
      "https://tenkacloud.com/pricing.en.html",
    ],
  ] as const;

  test.each(PAIRS)("%s and %s have the same parts and name each other", (ja, en, jaUrl, enUrl) => {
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
    expect(address(japanese)).toBe(jaUrl);
    expect(address(english)).toBe(enUrl);
    for (const document of [japanese, english])
      for (const [language, href] of [
        ["ja", jaUrl],
        ["en", enUrl],
      ])
        expect(
          document
            .querySelector(`link[rel="alternate"][hreflang="${language}"]`)
            ?.getAttribute("href"),
        ).toBe(href);
    // What only the Japanese page shows, the title of the Japanese book and names of other pages.
    const kept = "pre, footer, [hreflang], script, .only-ja, .book-edition-title";
    for (const node of english.querySelectorAll(kept)) node.remove();
    expect(english.body.textContent).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  });

  test.each([
    ["index.html", "", "ja-JP", "ja"],
    ["index.html", "", "en-US", "en"],
    ["index.html", "", "fr-FR", "en"],
    ["index.html", "?lang=en", "ja-JP", "en"],
    ["index.ja.html", "", "en-US", "ja"],
  ])("%s%s opened by a %s browser is in %s", (path, query, browser, language) => {
    const { window } = new JSDOM(read(path), {
      url: `https://tenkacloud.com/${path}${query}`,
      runScripts: "outside-only",
    });
    Object.defineProperty(window.navigator, "language", { value: browser });
    window.eval(read("app.js"));
    expect(window.document.documentElement.lang).toBe(language);
    window.close();
  });

  test("the front page says what the software is, for search engines as well", () => {
    for (const path of ["index.ja.html", "index.html"]) {
      const text = page(path).querySelector('script[type="application/ld+json"]')?.textContent;
      const { "@graph": graph } = JSON.parse(text ?? "{}") as { "@graph": { "@type": string }[] };
      expect(graph.map((entry) => entry["@type"]).sort()).toEqual([
        "Organization",
        "SoftwareApplication",
        "WebPage",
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

describe("caches", () => {
  test("pages name the current content of what they load", () => {
    const versions = currentVersions();
    for (const path of PAGES) expect(stampPage(read(path), versions), path).toBe(read(path));
    expect(read("index.ja.html")).toContain(`styles/main.css?v=${versions["styles/main.css"]}`);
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

  test("pages in other languages match their source", () => {
    expect(read("index.html")).toBe(generateEnglishLanding());
    expect(read("pricing.html")).toBe(generatePricingPage("ja"));
    expect(read("pricing.en.html")).toBe(generatePricingPage("en"));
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
      "brew install susumutomita/tap/tenkacloud",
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
