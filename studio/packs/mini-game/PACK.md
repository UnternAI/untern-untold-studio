---
name: mini-game
use_when: the subject has one gesture of its own that a stranger can try in a minute with one thumb, and trying it says more than reading about it
not_when: grief, illness, war, law or money trouble; no gesture in the facts; a mascot or a scene that answers the hand is already the lively thing of the page
---

# Mini game

If the brief calls for scrolling as the only input, use [Scroll play](../../craft/scroll-play.md) for the interaction instead of the start and pause controls below. Preserve the learning goal and make skipping possible.

One small thing to do, with one rule, that belongs to this story and to no other. It takes 20 to 60 seconds. Nobody has to play it.

The frame is made: `kit/game.mjs` has Start, input, pause, "without hurry", the end and the test. You make the rule and the picture. A worked example, a smith who bends a hook, is in `tests/fixtures/kit/game/`: the rule and its players in `play.mjs`, picture and stand in `index.html`.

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
| **On the beat** | press when two things meet | drummer, loom, rowing | eight good pushes and it runs by itself; a miss costs a little swing, never the start |
| **Hold and let go** | holding makes it grow, letting go decides | baker, glass blower, smith, coffee, darkroom | three pieces, each wants another moment; all three stay on the table as they turned out |
| **Keep it steady** | lean left or right against what pushes | tray of glasses, kite, tightrope, potter | one crossing of 25 seconds; leaning too far spills some, you still arrive |
| **Put in its place** | slide a piece to where it belongs | archive, workshop wall, typesetter, seeds, a CV made of real tools | six pieces, no clock; near enough is pulled in; a wrong place gives it back softly |
| **Set and see** | turn one thing, then watch what follows | lens, tuning, water gates, a paper with one parameter | one dial, one result from the true formula, the last three tries stay visible |

The last two have no clock at all: give the rule `rests`. Take them for quiet stories.

## Where it stands

- **As the peak:** the story led up to this gesture. Quiet scene before it, most room on the page.
- **Between two scenes:** short, 20 seconds, and it hands its last picture to the next scene.
- **At the end:** the visitor has learned enough to try. The played thing stays in the last picture.

**The story is complete for somebody who never plays.** In the state `waiting` the scene is drawn finished, in the owner's version, with the same words and the same fact. Nothing after it says "you missed". What a player did may change a detail later on (their loaves in the window); without playing the detail is there too.

Plain canvas or SVG does for all six kinds. If the page has a three.js scene, play with the model that is there. A game that needs an engine has a page of its own, linked from the story.

## How

1. **Rule.** `third_party/abagames__one-button-game-builder/knowledge/one_button.md`: the headings under "Unique Actions" and "Hold-Down" are a list of what one press can mean. Its "Conclusion" is the test: drumming on the button and holding it for ever must not win. Ignore points and enemies. Write rule, kind, place and fact into the plan.
2. **Copy the starter.** `kit/game.mjs` and `kit/motion.mjs` into the site; read the comment at the top of the first. Copy `play.mjs` of the example as the form of your rule: `start`, `step`, `tell`, about 60 lines. The state is a plain object, chance comes only from `hand.chance()`, waiting is counted in the state and not with `setTimeout`. Play it with a list of inputs in Node before you draw anything.
3. **Grey boxes on a phone.** `draw(state, how)` only shows. If the game lives in the story's canvas, let `draw` keep both values and call the story's `wake()`, and make `data-part="picture"` an empty element over that part of the canvas. If it is not pleasant with grey boxes, change the kind now.
4. **What the frame leaves to you.**
   - The rule stands in words beside Start. The button is 64 px or more, under the picture near the thumb; the picture is at most 70 % of the screen high. Do not set `touch-action` yourself.
   - `hand.down` that ends without `released` means the finger went scrolling: put the thing back, no penalty.
   - `hand.calm` is "without hurry": nothing comes nearer, the beat is slower, the right moment waits for the player. Same game, same ending, never called easy.
   - Widen the window by about a third after each miss. `third_party/sanghuynhxuan__webgl-game-skills/skills/headless-game-testing/references/bots.md`, only the table and "Where the error goes", says how far real hands are off; begin with 0.2 s to each side.
   - `tell(state)` says how it began, what counts ("three of eight"), what went wrong and how to do it better, and how it ended. No meaning by colour or sound alone.
5. **Feel.** `third_party/sanghuynhxuan__webgl-game-skills/skills/game-feel/SKILL.md`: steps 1, 2 and 6 of "Order of work", the rows on buffer and grace in "Numbers to start from", levels 0 to 2 of the ladder. In `references/recipes.md` beside it: "A button" and "A card, piece or tile". Leave out shake, freeze, slow motion, flashes, flying bits and vibration: this is a page to read. The answer to a press is in the thing itself: the peg opens, the wheel swings wider.
6. **The end.** Nobody loses. There are good endings and funny ones. No score, no list of the best, no title screen; the way on is always open. The end settles (`settle`, in seconds) into the picture the next scene needs. "Once more" is small.
7. **Sound** comes from the `sound` pack. Off by default, its own switch, made only after a press.
8. **What is remembered,** if anything: one key in `localStorage`, with a version and inside `try`. No name, no date, sent nowhere.
9. **Stand.** States: `waiting`, `playing` (a change with four moments), a kind answer to a mistake, `paused`, `without hurry`, `done`, `done, crooked`. Each is set with `play(inputs, { seconds })`, so the picture is always the same. Export the lists of inputs beside the rule: one who does it right, one who does nothing, one who does it wrong.

## Finished means

- `play()` in Node: the right hand wins; doing nothing, drumming and holding for ever do not; the wrong hand gets an answer that says how to do it better. Give `play()` a function instead of a list and you have a clumsy player: with a beginner's hand it finishes in 20 to 60 seconds in 20 seeds of 20. The lengths are in `notes.md`.
- Somebody who has not seen the plan gets from Start to the end on 375 px with one thumb, without asking what to do. Rule read and first right move within five seconds.
- A thumb that starts on the picture and moves up scrolls the page, before, during and after the game.
- The whole game by keyboard alone, and once more "without hurry".
- With less motion nothing moves that the rule does not need, and the end can be reached.
- Read without playing, the story has no hole. The critic is told to try exactly this first.
- One sentence from a player names the subject: "I got the apples in before the hail", not "I got 8 points".
