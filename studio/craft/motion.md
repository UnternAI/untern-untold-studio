# Motion and scroll

- **Scroll is the reader's hand.** Decide what it moves and keep that meaning for the whole page. Never take scrolling away, never scroll for them, and let every scene run backwards as well as forwards.
- **We own the pace.** Readers will not slow down for us. Hold where something must be seen, travel quickly where it is only the way. A stop is a finished picture with its text; a third of the distance around it changes almost nothing.
- **Feeling before device.** Give each scene one feeling. Two neighbours with the same one: cut or change one. One peak for the page, with the longest room and a quiet scene before it. The last screen arrives somewhere and stands still.
- **Alive at rest.** When the hand stops, things breathe very gently: wind, light, a pendulum. One clock drives it and never jumps or resets; ease the size of the motion, not its phase. After a while without touch it runs down.
- **Follow, do not chase.** A critically damped follower with the exact step for any frame time. Finish with a jump far below one pixel. `kit/story.mjs` and `kit/motion.mjs` do this.
- **Things have weight.** They start before they arrive, overshoot only if they are springy, settle at different times. A drag goes on at the speed of the hand.
- **Join scenes.** The last picture of one is the first picture of the next. No fade through nothing, no block sliding over text.
- **Fast enough.** Transform and opacity, or one canvas. No layout reads per frame. When frames get slow, draw fewer pixels first.

`kit/story.mjs` gives `at`: whole numbers are stops, the rest is travel. Mark scenes with `data-scene` and an id. The picture tools then find every stop and the middle of every way.
