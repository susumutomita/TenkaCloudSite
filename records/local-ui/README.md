# Continuous demo of the current local UI

[Open the video](./tenkacloud-local-ui-continuous.mp4)

About 45 seconds, 1280 × 840, H.264. It is a continuous recording from a dedicated headless browser, and separate from the review version made of four stills. In order, it shows the organizer choosing a problem and creating and starting an event; a participant signing in with the URL and team key, submitting an answer and checking the score; and the organizer ending the event, tearing it down and confirming Removed. Waiting time is cut, and Japanese step headings are burned in. There is no sound.

It uses a new temporary SQLite database, made-up teams and a test-only exercise adapter. Keys and answers were painted over while recording. It uses no real user data, no existing event environment and nothing from the Mac's own screen. As the note shown throughout says, it is no proof that deployment to real AWS or Docker works. The existing cloud video and its YouTube link are kept, not replaced.

## Checks

- Rehearsal in an isolated browser: creating the event, separate submissions by 2 teams with 100 points each, ending and tearing down all passed.
- Picture: a contact sheet of all 1129 frames was checked. The description and learning goals, the masks over keys and answers, the submission, team-1's 100 points and Removed were also checked enlarged. There were no error notices and no uncaught exceptions during the recording.
- Full decoding with ffmpeg, lint of the editing script and the type check of scripts/host passed.

This video does not cover the cloud UI or a recording on real AWS.

An older version showed a red error about a missing problem description between seconds 5.68 and 6.04. The made-up fixture lacked content for the organizer. The recording side had wrongly stopped waiting for the description; that was corrected, the cause was fixed, and all steps were recorded again.
