# Rules of this repository

- This repository does not decide how the application behaves. Describe only behaviour that was confirmed on TenkaCloud's `main`. Say so where something was not confirmed.
- Keep the Japanese and English pages the same in structure. Never change only one of them.
- When a price changes, change the pricing page and the legal page in the same pull request.
- Put no notes that only the speaker should read into a talk.
- `public/stop-the-leak/access-policy.mjs` is TenkaCloudChallenge's own file, unchanged. Do not even format it.
- Write documents in English. A `README.ja.md` is the Japanese version of the `README.md` beside it; change both together.
- Run `bun run check` before you commit. Do not weaken a test only to make it pass.

## Issues and pull requests

Follow the [Issue and pull request guide](docs/review/issue-pr.md). Wait for a human to confirm the issue and scope before implementation. Submit the PR for a format check and human approval without skipping the existing project checks.
