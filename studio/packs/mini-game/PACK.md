---
name: mini-game
use_when: the subject has one gesture of its own that a stranger can try in a minute with one thumb, and trying it says more than reading about it
not_when: grief, illness, war, law or money trouble; no gesture in the facts; a mascot or a scene that answers the hand is already the lively thing of the page
---

# Mini game

One small thing to do, with one rule, that belongs to this story and to no other. It takes 20 to 60 seconds. Nobody has to play it.

## Does this story want one?

| Content | Usually | Why |
|---|---|---|
| a craft, a hobby | yes | the hands do something that can be tried |
| a shop or service | if there is a skill behind the counter | bakery, florist, bicycle repair: yes. Law, insurance, clinic: no |
| a product | if it is worked by hand | let them set it and see what it does; no game about buying it |
| a place | if something happens there every day | tide, market, night train. Never at a memorial |
| a paper, an idea | if one number can be moved | only with the true formula, see "set and see" |
| a person, a CV | seldom | a gesture of their work, yes. Never their life as a race, never the person as the one who falls |

Ask three things of the fact sheet: What do the hands do here all day? What can go wrong within one minute? How does it look when it is right? No answer to the first: no game.

**The rule** is one sentence of at most twelve words with a verb of the trade: "Pick the apples before the hail." "Strike while the iron is yellow." Then put another subject in its place. If the game still works with new pictures, the rule is not from this story: start again. When it is done, the visitor knows one true thing (with its fact id) they did not know before.

## What to make: six kinds

One thumb each. "Smallest" is the whole game, not a first version of it.

| Kind | The rule | Suits | Smallest complete version |
|---|---|---|---|
| **Catch in time** | touch it, or slide under it, before something comes | orchard, post, harbour, kitchen | eight things, one sign of what is coming that grows; late ones are taken in too, only bruised |
| **On the beat** | press when two things meet | drummer, loom, rowing, blacksmith | eight good pushes and it runs by itself; a miss costs a little swing, never the start |
| **Hold and let go** | holding makes it grow, letting go decides | baker, glass blower, coffee, darkroom, pouring | three pieces, each wants another moment; all three stay on the table as they turned out |
| **Keep it steady** | lean left or right against what pushes | tray of glasses, kite, tightrope, potter | one crossing of 25 seconds; leaning too far spills some, you still arrive |
| **Put in its place** | slide a piece to where it belongs | archive, workshop wall, typesetter, seeds, a CV made of real tools | six pieces, no clock; near enough is pulled in; a wrong place gives it back softly |
| **Set and see** | turn one thing, then watch what follows | lens, tuning, water gates, a paper with one parameter | one dial, one result from the true formula, the last three tries stay visible |

The last two have no clock at all. Take them for quiet stories.

## Where it stands

- **As the peak:** the story led up to this gesture. Quiet scene before it, most room on the page.
- **Between two scenes:** short, 20 seconds, and it hands its last picture to the next scene.
- **At the end:** the visitor has learned enough to try. The played thing stays in the last picture.

**The story is complete for somebody who never plays.** Scrolling through shows the same scene, first undone and then done, with the same words and the same fact. Nothing after it says "you missed". What a player did may change a detail later on (their loaves in the window); without playing the detail is there too, in the owner's version.

## Canvas or engine

- **Plain canvas or SVG, 100 to 200 lines: all six kinds.** One screen, one hand, fewer than about 50 moving things, and touching means circles and boxes. A pile that leans is a sum of weights, not a physics library.
- **The page already has a three.js scene:** play with the model that is there. No second canvas.
- **An engine is worth its weight** when there is a world larger than the screen with tiles and a camera, hundreds of sprites, or several levels. Then it is a game with a page of its own, linked from the story. For scale: LittleJS minified is 589 KB as a script and 715 KB as a module (about 200 KB compressed), and by default it switches off touch scrolling on the element it lives in. A first screen here has about one megabyte. That is why no engine is embedded.

## How

Read a file at its step, not all at once. Examples in TypeScript are to be rewritten as plain modules. Demos, pictures and test scripts these files mention are not here and not needed.

1. **Rule.** `third_party/abagames__one-button-game-builder/knowledge/one_button.md`: what one press can mean, and the warning at the end: try mashing the button and holding it for ever; neither may win. Ignore points, enemies and rising difficulty. Write rule, kind, place and fact into the plan.
2. **Grey boxes on a phone.** `third_party/debuffjp__2d-web-game-skills/skills/2d-web-game-best-practices/references/loop.md` LOOP-1, 2, 3 and `third_party/sanghuynhxuan__webgl-game-skills/skills/headless-game-testing/scripts/loop.js`. Keep its contract: `update(dt)` holds all rules in fixed steps, `draw()` only shows, chance comes from one seed (`dice` in `kit/motion.mjs`), `Timers` instead of `setTimeout`. Do not call `loop.start()`: it never stops. Between Start and the end or a pause the game asks for its own frames and calls `advance(dt)`; at all other times it asks for none and the page's own `draw` shows it. If it lives in the story's canvas, it changes its numbers and calls the story's `wake()` in each of its frames; that also works with less motion. For a canvas of its own: `third_party/debuffjp__2d-web-game-skills/skills/2d-web-game-best-practices/references/rendering.md` REND-1 and REND-6. If it is not pleasant with grey boxes, change the kind now.
3. **The hand.** `third_party/debuffjp__2d-web-game-skills/skills/2d-web-game-best-practices/references/input.md` INPUT-3, 4, 7. Then our rules, which win:
   - Start is a real `<button>` with the rule beside it. After Start the same button is the one button of the game, 64 px or more, under the picture near the thumb. A press on the picture does the same.
   - Never `touch-action: none`. On the picture `pan-y`, so a finger moving up or down still scrolls; slide sideways only. The picture is at most 70 % of the screen high. `pointercancel` means the finger went scrolling: let go without a penalty. Holding must not select text or open a menu (`user-select`, `-webkit-touch-callout`).
   - Judge at `pointerdown` and `keydown`, not at `click`. A `click` with no press before it comes from a screen reader or voice control and counts as one press.
   - Keys work only while the focus is inside the game: Space or Enter is the button (ignore `event.repeat`), left and right slide or turn, Escape leaves and puts the focus back on Start. Do not take up, down or Tab.
4. **Kind to every hand.** `third_party/cbevss__gamedev-accessibility-skill/references/implementation.md`: "Remapping and input" 6 and 9, "Reduced motion", "Photosensitivity", "Difficulty accommodations". Skip the parts about game engines, consoles and subtitles. Here it means:
   - Beside Start, a second choice in plain words: "without hurry". Nothing comes nearer, the beat is slower, windows are wide, holding becomes press and press again. It is the same game with the same ending, and never called easy.
   - Widen the window by about a third after each miss. The table in `third_party/sanghuynhxuan__webgl-game-skills/skills/headless-game-testing/references/bots.md` says how far real hands are off: for a beginner on a phone the spread is about 0.08 s, and twice that still misses a few, so begin with 0.2 s to each side. Use only that table and "Where the error goes".
   - Less motion: before Start nothing moves. After Start only what the rule needs. If the rule itself is motion, each press moves one step.
   - A polite live region says how it began, what counts ("three of eight") and how it ended. No meaning by colour or sound alone.
5. **Feel.** `third_party/sanghuynhxuan__webgl-game-skills/skills/game-feel/SKILL.md`, steps 1, 2 and 6 and levels 0 to 2 of the ladder; `third_party/sanghuynhxuan__webgl-game-skills/skills/game-feel/references/recipes.md`: "A button", "A card, piece or tile", "Tap timing", and of "A win" only this: hold still for 200 ms, and the button works from the first moment; `third_party/sanghuynhxuan__webgl-game-skills/skills/game-feel/references/faults.md` when a tester says "but I pressed!". From `third_party/sanghuynhxuan__webgl-game-skills/skills/game-feel/scripts/feel.js` take `Buffer`, `Grace`, `squash` and `late`; springs come from the kit. Leave out shake, freeze, slow motion, white flashes, flying bits and vibration, and the recipes for blows and explosions: this is a page to read. The answer to a press is in the thing itself: the peg opens, the wheel swings wider.
6. **Start, pause, end.** `third_party/debuffjp__2d-web-game-skills/skills/2d-web-game-best-practices/references/lifecycle.md` LIFE-1, 2, 4 and `third_party/sanghuynhxuan__webgl-game-skills/skills/webgl2-game-engine/references/shell.md`, "Saving" and "Whose hand is it?". No title screen, no menu, no full screen, no gamepad.
   - It pauses when less than half of it is visible, when the tab is hidden, and, when it has a clock, after 20 seconds without a hand. Coming back shows it as it was, and the button says "go on". It never goes on by itself. A kind without a clock draws after each input until things have settled, and asks for no frames in between.
   - Nobody loses. There are good endings and funny ones. No score is asked for, no list of the best, no "try again" in the way: the way on is always open.
   - The end stands still for a moment, then settles into the picture the next scene needs. "Once more" is small and next to it.
7. **Sound** comes from the `sound` pack. Off by default, its own switch, made only after a press.
8. **What is remembered.** One key in `localStorage`, with a version and inside `try`: finished or not, "without hurry", sound, and at most what the player made. Only on the visitor's own device, sent nowhere, no name, no date. The page works the same when it cannot be stored.
9. **Stand.** States: `waiting`, `playing` (a change with four moments), `paused`, `done`, `done-badly`, `without-hurry`. Each one sets the seed and steps the rules to its moment, played by a small bot through the same input as the hand, so the picture is always the same. The stand page also lets the bot play 20 seeds with `sim()`, once with an average and once with a beginner's hand; write the lengths into `notes.md`.

Code taken from an embedded file into the site keeps its licence text beside it and gets a line in `credits.txt`.

## Finished means

- Somebody who has not seen the plan gets from Start to the end on 375 px with one thumb, without asking what to do. Rule read and first right move within five seconds.
- The bot with a beginner's hand finishes in 20 to 60 seconds in 20 seeds of 20. Doing nothing, mashing, and holding for ever do not win and do not break it.
- A thumb that starts on the picture and moves up scrolls the page, before, during and after the game.
- The whole game by keyboard alone, and once more "without hurry". Escape leaves it; the focus is never lost.
- With less motion nothing moves before Start, and the end can be reached.
- Scrolled away in the middle: no frames asked for, no sound. Left alone in the middle: at rest within a minute.
- Played twice in a row, the second time is like the first. Storage blocked: same game, no error.
- Read without playing, the story has no hole. The critic is told to try exactly this first.
- One sentence from a player names the subject: "I got the apples in before the hail", not "I got 8 points".
