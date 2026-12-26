# Preparing the verified ARM64 materials of Keep It Cold on one runner

These steps go only as far as collecting the materials in a temporary directory. They do not store an Actions artifact, publish anything or switch to ARM64. The existing advanced exercise is not touched.

## The verified run, and what cannot be taken from it

In the [measurement on real ARM64](https://github.com/susumutomita/TenkaCloud/actions/runs/51733925079/job/159929069289), the same disk was built twice and the exercise was played to the end in Chromium from its normal entrance. Reading back with the CLI and another attempt were confirmed too. The signed external source was measured in the same run. None of this checks a published edition.

The steps are the scripts in [`arm64-practice-qualification/`](./arm64-practice-qualification/README.md) of the pinned product itself. The workflow used for the earlier verification is kept only as history.

The measurement leaves only the sizes and SHA-256 values in the log. The runtime, the split disk and the external input archive of 849,029,120 B were not uploaded. Giving a past artifact another name does not make it a source for the transfer.

## What is reproduced, and where

One verification job on `ubuntu-22.04-arm` has these separate checkouts, all unchanged.

| Checkout | Commit | Tree or role |
| --- | --- | --- |
| product | 2ebc47f73efeb0c64a046bfcd17d2872534838e9 | 2d58a0a27dee876a40ca37424bb0094bf8353087 |
| simulator | 973896b36a80c047bd3c44669c37824b53f008e0 | 4c5b8ec46574e9ca0ba3a04e5034c84f536d65b6 |
| unkernel-pinned | 8c60aa603a3e57e385b2abc7217702faf9a6cf81 | The normal Debian guest and its build recipe |
| source-kit | d8a6094d516d78b81c71dab8ea68ed96f34aef95 | Signature check and collection of the input archive |
| packager | Pinned by the independent review | The code that assembles the corresponding source and the final layout. Kept apart from the product that was really built |

The following 4 scripts of product are used in this order. No later step is set to run always, and if a step fails, no raw data is made.

1. `build-inputs.sh`: builds the Simulator, the programs for the guest and the console, and fetches the pinned external files
2. `stage.sh`: builds the disk with the Debian CLI twice, and lays everything out as on the live site
3. `play.sh`: checks the real responses of Pages and plays to the end in a sandboxed Chromium
4. `measure-sources.sh`: measures the signed source that belongs to the same build as the one just played

The checkouts keep no credentials. Node is pinned to the measured v24.24.0, and Go 1.26.12, npm 11.21.3, Python 3.10.12, gpgv 2.2.27, Zig 0.16.0, mkfs.erofs 1.9.4 and the hashes of the original inputs are checked. The normal defensive exercise runs over loopback only. It accesses no real AWS, no public Pages and no visitor's browser.

The signed source is measured with the console before its correction. After the measurement, the corrected notices are made in another directory, following the [console notices and build recipes](./arm64-console-notices.md). The JS, the CSS and the other executables are not replaced in the final candidate.

`THIRD-PARTY-NOTICES.txt` keeps Unkernel's notices as they are, followed by the [notices of the parts they do not mention](./arm64-third-party-additions.md). Staging stops if the file differs by a single byte from these two joined together.

~~~bash
cat "$RAW_RUNTIME/THIRD-PARTY-NOTICES.txt" scripts/release/arm64-third-party-additions.md \
  > "$REVIEWED_INPUTS/runtime-overlay/THIRD-PARTY-NOTICES.txt"
~~~

## Folders to make

| Where it is staged | The real file |
| --- | --- |
| inputs/runtime/ | cold-stock/site/keep-it-cold/practice/arm64-e2e-proof/ on the same runner. Only the 3 notices, and the matching bundle-digests.json if needed, are read from the reviewed runtime-overlay/ |
| inputs/disk/ | cold-stock/site/keep-it-cold/arm64-disk-manifest.json and arm64-parts/ beside it. The real disk of 112,340,992 B is verified in the order of its parts |
| inputs/sources/external-inputs.tar | cold-arm64-source-only.*/external-inputs.tar, of which the same runner makes exactly one. 556 signed items |
| inputs/sources/guest-dpkg.tsv | cold-stock/debian-qa/after-1.tsv on the same runner |
| inputs/sources/build-recipes.tar.gz | The archive with the build recipes and the original notices of the same candidate, reviewed with its own recipe. Renaming an archive of evidence is not allowed |
| inputs/sources/remaining-sources.tar.gz and inputs/sources/README.md | The further corresponding source and the steps for rebuilding, completed according to the [independent review of the materials](./arm64-practice-materials.md) |
| review.json, browser-package-lock.json | The independent review for the same candidate, and an independently reviewed npm lock whose only top-level dependencies are Playwright 1.62.0 and Wrangler 4.173.1 |

The main source archives of TenkaCloud and TenkaCloudSimulator do not go into this folder. The later materials job makes them from the pinned Git trees. The review pins the sizes and hashes of these 2 main sources too. Measuring the signed source alone does not permit redistribution.

The independent review pins format 1, scope: stage-independently-reviewed-arm64-public-raw, redistribution: independently-reviewed-public-actions-artifacts, packagerCommit, packagerTree, baseRecipeReviewSha256, remainingInventorySha256, closureReviewSha256, toolsLockSha256 and expected.reviewSha256. It is separate from the final approval for publishing. Do not calculate a hash on the spot from the same file that came with the review and use it in place of an independent approval. The commit that the approval JSON pins does not contain the approval JSON itself.

In the reviewed directory, prepare review.json, browser-package-lock.json, runtime-overlay/ and the 3 files of sources/ from the table above. The new output needs free space for all reviewed files together plus a margin of 64 MiB. Put it outside the checkouts. A directory that Git ignores is no exception.
The verification of the materials includes the hashes of the 7 split runtime files and the disk, and compares the 6 source files for CPython in the external archive.
It uses Linux's rename that does not overwrite, and puts the output in place only when every comparison succeeded.
If output of the same name exists, or the file system does not support this operation, it counts as a failure. The following commands run after the materials were collected, without uploading.

~~~bash
set -euo pipefail
shopt -s nullglob
source_measurements=("$RUNNER_TEMP"/cold-arm64-source-only.*)
test "${#source_measurements[@]}" -eq 1
env -i PATH="$PATH" LC_ALL=C TZ=UTC python3 -I -B \
  "$PACKAGER/scripts/release/stage-arm64-qualified-public-raw.py" \
  "$RUNNER_TEMP/cold-stock" "${source_measurements[0]}" "$REVIEWED_INPUTS" \
  "$DETACHED_RAW_STAGING_APPROVAL" "$APPROVAL_SHA256" "$RUNNER_TEMP/keep-it-cold-arm64-raw"
~~~

The output is a local folder with the materials. A future artifact to hand to the existing materializer needs a workflow_dispatch on the protected main of the same repository, `ubuntu-22.04-arm`, a dedicated Environment with independent approval, and a new unchangeable workflow and source. It would transfer only the materials that can be public, under the artifact name keep-it-cold-arm64-qualified-public-raw and with the successful step name Retain only approved public raw materials. That stage is a separate subject of review. The artifacts of a public repository are not private storage. This document and script do not add that step, and create neither an ID, the hash of a stored ZIP, a later sealed candidate nor an approval for the live site.

## The verification workflow on the protected main

arm64-practice-qualified-inputs.yml is started only by hand. A normal pull request or push does not start the native build. The normal CI runs only its contract tests, which fetch nothing.

A maintainer first prepares the Environment **keep-it-cold-arm64-raw-qualification**, restricted to the protected main and an independent reviewer. Neither self-approval nor a bypass is allowed. The job becomes eligible only when the repository variable ARM64_RAW_QUALIFICATION_MAIN_SHA holds the SHA of main whose setup was reviewed. This change sets neither the Environment nor the variable.

With the default stage_reviewed=false, it runs in order the same Jammy ARM64 image, the normal advanced exercise, reading back with the CLI and another attempt, and the measurement of the signed source. It runs only the 4 scripts in product at the pinned commit. If one of them fails, it does not go on to staging. This verification proves an ARM64 guest running on an ARM64 host. Testing the same candidate on an x86_64 host is needed separately, after the candidate is sealed.

The summary records only file names, sizes and SHA-256 values. The run's log keeps the stages of the verification, the clear time and diagnostics of failures. Neither the source nor the logs go into an artifact. The original npm install resolves the versions of indirect dependencies when it runs, so these steps do not pin every dependency of the browser tools. The disk and the runtime are compared by the hash of the real files. The runtime is measured before the notices are corrected, so the final review uses the pinned values of the corrected notices. The source for the release and the approval documents are not generated automatically.

### Only when reviewed materials are stored temporarily

stage_reviewed=true needs the reviewed supplement ZIP described below. Neither the raw ARM64 candidate nor a sealed candidate is an input. First take the hashes of the materials with the default verification; then the person responsible decides whether the corresponding source is complete and on what terms it may be public. In this order, the review can start before the candidate's ZIP exists.

The supplement ZIP holds only review.json and browser-package-lock.json from the table above, the 3 corrected notices, the build recipes that use those notices, the further corresponding source and the steps for rebuilding. If the review covers it, the corrected bundle-digests.json is included too. The paths follow the notation under runtime-overlay/ and sources/. It contains no directory entries, logs, secrets, runtime files or disk.

Only when a supplement ZIP that may really be redistributed is complete does an independent reviewer pin the following.

- Store the supplement ZIP as a public input of this repository. The tag is keep-it-cold-review-supplement- followed by the SHA-256 of the ZIP, and the asset name is the same string with .zip. The workflow only reads from this fixed name and creates neither the asset nor the tag.
- Set ARM64_RAW_SUPPLEMENT_APPROVAL to format: 1, scope: reviewed-arm64-qualification-supplement-only, rawApproval with the approval of the previous section, and supplement with the bytes and sha256 of the ZIP.
- Set ARM64_RAW_SUPPLEMENT_APPROVAL_SHA256 to the SHA-256 of the approval JSON, settled from outside. Without the approval and the pinned values of the ZIP, it stops before the native build starts.

No real supplement ZIP has been checked. The records of the measurements so far, the provisional list of 352 source files and the existing fallback assets do not replace it. Before building again, only the public metadata of the approved ZIP is checked. The browser verification receives no approval, token or supplement ZIP.
After the browser verification, the original approval and its SHA-256 are taken from the Environment again, and the ZIP that matches the approval is fetched.
Files in the working directory are not used in place of the approval. At the end, the split disk is read in order and compared with the verified hash, the Debian CLI's notices included.
This workflow has no step that stores the materials, so the output disappears after the run. To use the GitHub Actions transfer that the later materials job accepts, that fixed step is reviewed separately, after an independent approval of the redistribution. Do not treat this as a switch of the live site or as a successful publication.
