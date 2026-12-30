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
      expect(hero?.textContent).toMatch(/OSS 基盤|open-source platform/);
      expect(hero?.textContent).not.toMatch(/3分|Three minutes|BROKEN ACCESS CONTROL/);
      const main = document.querySelector("main");
      const order = [...(main?.children ?? [])].map((node) => node.id);
      expect(hero?.querySelector("h1")?.textContent).toMatch(
        /クラウドとセキュリティを実践で学ぶ。|Cloud and security, ?learned by doing\./,
      );
      expect(order.indexOf("platform")).toBe(0);
      const copied = hero?.querySelector("[data-copy-target]")?.getAttribute("data-copy-target");
      expect(document.getElementById(copied ?? "")?.textContent).toBe(
        "brew install susumutomita/tap/tenkacloud\ntenkacloud",
      );
      expect(order.indexOf("film")).toBeLessThan(order.indexOf("why"));
      expect(order.indexOf("why")).toBeLessThan(order.indexOf("try"));
      expect(document.querySelectorAll(".platform-start-option")).toHaveLength(3);
      expect(document.querySelector("#try")?.textContent).toMatch(/セキュリティ|security|cloud/i);
    });

    it(`${file} folds nothing away and keeps the way to contact us`, () => {
      const { document } = new JSDOM(read(file)).window;
      expect(document.querySelectorAll("details")).toHaveLength(0);
      expect(document.querySelector("#contact a")?.getAttribute("href")).toBe(
        "https://forms.gle/djVprYmq3hFgJA7P9",
      );
    });
  }
});
