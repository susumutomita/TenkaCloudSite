# Video of hosting on one PC

The current slides no longer use this older video, and the MP4 was removed from Git. The current [YouTube video](https://www.youtube.com/watch?v=o39ZWxEbrzA) and its editing are described in [its own record](jaws-recorded-demo.md).

- Recorded: 2026-09-15
- Code: [TenkaCloud pull request 3234](https://github.com/susumutomita/TenkaCloud/pull/3234), commit `f1b2faafb136facd7e4b311b2e8f5b3748d99241`, in development at that time.
- Problem: `sqli-demo` of TenkaCloudChallenge `6f8a53f850a9cd5f8c0e34e69a3b5ca311d09cf8`.
- Run with: Bun, SQLite and Docker. Both UIs were built with the existing `vite.host.config.ts` and started with `bun start --data /private/tmp/jaws-host-state --admin-port 5274 --participant-port 5275`.
- Confirmed: an event with 2 teams created on the organizer screen, 2 real Docker environments prepared, the event started, a participant signed in with the team key, the problem list, and the problem's page in a real container.
- Limits: the video does not check deployment to AWS, AWS federation, Turso in the cloud or hosting the Cryptography Battle. Submitting the answer to the SQL problem and the change of the score are not part of it.
- Editing: waiting time and the screens where organizer and participant keys are typed or handed out were cut from the real recording. Only the problem's page was recorded afterwards, in the same environment. No screen state or success message was made up or replaced.
- Format: H.264 MP4, 1440 × 900, about 41 seconds, silent, Japanese WebVTT subtitles. The MP4 was served directly with the landing page.
- To reproduce it: with Bun 1.3.11 the existing build wrapper only printed its help, so each application was built directly with its own Vite configuration. A link to a problem expires after 60 seconds; refresh it on the participant's screen before opening it.
- Check before publication: 41 frames, one per second, were read by OCR, and none contains an issued key or a ticket URL. The screens, edit points included, were also looked at. The 2 problem containers used for the recording have been removed.
