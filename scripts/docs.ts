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
import { siteChrome } from "./locales";

const GITHUB_REPO = "https://github.com/susumutomita/TenkaCloud";
const SITE_ORIGIN = "https://tenkacloud.com";

/** English is at the address of a page, Japanese beside it as `index.ja.html`. */
type Locale = "en" | "ja";
const LOCALES: readonly Locale[] = ["en", "ja"];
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
    // A link has to stay in the language of its page.
    .replace(
      /\]\(\/docs\/(?!assets\/)([^)#?]*?)\/?([#?][^)]*)?\)/g,
      (_match, path: string, rest = "") => `](${docsUrl(path || null, locale)}${rest})`,
    );
  // An example may contain the same characters, such as a here document (`<<EOF`).
  const text = markdown
    .replace(/^[ \t]*(`{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, "")
    .replace(/`[^`\n]*`/g, "");
  const unknown = /<[A-Z][A-Za-z]*[\s>/]/.exec(text);
  if (unknown) throw new Error(`${slug} (${locale}): no such component: ${unknown[0]}`);
  return { slug, title, markdown };
}

function docsUrl(slug: string | null, locale: Locale): string {
  const base = slug ? `/docs/${slug}/` : "/docs/";
  return locale === "ja" ? `${base}index.ja.html` : base;
}

const HOME_LINK = { ja: "Docs ホーム", en: "Docs home" } as const;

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
  return `<aside class="docs-nav"><a class="docs-home-link" href="${docsUrl(null, locale)}">${HOME_LINK[locale]}</a>\n${sections}\n</aside>`;
}

function shell(args: {
  menu: Menu;
  title: string;
  slug: string | null;
  article: string;
  locale: Locale;
}): string {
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
<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${enUrl}" />
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
<!-- site styles --><!-- /site styles -->
<link rel="stylesheet" href="/styles/docs.css" />
</head>
<body>
<!-- site header --><!-- /site header -->
<div class="wrap docs-grid">
${sidebar(args.menu, args.slug, args.locale)}
<main class="doc">
${args.article}
</main>
</div>
<!-- site footer --><!-- /site footer -->
</body>
</html>
`;
}

const HOME_COPY = {
  ja: {
    title: "TenkaCloud ドキュメント",
    lede: `自分のパソコンで試す、競技に参加する、競技を開く、問題を作る。行う作業のページを選んでください。文章は、説明しているコードと同じ <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a> のリポジトリにあります。`,
  },
  en: {
    title: "TenkaCloud documentation",
    lede: `Try TenkaCloud on your computer, take part in an event, run one, or write a problem: choose the page for what you want to do. The texts live with the code that they describe, in the <a href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a> repository.`,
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
    const path = join(output, slug, locale === "ja" ? "index.ja.html" : "index.html");
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, dress(html));
  };
  cpSync(join(source, "assets"), join(output, "assets"), { recursive: true });
  const dress = siteChrome();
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
