# TenkaCloud の Web サイト

[tenkacloud.com](https://tenkacloud.com/?lang=ja) のソースです。トップページ、料金、発表資料、ブラウザゲームを置いています。アプリ本体は [TenkaCloud](https://github.com/susumutomita/TenkaCloud) にあります。

## 見る

[Bun](https://bun.sh) 1.4.4 を用意します。

```sh
bun install
bun run preview
```

`http://127.0.0.1:4610/` を開きます。デモと Keep It Cold は含みません。

## 直す

| 直したいもの | 場所 |
| --- | --- |
| トップページと料金 | `public/index.html`、`public/pricing.html` と、それぞれの英語版 `*.en.html`。見た目は `public/site.css` |
| 発表資料 | `public/presentations/` の一覧と、資料ごとのフォルダ |
| ゲーム | `public/cloud-master/`、`mail-detective/`、`stop-the-leak/`、`trace-lab/`、`work-dm/` |
| マニュアル | TenkaCloud の `docs/site/`。直したあとで `tenkacloud.json` のコミットを進める |
| トップページで解ける問題と Simulator | `bun run refresh:exercise <TenkaCloud のチェックアウト>` |

CSS、JavaScript、動画を変えたら `bun run stamp` を実行します。読み込む側のアドレスに内容のハッシュが入り、古いファイルと混ざらなくなります。

commit の前に `bun run check` を通します。日本語と英語の構成の一致、料金と特定商取引法の表示の一致、すべてのリンク先の存在なども調べます。

## 公開する

`main` に push すると、Cloudflare Pages がこのリポジトリをビルドして公開します。ほかのブランチはプレビューになります。コマンドからはデプロイしません。

| 設定 | 値 |
| --- | --- |
| プロジェクト名 | `tenkacloud-site`(`wrangler.toml` の `name` と同じにします) |
| 環境変数 | `BUN_VERSION` = `1.4.4` |
| ビルドコマンド | `bun install --frozen-lockfile && bun run build` |
| 出力フォルダ | `dist`(`wrangler.toml` に書いてあります) |

`bun run build` はテストのあと、`tenkacloud.json` に書いたコミットの TenkaCloud を取得します。そこからマニュアル、開催者画面と参加者画面のデモ、Keep It Cold を作り、`public/` と合わせます。行き先のないリンクが 1 つでもあれば、公開せずに止まります。

## 記録

動画の収録条件と確認の記録は `records/` にあります。

## ライセンス

[Apache License 2.0](LICENSE)。`public/exercise/` には第三者のソフトウェアも入っています。その表記は同じフォルダの `*-NOTICES.*` にあります。
