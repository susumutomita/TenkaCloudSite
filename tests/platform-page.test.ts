import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const root = join(import.meta.dir, "..");
const read = (name: string) => readFileSync(join(root, "public", name), "utf8");

describe("platform message", () => {
  for (const file of ["index.ja.html", "index.html"]) {
    it(`${file} leads from the product to what a visitor can try`, () => {
      const { document } = new JSDOM(read(file)).window;
      const hero = document.querySelector(".hero");
      expect(hero?.textContent).toMatch(/オープンソース|open-source/);
      expect(hero?.textContent).not.toMatch(/3分|Three minutes|BROKEN ACCESS CONTROL/);
      const main = document.querySelector("main");
      const order = [...(main?.children ?? [])].map((node) => node.id);
      expect(hero?.querySelector("h1")?.textContent).toMatch(
        /クラウドのトラブルを起きる前に練習する。|Practice cloud trouble ?before it happens to you\./,
      );
      expect(order.indexOf("platform")).toBe(0);
      const copied = hero?.querySelector("[data-copy-target]")?.getAttribute("data-copy-target");
      expect(document.getElementById(copied ?? "")?.textContent).toBe(
        "brew install susumutomita/tap/tenkacloud\ntenkacloud",
      );
      // The ways in: play in the browser at the top, the games at the bottom.
      expect(hero?.querySelector("a.platform-primary")?.getAttribute("href")).toContain("/play/");
      expect(
        document.querySelector(".platform-final a.platform-primary")?.getAttribute("href"),
      ).toContain("games/");
    });

    it(`${file} folds nothing away and keeps the way to contact us`, () => {
      const { document } = new JSDOM(read(file)).window;
      expect(document.querySelectorAll("details")).toHaveLength(0);
      expect(document.querySelector("footer")?.textContent).toContain("Apache License 2.0");
      expect(document.querySelector("#contact a")?.getAttribute("href")).toBe(
        "https://forms.gle/djVprYmq3hFgJA7P9",
      );
    });
  }
});
