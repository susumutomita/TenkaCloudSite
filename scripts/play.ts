/** TenkaCloud's page up to v3.2.0 has no way back to the site: this link leads to its own start. */
const OWN_START = '<a id="home" href="./">TenkaCloud</a>';
/** Later releases bring the link themselves. */
const OWN_HOME = /<a id="home" [^>]*data-text="home"/;

const LINKS = `<a class="site-home" lang="en" href="/?lang=en">← Home page</a>
      <a class="site-home" lang="ja" href="/index.ja.html">← トップページ</a>`;

// The page sets the language of the document, so that only the link in that language shows. On a
// phone the links stand in a row of their own above the screens, as in the later releases.
const STYLE = `<style>
      .site-home { display: flex; align-items: center; min-height: 44px; font-weight: 700; color: #fff; white-space: nowrap; text-decoration: none; }
      .site-home:hover { text-decoration: underline; }
      html:lang(ja) .site-home[lang="en"], html:not(:lang(ja)) .site-home[lang="ja"] { display: none; }
      @media (max-width: 760px) {
        header { flex-wrap: wrap; }
        .site-home { padding: 0 8px; margin-inline-end: auto; }
        nav:not(:empty) { order: 1; flex-basis: 100%; }
        nav:not(:empty) button { flex: 1; min-height: 44px; }
      }
    </style>
  </head>`;

/** Gives the page of a release a link to the front page of the site, unless it has one. */
export function withHomeLink(page: string): string {
  if (OWN_HOME.test(page)) return page;
  if (page.split(OWN_START).length !== 2 || page.split("</head>").length !== 2)
    throw new Error("The page of TenkaCloud has no link to the front page, and no place for one.");
  return page.replace(OWN_START, LINKS).replace("</head>", STYLE);
}
