# Source of the Cryptography Battle recording

The current slides no longer use this older video, and the MP4 was removed from Git. The current [YouTube video](https://www.youtube.com/watch?v=o39ZWxEbrzA) and its editing are described in [its own record](jaws-recorded-demo.md).

It was recorded on 2026-09-15 with `battles/ac26-crypto-battle/dev` at commit
`6f8a53f850a9cd5f8c0e34e69a3b5ca311d09cf8` of `problems`.
It contains no video of another project and no success screen made by changing the score directly.

## Reproduce it

```sh
cd problems/battles/ac26-crypto-battle/dev
bun install --frozen-lockfile
bun run dev
```

At `http://localhost:5644`, `fresh`, `alpha` and Japanese were chosen, and the recording started with the clock stopped.

1. Open the Sudoku task and fill in the blank with the substitution table on the screen. The correct answer gives alpha 30 points.
2. Move the development clock forward by one minute and use LEAK from alpha's next task. This gives 10 points, 40 in total.
3. Switch to bravo's seat in the same match and open HUNT.
4. From the published `a = [4, 1, 3]` and `b = [2, 5, 1]`, work out `5 − 1 = 4 (mod 6)` and answer.
5. The HUNT succeeds: bravo gets 8 points, and alpha loses 12 and is left with 28.

This is the existing local environment, which uses the real reducer of the game and the participant UI.
It includes a seat switch for development, state kept in memory and control of the clock. It does not check authentication, storage or official scoring on AWS.
The README in the same directory describes the exact limits.

## Files

- `crypto-battle-demo.mp4`: continuous play of one match, 73.7 seconds, 1140 × 900, H.264, silent, about 1.35 MB. The black bars on both sides were removed; compressed with CRF 23, faststart, no metadata.
- `crypto-battle-demo.png`: a still from second 60 of the same recording, used as the poster and in print.
- `crypto-battle-demo.ja.vtt`: six Japanese subtitles on the steps and the points.

The published frames were checked: no participation keys, credentials or personal information are visible.
The names alpha and bravo and the values of the cipher tasks exist only in the local game.
