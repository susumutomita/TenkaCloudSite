/**
 * The header and the footer of the site. The front page holds them, between comments such as
 * `<!-- site header -->`, and every other page carries a copy that this file makes. So a change to
 * `public/index.ja.html` reaches all of them with `bun run stamp`.
 */

export type Locale = "ja" | "en";
const ORIGIN = "https://tenkacloud.com";
const HOME = { ja: "/index.ja.html", en: "/?lang=en" } as const;
const REGIONS = ["styles", "header", "footer"] as const;

const region = (name: string) =>
  new RegExp(`(<!-- site ${name} -->)([\\s\\S]*?)(<!-- /site ${name} -->)`);

/** The addresses of a page in both languages, if it has both. */
function translations(page: string): Record<Locale, string> | undefined {
  const address = (locale: Locale) =>
    new RegExp(`<link rel="alternate" hreflang="${locale}" href="${ORIGIN}([^"]*)"`).exec(
      page,
    )?.[1];
  const [ja, en] = [address("ja"), address("en")];
  return ja && en ? { ja, en } : undefined;
}

/** `page` with the header and the footer of the front page in its language. */
export function withChrome(page: string, landings: Readonly<Record<Locale, string>>): string {
  const locale = /<html lang="(ja|en)"/.exec(page)?.[1] as Locale | undefined;
  if (!locale) throw new Error("The page does not name its language");
  const addresses = translations(page);
  return REGIONS.reduce((dressed, name) => {
    const source = region(name).exec(landings[locale])?.[2];
    if (source === undefined || !region(name).test(dressed))
      throw new Error(`There is no place for the site ${name}`);
    let part = source
      .replaceAll(/ data-i18n(?:-\w+)?="[^"]*"/g, "")
      .replaceAll('href="./', 'href="/')
      .replaceAll('href="#', `href="${HOME[locale]}#`);
    // The switch leads to the same page in the other language, and is left out where there is none.
    part = addresses
      ? part.replaceAll(
          /(<a class="lang[^>]* href=")[^"]*(" hreflang="(ja|en)")/g,
          (_match, opening, closing, language: Locale) =>
            `${opening}${addresses[language]}${closing}`,
        )
      : part.replace(/\s*<div class="lang-switch"[\s\S]*?<\/div>/, "");
    return dressed.replace(region(name), (_match, opening, _old, closing) =>
      [opening, part, closing].join(""),
    );
  }, page);
}
