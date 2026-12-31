import { expect, test } from "bun:test";
import { readPage } from "../scripts/docs";

const page = (text: string) => readPage(`---\ntitle: "Page"\n---\n${text}\n`, "page", "en", {});

test("a manual may show a here document and a placeholder in its examples", () => {
  const example = "1. Run:\n\n   ```sh\n   cat <<EOF\n   EOF\n   ```\n\nName `<Region>`.";
  expect(page(example).markdown).toContain("<<EOF");
});

test("a component that the site does not know stops the build", () => {
  expect(() => page("```sh\ntrue\n```\n\n<Unknown />")).toThrow("no such component: <Unknown");
});
