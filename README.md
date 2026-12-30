**English** | [日本語](README.ja.md)

# The TenkaCloud website

Source of [tenkacloud.com](https://tenkacloud.com/): the landing page, pricing, talks, browser games and the exercise "Keep It Cold". The application itself is in [TenkaCloud](https://github.com/susumutomita/TenkaCloud).

## Look at it

Install [Bun](https://bun.sh) 1.4.4.

```sh
bun install
bun run preview
```

Open `http://127.0.0.1:4610/`. Keep It Cold is not part of this preview.

## Change it

| To change | Go to |
| --- | --- |
| Landing page and pricing | Structure in `public/index.ja.html` and `public/pricing.html`, Japanese and English text in `public/app.js`, styles in `public/styles/`. `bun run stamp` writes the English pages from them, `index.html` and `pricing.en.html` |
| Header and footer of every page | In `public/index.ja.html` only, styles in `public/styles/chrome.css`. `bun run stamp` copies them into the other pages (`scripts/chrome.ts`), and the build into the manuals. The games, the talks themselves, `/sales/` and `/play/` keep their own |
| Talks | The list in `public/presentations/`, and one folder for each talk |
| Games | `public/cloud-master/`, `mail-detective/`, `work-dm/`, and the list in `public/games/` |
| TenkaCloud in the browser, `/play/` | [`rust/crates/browser`](https://github.com/susumutomita/TenkaCloud/tree/main/rust/crates/browser) in TenkaCloud. After a release there, put its version and the SHA-256 of its `…-page.tar.gz` into `page` in `tenkacloud.json` |
| Keep It Cold | The exercise in `examples/keep-it-cold/`, its place on the site in `scripts/landing/`, the virtual machine's release in `scripts/release/` ([steps](scripts/release/practice-release.md)) |
| Manuals | `docs/site/` in TenkaCloud. After changing them there, move the commit `manuals` in `tenkacloud.json` forward |

After changing text, CSS, JavaScript or a video, run `bun run stamp`. It puts a hash of the content into the addresses that load the file, so that a browser never mixes old and new files.

Run `bun run check` before you commit. Among other things it checks that the Japanese and English pages have the same structure, that the prices agree with the legal page, and that every link leads somewhere. The tests of Keep It Cold also need [Node.js](https://nodejs.org).

## Publish it

When a pull request is merged into `main`, Cloudflare Pages builds this repository and publishes it. Other branches become previews. Nothing is deployed from the command line.

| Setting | Value |
| --- | --- |
| Project name | `tenkacloud-www` (the same as `name` in `wrangler.toml`) |
| Environment variables | None. The versions of Bun and Node.js are in `mise.toml` and `.nvmrc` |
| Build command | `bun install --frozen-lockfile && bun run build` |
| Output folder | `dist` (written in `wrangler.toml`) |

`bun run build` runs the tests and then fetches from TenkaCloud what `tenkacloud.json` names: the manuals of the commit `manuals`, and the page of the release `page`, in which a visitor holds a competition in their own browser. It joins them with `public/`. It builds Keep It Cold from the source in this repository and the published virtual machine, which needs Go and Node.js. If a single link leads nowhere, it stops without publishing.

## Records

`records/` holds the recording conditions of the videos and the notes of what was checked.

## License

[Apache License 2.0](LICENSE).
