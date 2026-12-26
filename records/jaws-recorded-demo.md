# Recorded demo for JAWS-UG Yokohama

`battle.mp4` (459.526 seconds), supplied by the person who recorded it on 15 September 2026, was edited into 20 seconds of hosting and 40 seconds of the Cryptography Battle.

- SHA-256 of the original recording: `7eb3c4ebef4e945e5b4889ee340aefad169fdc46673ef2436e590f65dfad1bcb`
- Environment: TenkaCloud on AWS, deployed by the person who recorded it. Real use of the organizer and participant screens. The commit of the deployed application was not identified.
- Shown in the video: registered problems, setting the start time, writing and receiving an announcement, answering in the Cryptography Battle, +30 points for a correct answer, −15 points when another task runs out of time, and both changes on the organizer and participant screens.
- Not in the excerpt: creating an event, deploying AWS resources, handing out keys, AWS federation, and a successful LEAK or HUNT. HUNT appears only on the screen that explains the rules.
- No screen state, success or failure message was made up or replaced. No footage of the earlier local demo was mixed in.
- Editing: the cuts in the table below, double speed only while the time is typed, crops of the working area, captions of the main points, and a synthetic voice. The silent audio track of the original was removed.
- Check before publication: one still per second of the final video, 60 in total, was read by OCR and looked at, edit points included. The part right after creation, which shows the participation key and the AWS account ID, was left out. No screen with credentials, email addresses or participation keys is shown, and no browser address bar.
- Format: H.264 / AAC, 1440 × 900, 30 fps, 48 kHz mono, faststart MP4. Published on YouTube and embedded in the slides.

## Edits

Second 0 is the start of the original recording. Waiting time and moves between screens are left out between the excerpts.

| Video | Original start (s) | Original length (s) | Speed | Time in the video (s) | What the screen shows |
| --- | ---: | ---: | ---: | ---: | --- |
| Hosting | 10 | 4 | 1× | 4 | Start the prepared event |
| Hosting | 16 | 10 | 2× | 5 | Set the start time (double speed) |
| Hosting | 128 | 5 | 1× | 5 | Send the start announcement to the participants |
| Hosting | 145 | 3 | 1× | 3 | The announcement arrives on the participant's screen |
| Hosting | 204 | 3 | 1× | 3 | Open a problem on the participant's screen |
| Cryptography Battle | 360 | 6 | 1× | 6 | Encrypt for +30 points / publish for +10 points |
| Cryptography Battle | 369 | 7 | 1× | 7 | Work out the shift cipher and answer |
| Cryptography Battle | 376 | 5 | 1× | 5 | Correct: +30 points |
| Cryptography Battle | 389 | 4 | 1× | 4 | Another task runs out of time: −15 points |
| Cryptography Battle | 393 | 3 | 1× | 3 | HUNT: go for an opponent's secret from published information |
| Cryptography Battle | 407 | 7 | 1× | 7 | The changes reach the organizer's screen too |
| Cryptography Battle | 433 | 8 | 1× | 8 | They also reach the participants' ranking and results |

## Voice and captions

**Voice: VOICEVOX:ずんだもん (Zundamon, normal style)**. The character's picture is not used. The credit is shown in each video and on the slides.

- [VOICEVOX terms of use](https://voicevox.hiroshiba.jp/term/) (Japanese)
- [Voice terms of the Tohoku Zunko and Zundamon project](https://zunko.jp/con_ongen_kiyaku.html) (Japanese)
- [Official releases of VOICEVOX CORE](https://github.com/VOICEVOX/voicevox_core/releases)

Anyone who reuses the voice must also give the credit `VOICEVOX:ずんだもん` and follow the terms of the voice. The license of this repository's source code does not replace them.

The voice was made with VOICEVOX CORE 0.17.0, VOICEVOX ONNX Runtime 1.17.3, `0.vvm` of VVM release 0.16.4 (speaker metadata 0.16.0), style ID 3 and the Open JTalk dictionary 1.11. It was synthesized locally on a CPU at speed 1.08, with the pause after each sentence adjusted. The engine and the model are not in this repository.

The full text and its times are in `recorded-demo.ja.vtt`, published on YouTube as Japanese subtitles. Captions of the main points are also burned into the picture. The player on the slides offers volume, mute and subtitles.

## On YouTube

- [Public video: hosting an event with TenkaCloud and playing the Cryptography Battle](https://www.youtube.com/watch?v=o39ZWxEbrzA)
- Channel: TenkaCloud Official (`UCluVYVeQeapu3AQxKDKoAIg`). Public, as the person who recorded it asked.
- Uploaded file: `TenkaCloud-demo-60s-20260915.mp4`. 60.021 seconds, including audio padding at the end, 1440 × 900. YouTube rounds it up to 1:01.
- SHA-256: `f13a237fad665115f63c482a1c31017bfc5445e0f6cf212fde26a3527db2aaf2`
- The use of the voice is stated in the description and in the video, and declared in YouTube's field on AI use.
- Slide 11 plays from the start to second 20, slide 12 from second 20 to second 60. YouTube starts at a key frame, so the start can be slightly off.
- The embed loads only after the play button is pressed. Leaving the slide removes the iframe and stops playback.
- The MP4 was removed from Git, and videos are no longer added to the repository. Earlier commits still hold it. The Git history is not rewritten.

## Files served before

This is the record from the time of editing. YouTube has replaced the direct delivery of the MP4 files.

| File | Seconds | Size (bytes) | SHA-256 |
| --- | ---: | ---: | --- |
| `event-host-demo.mp4` | 20 | 803628 | `c3c67497788ee41abe146744c31f76b69ee06baec7d0e577e558684a43c03f96` |
| `crypto-battle-live-demo.mp4` | 40 | 2037493 | `bed1efff710dc886ac96c2e4307108ff2c2831ab8829000838a500cf587b4e19` |
