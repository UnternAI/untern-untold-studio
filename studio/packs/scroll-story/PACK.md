---
name: scroll-story
use_when: something changes from the first screen to the last, and the way there can be felt; most stories
not_when: people come to look something up, compare or buy at once; give them a good short page and one good ending
---

# Scroll story

The order of feelings, one peak, scenes that differ, and a pace we own. The guides below come from scroll-craft. In this file `SC/` stands for `third_party/nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/`.

## Does this story want it?

Write the first and the last screen in one sentence each. If nothing has changed between them, there is no scroll story yet: go back to the ideas. If the change can be told in one picture, make that picture and stop.

| Content | Usual shape (forms below) |
|---|---|
| a person | 5 with few chapters, or 1 along one ordinary day |
| a hobby, a craft | 1 or 2: the hand does something |
| a shop, a service | 3, or 4 for before and after; short, the action near from the first screen |
| a product | 2 when it can really be worked, otherwise 1 |
| a place | 1, one world without cuts |
| a paper, an idea | 5, or 2 with the experiment in the visitor's hand |
| an event, a sport, music | 6 |

## What to make

Pick one and keep to what it forbids. Details: `SC/uniqueness.md`, section 2.

1. **One journey.** One world, fixed; the scroll travels through it. The visitor is carried. *Smallest:* five stops in one picture that never cuts. (2.1, 2.4)
2. **Something you work.** The scroll moves the state of a real thing: a mechanism, an instrument, an experiment. The visitor operates it. *Smallest:* one object, four states, each true. (2.3)
3. **A collection you walk through.** Same label for every piece, facts instead of praise. *Smallest:* four objects and an index that jumps. (2.6)
4. **Two sides.** Both are there all the time, until one wins. *Smallest:* one dividing line that travels from the middle to the edge. (2.7)
5. **Chapters, or type alone.** Each chapter has its own ground and its own thought. *Smallest:* three chapters, one picture or one huge word each. (2.2, 2.5)
6. **Quick cuts.** Short scenes, no holding, one stop that is suddenly still. *Smallest:* eight cuts and one held picture. (2.8) It needs `hold` near zero, and the peak held in a layer that does not scroll.

## How

1. **Feelings first.** Read `SC/feel.md`, sections 1 to 3, before `plan.md` is written. One line per scene: the feeling, then what on the screen causes it. Two neighbours with the same word: cut one. The worked curves show the form; do not copy their content.
2. **Choose the shape.** Read `SC/uniqueness.md`: section 1 once, as a warning, then the one shape you chose in section 2, then section 3. Make one thing that only this page has. Section 4 applies when the run gave you a register of earlier pages: differ from each of them in four of the six points. Without a register, skip it.
3. **Set the pace.** `SC/feel.md`, section 5. The peak gets the longest scene and a quiet one before it. Prices, dates and lists get little scroll.
4. **How a scene moves.** `SC/devices.md` is a list of moves, not of parts to install. These parts hold without its engine:
   - 2, "The cue contract": the first text is there from the start, a text has a plateau and not only a moment, only the last scene holds to the end.
   - 3, "Measure the overflow" and "Reduced motion": a sideways row must be wider than the window, and reachable without motion.
   - 4, last paragraph: a wipe cuts tight letters.
   - 6, "Layered scenes": small differences of speed, solid ground below every layer.
   - 7: only real numbers. Here that means a number with a fact id.
   Skip 1 and 9. Use 5 only for lines, never for single letters.
5. **Depth on the first screen**, when the story has a space. `SC/hero-depth.md`, "Plan the depth", "Choreograph restrained motion", "Art-direct mobile separately". Its photo cut-outs apply only to pictures the owner gave or that are openly licensed. In a drawn or built scene the layers already exist. Skip the approved examples.
6. **Presence.** From `SC/feel.md`, section 4, take one thing at most, and one that works for a thumb: something arrives when the reader stops, or a trace of the way fills up. Leave out what needs a pointer, and speed that blurs the picture.
7. **Floor for the page.** `SC/taste.md` before the first markup: "Spacing", "Text over media", "States and content". Type and colour are decided in the pack `look`.
8. **Cold reading.** After each round do `SC/feel.md`, section 6. The critic writes one word per stop without having seen the curve; the lead compares it with the plan. Where they differ, the page is wrong and not the plan.

### Their words, our things

| In their files | Here |
|---|---|
| `data-sc-span` | the height of the scene in CSS |
| `data-sc-dwell`, "the plateau" | `hold` in `kit/story.mjs` |
| `--sc-p`, progress of an act, 0 to 1 | `at` and `local`; `local` is 0 at the stop and runs from about -0.5 to 0.5 |
| `data-sc-cue`, `reveal`, `drift`, `parallax` | a function of `at` in your `draw`, eased with `kit/motion.mjs` |
| other `--sc-…` values | your own CSS values from the look note |
| BRIEF.md, FINGERPRINTS.md | `plan.md`, the register of the run |
| `shoot.mjs`, "the harness", `sheet.png` | our picture tool and its contact sheet |
| acts, 8 to 14 windows high | five to eight scenes; the length follows from the pace |

### Leave out

- Everything about clips, video generation and "worldflight". The sentence that a continuous world REQUIRES that mode is about their engine. Here it is one canvas behind the text.
- Links to `assets.md`, `verify.md`, `worldflight.md`, `worlds.md` and `approved-collection.md`: not embedded.
- The magnetic button, the pointer spotlight, tilting cards, grain laid over the text.
- Questions to the owner beyond the three the lead may ask.
- Typefaces named there whose licence you have not read. Some are free to use but not open.

### On a phone

Decide for each scene whether the scroll is needed there. Keep it when the change itself is the point: time passes, something turns, a distance is covered. When the steps are as clear side by side, stack them as finished pictures one below the other. This question comes from [Responsive scrollytelling best practices](https://pudding.cool/process/responsive-scrollytelling/) by The Pudding; we link it and do not embed it. Fewer stops than on a desktop is fine. A different story is not.

## Finished means

- The plan holds one feeling per scene and exactly one peak. A cold reader's words match in at least three of four scenes, and the peak is the one they name.
- "It is the page where …" ends with something that happens to the visitor.
- On the contact sheet the peak is the largest change and the longest scene, and the scene before it is quiet.
- No two neighbouring scenes share feeling, composition and way of moving.
- Every stop is a finished picture with its text. The picture halfway between two stops is good too: no empty ground, no half-faded words over each other.
- Backwards works as well as forwards. Nothing takes the scroll away or scrolls for the reader.
- At 375 px with one thumb the story is the same, and no meaning needs a pointer.
- By keyboard, links and headings come in the order of the story, and focus never lands in a scene that is out of sight.
- With less motion there is one finished still per scene, and all words and all items of a row can be reached.
- Left alone, the page comes to rest on a complete picture.
