# Issue and pull request guide

- In the first one or two sentences, name the person affected, what they are trying to do, and what prevents it. Do not start with a solution or a question.
- Name and link the feature before using an abbreviation or number. Keep one outcome per Issue or PR.
- Describe exactly what changes and what does not. Cite observed behavior or the request, say when evidence is missing, and label unverified work. Do not guess at timelines. Keep deliberate attacks and private security reports separate.
- Do not link AI conversations or sessions. Write the relevant information in the Issue or PR.

## Human review

1. A maintainer or the affected person confirms the issue, scope, and expected outcome in the issue before implementation begins. Self-attestation does not count.
2. A maintainer checks that record and reviews the PR text, affected behavior, actual test results, and unverified items. Review before and after images for UI changes. Revisit the approval after substantive changes.

## GitHub rules

The shared Japanese form and PR template are the intake format across TenkaCloud repositories. The format job checks structure, not meaning or the identity of a reviewer. GitHub's API can create an issue without the form; maintainers should not start such work until it is ready.

After reviewing the setup PR, require the `Issue / PR format` check on `main` without removing existing checks. Require an approval, dismiss stale reviews after new commits, require approval of the latest reviewable push from someone other than the pusher, and remove bypass access. Verify compatibility separately before using a merge queue.

Keep reviewer credentials away from agents. An agent acting as a maintainer's GitHub user prevents the maintainer from approving the resulting PR. Use a distinct posting and push identity or an independent human reviewer.

Test the rollout with a safe PR: a broken format fails, fixing it clears only the format gate, and merging remains blocked until an independent approver reviews it.
