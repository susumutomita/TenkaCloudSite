# Playing the 64-bit release file to the end in GitHub Actions

This workflow checks the same archive as the candidate, before publication, and operates it to the end with a local Pages and Chromium. It does not connect to the live Pages, GitHub Releases or AWS. Its success does not mean that the live site was switched.

## Use only materials that can be public

This repository is public. Any reader of the repository who is signed in [can download Actions artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts). The approval of an Environment restricts running, and does not replace private storage. The only files that may leave through these steps are **files anyone may see, whose origin and redistribution terms were confirmed independently**. They contain no credentials, sessions, real data, internal materials, browser recordings or test certificates. If a private input becomes necessary, do not use these steps; design another protected storage and handover.

What exists now is the record of the runtime and the disk that matched in the [measurement on real ARM64](https://github.com/susumutomita/TenkaCloud/actions/runs/51733925079/job/159929069289), the measurement of the external inputs, and the part of the remaining source whose download was confirmed. These records alone do not approve redistributing the complete corresponding source. No material artifact is made until the remaining source, the related notices, the steps for reproducing it and an exact record of the toolchain are complete and independently reviewed. The small metadata artifacts of the past cannot be used.

## Assemble and play in separate environments

1. Use the same combination of Python, zlib and Node on Ubuntu 24.04 as the normal main CI, and make the archive once from the reviewed files, following [Preparing a candidate](./arm64-practice-candidate.md). The npm lock for the browser verification pins the SHA-512 of Playwright 1.62.0, Wrangler 4.173.1 and every package below them. The lock and the digests of the Chromium trees for both hosts are also approved through another channel before the verification. Never resolve a version range and take the result as the approved value.
2. In the same run attempt, unpack the same sealed archive on Ubuntu 22.04 x86-64 and on Ubuntu 22.04 ARM64. After checking the host's CPU and the environment of Chromium, confirm in each guest that `uname -m` is `aarch64` and that Debian's architecture is `arm64`. The AWS CLI is `/usr/bin/aws` from the guest's Debian package. The reading side does not need to compress the file again, even with another version of zlib or another environment. Check the SHA-256 of the archive, the release manifest, the corresponding source, the SHA-256 of the whole disk, and the Git objects of the packager and the build.
3. Prepare the existing pinned 32-bit edition in the same way, with the normal steps of Pages. The normal Pages build script is not changed. Before running, confirm that the download used only for this verification has the same pinned URL, SHA-256, size, unpacking and console steps as the normal one. Then place the unpacked 64-bit edition with the same `stageKeepItColdProduction` as on the live site. Do not use another game screen for the candidate or replaced Functions.
4. Run `wrangler pages dev`, the real Pages Function and a local HTTPS entrance for the test in a network namespace that has only loopback. Chromium runs as a normal user with its sandbox, not as an administrator. Check the isolation headers returned over HTTPS, the selected release path, the hash of the real JS, and a 206 response that crosses a boundary between disk parts. Then recover on the normal screen, and confirm that a partial fix does not clear the exercise, and that the clear message, reading the settings back and the reset for another attempt work. After clearing, also use the participant's AWS CLI, without extra options, to change the S3 public access block, the state of an IAM key and the code of a Lambda function, and confirm that the changes were saved. A mere start, past QA or another archive does not replace this.
5. The x86-64 job passes only the identification of its result to the next job and makes no artifact. The ARM64 job confirms that x86-64 succeeded with the same run attempt, approval and archive. Only when both are complete are the originally reviewed files taken out and passed to the [candidate job in main CI](./arm64-practice-producer.md). The npm lock for the verification, the unpacked Pages, the browser's temporary files and the archive itself do not go into this artifact.

## What a maintainer prepares explicitly

The workflow that makes the materials, the approval and the settings below are not part of this change. It does not claim that they were run.

- `.github/workflows/arm64-practice-materials.yml` at the same packager commit on the protected main. It is a separately reviewed workflow, started by hand, that checks all materials on Ubuntu 24.04 and runs the [assembly](#assemble-it-locally) with read access only. In the job `Assemble reviewed public materials` it has a single upload step, `Retain the approved public sealed materials`, which leaves `keep-it-cold-arm64-sealed-materials`. It uploads only the 3 files listed below.
- The Environment `keep-it-cold-arm64-public-material-bridge`, restricted to main, with an independent reviewer. Neither self-approval nor bypassing the protection rules is allowed. An Environment of the same name does not count as set up merely because it exists.
- In the Environment, the JSON approved beforehand and its SHA-256, as `ARM64_CANDIDATE_INPUTS_APPROVAL` and `ARM64_CANDIDATE_INPUTS_APPROVAL_SHA256`. Record only hashes, sizes and run IDs that can be public. Do not replace the approval with a value calculated afterwards from the same file.
- Only when the materials are complete, the repository variable `ARM64_CANDIDATE_INPUTS_MAIN_SHA` with the commit SHA of the same main. It does not run when the variable is empty, old or of another branch. If main changes during the run, the check right before the upload stops it. The origin that GitHub publishes is limited to the run. It does not replace a signature of the artifact for each job.
- Turn it on after `gh actions-lock --verify --no-interactive` has passed in the normal CI. Documents and local contract tests do not verify hosted Actions, a real browser, the public domain or the setting for immutable releases.

In the JSON, `format` is `1`, `scope` is `sealed-arm64-public-materials-only` and `redistribution` is `independently-reviewed-public-actions-artifacts`. Give `packagerCommit` and `packagerTree`, `baseRecipeReviewSha256`, `toolsLockSha256`, `chromiumTreeSha256` for ARM64 and `chromiumX64TreeSha256` for x86-64. Each Chromium tree is measured and approved separately. `expected` holds `bytes`, `sha256`, `manifestSha256` and `reviewSha256` of the existing candidate receipt. `material` holds `runId`, `runAttempt`, `jobId` and `artifactId` as issued by GitHub, `workflowGitBlob` of the workflow that made the materials, and `bytes` and `sha256` of the ZIP that Actions stored. The approval JSON is not contained in the Git commit or the artifact that it pins. It is stored read-only, away from the browser, and each later step compares it with the pinned SHA-256 of the protected Environment. The protected approval value is never calculated again from the file itself.

The ZIP with the materials holds only 3 items: `keep-it-cold-arm64.tar.gz`, `review.json` and `browser-package-lock.json`. They come from a successful run and artifact of the same repository, given explicitly. There is no input for a file URL, no forwarding of credentials to an arbitrary URL and no fallback to other materials. The repository token is used only for reading the API and is not passed to the host of a signed asset URL.

Right before the upload, all output under review is counted again, and the hashes of all files and the final proof are verified again. The only upload of this workflow is `keep-it-cold-arm64-reviewed-inputs`. The output of the upload action is compared with the artifact ID, digest and size of the same run, and recorded in the job summary together with the hash of the final proof that goes into the archive. Only the ID and the hashes are published, so no certificates, logs or download URLs appear. Review that record and the exact successful attempt independently, and pin them in the approval for the next main CI. The stored artifact expires after 7 days. If the recording fails, it cannot be used for the approval of the next CI, but nothing automatically deletes the public bytes that were already stored.

## Assemble it locally

Run it without any token for GitHub, Cloudflare or AWS, with all reviewed inputs and the exact Git objects of the build and the packager. Without the same complete inputs, this command does not succeed.

```bash
python3 -I -B scripts/release/arm64-practice-bridge.py seal \
  "$INPUTS" "$REVIEW" "$INDEPENDENT_REVIEW_SHA256" \
  "$BROWSER_NPM_LOCK" "$INDEPENDENT_TOOLS_LOCK_SHA256" "$FRESH_SEALED_MATERIALS"
```

This command only makes 3 files locally. The CLI alone cannot approve the right to publish or how the live site works. The candidate tree of Chromium, the directory `chromium_headless_shell-NNNN` that the pinned Playwright installed on Jammy ARM64, can be measured with the following commands. The SHA-256 is calculated over a JSON that records, in a fixed order, the relative path, size and SHA-256 of every regular file in the tree.

```bash
python3 -I -B scripts/release/arm64-practice-bridge.py browser-tree "$CHROMIUM_DIRECTORY"
python3 -I -B scripts/release/arm64-practice-bridge-test.py
node --test scripts/release/arm64-practice-bridge/contract.test.mjs
```

The data used by the local tests are small examples for the checks. They are neither a real release candidate nor evidence that the advanced exercise was played to the end.

The evidence keeps both job IDs, the same run attempt and the same SHA-256 of the archive. Earlier results of ARM64 alone, or an x86-64 job that succeeded in another run attempt, do not replace them. Even if only one of them fails, run the verification again from the first job, so that both results belong to one run attempt.
