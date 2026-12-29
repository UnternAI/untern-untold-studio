# A trailer the reader can scrub

Use this only when the owner asks for a cinematic site controlled by scrolling. It can be an evolution of an approved page. Save the last version, carry the fact sheet forward and open a new round for this direction.

## Direct the cut

Write the shots in verbs. Put a reason to look on screen before the first swipe. Choose one small visible clue. Give the reader a chance to predict, show the intervention, then leave the consequence still long enough to read. Keep one job per shot. If a label remains when its object changes, move both switches to the same progress value. Remove copy wherever the picture already says it.

For each cut, name the outgoing object, its screen coordinates, the next owner and the first meaningful frame in the next scene. Use a match cut when the shape persists. An iris must originate on the moving object, including at phone width and after resize. At the other end, introduce the next real object inside that aperture before moving away. Transfer a single visual across layers or crossfade identical copies in register. Hide both paint and hit testing on the outgoing layer when the incoming view fills the screen. A choreographed camera move between scenes deserves the same reverse test as the hero.

## A small playable moment

Choose one variable a thumb controls, a clearly visible target and a reason the match matters to the story. Before coding, write what a miss looks like, what a successful pause changes, where success resets on rewind, and how people who fly past continue. The visitor must be able to finish with the browser's normal scroll alone. No wheel interception, forced snapping, required tap, automatic scroll to the target, or score for passing through it. Keep keyboard scrolling and an ordinary link to the work. Show the evidence in reading order when motion is reduced.

Separate continuous geometry from the small amount of game state. For an alignment, derive the position from the section bounds. Entering the range may arm a short dwell. Cancel it on exit, recheck the position on completion and keep a visible result through the cut until the reset point. A missed attempt needs a recoverable instruction. Avoid declaring that skip, success and retry must be pixel identical. The captions should make the difference clear.

## Review both time and position

Let a cold critic read the story first. Then replay with a quick overshoot, reverse, deliberate pause, skip, resize and reduced motion. See whether the next section is reachable without finishing. Confirm that every essential fact and action can be reached without expanding anything. A regular trace drives an animation clock. For a real pause, compare an additional pair of traces in their own folders, using a hold below and above the threshold.

```sh
node tools/untold.mjs trace <site> --scene "#play" --live --hold 0.1 --out <early>
node tools/untold.mjs trace <site> --scene "#play" --live --hold 0.8 --out <late>
```

The live run uses real browser frames. Verify the actual target by hand when none of the five stops lands inside it. Keep a short recording for timing review if available. Sheets alone do not prove fluidity, responsiveness on physical devices or how a short dwell feels.
