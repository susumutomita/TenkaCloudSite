[English](README.md) | **日本語**

# TenkaCloud の Web サイト

[tenkacloud.com](https://tenkacloud.com/?lang=ja) のソースです。トップページ、料金、発表資料、ブラウザゲーム、演習「Keep It Cold」を置いています。アプリ本体は [TenkaCloud](https://github.com/susumutomita/TenkaCloud) にあります。

## 見る

[Bun](https://bun.sh) 1.4.4 を用意します。

```sh
bun install
bun run preview
```

`http://127.0.0.1:4610/` を開きます。Keep It Cold は含みません。

## 直す

| 直したいもの | 場所 |
| --- | --- |
| トップページと料金 | 構成は `public/index.ja.html` と `public/pricing.html`、日英の文は `public/app.js`、見た目は `public/styles/`。英語版の `index.html` と `pricing.en.html` は、そこから `bun run stamp` が作る |
| 全ページのヘッダとフッタ | `public/index.ja.html` だけを直す。見た目は `public/styles/chrome.css`。ほかのページへは `bun run stamp` が（`scripts/chrome.ts`）、マニュアルへはビルドが写す。ゲーム、個々の発表、`/sales/`、`/play/` は自分のものを使う |
| 発表資料 | `public/presentations/` の一覧と、資料ごとのフォルダ |
| ゲーム | `public/cloud-master/`、`mail-detective/`、`work-dm/` と、一覧の `public/games/` |
| ブラウザで動く TenkaCloud(`/play/`) | TenkaCloud の [`rust/crates/browser`](https://github.com/susumutomita/TenkaCloud/tree/main/rust/crates/browser)。TenkaCloud をリリースしたあとで、版と `…-page.tar.gz` の SHA-256 を `tenkacloud.json` の `page` に書く |
| Keep It Cold | 演習は `examples/keep-it-cold/`、サイトへの組み込みは `scripts/landing/`、仮想マシンの配布は `scripts/release/`([手順](scripts/release/practice-release.md)) |
| マニュアル | TenkaCloud の `docs/site/`。直したあとで `tenkacloud.json` の `manuals` のコミットを進める |

文、CSS、JavaScript、動画を変えたら `bun run stamp` を実行します。読み込む側のアドレスに内容のハッシュが入り、古いファイルと混ざらなくなります。

commit の前に `bun run check` を通します。日本語と英語の構成の一致、料金と特定商取引法の表示の一致、すべてのリンク先の存在なども調べます。Keep It Cold のテストには [Node.js](https://nodejs.org) も使います。

## 公開する

プルリクエストを `main` にマージすると、Cloudflare Pages がこのリポジトリをビルドして公開します。ほかのブランチはプレビューになります。コマンドからはデプロイしません。

| 設定 | 値 |
| --- | --- |
| プロジェクト名 | `tenkacloud-www`(`wrangler.toml` の `name` と同じにします) |
| 環境変数 | なし。Bun と Node.js の版は `mise.toml` と `.nvmrc` に書いてあります |
| ビルドコマンド | `bun install --frozen-lockfile && bun run build` |
| 出力フォルダ | `dist`(`wrangler.toml` に書いてあります) |

`bun run build` はテストのあと、`tenkacloud.json` に書いたものを TenkaCloud から取得します。`manuals` のコミットのマニュアルと、`page` のリリースのページです。ページは、訪問者のブラウザの中で大会を開きます。これらを `public/` と合わせます。Keep It Cold はこのリポジトリのソースと、公開済みの仮想マシンから作ります。これには Go と Node.js を使います。行き先のないリンクが 1 つでもあれば、公開せずに止まります。

## 記録

動画の収録条件と確認の記録は `records/` にあります。

## ライセンス

[Apache License 2.0](LICENSE)。
