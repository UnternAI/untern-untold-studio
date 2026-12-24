---
name: look
use_when: type, colour and layout are still open, or the first pictures could belong to any other page
not_when: the owner has a finished design and wants it kept; then only step 1 and the checks
---

# Look

Type, colour and layout that somebody chose for this subject. Short names in this file:
- `IM/` = `third_party/pbakaus__impeccable/.claude/skills/impeccable/reference/`
- `FD` = `third_party/anthropics__skills/skills/frontend-design/SKILL.md`
- `DM` = `third_party/google-labs-code__design.md/docs/spec.md`
- `TA` = `third_party/nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/taste.md`

## Does this story want it?

Nearly every page does, and most need only form 1 or 3. Ask: cover the name and the pictures; can you still tell what the page is about? A person is not their profession's cliché, a shop is not its trade's. A law firm wants a quiet page set perfectly. A toy maker may want colour over the whole screen.

## What to make

1. **A world from the subject.** Ground, colours, type and lines come from one thing its people know by heart: a timetable, a seed packet, a score, a dress pattern. For hobbies, places, trades. The visitor feels "this is ours". *Smallest:* the look note and one finished phone screen.
2. **Type as the picture.** The letters do the work of the image: size, weight, a word that behaves like the subject. For a voice, a name, an idea, or when there are no true pictures. *Smallest:* one word at full width, one reading size, two weights.
3. **A quiet page.** One family, one ground, much space, one drawing that is worth it. For a paper, a law firm, a price list, grief. *Smallest:* a perfect column of text at 375 px.
4. **One object is the page.** Seen once, at one scale, from one side; the words live on its real surfaces. For a product or an old thing. *Smallest:* the object with a title and a link on it that read as a title and a link.
5. **The owner's own look, finished.** Their colours, letters and signs are facts. Repair contrast and rhythm; do not replace them. *Smallest:* their colours given jobs, their typeface or an open one close to it.

## How

1. **Take in what exists.** Logo, sign, packaging, an earlier site. If the owner has a `DESIGN.md`, `DM` explains how to read it.
2. **Find the world.** `IM/new-work-world.md`, steps 1 to 3 only: what this kind of page always looks like, its opposite, then seven concrete things from the world of the people it is for, from at least three families of material. **Stop before step 4.** From there the file runs a program we do not have; "no substitute, no skip" is about that program. In this studio separate idea people and the chooser do that job. The later paragraph that lets you invent demonstration material does not apply: facts come from the reference.
3. **Let the world carry the page.** `IM/mode-persuade.md`, "Comps", read as advice on the page itself: the world is what the page is built on, never a painting of it, and every link still reads as a link. Ignore the numbers of comps and `visualize.md`.
4. **Write the look note**: the "world" part of `plan.md`, and `look` in `assets.json`. Use `DM`, "Section Order", as the list of what must be decided, and "Schema" for the way to write values: colours by job with exact values, two typefaces at most with sizes and line heights, spacing steps, corners, how things move, how it speaks, do and don't. Skip external references, components, token rules and unknown content. No program reads our note; people do.
5. **Hold it against the habit.** `FD`, "Process": the five looks machines fall into, and the second pass: would the same note come out for a similar subject? Then change it. Also "Restraint and self-critique". Where it says to ask the client, use the fact sheet.
6. **Type.** `IM/typeset.md`: "Set the system", "Apply", "Line breaks", "Optical alignment". Skip the mechanical scan and "Live-mode". Files come with the page, open licence read, only the weights used, every accent of the language looked at in the real size. Some languages stack two marks on one letter: give display lines room.
7. **Colour.** `IM/colorize.md`: "Choose a strategy", "Apply at system scale", "Contrast and perception". The colours come from the light of the scene. `TA`, "Colour": the paragraph about redefining ink on a subtree saves an hour on pages that change from light to dark.
8. **Layout.** `IM/layout.md`: "Layout assessment", "Set the spatial thesis", "Apply". Compose at 375 px first. `TA`, "Text over media" and "The squint test".
9. **Motion of the interface.** `IM/animate.md`: "Find the job", "Set the motion thesis", "Hover". One thing moves with intent, the rest answers quietly. The way through the story belongs to `craft/motion.md` and the pack `motion`. Skip "Native", the capture commands and the reviewer.
10. **Before every hand-in.** `IM/craft-floor.md`, both lists, on the rendered page. Skip its commands (`impeccable shot`, `font-fetch`); use our picture tool and files you fetched and checked yourself.

### Where the guides disagree

| Question | Here |
|---|---|
| small label above a heading | none. Numbers only when the order is information |
| one word of a headline in another colour or style | no |
| nearly black grounds | only when they take the hue of the light in this scene; never as a neutral |
| serif or not | either, with a reason from the subject. "Elegant" is not one |
| typefaces named as good or bad | names wear out. Choose for this text and this language, and check the licence |
| dashes in the text | as the language of the page uses them. Not as a habit |
| blur, glass, shadows that move | no. Transform and opacity, or one canvas |
| grain | in a material, not laid over the words |
| text sizes on a phone | 16 px to read, 13 px for labels, as in `craft/phone.md` |

## Finished means

- The look note fits on half a page. Every value has a job, and one line says where it comes from in the subject's world.
- With name and pictures covered, a stranger guesses the field from the first phone screen.
- None of the five habits in `FD` is there, or the plan says why this subject needs it.
- Measured on the rendered page: text 4.5 to 1, large text and controls 3 to 1, at the worst moment of a moving ground.
- Sizes, spaces and corners in use are those of the note. Count them; more than the note names is a finding.
- Blurred until no letter can be read, first thing, second thing and groups are still clear, at 375 and at 1440 px.
- At 375 px no headline breaks inside a phrase or leaves one short word alone, unless meant. No sideways scroll, also with the text enlarged to 200%.
- All letters come from our files: no gaps, no fallback for single accents, no jump when they load.
- By keyboard, focus is visible on every ground. Hover adds nothing that a thumb misses.
- With less motion, and when nobody touches it, the page looks composed and not stopped.
- Beside the other pages of the register it does not look like their sister.
