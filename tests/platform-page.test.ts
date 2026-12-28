import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";

const root = join(import.meta.dir, "..");
const read = (name: string) => readFileSync(join(root, "public", name), "utf8");

describe("platform message and retained detail", () => {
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
      expect(document.querySelector("#try")?.textContent).toMatch(/クラウド|security|cloud/i);
    });

    it(`${file} preserves operational, authoring and commercial information in native details`, () => {
      const { document } = new JSDOM(read(file)).window;
      for (const id of ["modes", "extend", "book"]) {
        expect(document.querySelectorAll(`#${id}`)).toHaveLength(1);
        expect(document.getElementById(id)?.closest("details")).not.toBeNull();
      }
      expect(document.querySelectorAll("summary :is(h1,h2,h3,h4,h5,h6)")).toHaveLength(0);
      expect(document.querySelectorAll("details[name]")).toHaveLength(0);
      expect(document.querySelector("#contact a")?.getAttribute("href")).toBe(
        "https://forms.gle/djVprYmq3hFgJA7P9",
      );
      expect(document.querySelectorAll(".book-edition")).toHaveLength(2);
    });
  }

  it("prints preserved details and restores the reader's open choices across repeated prints", () => {
    const dom = new JSDOM(read("index.ja.html"), { runScripts: "outside-only" });
    const { window } = dom;
    const items = [...window.document.querySelectorAll<HTMLDetailsElement>("details")];
    const initiallyOpen = items[1];
    if (!initiallyOpen) throw new Error("Expected operational detail");
    initiallyOpen.open = true;
    const initial = items.map((item) => item.open);
    window.requestAnimationFrame = () => 1;
    window.cancelAnimationFrame = () => {
      /* Print test does not schedule scene frames. */
    };
    window.eval(read("platform-page.js"));
    for (let cycle = 0; cycle < 2; cycle++) {
      window.dispatchEvent(new window.Event("beforeprint"));
      window.dispatchEvent(new window.Event("beforeprint"));
      expect(items.every((item) => item.open)).toBe(true);
      window.dispatchEvent(new window.Event("afterprint"));
      expect(items.map((item) => item.open)).toEqual(initial);
    }
    window.close();
  });
});
