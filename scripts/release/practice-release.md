# Releasing the advanced exercise of Keep It Cold

First put the new release file on GitHub Releases, then switch the file that Cloudflare Pages refers to.
Release and switch are separate pull requests, so that Pages never builds while the file does not exist.

## 1. Build the archive in GitHub Actions

`practice-release-request.example.json` is an empty template. Copy it to `practice-release-request.json`, fill in the values and open a pull request.
In `base`, give the repository, tag suffix, size and SHA-256 of the published archive that `scripts/landing/stamp-pages-assets.sh` selects.
In `simulator`, give the commit to release, the SHA-256 of its corresponding source, and the size and SHA-256 of the unpacked Linux 386 executable.
The new values are applied to a working copy of the source, only during the build. This pull request does not change the values or URLs that Pages reads now.
If the Simulator stays the same, the matching binary and its corresponding source are taken over from the base release. If it changes, it is rebuilt from the pinned commit with Go 1.26.3 and compared. A different binary is not accepted.

When the pull request has `expected` set to `null`, a CI job without write access assembles the archive.
It reuses only the officially released VM and its corresponding source; the exercise code and the guest tools are built from the source in the pull request.
CI fails at this point, so that an unsettled request cannot be merged.
Copy `bytes` and `sha256` from the CI summary into `expected`, and let CI check the pull request again.
If you also run the same browser check as the game before merging, make sure that the file you use matches this result.

After the request is merged and all of the normal CI has passed, the release job reproduces the same archive and compares it.
The release job runs only for a push to `main` in the same repository and uses that job's `GITHUB_TOKEN`. No personal token is needed.
If a new push replaces a waiting CI run, the next run finds the same request and continues the release with the commit that settled the request.
On a normal push, a read-only job checks only the public metadata and a HEAD response. If the file is already published, no job with write access starts and the archive is not downloaded.
The release job starts only when it is certain that the file is not published. Authentication errors, rate limits and temporary failures do not count as "not published".
A request cannot be replaced by the next one until it has been published.
The latest release on GitHub is not changed. Running again with the same tag and the same bytes writes nothing. Different content or an extra attachment stops the job.
At the end, the release job downloads the file again from its public URL without signing in, and checks its size and SHA-256.

## 2. Switch the release file that Pages reads

When the release job has succeeded, open another pull request. Set the URL, size and SHA-256 in `scripts/landing/stamp-pages-assets.sh`, and the file name of the Simulator's corresponding source taken from the archive, to the new release.
In the same pull request, set `shared-practice.mjs`, `bundle-console.sh`, `build/package-recovery-runtime.py` and `build/release-source-inventory.md` to the Simulator of the request.
CI on the pull request passes only after it has run the Pages import script itself. If a release request and the switch of Pages are in the same pull request, CI stops it.
In the preview, confirm that the advanced exercise starts, and that you can read the logs and then recover. Confirm it on the public site too after merging.

Archives up to December 2026 are on TenkaCloud's releases and were not moved. New archives become releases of this repository.

Adding the workflow alone creates no release. You do not need to attach the example file to an existing release, or to delete existing Pages settings.
