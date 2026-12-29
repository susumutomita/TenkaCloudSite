# TenkaCloud in one minute (introduction video)

[English video](../public/videos/lp/tenkacloud-60s.en.mp4) · [Japanese video](../public/videos/lp/tenkacloud-60s.mp4)

Both versions run for 61 seconds at 1920 × 1080 and 30 fps, with H.264 video, AAC music and sound effects, and no narration. The landing page selects the video and poster in the visitor's language. The YouTube recording, sales presentation and BootCamp #4 appendix remain in Japanese.

## English edit

The [English captures](https://github.com/susumutomita/TenkaCloudSite/tree/5a513c753f681c371361e5f1e66d7474ebf816ff/records/lp-60s-en) were recorded on 29 December 2026 with TenkaCloud v3.2.0 for Linux x64 and its bundled TenkaCloudSimulator v0.3.7. The three teams played Hello World in Tenka Battle Cup 2026. The flag and parameter value belong only to this recording. No organizer key, team key or simulator token appears.

The edit follows the [timing table in TenkaCloud issue 3793](https://github.com/susumutomita/TenkaCloud/issues/3793). The English titles use the supplied background with the remaining white stroke covered. The [English poster](../public/assets/lp-motion/film.en.jpg) comes from the frame at 11 seconds.

| Start in seconds | What appears |
| --- | --- |
| 0.3, 2.0, 4.3, 8.7 | Hands-on training, scores, then the TenkaCloud logo |
| 13.0, 15.2, 17.2 | Problem, flag entry from the form through the typing and hover frames, then +100 pt. The edit increases the contrast of the fading confirmation and adds confetti. |
| 19.6, 21.9, 24.0 | The highlighted team moves from second to first. Its home screen shows 100 pt. |
| 26.0, 28.3, 31.6, 34.9 | Host from one PC. The terminal types `tenkacloud` and shows selected output from `terminal.txt`, followed by the event form and live timer. |
| 37.0, 39.3, 41.4, 43.6, 45.7 | Simulator introduction, local practice, connection panel, parameter name and value, then Local environment. “In development · Unofficial” stays visible until 47.8 seconds. |
| 47.8, 49.0, 50.2, 51.2 | Study groups, in-house CTFs, company training, solo practice |
| 52.3, 56.7 | Closing message, then the logo, website and independence notice |

The two-pass H.264 encode uses a target of 1,070 kb/s, 4:2:0 colour and MP4 fast start. The original AAC stream was copied without re-encoding. FFmpeg decoded all 1,832 frames. A contact sheet covered every scene. All 2,865 audio packets have the original timing and the same combined SHA-256 digest.

- English MP4 size is 9,598,118 bytes.
- English MP4 SHA-256 is `b9cf2e2e242d1425e1b78459b4715f1577bb5de3678c31ca3afda056fcb98e22`.
- AAC SHA-256 in both files is `a0e23dae27cc51b4f4f3cef5bba24641bbdc52eb05578a9085a5271ea73478ac`.

## Original Japanese edit

SHA-256: `5436e60b31113c6261131d16dcb91c8f9f0abd1efe9cdf2c3bf326bdef3c1f8b`

### Contents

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

### Where the screens come from

The screens are the real product running on one machine, recorded in two sessions. Both used the problem catalog TenkaCloudChallenge `a7a9cfe` and TenkaCloudSimulator `36e72c4`, built from source with `make build` and connected with `--simulator-endpoint` and `--simulator-bootstrap`. The event is Tenka Battle Cup 2026 (Hello World, 3 teams). The video only crops, enlarges and frames the screens.

- Seconds 13–26, the participant portal: 2026-11-10 (UTC), TenkaCloud `f5783ac`. The whole page in the browser window. One team opened one hint and got 80 pt; the other opened none and got 100 pt.
- Seconds 26–48, the organizer screens and the Simulator: 2026-11-11 (UTC), TenkaCloud `17002de`. Only the part in use, cropped and enlarged.

Organizer keys, team keys and Simulator tokens are not shown. The flag field of the participant portal is masked. The value on the Simulator's parameter screen, which is the answer, is a local value used only for this recording and is not masked.

### What is not a real screen

- Seconds 28–32, the terminal: real output lines of `make local`, selected and set as text. The line with the organizer key is left out.
- Seconds 15–17, typing into the flag field: the real screen with the value already entered, revealed four characters at a time.
- The castle, thunderclouds and gold brush strokes in the background: the cover art of the book 『自分で作るクラウド競技』, enlarged four times with Real-ESRGAN. Some details differ from the original art.
- Music and sound effects: synthesized for this video. No existing songs or sound sources.

### What the video does not show

- Docker problems. There was no Docker where it was recorded.
- Deployment to real AWS. The only problem run on the Simulator is Hello World, which is also the only one checked with it.
- Other clouds. The Simulator scene reads a value from AWS Parameter Store.
- The Simulator is published and still in development. [v0.1.0](https://github.com/susumutomita/TenkaCloudSimulator/releases/tag/v0.1.0) was published on 8 November, before the recording (this record was corrected on 14 November 2026; the video is unchanged). It is an independent simulator, not an official one of any cloud provider.

### Checks

- ffmpeg decoded every frame without errors.
- Contact sheets of every scene were looked at. A layout check confirmed that no text or screen is cut off at the frame.
- Integrated loudness is −14.5 LUFS and the true peak −1.7 dBFS. No sample reached full scale.
- The accents of the sound are within 16 ms of the beat.
- The recorder did not listen to the sound and only measured it. The owner reviewed the finished video and approved its publication.

### Files

- `public/videos/lp/tenkacloud-60s.mp4`: the published video.
- `docs/assets/lp-60s/tenkacloud-60s-preview.gif` in the TenkaCloud repository is the Japanese README preview (640 × 360, 13 frames).

The scripts and the raw footage are not in this repository.
