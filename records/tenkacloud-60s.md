# TenkaCloud in one minute (introduction video)

[Open the video](../public/videos/lp/tenkacloud-60s.mp4)

61 seconds, 1920 × 1080, 30 fps, H.264 + AAC. It has music and sound effects, and no narration. The headlines are in Japanese. The landing page, TenkaCloud's README files and the appendix of the BootCamp #4 talk refer to it.

SHA-256: `5436e60b31113c6261131d16dcb91c8f9f0abd1efe9cdf2c3bf326bdef3c1f8b`

## Contents

| Seconds | Screen |
| --- | --- |
| 0–9 | "Make your employees' cloud training hands-on", "People learn by doing, and the results show up as scores" |
| 9–13 | Logo |
| 13–26 | Participant portal: open a problem, enter and submit the flag, +100 pt for the correct answer, from second to first place |
| 26–37 | Organizer: `make local`, creating an event, the event running |
| 37–48 | TenkaCloud Simulator: the connection, the value of a parameter, the local environment. "In development, unofficial" is always on the screen |
| 48–52 | Study groups, in-house CTFs, company training, practising alone |
| 52–61 | "The next training is in your hands", logo, tenkacloud.com |

The music runs at 110 BPM. Text and cuts follow its bars and beats.

## Where the screens come from

The screens are the real product running on one machine, recorded in two sessions. Both used the problem catalog TenkaCloudChallenge `a7a9cfe` and TenkaCloudSimulator `36e72c4`, built from source with `make build` and connected with `--simulator-endpoint` and `--simulator-bootstrap`. The event is Tenka Battle Cup 2026 (Hello World, 3 teams). The video only crops, enlarges and frames the screens.

- Seconds 13–26, the participant portal: 2026-11-10 (UTC), TenkaCloud `f5783ac`. The whole page in the browser window. One team opened one hint and got 80 pt; the other opened none and got 100 pt.
- Seconds 26–48, the organizer screens and the Simulator: 2026-11-11 (UTC), TenkaCloud `17002de`. Only the part in use, cropped and enlarged.

Organizer keys, team keys and Simulator tokens are not shown. The flag field of the participant portal is masked. The value on the Simulator's parameter screen, which is the answer, is a local value used only for this recording and is not masked.

## What is not a real screen

- Seconds 28–32, the terminal: real output lines of `make local`, selected and set as text. The line with the organizer key is left out.
- Seconds 15–17, typing into the flag field: the real screen with the value already entered, revealed four characters at a time.
- The castle, thunderclouds and gold brush strokes in the background: the cover art of the book 『自分で作るクラウド競技』, enlarged four times with Real-ESRGAN. Some details differ from the original art.
- Music and sound effects: synthesized for this video. No existing songs or sound sources.

## What the video does not show

- Docker problems. There was no Docker where it was recorded.
- Deployment to real AWS. The only problem run on the Simulator is Hello World, which is also the only one checked with it.
- Other clouds. The Simulator scene reads a value from AWS Parameter Store.
- The Simulator is published and still in development. [v0.1.0](https://github.com/susumutomita/TenkaCloudSimulator/releases/tag/v0.1.0) was published on 8 November, before the recording (this record was corrected on 14 November 2026; the video is unchanged). It is an independent simulator, not an official one of any cloud provider.

## Checks

- ffmpeg decoded every frame without errors.
- Contact sheets of every scene were looked at. A layout check confirmed that no text or screen is cut off at the frame.
- Integrated loudness is −14.5 LUFS and the true peak −1.7 dBFS. No sample reached full scale.
- The accents of the sound are within 16 ms of the beat.
- The recorder did not listen to the sound and only measured it. The owner reviewed the finished video and approved its publication.

## Files

- `public/videos/lp/tenkacloud-60s.mp4`: the published video.
- `docs/assets/lp-60s/tenkacloud-60s-preview.gif` in the TenkaCloud repository: the preview for the README files (640 × 360, 13 frames).

The scripts and the raw footage are not in this repository.
