# Assembling an ARM64 release candidate of the advanced exercise

This process only makes a release candidate. Publishing, switching Pages and checking it in a browser are not included.
Use the [candidate job in main CI](./arm64-practice-producer.md) only when the materials approved through another channel and the verification of the same archive are both complete.
Collecting the external inputs alone does not provide all the source that is needed. While the origin or the redistribution terms of a dependency are unknown, do not treat the review as finished.

## Inputs

Prepare, read-only, a candidate whose build and corresponding source have been checked.

- `runtime/` and `disk/` follow the release layout of `stage-arm64-pages-release.mjs`: the payload that was really verified, and its disk split into parts. The 7 files of schema 2 for the Debian CLI, with their notices, are required. A candidate of schema 1, or with the old installer, is refused.
- `sources/external-inputs.tar` is the USTAR archive verified while collecting the external inputs. It starts with `pins/profile.json`, followed by the pinned list of Debian CLI packages. The Simulator's commit and tree must match the review. Older archives made for the installer that AWS distributes are not used.
- `sources/TenkaCloud.tar.gz` and `sources/TenkaCloudSimulator.tar.gz` hold the source of the revisions that were really built.
- `sources/guest-dpkg.tsv` lists the packages installed in the final guest.
- `sources/build-recipes.tar.gz` holds the changes made for the build, the toolchain, the settings, the scripts for reproducing it and the license records. `sources/README.md` describes how to rebuild.
- The console notices have [their own steps](./arm64-console-notices.md). Collect the external source with the uncorrected notices, and put the corrected ones only into the release candidate. The original text and the generation steps go into the existing `build-recipes.tar.gz`. The archive format is checked by machine; whether every necessary file is there is a separate review.
- If corresponding source remains, put it into `sources/remaining-sources.tar.gz`. It cannot stand in for an unknown dependency or for missing source.

`review.json`, reviewed separately, is also part of the release, so it may contain only information that can be public.

- `format`: the number `3`
- `scope`: `complete-arm64-corresponding-sources`
- `profile`: `debian-awscli-2.23.6-1-arm64`
- `baseRecipeReviewSha256`: the SHA-256 of the [independent review of the build recipes](./arm64-base-recipes/README.md). An archive that only keeps past evidence is refused, even under another name.
- `productCommit`, `productTree`, `simulatorCommit`, `simulatorTree`: the 40-digit SHAs of the commits and trees of the product and the Simulator that were really built and verified.
- `packagerCommit`, `packagerTree`: the commit and tree of an unchanged checkout used to assemble this archive. The candidate artifact in GitHub Actions belongs to this packager commit. Do not replace the commit of the native binaries with it.
- `files`: a map from each relative path, directories above included, to its size `bytes` and its lower-case `sha256`. Each `runtime/` and `disk/` row lists the archives with its source in the array `sources`. The names are file names without `sources/`. The build recipes apply to everything.

Inputs that are not listed are not taken in. The hashes confirm that they are the independently reviewed ones.
The verification compares the external inputs in the recipe archive, the final DPKG table, the Debian notices and the payload with the candidate. After unpacking it again, it reads the disk parts in order and checks that they have the same SHA-256 as the disk of the verification run.
Assembly alone cannot decide whether the result is reproducible, whether the corresponding source is complete or whether it may be redistributed.

## Run it in read-only CI on Linux

Pin the same versions of Python 3.12, zlib and Node.js 24, and check out the verified commit and tree of the product.
`REVIEW_SHA256` is the value of the review settled separately, before the inputs are fetched. Do not calculate it from the files you have just fetched.

```bash
set -eu
python3 -I -B scripts/release/arm64-practice-candidate-test.py
python3 -I -B scripts/release/arm64-practice-candidate.py build \
  "$INPUTS" "$REVIEW" "$REVIEW_SHA256" "$RUNNER_TEMP/candidate" \
  > "$RUNNER_TEMP/candidate-receipt.json"
```

The read-only CI needs an unchanged packager checkout, separate from the output directory, and the exact Git objects of the build.
After making the release archive, it discards the temporary working tree and runs the real unpacking and file checks of Pages again.
It also checks the review of the corresponding source unpacked again. Only when these checks pass does it write `keep-it-cold-arm64.tar.gz` to the output.
The corresponding source is split directly into parts of 20 MiB. Besides the inputs, there must be room for the working tree and the release archive at the same time.

When the browser check of the final candidate has passed too, `ci.yml`, running for a push to `main` in the same repository,
puts only this file into the Actions artifact `keep-it-cold-arm64-candidate`.
`expected` on the standard output is the value for the release request. Check the size, digest and ID of the ZIP issued by Actions separately.
The jobs that fetch and upload the candidate are not part of this assembly.
