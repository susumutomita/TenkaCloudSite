# Making the 64-bit release candidate in main CI

This job only stores a release candidate as a GitHub Actions artifact. It does not publish to GitHub Releases, switch Pages or check the live site. The existing release request and the switch are separate.

## It does not run by default

It is only for a push to the protected `main` whose normal CI succeeded. The job itself does not run by hand, for a pull request or in a fork. It runs only when the repository variable `ARM64_CANDIDATE_MAIN_SHA` equals the Git commit in question. It reads the current SHA of main again before fetching, and again after the verification, right before the upload. If it sees that main has moved, it stores nothing. Asking GitHub's API and storing the artifact are separate operations and cannot be made one atomic step.

Before it can be used, a maintainer sets up and confirms the following separately.

- Create the Environment `keep-it-cold-arm64-candidate` explicitly and restrict it to main. Set an independent reviewer, and allow neither self-approval nor bypassing the protection rules. Do not use an Environment of the same name that was merely created automatically.
- Register the approval JSON, and its SHA-256 settled by the independent review, as `ARM64_CANDIDATE_APPROVAL` and `ARM64_CANDIDATE_APPROVAL_SHA256` in the Environment. Set no fallback values for the organization or the repository. They identify the release; put no credentials, personal data or internal information into them.
- Set the repository variable to the commit only when all materials and the verification of the same candidate are complete. The target is the existing run for the push to main. When you set it later, use the run with the same SHA and ref as the original push. A normal manual run does not replace it. See [how GitHub re-runs workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

The approval JSON does not go into the commit that it pins. This avoids a commit and its SHA-256 depending on each other; the approval happens through another channel after the commit is fixed. Neither the input ZIP nor the output artifact contains the approval JSON. This change creates none of these settings or approvals.

## Required materials and verification of the same candidate

The workflow that fetches the materials, which a maintainer builds and approves separately, is `.github/workflows/arm64-practice-candidate-inputs.yml` on main of the same repository. Its conditions are in the [steps for materials and browser verification](./arm64-practice-bridge.md). Only a successful manual run of the same packager commit is accepted. The Git blob of the approved workflow, the run and attempt, the job, and the origin and bytes of the artifact are all checked. Until this is in place, normal CI cannot go ahead with another source or with materials given by hand.

Complete the materials first, and let the assembling side run `arm64-practice-candidate.py build`. The verifying side unpacks that candidate and, in the same run attempt, on both an x86-64 and an ARM64 Linux host, uses Chromium to check the HTTPS delivery of the same archive, its isolation and one complete play. The guest is Debian ARM64 on both. The original small test ZIP, a check that it merely starts, mock files or a candidate with another SHA are not accepted. The hash of the finished archive is pinned by a separate observation record that is not put into the archive.

In the job that fetches the materials, `Qualify sealed ARM64 candidate`, all of the following steps must have succeeded in the same GitHub-hosted Ubuntu 22.04 ARM environment. The API of the pinned run attempt is compared with the actual runner. In the same run attempt, the separate job `Verify sealed ARM64 candidate on x86-64` must have succeeded too. It runs on `ubuntu-22.04` and makes no artifact. Earlier evidence from ARM64 alone is not used.

- `Verify final packaged archive from scratch`
- `Verify the complete defensive flow against the sealed candidate in hosted Chromium`
- `Retain only the independently reviewed public inputs and final proof`
- `Record exact approved bridge artifact identity`

The ZIP of the material artifact `keep-it-cold-arm64-reviewed-inputs` holds only these regular files.

- `review.json`: the independent source review from the [normal steps for assembling a candidate](./arm64-practice-candidate.md). Only data that can be public.
- `final-candidate-proof.json`: `format: 2`, `scope: sealed-arm64-defensive-proof-only`, the repository name `repository`, the numbers `runId` and `runAttempt`, `jobId` of ARM64, `x64JobId` of x86-64, `x64Runner: ubuntu-22.04`, `workflowGitBlob`, `packagerCommit` and `packagerTree`, `runner: ubuntu-22.04-arm`, `conclusion: success`, `checks` (`actual-routed-https-responses-and-isolation`, `cold-expanded-exact-archive`, `complete-defensive-browser-journey`, in this order), `candidate` equal to `expected` described below, and `releaseReady: false`. It contains no logs, temporary certificates, sessions or credentials.
- Under `inputs/`, only the files that `review.json` lists. No other files, symbolic links or ZIP entries for directories. Temporary files used while fetching the materials are left out.

The fields of the approval JSON are `format: 1`, `scope: reviewed-arm64-main-candidate-only`, `packagerCommit` and `packagerTree`, `baseRecipeReviewSha256`, `finalProofSha256`, `bridge` (the numbers `runId`, `runAttempt`, `jobId`, `x64JobId` and `artifactId`, `workflowGitBlob`, and the `bytes` and `sha256` of the ZIP as recorded by GitHub) and `expected` (the candidate's `bytes`, `sha256` and `manifestSha256`, and `reviewSha256` of the source review). The ID of the candidate artifact does not exist yet, so it is not written here.

CI unpacks the materials into a temporary directory and assembles them again with the existing verifier. The exact Git objects of the original product must also be there locally. If the same archive cannot be reproduced, do not register a new hash; find out why. The output is one file, `keep-it-cold-arm64.tar.gz`, in the artifact `keep-it-cold-arm64-candidate`. Nothing is uploaded when the job is disabled as by default, when inputs are missing or when the verification fails.

## Read-only rehearsal on your machine

```bash
python3 -I -B scripts/release/arm64-practice-producer-test.py
python3 -I -B scripts/release/arm64-practice-producer.py offline \
  "$VERIFIED_INPUT_ZIP" "$FRESH_OUTPUT" \
  --approval "$DETACHED_APPROVAL" --approval-sha256 "$INDEPENDENT_APPROVAL_SHA256"
```

Run it where no GitHub token can be read. The local result cannot replace the CI artifact of the release request.
