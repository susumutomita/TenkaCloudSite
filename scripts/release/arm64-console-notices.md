# Assembling the ARM64 console notices

This covers what is inside the console of the pinned Simulator (`973896b3`): Open Sans, the grapheme boundary table of Unicode 17.0.0, the time data of CLDR 46,
the white space data of Unicode 13.0.0, and the date and time pattern by Caridy Patiño.
The bytes of the JavaScript, the CSS, the JavaScript notices and the fonts do not change. Other packages and data are not treated as checked.

## Input and output

Prepare an uncorrected Simulator build. The Open Sans fonts are taken out of the CSS and compared with the Git blob IDs of Cloudscape.
With the inputs and the original license of Unicode 17.0.0, and the generation steps of the locked `@marijn/find-cluster-break@1.0.4`,
the included table is generated again offline. The original script, which can use the network, is not run.

The time formats of all 274 regions of CLDR 46, the 3 regular expressions of Unicode 13.0.0 and the regular expression credited to Caridy Patiño
are each calculated again from their official source data and compared with the JavaScript that is distributed. Review records written by people are not an input.
The licenses of these four kinds of data and regular expressions are kept apart. For Unicode 13.0.0, the original text from the same 2020 source tree is used.

Put the inputs into these five directories. Their sizes and SHA-256 values are fixed in the scripts that compare them.

| Directory | Files | Source |
| --- | --- | --- |
| `UNICODE_INPUTS` | `GraphemeBreakProperty-17.0.0.txt`, `UNICODE-LICENSE-V3.txt` | `dab2709cbea876ec702b6cb150921e8e611e4891` of `unicode-org/unicodetools` |
| `LOCKED_FIND_CLUSTER_BREAK` | `@marijn/find-cluster-break@1.0.4` from npm, unpacked | npm registry |
| `FORMATJS_EVIDENCE` | `cldr-46/timeData.json`, `cldr-46/LICENSE` | `46.0.0` of `unicode-org/cldr-json`, `cldr-json/cldr-core/` |
| `FORMATJS_EVIDENCE` | `unicode-13.0.0/PropList.txt`, `unicode-13.0.0/UnicodeData.txt`, `UNICODE-13-ORIGINAL-2020-LICENSE.evidence.txt` | `845c658ed9b9acb64177a6f5ccab273f84d82457` of `unicode-org/unicodetools` |
| `CARIDY_EVIDENCE` | `index.js`, `LICENSE` | `079a7bcb88a3f3cc253fc1f024b3420fd9e0dd92` of `caridy/intl-datetimeformat-pattern` |
| `LOCKED_FORMATJS` | `icu-messageformat-parser/lib/`, `icu-skeleton-parser/lib/` | `@formatjs/icu-messageformat-parser@2.11.4` and `@formatjs/icu-skeleton-parser@1.8.16` from npm |

The complete `PropList.txt` and `UnicodeData.txt` of Unicode 13.0.0, and the 4 generated modules taken from the locked packages,
go into the notice archive with the same bytes as in the verification.

```bash
python3 -I -B scripts/release/arm64-console-notices-test.py \
  "$RAW_RUNTIME" "$UNICODE_INPUTS" "$LOCKED_FIND_CLUSTER_BREAK" \
  "$FORMATJS_EVIDENCE" "$CARIDY_EVIDENCE" "$LOCKED_FORMATJS"
python3 -I -B scripts/release/stage-arm64-console-notices.py "$RAW_RUNTIME" \
  --unicode-inputs "$UNICODE_INPUTS" --locked-find-cluster-break "$LOCKED_FIND_CLUSTER_BREAK" \
  --formatjs-evidence "$FORMATJS_EVIDENCE" --caridy-evidence "$CARIDY_EVIDENCE" \
  --locked-formatjs "$LOCKED_FORMATJS" --dry-run
```

The normal collection of external source pins the original notices, so it runs with `RAW_RUNTIME` and not with the corrected ones.
To package the final candidate, use the same command with these options in place of `--dry-run`.

```bash
--base-recipes "$REVIEWED_BASE_RECIPES" --base-recipes-sha256 "$REVIEWED_BASE_SHA256" \
--output "$RUNNER_TEMP/arm64-console-notices"
```

- Lay the 2 notices in `runtime-overlay/`, and `bundle-digests.json` if it was generated, over `runtime/` of the final candidate. The original build is not overwritten. In the bundle record, only the hash of the CSS notice changes.
- `build-recipes.tar.gz` holds, in this order, `console-notices/console-notice-sources.tar`, with the original notices, the intermediate notices of two stages, the data, the licenses and the generation steps, and `reviewed-build-recipes.tar.gz`, which is reviewed separately. The release gets no further top-level paths.
- `console-notice-receipt.json` is the record of the console notices. It creates no release request and no review of the corresponding source as a whole.

If there is no separately reviewed recipe archive yet, leave that option out, and only the grounds of the notices are assembled.
The `sources/build-recipes.tar.gz` that the final candidate needs is not made then.

The given recipe archive must match its SHA-256, and it is read to the end as a normalized USTAR that holds only regular files in order.
This checks the container format. Whether the required build recipes and all corresponding source are there
is confirmed separately, by pinning the real list of files. The output of the notices and test archives are no grounds for deciding whether something may be distributed.

## Generate the notices again from the stored inputs alone

The original working directory is not needed. From a trusted checkout of the product, give the same uncorrected Simulator build and the notice archive.

```bash
python3 -I -B scripts/release/stage-arm64-console-notices.py "$RAW_RUNTIME" \
  --replay "$SCOPED_NOTICE_SOURCES_TAR"
```

It runs no script from the archive; the product's own script compares each input with the included data.
It generates the notices and the evidence archive again, and returns a result only when the evidence archive equals the original byte for byte.
Checking source outside the scope of these notices remains separate.
