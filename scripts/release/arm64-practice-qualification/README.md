# Building, playing and measuring the 64-bit advanced exercise

These steps assemble a candidate, before publication, from pinned commits of TenkaCloud and the Simulator. They measure the size and SHA-256 of the same files that were confirmed to be playable to the end.
They do not upload or publish anything, and do not approve redistribution. They use no secrets.

On an Ubuntu 22.04 ARM64 runner, check out these four without changes. Do not fetch tags: with them, Go builds a different Simulator binary.

| Directory | Content |
| --- | --- |
| `product` | The TenkaCloud commit to measure |
| `simulator` | The TenkaCloudSimulator commit to measure |
| `unkernel-pinned` | `8c60aa603a3e57e385b2abc7217702faf9a6cf81` of `pithings/unkernel` |
| `source-kit` | `d8a6094d516d78b81c71dab8ea68ed96f34aef95` of TenkaCloud, which has the reviewed measuring kit |

| Order | Script | What it does |
| --- | --- | --- |
| 1 | `build-inputs.sh` | Builds the Simulator, the programs for the guest and the console, and fetches the pinned external files |
| 2 | `stage.sh` | Builds the disk twice from the pinned Debian packages, confirms that both are the same, and lays everything out as on the live site |
| 3 | `play.sh` | Plays with the real Pages Function and a sandboxed Chromium: recovery, reading the settings back, and another attempt |
| 4 | `measure-sources.sh` | Collects and measures the signed Debian source and the upstream source that belong to the same build |

The play uses the same [`journey.mjs`](../arm64-practice-bridge/journey.mjs) as the verification of the sealed archive. This way no candidate passes in only one of them.

`measure-sources.sh` leaves the original measuring kit unchanged and uses `derive-source-kit.py` to make a kit for the current commits.
Only the values written in `source-kit-changes.json`, and the pinned payload values that the caller passes, differ from the original kit.
When you update the Simulator, measure `go.sum`, the linked Go modules, the notices and the 4 console files again and update this file. If a value differs from the real one, the measurement stops.

`report.py` prints only the size and SHA-256 of the measured files.
