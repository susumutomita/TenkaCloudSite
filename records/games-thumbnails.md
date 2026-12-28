# Game screenshots

The eight [original screenshots](https://github.com/susumutomita/TenkaCloudSite/tree/3a61e42141e63cff7f27f6bebc9d706384adaa52/records/thumbnails-proposal) in [issue #15](https://github.com/susumutomita/TenkaCloudSite/issues/15) were taken on [tenkacloud.com](https://tenkacloud.com/) on 2026-12-28. The site revision was [13737ae](https://github.com/susumutomita/TenkaCloudSite/tree/13737ae739ce793cac878719dfca2fbf19475319).

To repeat each capture, open both links at the viewport width shown. The versions below are the TenkaCloud release for the competition and the script versions served by the site for the other three games.

| Page | Version | Width | Scene |
| --- | --- | ---: | --- |
| Competition [JA](https://tenkacloud.com/play/?lang=ja) / [EN](https://tenkacloud.com/play/?lang=en) | v3.2.0 | 680 px | Solve Hello World and open the scoreboard. Include the rankings with your team in first place at 100 points. |
| Mail Detective [JA](https://tenkacloud.com/mail-detective/?lang=ja) / [EN](https://tenkacloud.com/mail-detective/?lang=en) | `71f8e08def` | 960 px | Start level 1. Capture the reference and the email under investigation side by side before selecting an answer. |
| Cloud Master [JA](https://tenkacloud.com/cloud-master/?lang=ja) / [EN](https://tenkacloud.com/cloud-master/?lang=en) | `fc03be4418` | 520 px | Tap a suspicious request and capture the moment “Flagged +50” appears above the card. |
| Keep It Cold [JA](https://tenkacloud.com/keep-it-cold/?lang=ja) / [EN](https://tenkacloud.com/keep-it-cold/?lang=en) | `4d7dfa2eb2` | 900 px | Dismiss the first alert. Include the temperature readout and the refrigerator before resetting the temperature. |

Save each image as `public/assets/games/<page>-<language>.webp` at 1056 × 600 pixels, up to 60 KB per file. Use the directory name from the URL for `<page>` and `ja` or `en` for `<language>`.

## Keep It Cold language check

The guided exercise matches the [web files on TenkaCloud's main branch before the move](https://github.com/susumutomita/TenkaCloud/tree/8e78eece90d7adc352b31e4a0e26bc98f058bcb8/examples/keep-it-cold/web). Both rounds at `/keep-it-cold/?lang=en` stayed in English through the 100-point result and debrief on the published site and in the local exercise. This check did not cover the optional advanced mode.

## List views

The [before and after screenshots](games-thumbnails/) show both game lists and the Japanese presentation list in Chromium at 390 and 1280 CSS pixels. The files marked `before` show revision `13737ae`. These review images stay outside the published site.
