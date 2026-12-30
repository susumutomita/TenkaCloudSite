import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { withChrome } from "./chrome";

interface SeoMetadata {
  title: string;
  description: string;
  socialDescription: string;
  canonical: string;
  locale: string;
  alternateLocale: string;
  image: string;
  imageAlt: string;
  softwareDescription: string;
}

type TranslationValue = string | [string, string][];

const root = join(import.meta.dir, "..");
/** The Japanese page is written by hand. The English one, which the site opens with, is made from it. */
const japanesePath = join(root, "public/index.ja.html");
const englishPath = join(root, "public/index.html");
const appPath = join(root, "public/app.js");

/** Pages written by hand, apart from the header and the footer. */
export const CHROME_PAGES = [
  "presentations/index.html",
  "legal.html",
  "legal.en.html",
  "privacy.html",
  "privacy.en.html",
  "terms.html",
  "terms.en.html",
  "gameday/index.html",
  "gameday/ja/index.html",
];

/** The texts are plain object literals in `app.js`, which the page shows them from. */
function extractObject<T>(source: string, variable: string): T {
  const literal = new RegExp(`\\n  var ${variable} = (\\{\\n[\\s\\S]*?\\n  \\});\\n`).exec(
    source,
  )?.[1];
  if (!literal) throw new Error(`Could not find ${variable} in public/app.js`);
  return runInNewContext(`(${literal})`, Object.create(null)) as T;
}

function replaceElementContent(html: string, key: string, value: string): string {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const opening = new RegExp(`<([\\w:-]+)\\b[^>]*\\bdata-i18n="${escapedKey}"[^>]*>`, "g");
  const edits: { start: number; end: number; value: string }[] = [];
  for (const match of html.matchAll(opening)) {
    const start = match.index + match[0].length;
    const tags = new RegExp(`<(/?)${match[1]}\\b[^>]*>`, "g");
    tags.lastIndex = start;
    let depth = 1;
    for (let tag = tags.exec(html); tag; tag = tags.exec(html)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) {
        edits.push({ start, end: tag.index, value });
        break;
      }
    }
  }
  for (const edit of edits.toReversed()) {
    html = html.slice(0, edit.start) + edit.value + html.slice(edit.end);
  }
  return html;
}

function replaceI18nAttribute(
  html: string,
  key: string,
  value: string,
  attribute: "href" | "src" | "title",
): string {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(<[\\w:-]+\\b(?=[^>]*\\bdata-i18n-${attribute}="${escapedKey}")[^>]*?\\s${attribute}=")[^"]*(")`,
    "g",
  );
  const escaped = value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return html.replace(pattern, (_match, opening, closing) => `${opening}${escaped}${closing}`);
}

function replaceTagContent(html: string, tag: string, value: string): string {
  const pattern = new RegExp(`(<${tag}>)[\\s\\S]*?(<\\/${tag}>)`);
  return html.replace(pattern, (_match, opening, closing) => `${opening}${value}${closing}`);
}

function replaceAttributeContent(
  html: string,
  prefix: string,
  value: string,
  suffix = '" />',
): string {
  const pattern = new RegExp(
    `(${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})[^"]*("${suffix.slice(1)})`,
  );
  return html.replace(pattern, (_match, opening, closing) => `${opening}${value}${closing}`);
}

function buildStructuredData(metadata: SeoMetadata) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://tenkacloud.com/#organization",
        name: "BULL LLC",
        alternateName: "合同会社BULL",
        url: "https://tenkacloud.com/",
        logo: {
          "@type": "ImageObject",
          url: "https://tenkacloud.com/assets/apple-touch-icon.png",
        },
        sameAs: ["https://github.com/susumutomita/TenkaCloud"],
      },
      {
        "@type": "WebSite",
        "@id": "https://tenkacloud.com/#website",
        name: "TenkaCloud",
        url: "https://tenkacloud.com/",
        inLanguage: ["ja", "en"],
        publisher: {
          "@id": "https://tenkacloud.com/#organization",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://tenkacloud.com/#software",
        name: "TenkaCloud",
        url: metadata.canonical,
        description: metadata.softwareDescription,
        applicationCategory: "EducationalApplication",
        applicationSubCategory: "Cloud training and competition platform",
        operatingSystem: "Web",
        isAccessibleForFree: true,
        license: "https://www.apache.org/licenses/LICENSE-2.0",
        codeRepository: "https://github.com/susumutomita/TenkaCloud",
        inLanguage: "en",
        publisher: {
          "@id": "https://tenkacloud.com/#organization",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${metadata.canonical}#webpage`,
        url: metadata.canonical,
        name: metadata.title,
        description: metadata.description,
        inLanguage: "en",
        isPartOf: {
          "@id": "https://tenkacloud.com/#website",
        },
        about: {
          "@id": "https://tenkacloud.com/#software",
        },
      },
    ],
  };
}

export function generateEnglishLanding(): string {
  const app = readFileSync(appPath, "utf8");
  const seo = extractObject<Record<"ja" | "en", SeoMetadata>>(app, "SEO_METADATA");
  const i18n = extractObject<Record<"ja" | "en", Record<string, TranslationValue>>>(app, "I18N");
  const metadata = seo.en;
  const translations = i18n.en;

  let html = readFileSync(japanesePath, "utf8");
  html = html.replace(
    "<!doctype html>",
    "<!doctype html>\n<!-- Generated by scripts/locales.ts. -->",
  );
  // This page is at the address of the site itself, so it follows the language of the browser.
  html = html.replace('<html lang="ja" data-static-lang="ja">', '<html lang="en">');

  for (const [key, value] of Object.entries(translations)) {
    if (typeof value === "string") {
      html = replaceElementContent(html, key, value);
      html = replaceI18nAttribute(html, key, value, "href");
      html = replaceI18nAttribute(html, key, value, "src");
      html = replaceI18nAttribute(html, key, value, "title");
    }
  }

  html = replaceTagContent(html, "title", metadata.title);
  html = replaceAttributeContent(html, '<meta name="description" content="', metadata.description);
  html = replaceAttributeContent(html, '<link rel="canonical" href="', metadata.canonical);
  html = replaceAttributeContent(html, '<meta property="og:title" content="', metadata.title);
  html = replaceAttributeContent(
    html,
    '<meta property="og:description" content="',
    metadata.socialDescription,
  );
  html = replaceAttributeContent(html, '<meta property="og:url" content="', metadata.canonical);
  html = replaceAttributeContent(html, '<meta property="og:locale" content="', metadata.locale);
  html = replaceAttributeContent(
    html,
    '<meta property="og:locale:alternate" content="',
    metadata.alternateLocale,
  );
  html = replaceAttributeContent(html, '<meta property="og:image" content="', metadata.image);
  html = replaceAttributeContent(html, '<meta name="twitter:image" content="', metadata.image);
  html = replaceAttributeContent(
    html,
    '<meta property="og:image:alt" content="',
    metadata.imageAlt,
  );
  html = replaceAttributeContent(html, '<meta name="twitter:title" content="', metadata.title);
  html = replaceAttributeContent(
    html,
    '<meta name="twitter:description" content="',
    metadata.socialDescription,
  );
  html = replaceAttributeContent(
    html,
    '<meta name="twitter:image:alt" content="',
    metadata.imageAlt,
  );

  const structuredData = JSON.stringify(buildStructuredData(metadata), null, 2);
  html = html.replace(
    /<script id="seo-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script id="seo-structured-data" type="application/ld+json">\n${structuredData}\n</script>`,
  );

  html = html.replace(
    '<a class="lang on" data-lang="ja" href="./index.ja.html" hreflang="ja" aria-current="page">',
    '<a class="lang" data-lang="ja" href="./index.ja.html" hreflang="ja">',
  );
  html = html.replace(
    '<a class="lang" data-lang="en" href="./?lang=en" hreflang="en">',
    '<a class="lang on" data-lang="en" href="./?lang=en" hreflang="en" aria-current="page">',
  );

  html = html
    .replaceAll("./privacy.html", "./privacy.en.html")
    .replaceAll("./terms.html", "./terms.en.html")
    .replaceAll("./legal.html", "./legal.en.html")
    .replaceAll(/(href="\.\/docs\/[^"#]*)index\.ja\.html/g, "$1");

  return html;
}

export function translatePage(html: string, locale: "ja" | "en"): string {
  const i18n = extractObject<Record<"ja" | "en", Record<string, TranslationValue>>>(
    readFileSync(appPath, "utf8"),
    "I18N",
  );
  for (const [key, value] of Object.entries(i18n[locale])) {
    if (typeof value !== "string") continue;
    html = replaceElementContent(html, key, value);
    for (const attribute of ["href", "src", "title"] as const)
      html = replaceI18nAttribute(html, key, value, attribute);
  }
  return html;
}

/** Gives a page the header and the footer of the front page in its language. */
export function siteChrome(): (page: string) => string {
  const landings = { ja: readFileSync(japanesePath, "utf8"), en: generateEnglishLanding() };
  return (page) => withChrome(page, landings);
}

export function generatePricingPage(locale: "ja" | "en"): string {
  let html = translatePage(readFileSync(join(root, "public/pricing.html"), "utf8"), locale);
  const title =
    locale === "ja" ? "TenkaCloud | 料金と提供範囲" : "TenkaCloud | Pricing and service scope";
  const description =
    locale === "ja"
      ? "TenkaCloud の運営支援サービスの料金、提供範囲、対象外の作業。OSS 本体のライセンス料とクラウド利用料は別です。"
      : "TenkaCloud event operations pricing, deliverables and exclusions. OSS licensing, cloud usage and service fees are separate.";
  html = html.replace('<html lang="ja">', `<html lang="${locale}">`);
  html = replaceTagContent(html, "title", title);
  html = replaceAttributeContent(html, '<meta name="description" content="', description, '">');
  html = replaceAttributeContent(
    html,
    '<link rel="canonical" href="',
    `https://tenkacloud.com/pricing${locale === "en" ? ".en" : ""}.html`,
    '">',
  );
  return siteChrome()(html);
}

if (import.meta.main) {
  const checking = process.argv.includes("--check");
  const japanese = translatePage(readFileSync(japanesePath, "utf8"), "ja");
  if (checking && japanese !== readFileSync(japanesePath, "utf8"))
    throw new Error("public/index.ja.html translations are stale");
  if (!checking) writeFileSync(japanesePath, japanese);
  const pages = [
    { path: englishPath, generated: generateEnglishLanding() },
    { path: join(root, "public/pricing.html"), generated: generatePricingPage("ja") },
    { path: join(root, "public/pricing.en.html"), generated: generatePricingPage("en") },
  ];
  const dress = siteChrome();
  for (const locale of ["ja", "en"] as const) {
    const path = join(root, "public/games", locale === "ja" ? "index.ja.html" : "index.html");
    pages.push({ path, generated: dress(translatePage(readFileSync(path, "utf8"), locale)) });
  }
  for (const page of CHROME_PAGES) {
    const path = join(root, "public", page);
    pages.push({ path, generated: dress(readFileSync(path, "utf8")) });
  }
  for (const { path, generated } of pages) {
    if (checking) {
      const actual: string = readFileSync(path, { encoding: "utf8" });
      if (actual !== generated) throw new Error(`${path} is stale; run bun run stamp`);
    } else writeFileSync(path, generated);
  }
}
