import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type Browser, chromium, type Page } from "playwright-core";
import { serve } from "./serve";

/**
 * Record the real /stop-the-leak/ page as a short silent video.
 * Every frame is a screenshot of the running exercise; the script only operates it, draws the
 * pointer and adds the caption band. It stops if the page does not show the expected state.
 * Usage: bun scripts/render-stop-the-leak.ts
 */
const LOCALES = ["ja", "en", "es"] as const;
type Locale = (typeof LOCALES)[number];

const FPS = 30;
const VIEW = { width: 432, height: 480 };
const SCALE = 2;
const BAND_HEIGHT = 240;

const CAPTIONS = {
  ja: {
    intro: "架空の会員サイト。\n会員Aとしてログイン中です。",
    own: "まず、自分の情報を開く。\nここまでは正常です。",
    leak: "番号だけを変えると、\n会員Bの住所まで見えた。",
    fix: "「持ち主のときだけ返す」\nルールに直す。",
    refused: "もう一度頼むと、\n会員Bの情報は断られた。",
    kept: "自分の情報は、\nこれまでどおり開ける。",
    verified: "新しく作った情報でも\n確かめて、合格。",
    invite: "次は、あなたの番です。\nブラウザーですぐ試せます。",
    note: "実際の画面・データは架空／操作は自動、待ち時間は短縮",
  },
  en: {
    intro: "A fictional membership site.\nWe are signed in as Member A.",
    own: "First, open our own record.\nSo far, so good.",
    leak: "Change only the number, and\nMember B’s address appears.",
    fix: "Fix the rule: return a record\nonly to its owner.",
    refused: "Ask again, and Member B’s\nrecord is refused.",
    kept: "Our own record\nstill opens as before.",
    verified: "New records are checked too.\nThe fix passes.",
    invite: "Now it is your turn.\nTry it in your browser.",
    note: "Real page, fictional data. Operated by a script, waits cut.",
  },
  es: {
    intro: "Un sitio ficticio.\nEntramos como Miembro A.",
    own: "Primero, nuestro registro.\nTodo normal por ahora.",
    leak: "Cambia solo el número y\naparece otra dirección.",
    fix: "Corrige la regla: solo\nel dueño ve su registro.",
    refused: "Al pedirlo otra vez, el\nregistro ajeno se rechaza.",
    kept: "Nuestro registro\nsigue abriendo igual.",
    verified: "También con registros nuevos.\nLa corrección funciona.",
    invite: "Ahora te toca a ti.\nPruébalo en tu navegador.",
    note: "Página real, datos ficticios. La opera un script, sin esperas.",
  },
} satisfies Record<Locale, Record<string, string>>;
type Caption = Exclude<keyof (typeof CAPTIONS)["ja"], "note">;

const site = join(import.meta.dir, "../public");

function ffmpeg(args: string[]): void {
  const result = spawnSync(
    process.env.FFMPEG_BIN ?? "ffmpeg",
    ["-y", "-hide_banner", "-loglevel", "error", ...args],
    { encoding: "utf8" },
  );
  if (result.status !== 0) throw new Error(`ffmpeg failed: ${result.stderr || result.error}`);
}

/** Turns page states into numbered frames; an unchanged screen reuses the last screenshot. */
class Recorder {
  private frames = 0;
  private shots = 0;
  private screen = "";
  private band = "";
  private readonly page: Page;
  private readonly work: string;
  private readonly bands: Map<string, string>;
  private pointer = { x: VIEW.width / 2, y: VIEW.height - 40 };

  constructor(page: Page, work: string, bands: Map<string, string>) {
    this.page = page;
    this.work = work;
    this.bands = bands;
  }
  get seconds(): number {
    return this.frames / FPS;
  }
  caption(name: Caption): void {
    const band = this.bands.get(name);
    if (!band) throw new Error(`Missing caption ${name}`);
    this.band = band;
  }
  async shoot(count = 1): Promise<void> {
    this.screen = join(this.work, `shot-${++this.shots}.png`);
    await this.page.screenshot({ path: this.screen });
    this.repeat(count);
  }
  async hold(seconds: number): Promise<void> {
    await this.shoot(Math.round(seconds * FPS));
  }
  private repeat(count: number): void {
    for (let index = 0; index < count; index++) {
      const number = String(this.frames++).padStart(5, "0");
      symlinkSync(this.screen, join(this.work, `screen-${number}.png`));
      symlinkSync(this.band, join(this.work, `band-${number}.png`));
    }
  }
  private async glide(seconds: number, step: (progress: number) => Promise<void>): Promise<void> {
    const count = Math.max(1, Math.round(seconds * FPS));
    for (let index = 1; index <= count; index++) {
      const linear = index / count;
      await step(linear * linear * (3 - 2 * linear));
      await this.shoot();
    }
  }
  private async scrollFrom(from: number, to: number): Promise<void> {
    if (Math.abs(to - from) < 2) return;
    await this.glide(0.6, (progress) =>
      this.page.evaluate(
        (top) => {
          scrollTo(0, top);
        },
        from + (to - from) * progress,
      ),
    );
  }
  /** Scroll until the element is `offset` CSS pixels below the top edge. */
  async scrollTo(selector: string, offset: number): Promise<void> {
    const from = await this.page.evaluate(() => scrollY);
    const to = await this.page.locator(selector).evaluate((node, distance) => {
      const limit = document.documentElement.scrollHeight - innerHeight;
      const top = node.getBoundingClientRect().top + scrollY - distance;
      return Math.max(0, Math.min(limit, top));
    }, offset);
    await this.scrollFrom(from, to);
  }
  /** Move the drawn pointer, press the real control, then wait for the state it must cause. */
  async press(selector: string, expected: string): Promise<void> {
    const box = await this.page.locator(selector).boundingBox();
    if (!box) throw new Error(`${selector} is not on screen`);
    const from = this.pointer;
    const to = { x: box.x + Math.min(box.width * 0.72, box.width - 14), y: box.y + box.height / 2 };
    await this.glide(0.5, (progress) =>
      this.point(from.x + (to.x - from.x) * progress, from.y + (to.y - from.y) * progress, 1),
    );
    this.pointer = to;
    await this.point(to.x, to.y, 0.8);
    await this.hold(0.12);
    const before = await this.page.evaluate(() => scrollY);
    await this.page.mouse.click(to.x, to.y);
    await this.page.waitForSelector(expected);
    await this.page.waitForTimeout(80);
    // Out of the way, so it never covers the answer.
    await this.point(to.x, to.y, 0);
    // The page brings the answer into view at once; replay that jump as a short scroll.
    const after = await this.page.evaluate(() => scrollY);
    await this.page.evaluate((top) => {
      scrollTo(0, top);
    }, before);
    await this.hold(0.3);
    await this.scrollFrom(before, after);
  }
  async point(x: number, y: number, size: number): Promise<void> {
    await this.page.evaluate(
      ([left, top, scale]) => {
        let dot = document.getElementById("recording-pointer");
        if (!dot) {
          dot = document.createElement("div");
          dot.id = "recording-pointer";
          Object.assign(dot.style, {
            position: "fixed",
            zIndex: "9999",
            width: "26px",
            height: "26px",
            margin: "-13px 0 0 -13px",
            border: "3px solid #fff",
            borderRadius: "50%",
            background: "rgba(9,105,218,.85)",
            boxShadow: "0 1px 6px rgba(0,0,0,.45)",
            pointerEvents: "none",
          });
          document.body.append(dot);
        }
        Object.assign(dot.style, {
          left: `${left}px`,
          top: `${top}px`,
          transform: `scale(${scale})`,
        });
      },
      [x, y, size] as const,
    );
  }
  /** The captions go on top, because the player's controls cover the bottom edge. */
  encode(output: string): void {
    ffmpeg([
      ...["-framerate", String(FPS), "-i", join(this.work, "screen-%05d.png")],
      ...["-framerate", String(FPS), "-i", join(this.work, "band-%05d.png")],
      ...["-filter_complex", "[1:v][0:v]vstack,format=yuv420p[v]", "-map", "[v]", "-an"],
      ...["-c:v", "libx264", "-preset", "slow", "-crf", "26", "-movflags", "+faststart"],
      ...["-map_metadata", "-1", output],
    ]);
  }
}

async function renderBands(browser: Browser, locale: Locale, work: string) {
  const page = await browser.newPage({
    viewport: { width: VIEW.width, height: BAND_HEIGHT / SCALE },
    deviceScaleFactor: SCALE,
  });
  const { note, ...captions } = CAPTIONS[locale];
  await page.setContent(`<!doctype html><html lang="${locale}"><style>
    body{margin:0;height:100vh;display:flex;flex-direction:column;justify-content:center;gap:7px;
      padding:0 22px;box-sizing:border-box;color:#fff;background:#1c1d20;
      font-family:"Inter","Noto Sans JP","Hiragino Kaku Gothic ProN",sans-serif}
    p{margin:0}#caption{font-size:23px;font-weight:700;line-height:1.36;white-space:pre-line}
    #note{font-size:13px;color:#cfd2d6}</style><p id="caption"></p><p id="note"></p></html>`);
  const bands = new Map<string, string>();
  for (const [name, text] of Object.entries(captions)) {
    await page.locator("#caption").evaluate((node, value) => {
      node.textContent = value;
    }, text);
    await page.locator("#note").evaluate((node, value) => {
      node.textContent = value;
    }, note);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      throw new Error(`Caption ${name} (${locale}) does not fit`);
    const path = join(work, `caption-${name}.png`);
    await page.screenshot({ path });
    bands.set(name, path);
  }
  await page.close();
  return bands;
}

async function record(browser: Browser, origin: string, locale: Locale): Promise<void> {
  const work = mkdtempSync(join(tmpdir(), "stop-the-leak-"));
  try {
    const bands = await renderBands(browser, locale, work);
    const page = await browser.newPage({
      viewport: VIEW,
      deviceScaleFactor: SCALE,
      reducedMotion: "reduce",
    });
    await page.goto(`${origin}/stop-the-leak/?lang=${locale}`);
    await page.waitForSelector("#read-self:enabled");
    const film = new Recorder(page, work, bands);
    film.caption("intro");
    await film.hold(2);
    await film.scrollTo("#step-1", 0);
    film.caption("own");
    await film.press("#read-self", "#answer-body .good .record");
    await film.hold(1.6);
    await film.scrollTo("#step-1", 0);
    film.caption("leak");
    await film.press("#read-other", "#answer-body .bad .record");
    await film.scrollTo("#answer", 0);
    await film.hold(2.8);
    film.caption("fix");
    await film.scrollTo("#rules", 24);
    await film.press('label:has(input[value="owner"])', 'input[value="owner"]:checked');
    await film.scrollTo("#apply", 380);
    await film.press("#apply", "#applied:visible");
    await film.hold(0.8);
    film.caption("refused");
    await film.scrollTo("#step-1", 0);
    await film.press("#read-other", "#answer-body .good .status");
    await film.hold(1.8);
    film.caption("kept");
    await film.scrollTo("#step-1", 0);
    await film.press("#read-self", "#answer-body .good .record");
    await film.hold(1.5);
    film.caption("verified");
    await film.scrollTo("#step-3", 0);
    await film.press("#verify", "#result .verdict.good");
    await film.scrollTo("#verify", 16);
    await film.hold(2.6);
    film.caption("invite");
    await film.hold(2.2);
    const output = join(site, `videos/lp/stop-the-leak.${locale}.mp4`);
    film.encode(output);
    console.log(`${output}: ${film.seconds.toFixed(1)}s`);
    await page.close();
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const server = serve(site);
const executablePath = process.env.HOST_E2E_CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  for (const locale of LOCALES) await record(browser, server.url.origin, locale);
} finally {
  await browser.close();
  await server.stop(true);
}
