import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The games that this site took down. The demo comes from a commit that still lists them. */
const REMOVED = ["stop-the-leak", "trace-lab"];

/** Takes the removed games out of the list of problems in a checkout with the participant's page. */
export function dropRemovedGames(checkout: string): void {
  const file = join(checkout, "apps/participant-portal/src/pages/Quests.foundation-games.tsx");
  let source = readFileSync(file, "utf8");
  for (const game of REMOVED) {
    const entry = new RegExp(`\\n  \\{ browserGame: "${game}", difficulty: \\d \\},`);
    if (!entry.test(source)) throw new Error(`${file} does not list ${game}.`);
    source = source.replace(entry, "");
  }
  writeFileSync(file, source);
}
