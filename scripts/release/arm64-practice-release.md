# Releasing the ARM64 edition of the advanced exercise

The 32-bit edition keeps its existing steps. For the 64-bit edition, three things are separate: making a release candidate, distributing it through GitHub Releases, and starting to use it in Pages. This change does not switch what is published.

1. Follow the [steps for assembling a candidate](./arm64-practice-candidate.md). Check it in a real browser and check the corresponding source before uploading.
2. Take the Actions artifact `keep-it-cold-arm64-candidate` from this repository's `ci.yml`, from a run for a push to `main` that ended successfully. The ZIP holds only `keep-it-cold-arm64.tar.gz`. The job that uploads it under this name is not part of this release process.
3. Copy `arm64-practice-release-request.example.json` to `arm64-practice-release-request.json`. Record the run ID, commit, artifact ID, and the size and SHA-256 of the ZIP, and use the `expected` value from the assembly. Make this a separate pull request. The ZIP values must also match GitHub's artifact metadata. Do not fill them with test files or values of the 32-bit edition.
4. The pull request compares the real ZIP, the release archive, the file list and the review of the corresponding source, read-only. It runs no code from the archive. Only a push to `main` whose required CI has all passed can publish, with the settled request. The public tag and asset name use the SHA-256 of the whole tar.gz. Attachments are never overwritten, and the latest release is not changed.
5. Confirm that the published result is immutable, download it from the public URL without credentials, and compare the hash. Then switch Pages in another pull request. Do not mix a new release request into the pull request that switches.

Before the release step changes anything, it must be able to confirm that immutable releases are turned on in the repository's GitHub settings.
[GitHub's API for checking this](https://docs.github.com/en/rest/repos/repos#check-if-immutable-releases-are-enabled-for-a-repository) needs read access to Administration, which a workflow's `permissions` cannot grant.
If the normal job token is refused this read, the release does not start even when the pull request verified the file. No setting is changed and no permission is added here.
That an older release was immutable does not prove what the setting is now.

Checking a candidate needs up to about 3.1 GiB of free space.
The job saves and unpacks the ZIP, deletes it, and then checks the archive and the unpacked files.
When it checks the public URL, it hashes while reading and does not save a second archive.
Pages needs its own working space for placing the ARM64 release files.

Without a request file, the release job does not run, and existing releases and Pages settings are not affected.
