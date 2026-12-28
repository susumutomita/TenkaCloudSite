import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { problemViews, QUESTS, type Text } from "../quests";

const texts = (quest: (typeof QUESTS)[number]): Text[] => [
  quest.name,
  quest.description,
  quest.instructions,
  ...quest.steps.flatMap((step) => [step.label, ...step.hints]),
];
const all = QUESTS.flatMap(texts);
const both = all.flatMap((text) => [text.ja, text.en]);

/** Everything in a text that has to be the same in both languages. */
const structure = (text: string) => ({
  headings: text.match(/^#### /gm)?.length,
  steps: text.match(/^\d+\. /gm),
  bullets: text.match(/^- /gm)?.length,
  commands: text.match(/brew install \S+[a-z]|tenkacloud down/g),
  addresses: text.match(/http:\/\/127\.0\.0\.1:\d+/g),
});

describe("the onboarding quests of the demo", () => {
  test("keep the addresses and the answers that other pages and the demo know", () => {
    expect(QUESTS.map((quest) => [quest.jobId, quest.problemId])).toEqual([
      ["01HZX0M0UNDR5TND7ENKA0CL0D", "what-is-tenkacloud"],
      ["01HZX0M1L0CALPLAYTENKA0002", "play-local-mode"],
    ]);
    expect(QUESTS.map((quest) => quest.steps.map((step) => step.id))).toEqual([
      [
        "tenka-what",
        "battle-challenge",
        "choose-mode",
        "read-problem",
        "open-endpoint",
        "first-flag",
      ],
      ["portal-port", "first-score"],
    ]);
  });

  test("exist where the front page links to one", () => {
    for (const page of ["index.html", "index.ja.html"]) {
      const html = readFileSync(new URL(`../public/${page}`, import.meta.url), "utf8");
      const linked = [...html.matchAll(/goto=\/problems\/(\w+)/g)].map(([, id]) => id);
      expect(linked.length).toBeGreaterThan(0);
      for (const id of linked) expect(QUESTS.map((quest) => quest.jobId)).toContain(id ?? "");
    }
  });

  test("say the same in both languages", () => {
    for (const text of all) expect(structure(text.ja)).toEqual(structure(text.en));
  });

  test("name the commands of the published program, not those of a checkout or of Bun", () => {
    for (const text of both)
      expect(text).not.toMatch(/\bmake (local|install|down|pack-)|\bbun\b|git clone|\bcargo\b/i);
    for (const text of [QUESTS[1]?.description.ja, QUESTS[1]?.description.en])
      expect(text).toMatch(/brew install susumutomita\/tap\/tenkacloud[^#]*\btenkacloud\b/);
  });

  test("open the manual in the language of the quest", () => {
    const manual = (text: string) => text.match(/https:\/\/tenkacloud\.com\/docs\/[^)\s]*/g) ?? [];
    for (const link of all.flatMap((text) => manual(text.ja)))
      expect(link).toContain("index.ja.html");
    for (const link of all.flatMap((text) => manual(text.en))) expect(link).toMatch(/\/(#.*)?$/);
  });

  test("have hints without markup, because the page shows them as plain text", () => {
    for (const hint of QUESTS.flatMap((quest) => quest.steps.flatMap((step) => step.hints)))
      expect(hint.ja + hint.en).not.toMatch(/[`\n]|\*\*/);
  });

  test("have a free hint for every answer, without the values that the practice page shows", () => {
    for (const { scoring } of problemViews())
      for (const flag of scoring.flags) {
        expect(flag.hints.length).toBeGreaterThan(0);
        for (const hint of flag.hints) {
          expect([hint.penalty, hint.revealed]).toEqual([0, false]);
          expect(hint.content + hint.i18n.en.content).not.toMatch(/HELLO-TENKACLOUD|CONNECTED/);
        }
      }
  });
});
