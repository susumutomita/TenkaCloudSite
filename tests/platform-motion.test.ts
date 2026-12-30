import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { generateEnglishLanding, generatePricingPage } from "../scripts/locales";

const read = (file: string) => readFileSync(new URL(`../public/${file}`, import.meta.url), "utf8");

function setup(reduced = false) {
  const dom = new JSDOM(read("index.ja.html"), { runScripts: "outside-only" });
  const { window } = dom;
  let observe: (entries: { target: Element; isIntersecting: boolean }[]) => void = () => {
    /* The observer is assigned during module setup. */
  };
  const watched = new Set<Element>();
  Object.defineProperty(window, "matchMedia", {
    value: () => ({
      matches: reduced,
      addEventListener() {
        /* Preference is fixed in this fixture. */
      },
    }),
  });
  Object.defineProperty(window, "IntersectionObserver", {
    value: class {
      constructor(callback: typeof observe) {
        observe = callback;
      }
      observe(section: Element) {
        watched.add(section);
      }
      unobserve(section: Element) {
        watched.delete(section);
      }
    },
  });
  window.eval(read("platform-motion.js"));
  return { window, watched, observe };
}

describe("LP motion", () => {
  it("lets each section arrive once, when it is first seen", () => {
    const { window, watched, observe } = setup();
    expect(window.document.documentElement.dataset.motion).toBe("running");
    const [first, second] = [...watched] as HTMLElement[];
    if (!first || !second) throw new Error("The page has no sections");
    observe([
      { target: first, isIntersecting: true },
      { target: second, isIntersecting: false },
    ]);
    expect([first.dataset.motionSeen, second.dataset.motionSeen]).toEqual(["true", undefined]);
    expect([watched.has(first), watched.has(second)]).toEqual([false, true]);
    window.close();
  });
  it("stays still for a reader who prefers reduced motion", () => {
    const { window } = setup(true);
    expect(window.document.documentElement.dataset.motion).toBe("reduced");
    window.close();
  });
});

describe("the film and separate pricing", () => {
  it("preserves the local-language copy through repeated nested-span generation", () => {
    expect(generateEnglishLanding()).toBe(read("index.html"));
    expect(generateEnglishLanding()).toBe(generateEnglishLanding());
    const doc = new JSDOM(read("index.ja.html")).window.document;
    expect(doc.querySelectorAll("h1 .motion-line")).toHaveLength(2);
    expect(doc.querySelector("h1")?.textContent?.match(/トラブル/g)).toHaveLength(1);
  });
  for (const locale of ["ja", "en"] as const) {
    const suffix = locale === "en" ? ".en" : "";
    it(`${locale} shows no recording but the film, and keeps the service terms on the separate page`, () => {
      const name = locale === "ja" ? "index.ja.html" : "index.html";
      const doc = new JSDOM(read(name)).window.document;
      expect(doc.querySelectorAll("video")).toHaveLength(1);
      expect(
        doc.querySelector(".platform-film video[controls] source")?.getAttribute("src"),
      ).toContain("tenkacloud-60s.mp4?v=");
      const pricing = new JSDOM(generatePricingPage(locale)).window.document;
      expect(pricing.querySelectorAll(".pricing-card")).toHaveLength(3);
      expect(pricing.querySelectorAll("#offerings,#pricing,#contact")).toHaveLength(3);
      expect(pricing.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        `https://tenkacloud.com/pricing${suffix}.html`,
      );
      expect(doc.querySelectorAll(".pricing-card")).toHaveLength(0);
      expect(
        doc
          .querySelector('.platform-price-link a[target="_blank"][rel~="noopener"]')
          ?.getAttribute("href"),
      ).toBe(`./pricing${suffix}.html`);
      expect(generatePricingPage(locale)).toBe(read(`pricing${suffix}.html`));
    });
  }
});

describe("what a company gains", () => {
  for (const locale of ["ja", "en"] as const) {
    it(`${locale} labels the authoring example and links to the real author guide`, () => {
      const doc = new JSDOM(read(locale === "ja" ? "index.ja.html" : "index.html")).window.document;
      const section = doc.getElementById("custom-problems");
      expect(section?.querySelector("h2")?.textContent).toMatch(
        /自社で起きた障害|your own incidents/,
      );
      expect(section?.querySelector("figcaption")?.textContent).toMatch(
        /オリジナル問題の活用例|Ways to use your own problems/,
      );
      expect(section?.querySelectorAll("a")).toHaveLength(1);
      expect(section?.textContent).toMatch(/インシデント訓練|Incident response training/);
      expect(section?.textContent).toMatch(/オンボーディング|Onboarding new members/);
      expect(section?.textContent).toMatch(/企業ポリシー|company policy/);
      expect(section?.querySelector("a")?.getAttribute("href")).toBe(
        `./docs/manual/problem-author/${locale === "en" ? "" : "index.ja.html"}`,
      );
      expect(section?.querySelectorAll("button,form")).toHaveLength(0);
      const event = doc.getElementById("how-it-works");
      expect(event?.querySelectorAll("dt")).toHaveLength(3);
      expect(event?.querySelector("a")?.getAttribute("href")).toBe(
        `/docs/operate/run-an-event/${locale === "en" ? "" : "index.ja.html"}`,
      );
      expect(doc.querySelector(".hero-secondary a")?.getAttribute("href")).toBe(
        "https://youtu.be/k3087kMJmgI",
      );
      expect(doc.querySelector('a[href*="/sales/"]')).toBeNull();
      expect(doc.querySelector(".platform-film a")?.textContent).toMatch(
        locale === "ja" ? /YouTube で見る/ : /Watch on YouTube/,
      );
      expect(doc.querySelector(".platform-film video source")?.getAttribute("src")).toContain(
        "tenkacloud-60s.mp4",
      );
    });
  }
});
