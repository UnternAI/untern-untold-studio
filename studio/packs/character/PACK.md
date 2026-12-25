---
name: character
use_when: somebody in the facts does the work, lives there or waits there, and the story is clearer or closer when we watch them do it
not_when: grief, illness, law, money trouble; the figure would only decorate or point at text; a game is already the lively thing of the page. Beside a thing in 3D or a scene that answers the hand it may act, but then it does not answer taps
---

# Character

A mascot, or a person or animal who acts in the story. It has a body, a job and a few true gestures. It acts; the words stay with the page.

## Does this story want one?

| Content | Usually | Who |
|---|---|---|
| a person, a CV | seldom | the tool or the animal beside them. A drawn figure is never offered as the real person: small, from behind, or no face, unless the owner supplied and approved the drawing |
| a hobby | often | the animal, the thrower, the kite: whoever makes the gesture |
| a shop or service | if people come back, or come with children | bakery, toys, vet: yes. Clinic, lawyer, bank: no |
| a product | if it does something nobody sees | the one who does the hidden work. Not the product with a face stuck on it |
| a place | if somebody belongs there | the heron, the lighthouse keeper, the cat of the station |
| a paper, an idea | if a small body can go through it | the walker on the graph, the ant on the ring: it stands for a quantity and moves by the true rule |

It is childish or in the way when one of these is true. Then leave it out and say so in `plan.md`:
- Take it away in your mind. Nothing is harder to understand and nobody is missed.
- It looks at the visitor all the time instead of at the thing the page is about.
- It says in a speech bubble what the text already says, or appears by itself to offer help.
- It is cheerful where the visitor is worried, or it makes an expensive, quiet thing look cheap.

## What to make

| Form | Suits | Smallest complete version |
|---|---|---|
| **Traveller**: goes the way of the story, moved by the scroll | a route, a day, a life of an object | rest, walk, one act of its own at the peak, an arrival |
| **Resident**: lives in one scene, best the last one, and answers a tap | place, shop, hobby | rest, look, greet, sleep |
| **Worker**: does one job again and again; the scroll shows its steps | craft, product, how something works | rest, its own act in three clear moments, think |
| **Measure**: small, shows how big or how far | building, landscape, paper | rest, walk, look |

One character for a page. A second only if the story is about the two of them. A group is a crowd with two or three faces in good light and close; the others stand in half dark, turned away, of different age, height and weight. A dozen equal faces in full light read as mannequins.

**A person with a thing in 3D** (`object-3d`). The thing is what the visitor turns or opens; the person holds it, uses it, waits beside it, moved by the scroll. One maker builds the thing with its true size and says where it is held: a point, a direction, a radius. The other brings the hands there. One light, one scene, one stand that shows both.

**Actions.** The full set, and how each reads at 120 pixels. Make only those with a scene in `assets.json`; add the one verb that only this character has. That verb is worth more than any other.

| Action | What is seen | Length | For the stand |
|---|---|---|---|
| rest | breath of 1 to 2% of its height, a blink now and then, once in a while the weight goes to the other foot | 3 to 4 s | loop; t = 0 is the still picture |
| look | the head goes first, the body follows. Turn the head: moved pupils alone are not seen when small | 0.4 s there, hold, back | loop with a held middle |
| walk | feet stay where they were put, see step 5 | by distance | loop, one cycle |
| greet | the arm goes up, two small waves, down. No lines beside the hand | 1.2 s | loop, name the moment with the arm up |
| startled | 0.1 s smaller, then up and open, hold, settle. Once for each cause | 1 s | loop, name the moments |
| think | gets quiet, head to one side, one small thing repeated with its tool. No three dots | 2 to 3 s | loop |
| celebrate | gathers, one jump or one lifted tool, lands. Only at the peak or the end. No confetti | 1 s | loop, name the top |
| sleep | lies down, then slow breath; waking is lying down in reverse | 1.5 s, then 5 s a breath | "lies down" is a change, "asleep" is a loop |

## How

**1. Who is it?** Go through `facts.json` and underline the verbs: who carries, waits, turns, repairs, comes back every evening? Write three sentences of the form "the ... who always ..., because (fact id)". Choose the one who could not stand on another site. A round body with two dots for eyes, a robot, an owl with glasses fit everywhere, so they fit nowhere. Then read:
- `third_party/jacky-0218-lung__character-ip-design/skills/designing-character-ips/references/super-symbol.md`: the four ways to make one trait much too large, and the warning signs. One trait, not three.
- `third_party/jacky-0218-lung__character-ip-design/skills/designing-character-ips/references/appeal.md`: "Statue check" (break the symmetry in one place), "Detail budget", "The gap" (one contradiction). `third_party/jacky-0218-lung__character-ip-design/skills/designing-character-ips/references/verification-tests.md`: only the silhouette test. Part of these files is in Chinese. Ignore stickers, plush toys, catchphrases, market talk, and the famous figures except as warnings. Our colours come from `look`.

**2. Choose the way to build it.** Take the first that fits the world of the page.

| Way | When | Price |
|---|---|---|
| **SVG with joints** | a drawn, flat world; seen from the front or the side | 10 to 40 KB, any action can be added later, sharp at every size |
| **3D in code** | the page already has a three.js scene, it is seen from several sides, or its hands hold a thing | `kit/figure.mjs` is the start; near faces about 38,000 triangles, far ones 13,000 |
| **Sheet of frames** | a painted look code cannot give, a picture tool exists, and the owner allows it | one base picture and one picture for each action, often made twice; fixed gestures; 200 to 600 KB |

**3. One body, moved by a number.** In 3D the starter does this already. For a drawing: here the SVG and page sources below differ from us: they loop by themselves with CSS `infinite` or a timer. Our module has `build()` and `pose(action, t)` and no clock: the same t gives the same picture. Take their joints, layer order, angles and periods; leave their `@keyframes`, `:hover` swaps and cross-fades. Write each keyframe as a function of t that sets the `transform` attribute, `rotate(angle x y)` with the joint as x y; then no `transform-origin` is needed. Every action starts and ends in the rest pose. To change action, blend joint angles for 0.2 to 0.3 s; never fade two drawings over each other.

**4a. SVG.**
- A figure with arms and legs: read all of `third_party/abhiramdadi17__mascot-skill/svg-mascot-creator/references/rig-anatomy.md`, the "Grouping convention" in `third_party/abhiramdadi17__mascot-skill/svg-mascot-creator/references/animation.md`, and open `third_party/abhiramdadi17__mascot-skill/svg-mascot-creator/references/example-poses/01-neutral-animated.svg`. What counts: fixed shoulders and hips, limbs drawn twice for an outline, one layer order. In `third_party/abhiramdadi17__mascot-skill/svg-mascot-creator/SKILL.md` section 3 counts: head and trunk are the same in every pose. Give arms and legs a group at elbow and knee as well; their limbs turn only at the shoulder. Do not copy the man with hoodie and laptop, his proportions, the arcs and sparks, or the plain shadow if the scene has its own light.
- A body that is mostly head: `third_party/zluckyhou__living-logo/references/rig-spec.md`, "Slots" and rule 3b, how the whole head turns. In code, for a head turned by p: eye x = R sin(26 deg +- p), eye width times cos(26 deg +- p). `third_party/zluckyhou__living-logo/references/motion-presets.md` gives amplitudes, `third_party/zluckyhou__living-logo/references/states.md` shows how the size and speed of the head turn alone tell waiting from working. Ignore marks, stickers, the three-colour rule and all overlays. Eyes cut out as holes only work in front of a plain ground; before a scene, draw them.
- Flat is not empty: folds, a worn edge, the pattern of the cloth, drawn once, finest at face and hands. Put a prefix before every id.

**4b. 3D.** Copy `kit/figure.mjs`, the folder `kit/figure/` and `kit/motion.mjs` into the site before you build anything. It is a person of flesh, cloth and hair with joints down to the fingers, one draw call each, no light of its own. Its first lines show how it is called. You decide who it is; do not ship its defaults.
- **Who.** `height`, `build`, `form`, `age`, `skin`, `hair`, `clothes`, `face`, `seed`. Clothes are `top`, `bottom`, `coat`, `apron`, `shoes`, each with colour and cut; `clothes.wet` is 0 to 1, or a function of the height: rain wets from above, wading from below. What the starter has no word for (a hat, a badge, a tool belt) is a mesh of your own, added to `bones.head` or `bones.chest` and measured in parts of the body height; that is where the one trait of step 1 goes. For another build or face: `third_party/img2threejs__img2threejs/grimoire/character/reconstruction.md`, "Proportion System" and "Character Materials"; ignore its scripts and gates, and faces from photographs.
- **What it does.** `pose(name, t)` first, it sets the whole body: `stand`, `sit`, `bow`, `walk` (t is the way in metres). Then the hands, then `look(point)`. A verb of your own is a new entry in `poses`, made of `foot`, `trunk`, `hang` and `reach`.
- **A hand that holds.** `grip(side, point, direction, { radius })` closes each finger until it touches and turns the wrist; the thumb lies toward `direction`. Give the true radius. It returns the metres that are missing: above 0 the thing is too far away, so move the feet or the thing, never the hand beside it. Let the thing run on past the hand. Picture it from close by.
- **A group.** `group(THREE, { count, near, look, … })`: the near ones whole and in your lamp, the rest turned away and darker. Give it your colours, and give the people the facts name their own entry in `people`. On a phone set `width` to 1.6 and `near` to 2.
- Mannequins come from these four: hair in one smooth piece, the same trunk for everybody, arms straight down, an open hand beside the thing. Look for them on every sheet.

**4c. Sheet of frames.** Only if the owner has a picture tool and allows it; it may cost money. First `craft/assets.md`, "Painted pictures".
- The words: `third_party/openai__skills/skills/.curated/hatch-pet/scripts/prepare_pet_run.py`. Do not run it, it is made for one app. Read `STATE_PROMPTS`, `STATE_REQUIREMENTS`, `base_pet_prompt`, `row_prompt` and `create_layout_guide` (a picture with empty slots that goes along with each request). Put your character, `look` and actions in, take the app's name out. In their list `running` means working, not running. Timings: `third_party/openai__skills/skills/.curated/hatch-pet/references/animation-rows.md`. Faults to look for: `third_party/openai__skills/skills/.curated/hatch-pet/references/qa-rubric.md`, without its sizes and file names.
- Order: four different base pictures, the lead chooses one, only then the actions, each made from the base and never from words alone. A wrong base is wrong in every row.
- After every request open the file. A tool may say "done" and have written nothing.
- Remove the ground with `third_party/dwdestiny__codex-visual-asset-skills/skills/transparent-visual-assets/scripts/prepare_transparent_asset.py` (needs Python with Pillow; else do the same in a canvas). Leave `--background` out: it then measures the corners, because the tool often paints another colour than you asked for. Never use `--trim` on a row, it loses the ground line. Pull the ground colour out of the edge pixels afterwards.
- Cut and join it yourself, about forty lines: equal columns, **one scale for the whole sheet** taken from the rest row, one ground line, room above for the jump, at least 4 px free on every side. Do not fit each frame or row to its own box: the figure then shrinks when it lifts an arm. Save WebP without loss.
- Learned the hard way: a hat or tool laid over a finished sheet slips, because it does not follow the head. Every look is a complete new sheet with every pose. A bigger copy is not a new look; the outline has to change. Loose sparks, smoke and thin hair do not survive the cutting. Checks that only count cells pass broken figures, so measure size and edges and look at every frame.

**5. Walking.** (`pose("walk", way)` of the starter does this.) The road moves the legs, not the clock: `t = distance / (2 * step) mod 1`. For half of the cycle a foot is on the ground and goes back exactly as fast as the body goes forward; in the other half it lifts and swings forward; the other foot is half a cycle later. The body is lowest when both feet touch. Short legs take short steps. When the reader scrolls back, it turns round first. When the scroll stops in the middle of a step, it finishes the step and stands. In a sheet, check that left and right leg really change places; picture tools like to kick the same foot twice.

**6. Living on the page.** Read `idle()` and `frame()` in `third_party/adryd325__oneko.js/oneko.js`: it notices, waits a moment, goes, gets tired, sleeps. That order is what makes it feel alive. Leave the rest: ours does not follow the pointer, does not lie over the page, does not use `Math.random`, and does stop.
- **Its place.** It stands on something that belongs to the scene: a shelf, a kerb, the edge of the picture. On a phone in the upper two thirds, above the words, 96 to 200 px high, and that room is kept free in the layout. Not in the lower right corner: thumb, browser bar and buttons are there. A traveller has a strip of its own, never the text column.
- **A tap.** The place to tap is a real `<button>` of at least 44 px with a name that says what happens ("Wave to the keeper"), in the tab order with a visible focus, laid over the figure and moved with it. It answers within 0.1 s with one gesture, finishes it, and rests. More taps meanwhile are not saved up. Under a mouse it only turns its head. No fact is hidden behind the tap. A figure that does not answer is `aria-hidden` and lets touches through.
- **Going to rest.** Rest, look, sleep run on `life` from `kit/story.mjs`. When nobody touches the page, `breath` goes from 1 to 0: use it to lie down, `lies down` at `1 - breath`, and the drawing stops with the figure asleep. The loop `asleep` is for a scene that shows the sleeper. A touch wakes it: it lifts its head, looks, rests. Without a sleep action the breath simply gets smaller. A blink takes its moments from `dice(seed)`.
- **Less motion.** `still` is true and `breath` is 0 as well, so ask for `still` first: draw the rest pose, awake. A tap shows the other pose for a second, without the way between; `wake()` of the story draws it, and once more to go back.
- **Off, and off for good.** If it moves by itself beside text, there is a quiet button near it or in the footer, 44 px: "Let the keeper rest" / "Wake the keeper". Keep the choice in `localStorage` (inside `try`), read it before the first drawing so that it never flashes up, and ask no second time. Off means: a resident stands still in its rest pose and has no clock; a traveller stands at the stops and does not walk. The story stays complete.
- **Without scripts** the rest pose is there as inline SVG or a picture.

## Finished means

1. Somebody who has not seen the plan says in one sentence who it is and what it does, and the sentence belongs to this subject only.
2. Filled with black it is recognised at 64 px. The actions can be told apart in `small.jpg`.
3. Every action in `assets.json` is on the stand and there is none without a scene. Greet, startled and celebrate are loops with named `moments`, because they end where they began. In a sheet, a row that leaves the ground has `jump` or `hop` in its name. The stand finds nothing.
4. The stand measures feet only in a sheet. For SVG and 3D put a mark on the ground under the standing foot: over one step on the page it does not slide by more than 1 px. What a hand holds is held: seen from close by, the fingers go round it.
5. No gap opens at a joint in the widest pose. Same head, same hands, same tool in all of them.
6. At 375, 430 and 1440 px, at every stop and halfway between, its box does not touch the box of any text, link or other button (its own tap button aside).
7. Tap, Enter and Space do the same. Ten quick taps give one calm answer and then rest.
8. After 70 seconds alone nothing is drawn any more, and one touch wakes it. With less motion nothing moves by itself. Switched off and loaded again, it is still off and does not flash.
9. The page without it was looked at too. If that is better, it goes.
