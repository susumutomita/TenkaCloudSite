import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const landing = join(import.meta.dir, "../public");
const read = (path: string) => readFileSync(join(landing, path), "utf8");
const PAGES = { ja: "index.ja.html", en: "index.html" } as const;

describe("the landing page's way into the first exercise", () => {
  for (const locale of ["ja", "en"] as const) {
    const { document } = new JSDOM(read(PAGES[locale])).window;

    it(`${locale} leads to the playable page in the same language`, () => {
      const links = [...document.querySelectorAll('[data-cta="first-exercise"]')];
      expect(links.map((link) => link.getAttribute("href"))).toEqual([
        locale === "ja" ? "./stop-the-leak/?lang=ja" : "./stop-the-leak/en/",
      ]);
      expect(links[0]?.closest("#examples")).not.toBeNull();
      expect(existsSync(join(landing, "stop-the-leak/index.html"))).toBe(true);
    });

    it(`${locale} has no link to a section that is not on the page`, () => {
      const targets = [...document.querySelectorAll('a[href^="#"]')].map((link) =>
        (link.getAttribute("href") ?? "").slice(1),
      );
      expect(targets.length).toBeGreaterThan(3);
      expect(targets.filter((id) => !document.getElementById(id))).toEqual([]);
    });
  }

  it("keeps a recording record that matches the published files", () => {
    const record = readFileSync(join(landing, "../records/stop-the-leak.md"), "utf8");
    for (const locale of ["ja", "en", "es"]) {
      const video = readFileSync(join(landing, `videos/lp/stop-the-leak.${locale}.mp4`));
      expect(record).toContain(createHash("sha256").update(video).digest("hex"));
      expect(video.length).toBeLessThan(2_000_000);
    }
  });
});
