# Rebuilding the materials of the 64-bit advanced exercise after an independent review

This stage rebuilds the same source and release files and passes them to the later browser verification. It does not make a published edition, approve licenses or the corresponding source, or check play on the live site.

Any reader of the repository who is signed in to GitHub can download the Actions artifacts of a public repository. The approval of an Environment restricts running; it is not private storage. Handle only files whose terms for leaving the project were confirmed independently. Do not put credentials, logs, sessions, internal documents, records of real users or test certificates here. [How GitHub describes downloading artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)

## What comes from where

| Material | Origin and state, each confirmed |
| --- | --- |
| Main source of TenkaCloud | [2ebc47f73efeb0c64a046bfcd17d2872534838e9](https://github.com/susumutomita/TenkaCloud/tree/2ebc47f73efeb0c64a046bfcd17d2872534838e9), tree `2d58a0a27dee876a40ca37424bb0094bf8353087`. With the pinned `git archive` and `gzip -n -6`: 40,869,954 B, SHA-256 `782fc5e3cfba2efc0fea71fe9219cbd9f312a228945da510504adb9b941bd692`. |
| Main source of the Simulator | [973896b36a80c047bd3c44669c37824b53f008e0](https://github.com/susumutomita/TenkaCloudSimulator/tree/973896b36a80c047bd3c44669c37824b53f008e0), tree `4c5b8ec46574e9ca0ba3a04e5034c84f536d65b6`. In the same way: 34,854,460 B, SHA-256 `79d5261b2bda57d28b5d3123f6e7280889e5d7262a179348a2cc83c620a73806`. The pinned values of both were confirmed in the [job for the main source and the public inputs](https://github.com/susumutomita/TenkaCloud/actions/runs/51738287871/job/159942995086). |
| 556 external inputs | `external-inputs.tar`, assembled in the same [measurement on real hardware](https://github.com/susumutomita/TenkaCloud/actions/runs/51733925079/job/159929069289). 849,029,120 B, SHA-256 `035bee14a4e327abd40c71009b0e178495184b9955fb6ea10e202239df8bf09f`. The steps are the [reviewed kit for collecting the Debian source](https://github.com/susumutomita/TenkaCloud/tree/d8a6094d516d78b81c71dab8ea68ed96f34aef95/scripts/release/arm64-debian-source-verification), adapted to the current version by [`arm64-practice-qualification/`](./arm64-practice-qualification/README.md). They compare Debian's signed lists and the exact Unkernel and related inputs. The measured archive was not stored. |
| Runtime and disk | The Debian ARM64 disk, built twice with the same result in the same measurement, has 112,340,992 B and SHA-256 `1ad01b3ef9d310ad603b8d8e4165c8a798ab98c43b3c3b21e16ea886fffee16e`. The payload of 7 files, the SDK, the console, the notices and every part of the split disk are needed. The measurement leaves only sizes and SHA-256 values; the files were not stored. |
| Build recipes and records of the guest | `build-recipes.tar.gz`, `guest-dpkg.tsv` and `README.md`, generated with the records of the exact candidate by the [existing steps for the independent review](./arm64-base-recipes/README.md). They include the source data and the steps from which the console notices were generated. Past evidence under a new file name is refused. |
| Remaining corresponding source | The 352 public inputs fetched again in the [job for the main source and the public inputs](https://github.com/susumutomita/TenkaCloud/actions/runs/51738287871/job/159942995086) have 136,039,398 B in total. They came from the official npm registry, Go's official download site and module proxy, SQLite's official download site, Rust's official download site and crates.io, Debian's snapshot, and pinned Git revisions of the Unicode Consortium, WASI and the console's upstream. 352 is a lower bound, and does not confirm that all corresponding source is there. |
| Browser tools for the verification | A separately reviewed npm lock, which the later [browser verification](./arm64-practice-bridge.md) requires. Tool names and versions alone are refused. The final Chromium tree is approved and run separately too. |

The list of the 352 is `arm64-practice-materials-inputs/remaining-public-inputs.lock.json.orig`. Its Git blob is `cb75c29084fcf90da8f53ab020d8cc1e29b741e4` and its SHA-256 `cc62cb132a8e2e2911faa5c80b8f851b468d673a7077e72349c4b093677de7bb`. The extension `.orig` keeps a formatter from changing the original bytes.

`unkernel/` and `debian/` are the source of the Rust code linked statically into the distributed binaries. It is easy to miss when looking only at the binaries, so it was confirmed as follows.

| Binary | What it contains | How it was confirmed |
| --- | --- | --- |
| `kwvk-naga.wasm` | The standard library of Rust 1.100.1 | Built again from the pinned Unkernel source; equal byte for byte |
| `xwayland-satellite` | The standard library of Rust 1.99.1, and the crates in Fedora's source package | The source paths left in the binary were compared with the upstream `Cargo.lock` and the crates of the standard library |
| `sqv` | The standard library of Rust 1.85.0, and the source in Debian's `Built-Using` and `Static-Built-Using` | The declarations in the signed index were compared with the paths left in the binary |
| `python3-bcrypt` | The standard library of Rust 1.85.0, the source in the same declarations, and 13 sources that are not declared | The declarations name only direct dependencies, so the rest came from the runtime dependencies of `cargo tree` and the paths left in the binary |

Debian's original archive of `rustc` has 83,014,324 B and is not included, because nothing in it but the standard library ends up in the binaries. The official `rust-src` 1.85.0 and the 12 crates that the standard library uses are included instead. Whether this is enough is decided in the independent review of `debian-guest`.
Confirm this table again when you update the guest's packages or Unkernel.

If one of the following paths changes, the pinned product commit and the packager no longer agree, and the 64-bit edition cannot be assembled. After changing one, pin the product commit again and measure. The paths are in `GRAPH_OBJECTS` of `stage-arm64-base-recipes.py` and include `examples/keep-it-cold` and `functions`.

`remaining-sources.tar.gz` starts with `SOURCE-INVENTORY.json`, followed by the independently reviewed `CLOSURE-REVIEW.json`. The list needs `format: 1`, `scope: independently-reviewed-public-remaining-sources`, the `target` (commits and trees of the product and the Simulator) and `members` for each relative path (`bytes` and `sha256`). After that come the files of the list, as a USTAR in sorted order. The known 352 are included with the same names, sizes and SHA-256 values. An earlier archive of evidence cannot be used merely by renaming it or fetching it again. This repository generates neither a new list nor an approval automatically.

Besides the 352 that exist now, the check of the corresponding source covers these items.

- The origin of the compiler and the linker of the Unkernel SDK, and the source of the distributed WebAssembly.
- The editable source data of the console, the generated files, and the notices of derived data.
- The libc and generated headers used by the Python for recovery and by WASI, with the build recipes and notices.
- The dependencies linked into Go and SQLite, and the steps that reproduce the real native binaries and the WebAssembly.
- How the binaries in the Debian guest relate to the signed source, and the notices included with them.

`CLOSURE-REVIEW.json` has `format: 1`, `scope: independent-arm64-profile-source-closure`, the `profile` and `target`, `baseRecipeReviewSha256`, and `slots` for the items above. Each item records `runtimeSubjects`, the files really distributed; `existingPacks`, the existing source archives; `remainingMembers`, the added source; and `evidence`, stored under `closure-evidence/`. The reviewer who confirmed the origin and the redistribution terms writes the decision, its grounds and the source that was checked into `findings` of each item. A file added to the 352 belongs to at least one item. The code compares the pinned values of the independent review, the bytes of the files, the references to the source and the record of the decision. The code itself does not decide on redistribution terms.

The Python for recovery and the SQLite of Go in the Simulator are separate inputs. The Python uses CPython 3.12.16, SQLite 3.54.1 and WASI SDK 34.0. The Go side uses `github.com/ncruces/go-sqlite3@v0.30.0`, SQLite 3.51.0 and WASI SDK 27.0. Both use WASI, but neither can serve as the origin of the other's libc or SDK.

In `recovery-wasi`, `cpythonWasiSources` records the `identity` of the Python and `externalMembers` of the external source. Not only the hash of the whole external archive but the 6 files in question are compared, without taking them out. In `native-go-sqlite`, `ncrucesWasiSources` records the `identity` of the Go side and `remainingMembers` of the remaining source. Each decision refers to concrete materials of its own side. If the Python needs further source data, it goes into `wasi/python/`; `wasi/source/` of the Go side does not replace it.

There is no real review record in this format yet. Past records under a new name do not replace it. Until the documents to review are complete, this stage has not been run either.

## Who approves what

It takes only raw data that can be public, from a separately approved ARM64 job that verified the materials on the protected main. The job that provides the materials is tied to a fixed run, attempt, commit and workflow file of the same repository. The artifact ID, size and SHA-256 recorded by GitHub must match too. The small records of the past that can be fetched now are not used in place of the materials.

The input artifact is `keep-it-cold-arm64-qualified-public-raw`, and the name of the upload step is `Retain only approved public raw materials`. The ZIP holds only `review.json`, `browser-package-lock.json` and, under `inputs/`, the files that match the review. The 2 main sources are not received; this job makes them again from the pinned Git trees. After that it only reproduces the layout of the candidate and does not rewrite it.

This job itself does not run by default. A maintainer prepares the Environment `keep-it-cold-arm64-public-materializer`, restricted to the protected main and an independent reviewer, with neither self-approval nor a bypass. Before starting it by hand, register the approval JSON, and its pinned value settled through another channel, as `ARM64_MATERIALS_APPROVAL` and `ARM64_MATERIALS_APPROVAL_SHA256` in the Environment, and set `ARM64_MATERIALS_MAIN_SHA` to the approved commit. This change neither sets nor runs anything.

The approval JSON needs these fields.

- `format: 1`, `scope: assemble-reviewed-arm64-public-materials`, `redistribution: independently-reviewed-public-actions-artifacts`.
- `packagerCommit`, `packagerTree`, `baseRecipeReviewSha256`, `remainingInventorySha256`, `closureReviewSha256`, `toolsLockSha256`.
- `expected`: the candidate's `bytes`, `sha256`, `manifestSha256` and `reviewSha256`.
- `transport`: `runId`, `runAttempt`, `jobId`, `jobName`, `artifactId`, `workflowPath`, `workflowGitBlob`, `headSha`, and the `bytes` and `sha256` of the stored ZIP. A URL cannot replace the source.

The approved values of the independent review are not contained in the commit that they pin. The candidate is verified twice with the same tools as the normal candidate on Ubuntu 24.04. If the hash of a source tree, the release file or the manifest differs, it is not stored as approved. The only output artifact is `keep-it-cold-arm64-sealed-materials`, with 3 files: `keep-it-cold-arm64.tar.gz`, `review.json` and `browser-package-lock.json`. The later verification in a real browser on Jammy uses the candidate as it is, without compressing it again.

## Why it cannot run now

The complete files of one candidate have not been stored: the exact Jammy runtime and disk, all corresponding source, and the build recipes tied to a clean packager. The 352 alone also do not settle the material of Unkernel's changed linker, the source of what WASI and the console generate, or the redistribution terms of each material. This job cannot run before the review, the complete list of further source, the lock of the browser tools and the artifact with the raw data that can be public are there.

## Optional local checks

The contract tests, and the check of the download lock below, fetch no materials from outside.

```bash
python3 -I -B scripts/release/arm64-practice-materials-test.py
python3 -I -B scripts/release/arm64-practice-materials-inputs/acquire-materials.py --check-lock
```

When the necessary materials are complete, this command rebuilds them locally.

```bash
python3 -I -B scripts/release/arm64-practice-materials.py offline \
  "$REVIEWED_RAW_DIRECTORY" "$PINNED_SIMULATOR_CHECKOUT" "$FRESH_OUTPUT" \
  "$DETACHED_APPROVAL" "$APPROVAL_SHA256"
```

This command takes no GitHub token. Put the materials and the output into separate directories on the same file system. Missing inputs are not filled in; they count as a failure. For the first assembly of a new candidate, use the existing [candidate steps](./arm64-practice-candidate.md) and have the real result reviewed independently. This command is for reproducing that approved candidate.
