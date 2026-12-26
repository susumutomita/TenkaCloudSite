# Keep It Cold ARM64: keeping and comparing the build recipes

What is made here are the **build recipes and their grounds** that accompany the corresponding source.
They are separate from the archive of console notices. These steps fetch nothing from the network and run neither the guest nor a stored workflow.
Verifying this archive alone does not confirm that all corresponding source is there, that it may be redistributed, that it ran in a browser or that it is published.

## Past builds that were checked

The candidate to assemble next is TenkaCloud `2ebc47f73efeb0c64a046bfcd17d2872534838e9` with TenkaCloudSimulator `973896b36a80c047bd3c44669c37824b53f008e0`. The following are records of an earlier build, kept as the grounds of the recipes. They are not used to verify the next candidate.

- TenkaCloud is commit `1991c369af9ebc89fb14da8643f819626fd07c50`, tree `685990091560177c24411081ac77c3ab62d1ec77`.
- TenkaCloudSimulator #915 is commit `3db2a08c04175af48f28bb7baeb2adcd7fea255f`, tree `36eca85acd6bb6237a8ff640a86ae93ba404b8ef`.
- In the [verification on Ubuntu 22.04 ARM64](https://github.com/susumutomita/TenkaCloud/actions/runs/49979936248/job/154058369208), two builds of the same disk, the defensive steps in a browser and the measurement of the signed Debian inputs with the same disk passed. The original text of the workflow and the relevant lines of its log are kept. The verified disk has 112,340,992 B and SHA-256 `1ad01b3ef9d310ad603b8d8e4165c8a798ab98c43b3c3b21e16ea886fffee16e`. The external inputs were measured as 556 items, 848,988,160 B, SHA-256 `930217fb9e4902196fe15de765afcc086873b91cbb6281301832b474b1650e69`. This run stored no output. The numbers in the log are not the output itself.
- `debian-kit/` is the original text of the source kit of that time, commit `d8a6094d516d78b81c71dab8ea68ed96f34aef95`. It has the pinned lock that raises the guest's packages from 151 to 186, the signature check, the steps that take the notices out of the real disk, and the normalization and measurement of the external inputs. The SHA-256 of the lock, the 20 original files, the manifest for keeping them and the separate shell script are compared.
- Unkernel is `8c60aa603a3e57e385b2abc7217702faf9a6cf81`, tree `d2a6cd6cd9a6d4f973ed8273f19203e3da8a8439`. Its original source in the external inputs, `unkernel-8c60aa6.tar.gz`, has 5,211,724 B and SHA-256 `6fdec736fd289f7109cb7d4524703994084873a189afd320bfacd46fad9d76fa`. The build recipes, the 46 ordered Linux patches, 3 LLVM patches, 2 EROFS patches and the original licenses are kept. The one change to `mktree.py` used on Ubuntu 22.04, from GNU to PAX format, is also tied to the workflow and the original file of that time, with its own diff and hash.
- [Unkernel's own release run](https://github.com/pithings/unkernel/actions/runs/48691580366/job/149668125905) is separate. These are kept apart: the package of Clang 22.1.8 and its LLVM commit `ca7933e47d3a3451d81e72ac174dcb5aa28b59d1`, the key of the restored toolchain, and the identifier of the patched LLD that the kernel's banner reported, `7e959b5dadcfdde3162f33655eb8ee05d0817873`. That run restored the linker from a cache. The linker binary in that cache and the Git tree after the patches have not been obtained. They are not treated as checked, and LLVM is not treated as distributed in the guest. The original licenses of LLVM, LLD and libunwind are included separately.

## How to read the stored material

From the relative paths in `historical.lock.json` you can follow where each original came from, the commit or public log behind it, and its size and SHA-256. For files taken from Git, the Git blob ID is checked too. The observation JSON in `qualification/` holds excerpts of the original log and records of their origin. It is neither a signed build attestation nor a downloaded output.

To collect the corresponding source, prepare the same commits and trees in read-only CI and use the build settings of the Jammy workflow and the pinned inputs of `debian-kit/`.
Generate the notices and the package table from the real disk, record the versions of Go, Node and the rest and the built binaries, and then measure the external source with the same disk and payload that were verified in the browser. Do not add the workflow kept here to a working branch, run it again or use it for a release. It is kept so that the history and the settings of the verification can be checked.

## Verify in a temporary directory

Prepare the material at the paths written in `historical.lock.json`. The output goes into a new working directory. Existing archives are not overwritten.

```bash
python3 -I -B scripts/release/stage-arm64-base-recipes.py stage-evidence \
  "$HISTORICAL_MATERIALS" "$SCRATCH"
python3 -I -B scripts/release/stage-arm64-base-recipes.py verify \
  "$SCRATCH/build-recipes-evidence-only.tar.gz" "$EXPECTED_ARCHIVE_SHA256"
```

This makes only `build-recipes-evidence-only.tar.gz`. Do not rename it to `reviewed-build-recipes.tar.gz` to use it as such.
The original source, patches and licenses are not changed. All modes in the archive are set to `0644` for regular files; for the Unkernel files that need their original mode, the lock records the mode in Git. To rebuild, check out the original Git tree instead of guessing execute permissions from the archive.

## Conditions for making the recipe archive of a new candidate

Take the following files from the same run as the real new candidate. Test inputs or past measurements whose files were not stored do not replace them.

- `guest/before-dpkg.tsv`, `guest/after-dpkg.tsv`, `guest/dpkg-notice-map.json`, `guest/qa-disk.json`: the originals taken from the native build and the real disk. They confirm which source belongs to which package, the hashes of the notices, and that the disks of the two builds are the same.
- `runtime/arm64-assets.json`, `proof/runtime-inputs.json`, `proof/source-only-review.json`: compared with each other for the payload of schema 2, the same disk, the commit of the same Go binary, and the hashes of the external input measurement and the notices.
- `proof/same-runtime-qualification.json` and `proof/qualifying-workflow.yml`: the origin and success of the new verification run, the Git blob of the workflow, the commits and trees of the product and the Simulator, and the hashes of the disk, the payload and the source measurement. In the former, `kind` is `same-runtime-defensive-qualification-observation`, `repository` is `susumutomita/TenkaCloud`, `runner` is `ubuntu-22.04-arm` and `conclusion` is `success`. `run` and `job` are numbers; `workflowCommit` and `workflowGitBlob` have 40 digits. `target` equals the 4 fields of the independent review for the product and the Simulator that were really built, `diskSha256` is the value of the disk record, `runtimePayloadManifest` and `sourceMeasurement` are the `bytes` and `sha256` of the originals in question, and `releaseReady` is `false`.
- `proof/product-runtime-graph.json`: the result of comparing, with the command below, the product that was really compiled and the checkout that runs the packaging tool, each pinned separately.
- `proof/toolchain-versions.json`: `runner` and `qualification` (`run` and `job`), and `versions` measured in the same verification (the version strings of `go`, `node`, `npm`, `python`, `gpgv`, `zig` and `mkfs.erofs`).

When the individual recipe inputs have been reviewed, settle a review with `format: 2`, `scope: arm64-recipe-inputs-only`, `profile: debian-awscli-2.23.6-1-arm64`, `target` (`productCommit`, `productTree`, `packagerCommit`, `packagerTree`, `simulatorCommit`, `simulatorTree`) and `files` (from the relative paths above to `bytes` and `sha256`), and pass its SHA-256 obtained through another channel. This helper creates neither a review nor an approval.

The commit and tree of the product are the Git tree that was really built and verified. The commit and tree of the packager are the unchanged checkout that runs the packaging tool. `vcs.revision` in the native binaries and `target` of the verification run point to the product (and the Simulator) that were really built, not to the packager. Do not add to the verification record that it was rebuilt with a new packager.

Put the exact Git objects of both into the packager checkout, and then run the following. This command is read-only and does not fetch missing objects from the network.

```bash
python3 -I -B scripts/release/stage-arm64-base-recipes.py record-product-graph \
  "$PRODUCT_ORIGIN_COMMIT" "$PRODUCT_ORIGIN_TREE" "$SIMULATOR_COMMIT" "$SIMULATOR_TREE" \
  "$PACKAGER_COMMIT" "$PACKAGER_TREE" > "$ACTUAL_CANDIDATE_MATERIALS/proof/product-runtime-graph.json"
```

It does not take the difference from a common ancestor of the two commits. It directly compares, at each commit, the source of the exercise, the functions of Pages, and the files that generate the routes, the styles and the headers of the release. It also ties the 24 browser files that come from the product, and the 3 payloads in source form, to the sizes and SHA-256 values of the original Git blobs. Generated settings, the SDK, dependencies and the corrected notices are pinned separately and verified in the final release environment.

```bash
python3 -I -B scripts/release/stage-arm64-base-recipes.py stage-reviewed \
  "$SCRATCH/build-recipes-evidence-only.tar.gz" "$EXPECTED_ARCHIVE_SHA256" \
  "$ACTUAL_CANDIDATE_MATERIALS" "$INDEPENDENT_RECIPE_REVIEW" "$EXPECTED_REVIEW_SHA256" "$SCRATCH"
```

`reviewed-build-recipes.tar.gz` is made only when the recipes match, and even then with `releaseReady: false`.
The full source of Unicode 13, how the final toolchain and SDK relate to the generated files, the remaining corresponding source, the redistribution terms, and a complete play in the preview and on the live site are needed separately.
