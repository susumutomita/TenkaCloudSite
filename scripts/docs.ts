/**
 * Renders the manuals of TenkaCloud as pages of this site.
 *
 * The texts live with the code that they describe, in `docs/site` of the TenkaCloud repository:
 * one `page.mdx` (English) and one `page.ja.mdx` (Japanese) for each page, `sections.json` for
 * the menu and `reference.json` for the tables. The pages are Markdown with a title on top and
 * a few components. Anything else fails the build instead of giving a broken page.
 */

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { marked } from "marked";

const GITHUB_REPO = "https://github.com/susumutomita/TenkaCloud";
const SITE_ORIGIN = "https://tenkacloud.com";

/** Japanese is at the root of the site, English beside it as `index.en.html`. */
type Locale = "ja" | "en";
const LOCALES: readonly Locale[] = ["ja", "en"];
const SOURCE_FILES = { en: "page.mdx", ja: "page.ja.mdx" } as const;

interface Page {
  /** The path below `/docs/`, without a slash at either end. */
  readonly slug: string;
  readonly title: string;
  readonly markdown: string;
}

interface Section {
  readonly title: Readonly<Record<Locale, string>>;
  readonly pages: readonly string[];
}

const MATURITY_LABELS = { stable: "Stable", preview: "Preview", planned: "Planned" } as const;
type Maturity = keyof typeof MATURITY_LABELS;

interface Reference {
  readonly manifestFields: readonly Field<"constraint">[];
  readonly metadataFields: readonly Field<"description">[];
  readonly cliCommands: readonly { name: string; usage: string }[];
  readonly validationErrors: readonly { code: string; explanation: string }[];
  readonly provenanceFacts: readonly { title: string; detail: string; maturity: Maturity }[];
}
type Field<Text extends string> = Readonly<
  { name: string; type: string; required: boolean } & Record<Text, string>
>;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function badge(level: string): string {
  const label = MATURITY_LABELS[level as Maturity];
  if (!label) throw new Error(`no such maturity: ${level}`);
  return `<span class="doc-badge doc-badge--${level}">${label}</span>`;
}

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;

function table(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const head = headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
  const body = rows
    .map((cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("\n");
  return `<table class="reference-table"><thead><tr>${head}</tr></thead><tbody>\n${body}\n</tbody></table>`;
}

/** What the components of the reference pages show, by their name in the text. */
function referenceTables(reference: Reference): Readonly<Record<string, string>> {
  const presence = (required: boolean) => (required ? "Required" : "Optional");
  return {
    ManifestFieldTable: table(
      ["Field", "Type", "Presence", "Constraint"],
      reference.manifestFields.map((field) => [
        code(field.name),
        code(field.type),
        presence(field.required),
        escapeHtml(field.constraint),
      ]),
    ),
    MetadataFieldTable: table(
      ["Field", "Type", "Presence", "Description"],
      reference.metadataFields.map((field) => [
        code(field.name),
        code(field.type),
        presence(field.required),
        escapeHtml(field.description),
      ]),
    ),
    CliCommandTable: table(
      ["Command", "Usage"],
      reference.cliCommands.map(({ name, usage }) => [code(name), code(usage)]),
    ),
    ValidationErrorTable: table(
      ["Code", "What it means / how to fix it"],
      reference.validationErrors.map((error) => [code(error.code), escapeHtml(error.explanation)]),
    ),
    ProvenanceFactList: `<dl class="reference-facts">\n${reference.provenanceFacts
      .map(
        (fact) =>
          `<div><dt>${escapeHtml(fact.title)} ${badge(fact.maturity)}</dt><dd>${escapeHtml(fact.detail)}</dd></div>`,
      )
      .join("\n")}\n</dl>`,
  };
}

/** Splits a text into its title and its Markdown, with the components as HTML. */
export function readPage(
  source: string,
  slug: string,
  locale: Locale,
  tables: Readonly<Record<string, string>>,
): Page {
  const [head, title = ""] = /^---\ntitle: "([^"\n]+)"\n---\n/.exec(source) ?? [];
  if (!head) throw new Error(`${slug} (${locale}): the page does not start with a title`);
  const markdown = source
    .slice(head.length)
    .replace(/<MaturityBadge level="([a-z]+)"\s*\/>/g, (_match, level: string) => badge(level))
    .replace(/<([A-Z][A-Za-z]*)\s*\/>/g, (component, name: string) => tables[name] ?? component)
    // A link from an English page has to stay in English.
    .replace(
      /\]\(\/docs\/(?!assets\/)([^)#?]*?)\/?([#?][^)]*)?\)/g,
      (_match, path: string, rest = "") => `](${docsUrl(path || null, locale)}${rest})`,
    );
  const unknown = /<[A-Z][A-Za-z]*[\s>/]/.exec(markdown);
  if (unknown) throw new Error(`${slug} (${locale}): no such component: ${unknown[0]}`);
  return { slug, title, markdown };
}

const GITHUB_MARK = `<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.67 0 8.2c0 3.62 2.29 6.69 5.47 7.78.4.08.55-.18.55-.4 0-.2-.01-.86-.01-1.56-2.01.38-2.53-.5-2.69-.96-.09-.24-.48-.96-.82-1.15-.28-.15-.68-.53-.01-.54.63-.01 1.08.59 1.23.84.72 1.24 1.87.89 2.33.68.07-.53.28-.89.51-1.09-1.78-.21-3.64-.91-3.64-4.04 0-.89.31-1.62.82-2.19-.08-.21-.36-1.04.08-2.16 0 0 .67-.22 2.2.84A7.34 7.34 0 0 1 8 3.98c.68 0 1.36.09 2 .27 1.53-1.06 2.2-.84 2.2-.84.44 1.12.16 1.95.08 2.16.51.57.82 1.3.82 2.19 0 3.14-1.87 3.83-3.65 4.04.29.26.54.75.54 1.51 0 1.09-.01 1.96-.01 2.23 0 .22.15.48.55.4A8.16 8.16 0 0 0 16 8.2C16 3.67 12.42 0 8 0Z"/></svg>`;

const BRAND_MARK = `<svg viewBox="0 0 120 120" width="1.05em" height="1.05em" aria-hidden="true" style="display:block;flex:none"><rect x="26" y="24" width="68" height="12" rx="6" fill="currentColor"></rect><path d="M26 90 L60 48 L94 90" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

function docsUrl(slug: string | null, locale: Locale): string {
  const base = slug ? `/docs/${slug}/` : "/docs/";
  return locale === "en" ? `${base}index.en.html` : base;
}

const CHROME = {
  ja: { home: "ホーム", homeHref: "/", docsHome: "Docs ホーム" },
  en: { home: "Home", homeHref: "/index.en.html", docsHome: "Docs home" },
} as const;

/** The sections of the menu, with the pages in one language. */
type Menu = readonly { readonly title: string; readonly pages: readonly Page[] }[];

function links(pages: readonly Page[], locale: Locale, current: string | null): string {
  return pages
    .map(({ slug, title }) => {
      const mark = slug === current ? ' aria-current="page"' : "";
      return `<li><a href="${docsUrl(slug, locale)}"${mark}>${escapeHtml(title)}</a></li>`;
    })
    .join("\n");
}

function sidebar(menu: Menu, current: string | null, locale: Locale): string {
  const sections = menu
    .map(
      ({ title, pages }) =>
        `<section><h5>${escapeHtml(title)}</h5><ul>\n${links(pages, locale, current)}\n</ul></section>`,
    )
    .join("\n");
  return `<aside class="docs-nav"><a class="docs-home-link" href="${docsUrl(null, locale)}">${CHROME[locale].docsHome}</a>\n${sections}\n</aside>`;
}

function shell(args: {
  menu: Menu;
  title: string;
  slug: string | null;
  article: string;
  locale: Locale;
}): string {
  const chrome = CHROME[args.locale];
  const jaUrl = docsUrl(args.slug, "ja");
  const enUrl = docsUrl(args.slug, "en");
  return `<!doctype html>
<!-- Generated from docs/site in the TenkaCloud repository. -->
<html lang="${args.locale}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(args.title)} — TenkaCloud Docs</title>
<link rel="canonical" href="${SITE_ORIGIN}${args.locale === "ja" ? jaUrl : enUrl}" />
<link rel="alternate" hreflang="ja" href="${SITE_ORIGIN}${jaUrl}" />
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${enUrl}" />
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+JP:wght@300;400;500;700&family=JetBrains+Mono:wght@400;500&display=swap" />
<link rel="stylesheet" href="/styles/docs.css" />
</head>
<body>
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="${chrome.homeHref}">${BRAND_MARK}TenkaCloud <span class="brand-docs">Docs</span></a>
    <div class="top-right">
      <span class="top-links"><a href="${chrome.homeHref}">← ${chrome.home}</a></span>
      <div class="lang-switch" role="group" aria-label="Language">
        <a class="lang${args.locale === "ja" ? " on" : ""}" href="${jaUrl}" hreflang="ja"${args.locale === "ja" ? ' aria-current="page"' : ""}>日本語</a>
        <a class="lang${args.locale === "en" ? " on" : ""}" href="${enUrl}" hreflang="en"${args.locale === "en" ? ' aria-current="page"' : ""}>English</a>
      </div>
      <a class="github-mark" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${GITHUB_MARK}</a>
    </div>
  </div>
</header>
<div class="wrap docs-grid">
${sidebar(args.menu, args.slug, args.locale)}
<main class="doc">
${args.article}
</main>
</div>
<footer class="docs-footer">
  <div class="wrap">© 2026 合同会社BULL · TenkaCloud · Apache License 2.0 · <a href="${docsUrl(null, args.locale)}">${chrome.docsHome}</a> · <a href="${chrome.homeHref}">${chrome.home}</a></div>
</footer>
</body>
</html>
`;
}

const HOME_COPY = {
  ja: {
    title: "TenkaCloud ドキュメント",
    lede: `開発者・競技開催者・競技参加者・問題作成者の4つの役割から、今日行う作業に合うマニュアルを選べます。まず「役割から選ぶマニュアル」を開いてください。ソースは <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a> のリポジトリと同期しています。`,
  },
  en: {
    title: "TenkaCloud documentation",
    lede: `Choose the manual for the work you are doing today: developer, competition organizer, competition participant, or problem author. Start with “Manuals by role.” The source is kept in sync with the <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a> repository.`,
  },
} as const;

function docsHome(menu: Menu, locale: Locale): string {
  const cards = menu
    .map(
      ({ title, pages }) =>
        `<section class="docs-card"><h2>${escapeHtml(title)}</h2><ul>\n${links(pages, locale, null)}\n</ul></section>`,
    )
    .join("\n");
  const { title, lede } = HOME_COPY[locale];
  const article = `<h1>${escapeHtml(title)}</h1>\n<p class="lede">${lede}</p>\n<div class="docs-cards">\n${cards}\n</div>`;
  return shell({ menu, title, slug: null, article, locale });
}

/** Writes the manuals of a TenkaCloud checkout to a directory, which is served as `/docs/`. */
export async function renderDocs(checkout: string, output: string): Promise<void> {
  const source = join(checkout, "docs/site");
  const read = (path: string) => readFileSync(join(source, path), "utf8");
  const sections = JSON.parse(read("sections.json")) as readonly Section[];
  const tables = referenceTables(JSON.parse(read("reference.json")) as Reference);
  const write = (slug: string, locale: Locale, html: string) => {
    const path = join(output, slug, locale === "en" ? "index.en.html" : "index.html");
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, html);
  };
  cpSync(join(source, "assets"), join(output, "assets"), { recursive: true });
  for (const locale of LOCALES) {
    const menu = sections.map(({ title, pages }) => ({
      title: title[locale],
      pages: pages.map((slug) =>
        readPage(read(join(slug, SOURCE_FILES[locale])), slug, locale, tables),
      ),
    }));
    write("", locale, docsHome(menu, locale));
    for (const { slug, title, markdown } of menu.flatMap(({ pages }) => pages)) {
      const body = await marked.parse(markdown, { gfm: true, async: true });
      const article = `<article>\n${body}\n</article>`;
      write(slug, locale, shell({ menu, title, slug, article, locale }));
    }
  }
}
