import { join } from "node:path";
import { chromium } from "playwright-core";

/**
 * Draw the 1200 x 630 link preview image of the English front page. The record on the right is
 * made up.
 * Usage: bun scripts/render-og-cards.ts
 */
const FILE = "assets/og-image.en.png";
const FIELDS = [
  ["Name", "Sam Example"],
  ["Address", "123 Example Street, Sampletown (does not exist)"],
  ["Contact", "b@example.invalid"],
];

const STYLE = `
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;display:grid;grid-template-columns:600px 480px;gap:40px;
    align-items:center;padding:0 40px;color:#fff;background:#1c1d20;
    font-family:"Inter","Noto Sans JP","Noto Sans CJK JP",sans-serif}
  .brand{font-size:28px;font-weight:800;letter-spacing:-.03em}
  h1{margin-top:34px;font-size:60px;font-weight:800;line-height:1.14;letter-spacing:-.04em;
    text-wrap:balance}
  .sub{margin-top:30px;font-size:25px;line-height:1.45;color:#cfd2d6;text-wrap:balance}
  .answer{padding:32px 30px;color:#1b1c20;background:#fff}
  .request{font:20px "JetBrains Mono",monospace}
  .status{margin-top:12px;font-size:23px;font-weight:700}
  .record{margin-top:20px;padding:18px 20px;border:1px solid #d9dee8;border-left:8px solid #a3211b}
  dt{margin-top:10px;font-size:17px;color:#566171}
  dd{margin:2px 0 0;font-size:22px;font-weight:600;line-height:1.35}
  .sight{margin-top:20px;padding:16px 18px;color:#a3211b;background:#fdf0ee;font-size:21px;
    font-weight:700;line-height:1.4}`;

const site = join(import.meta.dir, "../public");
const executablePath = process.env.HOST_E2E_CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(
    `<!doctype html><html lang="en"><style>${STYLE}</style>
<div>
  <p class="brand">TenkaCloud</p>
  <h1>Practice the incident before it pages you.</h1>
  <p class="sub">Open-source, self-hosted cloud drills and CTFs. Apache 2.0.</p>
</div>
<div class="answer">
  <p class="request">GET /profile?id=6519f2e4…</p>
  <p class="status">200: returned the record</p>
  <dl class="record">${FIELDS.map(([term, detail]) => `<dt>${term}</dt><dd>${detail}</dd>`).join("")}</dl>
  <p class="sight">This is Member B’s record. You, Member A, should not see it.</p>
</div></html>`,
  );
  if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight))
    throw new Error(`${FILE} does not fit`);
  await page.screenshot({ path: join(site, FILE) });
  console.log(FILE);
} finally {
  await browser.close();
}
