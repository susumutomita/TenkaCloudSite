# Switching the refrigerator exercise on Pages to ARM64

Unless `scripts/landing/keep-it-cold-arm64-pin.json` exists, Pages serves the 32-bit edition as before.
The existing download address, size and hash do not change, and the ARM64 archive is not downloaded.
Environment variables in the dashboard alone do not switch it.

## Check it in a preview

1. On the release side, finish the browser verification of the final candidate and the check of its corresponding source. Confirm that the approved file is published as an immutable GitHub Release, and that a download without credentials gives content with the same SHA-256.
2. Add `keep-it-cold-arm64-pin.json` in a pull request separate from the release request. Its keys are `format` (the number 1), `bytes`, `sha256` and `manifestSha256`. The last three hold only the values of the approved release. No URL or branch name is needed.
3. Make a preview of the same Cloudflare Pages project with the normal build command. It compares the release and its manifest, and then places the 32-bit and the ARM64 editions. Measure the size and the time, and confirm that it stays within the limit of 25 MiB per file and the limits for the whole site with both editions. [Limits of Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/)
4. In a real browser, check in the preview that the terminal starts and accepts input, and check the console, the recovery judgement, clearing the exercise and another attempt. Download the corresponding source, join it and compare it. Confirm that the 32-bit edition starts too. Do not put it on the live site before the preview succeeds.

The archive is downloaded only from the tag `keep-it-cold-arm64-<sha256>` of the pinned repository, as
`keep-it-cold-arm64-inputs-<sha256>.tar.gz`. Only HTTPS is used, and
the download is cut off when it exceeds the given size. If the size, the SHA-256 of the archive, the SHA-256 of the manifest
or the check of a file fails, the build stops. It does not fall back to another ARM64 candidate.

## Live site and rollback

Put the pin that passed in the preview on the live site without changing it, and confirm the first start and the result on the real public URL.
If there is a problem, revert only the commit that added the pin and let the site build again.
A rollback does not change or delete the files of the 32-bit edition or the assets on GitHub Releases.

To check it locally, run `python3 -I -B scripts/landing/test_arm64_pages_pin.py`.
The test uses a small substitute release and does not connect to GitHub, Cloudflare or the live site.
