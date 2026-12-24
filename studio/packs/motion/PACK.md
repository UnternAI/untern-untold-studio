---
name: motion
use_when: things arrive, change, answer a hand or leave, and how they do it should say what they are
not_when: the page is a quiet read with one still picture; then craft/motion.md is enough
---

# Motion

`craft/motion.md` holds our rules: scroll is the reader's hand, the page owns the pace, one peak. This pack is the craft below them. Its guides were written for app screens. We take their eye for weight and order, not their buttons.

## Does this story want it?

- **A product or a tool:** yes. How a lid closes says more than a line about quality.
- **A person or a hobby:** yes, when the subject has a movement of its own: a stroke, a throw, a stitch. Take the timing from the real thing.
- **A shop or service:** one or two movements, calm, the same everywhere.
- **A place:** mostly life at rest and one slow journey.
- **A paper or an idea:** when the change is the message: before and after, cause and effect.

## What to make

| Form | The reader feels | Smallest complete version |
|---|---|---|
| **Arrival by scroll** | "I am bringing this here" | one lead part and one that follows, both a function of `at`, right in both directions |
| **Life at rest** | "it is there, it waits" | two slow movements with unrelated periods, driven by `life` |
| **Answer to a hand** | "it noticed me, it has weight" | follows 1:1 while held, goes on at the speed of the hand, settles |
| **Words that come in** | "now I read" | one short rise per block, once, readable at once |
| **Join of two scenes** | "it is the same thing, further on" | one object that stays on the screen while everything around it changes |
| **Leaving** | "that is over" | simpler and shorter than the arrival, along the same way |

## How

`E` stands for `third_party/emilkowalski__skills/skills`, `L` for `third_party/lottiefiles__motion-design-skill/skills/motion-design`.

1. **Give each scene its movement.** `L/director/emotion-mapping.md`, columns "Character" and "Path", and the table "Path as Emotional Language". Write one line per scene into the notes: feeling, path, heavy or light. Two neighbours with the same line: change one. Ignore its durations for anything that scroll moves, and its colour and context tables.
2. **Cast the parts.** `E/choreograph/SKILL.md`, steps 1 to 3 and 5: lead, support, decoration, static; together, overlap, sequence or carry. Most groups get smaller here. "Carry" is how two scenes are joined.
3. **Translate time into way.** A guide says "80 ms later"; a scroll scene has no milliseconds. A delay becomes a shifted piece of the way, so it is right at every speed and backwards:
   ```js
   const x = at - 3;                                  // scene 3: -1 at the stop before, 0 here, 1 at the next
   lid.turn(span(x, -0.8, -0.2));                     // the lead travels far
   hinge.turn(smooth(span(x, -0.45, -0.1)));          // support starts while the lead still moves
   ```
   `at` is already eased between two stops. Long travels take plain `span`; `smooth` is for short pieces. Easing twice makes things stick. Everything has arrived a little before 0, so that the stop is a finished picture.
4. **Give it weight.** `L/director/disney-principles.md`, numbers 2, 5, 6, 7, 8: a small move against the direction first, parts that trail, slow in and out, arcs, one side effect. Then the table "Material-Based Easing" in `L/reference/timing-easing-tables.md`. With `Spring` from `kit/motion.mjs` at `stiff: 120` it means:

   | Material | `damp` | Goes past the target by |
   |---|---|---|
   | metal, stone, glass | 22 | nothing |
   | paper, water | 15 | about 5% |
   | the default of the kit | 14 | about 7% |
   | rubber | 10 | about 20% |

   With another `stiff`, the point without overshoot is `damp = 2 * sqrt(stiff)`. Camera, text and page never overshoot: `Follower`.
5. **Life at rest.** `L/patterns/ambient-continuous.md`, "Breathing", "Floating", "Layered floating": its sizes and periods are a good start; halve the size for anything next to text. Make it with `life` and `drift`, not with endless CSS animations: only `life` runs down when nobody is there. Ignore shimmer, sparkles, spinners, pulsing buttons and parallax by mouse.
6. **Answer to a hand.** `E/gestures/SKILL.md`: the two phases, "Interruptibility", "Linked values", "Touch checklist". For us:
   - While held, set the value directly. On release hand the speed over: `spring.push(v)`. On a new touch start from `spring.x`, wherever it is.
   - Turn and drag sideways, with `touch-action: pan-y`. A vertical drag would take the scroll away from the reader.
   - The same `spring` answers the arrow keys, on a thing that can have focus and says what it is.
   - Then try to break it: `E/interrupt-ui/SKILL.md`, steps 2 and 3.
7. **Words and small parts** are the one place for milliseconds. `story` puts `is-here` on the scene; use CSS transitions, never keyframes, since the reader may turn round halfway. Durations by element from `L/reference/timing-easing-tables.md`. One entrance per block, 8 to 16 px, no letter by letter. The hidden start is set by a class that a script adds, so without scripts all words are there.
8. **Frames.** `E/animation-performance/SKILL.md`, "What You Animate", "Two Traps That Look Correct" and the symptom table. Answers of small parts belong to CSS: they stay smooth while the canvas works.
9. **When it feels wrong,** find the sentence in `L/reference/troubleshooting.md` ("robotic", "cheap", "too distracting") and change one thing. If the cure is "add a layer", first try to take one away.

## What to ignore in these guides

- Everything for React, Motion, Base UI, Vaul or Tailwind, export tools, and links to other skills or recipes that are not here.
- The lines that say how to reply when the skill is called alone, and required output tables.
- "Always three layers", squash and stretch on things that are not soft, bursts, confetti, shakes, hover that enlarges, dimming everything else.
- "Never linear": a wheel, a belt, the sun and the way of a scroll run evenly.
- Their advice for less motion keeps fades. Ours is stronger: `still` shows the finished picture of the nearest stop. Only the answer to a touch may fade, in at most 200 ms.

## Finished means

- Scroll to a stop, past it and back: the picture is the same. The builder's sheet shows it for every scene.
- Around each stop, for a sixth of the way on both sides, only life at rest moves.
- Cover the words: the scenes can still be told apart by how they move, and exactly one is the peak.
- Every moving thing can be interrupted at a third and at two thirds of its way without a jump, by hand, key and scroll.
- A thumb that starts on the draggable thing and moves up scrolls the page.
- Untouched for a minute, everything runs down softly and the page draws no more frames. A touch wakes it from exactly there.
- Less motion: every stop is complete, nothing travels, no words are missing. The same without scripts.
- On a phone no frame waits for layout; the slowest scene was measured, not the first one.
