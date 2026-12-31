# Game screenshots

The two problem cards in [issue #18](https://github.com/susumutomita/TenkaCloudSite/issues/18) use screenshots captured in Chromium on 2026-12-30 from a local build of the pinned TenkaCloud v3.2.0 page. The other three games use six [original screenshots](https://github.com/susumutomita/TenkaCloudSite/tree/3a61e42141e63cff7f27f6bebc9d706384adaa52/records/thumbnails-proposal) from [issue #15](https://github.com/susumutomita/TenkaCloudSite/issues/15), taken on [tenkacloud.com](https://tenkacloud.com/) at [13737ae](https://github.com/susumutomita/TenkaCloudSite/tree/13737ae739ce793cac878719dfca2fbf19475319) on 2026-12-28.

Open each link at the viewport width shown. For the first two rows, open the problem list from the participant home page and select the named problem. From v3.3.0 on, the links of these two rows open the problem at once, without the list. Check them again when changing `page.release`: the build checks catalog membership, but only a browser test can confirm that the release opens the selected problem. The pictures still match v3.3.0 (checked 2027-01-01).

| Page | Version | Width | Scene |
| --- | --- | ---: | --- |
| Hello World [JA](https://tenkacloud.com/play/?play=hello-world&lang=ja) / [EN](https://tenkacloud.com/play/?play=hello-world&lang=en) | v3.2.0 | 880 px | At the bottom of the problem, capture the two closed hints, blank answer field and submit button. |
| Cryptography Battle [JA](https://tenkacloud.com/play/?play=crypto-battle&lang=ja) / [EN](https://tenkacloud.com/play/?play=crypto-battle&lang=en) | v3.2.0 | JA 876 px, EN 896 px | Select Ready as the only team. Capture the start notice and score as the first questions arrive, before answering. |
| Mail Detective [JA](https://tenkacloud.com/mail-detective/?lang=ja) / [EN](https://tenkacloud.com/mail-detective/?lang=en) | `71f8e08def` | 960 px | Start level 1. Capture the reference and the email under investigation side by side before selecting an answer. |
| Cloud Master [JA](https://tenkacloud.com/cloud-master/?lang=ja) / [EN](https://tenkacloud.com/cloud-master/?lang=en) | `fc03be4418` | 520 px | Tap a suspicious request and capture the moment “Flagged +50” appears above the card. |
| Keep It Cold [JA](https://tenkacloud.com/keep-it-cold/?lang=ja) / [EN](https://tenkacloud.com/keep-it-cold/?lang=en) | `4d7dfa2eb2` | 900 px | Dismiss the first alert. Include the temperature readout and the refrigerator before resetting the temperature. |

Save each image as `public/assets/games/<game>-<language>.webp` at 1056 × 600 pixels, up to 60 KB per file. Use the `play` query value or the game directory name for `<game>` and `ja` or `en` for `<language>`.

## Time labels

Hello World's 5–10 minutes is the catalog estimate. The 60-minute limit for Cryptography Battle is shown in the solo ready screen. [Mail Detective](../public/mail-detective/README.md) allows 30 seconds per round. [Cloud Master](../public/cloud-master/README.md) gets harder with time and ends when the player runs out of lives. The [Keep It Cold beginner exercise](../examples/keep-it-cold/web/engine.js) allows 100 active ticks at 1.8 seconds each.

## Keep It Cold language check

The guided exercise matches the [web files on TenkaCloud's main branch before the move](https://github.com/susumutomita/TenkaCloud/tree/8e78eece90d7adc352b31e4a0e26bc98f058bcb8/examples/keep-it-cold/web). Both rounds at `/keep-it-cold/?lang=en` stayed in English through the 100-point result and debrief on the published site and in the local exercise. This check did not cover the optional advanced mode.

## List views

The [before and after screenshots](games-thumbnails/) show both game lists and the Japanese presentation list in Chromium at 390 and 1280 CSS pixels. The files marked `before` show revision `13737ae`. The [earlier draft at d0c783a](https://github.com/susumutomita/TenkaCloudSite/tree/d0c783aa1ed65f865a02daeb0be693b68b882c29/records/games-thumbnails) shows the lists immediately before issue #18. These review images stay outside the published site.
