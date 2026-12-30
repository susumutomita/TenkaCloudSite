import { describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { withHomeLink } from "../scripts/play";

const page = (home: string) =>
  `<!doctype html><html lang="en"><head></head><body><header>${home}<nav></nav></header></body></html>`;

describe("the way back from TenkaCloud in the browser", () => {
  it("leads to the front page in the language of the player", () => {
    const html = withHomeLink(page('<a id="home" href="./">TenkaCloud</a>'));
    const { document, getComputedStyle } = new JSDOM(html).window;
    const shown = () =>
      [...document.querySelectorAll<HTMLAnchorElement>("header a")]
        .filter((link) => getComputedStyle(link).display !== "none")
        .map((link) => link.getAttribute("href"));
    expect(shown()).toEqual(["/?lang=en"]);
    document.documentElement.lang = "ja";
    expect(shown()).toEqual(["/index.ja.html"]);
  });

  it("leaves a release alone that has its own link", () => {
    const own = page('<a id="home" href="https://tenkacloud.com/" data-text="home">← Home</a>');
    expect(withHomeLink(own)).toBe(own);
  });

  it("stops the build when a release has neither", () => {
    expect(() => withHomeLink(page(""))).toThrow("no link to the front page");
  });
});
