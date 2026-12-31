# What `kit/warm.mjs` does in a browser

31 December 2026, one Mac, one page: [tests/fixtures/warm](../../tests/fixtures/warm/index.html), three scenes from the starters: a staff in water, eight figures, a brick wall with a picture of 2048 × 2048. With `?cold` the same page loads everything first and draws each scene when the reader gets there.

A new browser for each visit. Programs the machine did not know: a digit in three.js was changed with every load. The reader goes down from the first word on, 0.8 screens a second, about eight seconds. Old and new in turn, three pairs each. A stop is a frame longer than 34 ms. The recorder is not in the repo. It had found three stops made on purpose first: a busy script, a large texture, a question to the chip.

| Longest stop | on the whole way, warm | on the whole way, cold | after all scenes were ready, warm | the same, cold |
|---|---|---|---|---|
| Chrome, 390 × 844 at 3x | 83, 100, 100 ms | 317, 617, 317 ms | none | 317, 617, 317 ms |
| Chrome, 1440 × 900 | 83, 67, 233 ms | 367, 950, 550 ms | none | 367, 950, 550 ms |
| Chrome, 390, processor four times slower | 300, 367, 383 ms | 367, 433, 600 ms | none | 317, 383, 600 ms |
| WebKit, 390 at 3x, two pairs | 96, 103 ms | 579, 630 ms | none, 40 ms | 579, 630 ms |

What is won is when it stops, more than how long: warm, all stops but one of 40 ms lie in the first one to three seconds, while the scenes are being prepared (1.1 to 2.0 s, once 3.3). Cold, there are three to five more on the way, one at every scene. With the slower processor the longest stops of two pairs are close to each other.

In every warm visit all scenes after the first were alive when the reader reached them. The first one is a still picture for the first half second.

**When something breaks.** In Chrome and in WebKit a picture that never comes and a program that does not build leave their scene with its still picture, and the two others go live. In Chrome a lost context brings all still pictures back, and all scenes live again after it. `tests/warm.test.mjs` repeats this in Chrome. Trying it is what found two faults: one missing file had held up everything after it, and a scene whose program did not build had gone live without its things.

**What is left while it warms.** Not the 20 ms of `smooth.md`:

- The page builds eight figures in one piece. Alone, in Node, that takes 85 to 133 ms, as long as the stop at that moment in Chrome: 83 to 100 ms, 300 to 383 with the slower processor. `load()` should build in portions.
- Shadows and the pass of the water build their programs in the first drawing and are asked about at once: 20 to 90 ms in Chrome. In WebKit 23 to 32, but in the first visit of a run up to 347 ms.

**Not known.** What a stranger's first visit costs in WebKit: the first visit of each run stood still for 508 and 570 ms while it warmed, the later ones for about 100, although their programs were new too. The pairs in the table are later visits. Then: a real phone, a slow line, Safari itself (the engine was a window of this Mac's WebKit, without finger and bars), a lost context in WebKit, Firefox, Windows, scenes much heavier than these. Chrome ran without a window. The Mac did other work meanwhile (load 4 to 9).
