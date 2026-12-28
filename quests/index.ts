/**
 * The onboarding quests: the problems that a visitor solves in the demo of the participant's page.
 * They have the form in which TenkaCloud's participant API sends problems, so any version of that
 * page can show them. Each text has both languages side by side: change them together.
 */

import { aiAgent } from "./ai-agent";
import { firstWalkthrough } from "./first-walkthrough";
import { ownChallenge } from "./own-challenge";
import { ownComputer } from "./own-computer";

export interface Text {
  readonly ja: string;
  readonly en: string;
}

export interface Hint extends Text {
  readonly id: string;
}

export interface Step {
  readonly id: string;
  readonly label: Text;
  readonly hints: readonly Hint[];
}

export interface Quest {
  /** Its address in the demo. The front page links to the one of the AI quest. */
  readonly jobId: string;
  readonly problemId: string;
  readonly name: Text;
  readonly video?: Text;
  readonly description: Text;
  readonly instructions: Text;
  readonly steps: readonly Step[];
}

/** In the order in which they are solved. */
export const QUESTS: readonly Quest[] = [firstWalkthrough, ownComputer, aiAgent, ownChallenge];

/** What the participant API would answer for a team that has solved none of them yet. */
export function problemViews() {
  return QUESTS.map(({ jobId, problemId, name, video, description, instructions, steps }) => ({
    jobId,
    problemId,
    name: name.ja,
    videoUrl: video?.ja,
    description: description.ja,
    instructions: instructions.ja,
    i18n: {
      en: {
        name: name.en,
        videoUrl: video?.en,
        description: description.en,
        instructions: instructions.en,
      },
    },
    region: "ap-northeast-1",
    awsAccountId: "999999999999",
    status: "COMPLETE",
    stackOutputs: {},
    score: 0,
    scoring: {
      kind: "multi-flag",
      flags: steps.map((step) => ({
        id: step.id,
        label: step.label.ja,
        points: 100,
        solved: false,
        i18n: { en: { label: step.label.en } },
        hints: step.hints.map((hint) => ({
          id: hint.id,
          penalty: 0,
          revealed: false,
          content: hint.ja,
          i18n: { en: { content: hint.en } },
        })),
      })),
    },
    deployLog: { cursor: "", entries: [] },
  }));
}
