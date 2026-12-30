import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { brokenLinks, htmlFiles } from "../scripts/links";
import {
  CHROME_PAGES,
  generateEnglishLanding,
  generatePricingPage,
  siteChrome,
  translatePage,
} from "../scripts/locales";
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

const SITE = join(import.meta.dir, "../public");
const read = (path: string) => readFileSync(join(SITE, path), "utf8");
const page = (path: string) => new JSDOM(read(path)).window.document;
/** What the build adds from TenkaCloud. The build checks the links again with these in place. */
const FROM_TENKACLOUD = ["/docs/", "/play/", "/keep-it-cold/"];

test("no link leads nowhere", () => {
  expect(brokenLinks(SITE, FROM_TENKACLOUD)).toEqual([]);
});

test("the build reports links to a problem missing from the release", () => {
  const onlyHelloWorld = new Set(["hello-world"]);
  expect(brokenLinks(SITE, FROM_TENKACLOUD, onlyHelloWorld)).toEqual([
    "games/index.html: /play/?play=crypto-battle&lang=en",
    "games/index.ja.html: /play/?play=crypto-battle&lang=ja",
  ]);
});

test("no footer names the company", () => {
  for (const path of htmlFiles(SITE)) {
    const { document } = new JSDOM(readFileSync(join(SITE, path), "utf8")).window;
    for (const footer of document.querySelectorAll("footer")) {
      expect(footer.textContent, path).not.toContain("BULL");
    }
  }
});

test("every page has the header and the footer of the front page, in its language", () => {
  const dress = siteChrome();
  const pages = ["games/index.ja.html", "games/index.html", "pricing.html", "pricing.en.html"];
  for (const path of [...pages, ...CHROME_PAGES]) {
    const html = read(path);
    expect(html, path).toBe(dress(html));
    const { document } = new JSDOM(html).window;
    const { lang } = document.documentElement;
    const front = page(lang === "ja" ? "index.ja.html" : "index.html");
    for (const part of [".nav-links", ".site-footer"])
      expect(document.querySelector(part)?.textContent, path).toBe(
        front.querySelector(part)?.textContent ?? "",
      );
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    const current = document.querySelector(".lang.on");
    if (document.querySelector('link[hreflang="en"]'))
      expect(`https://tenkacloud.com${current?.getAttribute("href")}`, path).toBe(canonical ?? "");
    else expect(current, path).toBeNull();
  }
});

test("no file is too large for Cloudflare Pages", () => {
  const large = readdirSync(SITE, { recursive: true, encoding: "utf8" }).filter(
    (path) => statSync(join(SITE, path)).size > 25 * 1024 * 1024,
  );
  expect(large).toEqual([]);
});

describe("the front page, the prices and the games, in both languages", () => {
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
    [
      "games/index.ja.html",
      "games/index.html",
      "https://tenkacloud.com/games/index.ja.html",
      "https://tenkacloud.com/games/",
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

  test("each game card shows and opens the game in the language of the page", () => {
    const games = [
      "hello-world",
      "crypto-battle",
      "mail-detective",
      "cloud-master",
      "keep-it-cold",
    ];
    for (const path of ["games/index.ja.html", "games/index.html"]) {
      const document = page(path);
      const { lang } = document.documentElement;
      const cards = document.querySelectorAll(".talk-card");
      expect(cards).toHaveLength(games.length);
      for (const [index, game] of games.entries()) {
        const href = index < 2 ? `/play/?play=${game}&lang=${lang}` : `../${game}/?lang=${lang}`;
        const card = cards[index];
        const preview = card.querySelector("a.game-preview");
        const image = preview?.querySelector("img");
        expect(card.querySelector("h3 a")?.getAttribute("href")).toBe(href);
        expect(preview?.getAttribute("href"), href).toBe(href);
        const action = card.querySelector("a.talk-open");
        expect(action?.getAttribute("href")).toBe(href);
        expect(action?.textContent).toBe(lang === "ja" ? "遊ぶ →" : "Play →");
        expect(card.querySelector(".talk-meta")?.textContent).toMatch(/^.+ · .+$/);
        expect(card.querySelector(".talk-description")?.textContent).toMatch(/^[^。.]+[。.]$/);
        expect(preview?.getAttribute("tabindex")).toBe("-1");
        expect(preview?.getAttribute("aria-hidden")).toBe("true");
        expect(image?.getAttribute("alt")).toBe("");
        expect(image?.getAttribute("src")).toBe(`../assets/games/${game}-${lang}.webp`);
        expect([image?.width, image?.height]).toEqual([1056, 600]);
      }
    }
  });

  test("the primary button opens Hello World and both competition links keep the chooser", () => {
    for (const path of ["index.ja.html", "index.html"]) {
      const document = page(path);
      const { lang } = document.documentElement;
      expect(document.querySelector('[data-i18n="platform.primary"]')?.getAttribute("href")).toBe(
        `/play/?play=hello-world&lang=${lang}`,
      );
      const demos = document.querySelectorAll('[data-i18n="platform.demoLink"]');
      expect(demos).toHaveLength(2);
      for (const demo of demos) expect(demo.getAttribute("href")).toBe(`/play/?lang=${lang}`);
      expect(document.querySelector('[data-i18n="nav.games"]')?.getAttribute("href")).toBe(
        lang === "ja" ? "./games/index.ja.html" : "./games/",
      );
    }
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
    for (const [path, lang] of [
      ["games/index.ja.html", "ja"],
      ["games/index.html", "en"],
    ] as const) {
      const html = read(path);
      expect(html).toBe(translatePage(html, lang));
    }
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
      "https://tenkacloud.com/play/",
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

describe("talks", () => {
  test("every talk in the list opens, and none carries the notes of its speaker", () => {
    const list = page("presentations/index.html");
    expect(list.querySelectorAll(".talk-card").length).toBeGreaterThan(0);
    for (const path of htmlFiles(SITE).filter((name) => /jaws|bootcamp|tenkacloud-ug/.test(name)))
      expect(read(path), path).not.toMatch(
        /speaker-notes|presenter-tools|発表原稿|読み上げない|目安 \d+秒|Nで原稿/,
      );
  });
});

/** Where a script in the head of a page sends a browser that opens this address. */
function leads(path: string, address: string, language = "en-US"): string | undefined {
  const targets: string[] = [];
  const { pathname, search } = new URL(address, "https://tenkacloud.com");
  const location = { pathname, search, replace: (to: string) => targets.push(to) };
  const script = page(path).querySelector("head script")?.textContent ?? "";
  new Function("location", "navigator", script)(location, { language });
  return targets[0];
}

test.each([
  ["/portal-demo/?demo=1", "en-US", "/play/?lang=en"],
  ["/portal-demo/?demo=1&goto=start", "ja-JP", "/play/?lang=ja"],
  ["/portal-demo/?demo=1&goto=%2Fproblems%3Flang%3Dja", "en-US", "/games/index.ja.html"],
  ["/portal-demo/?demo=1&goto=%2Fproblems%3Flang%3Den%23cloud-practice", "ja-JP", "/games/"],
  [
    "/portal-demo/?demo=1&goto=/problems/01HZX0M1L0CALPLAYTENKA0002",
    "en-US",
    "/docs/getting-started/",
  ],
  ["/portal-demo/?goto=%2Fproblems%2F01HZX0M0UNDR5TND7ENKA0CL0D", "en-US", "/play/?lang=en"],
])("the address of the old demo %s leads a %s browser to %s", (address, language, target) => {
  expect(leads("portal-demo/index.html", address, language)).toBe(target);
});

test("a missing page answers for itself at any depth, and knows the paths of the old demo", () => {
  const html = read("404.html");
  expect(leads("404.html", "/somewhere")).toBeUndefined();
  expect(leads("404.html", "/portal-demo/problems?lang=ja")).toBe(
    "/portal-demo/?goto=%2Fproblems%3Flang%3Dja",
  );
  expect(html).not.toMatch(/(?:href|src)="\.\.?\//);
  expect(html).not.toContain('rel="stylesheet"');
  expect(html).toContain('name="robots" content="noindex"');
});
