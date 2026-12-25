---
name: drawing
use_when: something flat, small or gone has to be shown, and one view of it is enough, such as a tool, a plant, a garment, a dish, a map, a floor plan or the steps of making
not_when: the reader must see it from another side or opened (object-3d), somebody acts in more than one way (character), a length means an amount (diagram), or the owner has a good photo of the very thing
---

# Drawing

A picture made of lines and flat colour, in code, as SVG or canvas. It stays sharp on every screen, and it can appear, change and be corrected.

## Does this story want one?

| Content | Usually | What |
|---|---|---|
| a person, a CV | often | the tools and places of the work, a map of the years. Not the face |
| a hobby | often | the gear laid out, the plant, the knot, the stitch |
| a shop or service | often | the way to the door, what is on the bench, the goods in one row |
| a product | sometimes | how to use or fold it. For the outside a photo, for the inside `object-3d` |
| a place | often | a map that leaves out everything except the way |
| a paper, an idea | sometimes | the set-up of the experiment, the animal, the machine. Amounts go to `diagram` |

**Where the line runs.**
- `object-3d` when the reason to look is at the back, inside, or in how parts fit. A drawing has one view and chooses it.
- `character` when somebody does two different things. A figure who does one thing in one scene may be drawn: from behind, at work, or only the hands.
- `painted` when the scene is soft and full, such as fog over a harbour, and no line would help. A drawing is sharper, lighter, free of charge, and can move with the scroll.
- `diagram` when a length or a count is a number from the fact sheet. Such a mark may be drawn with this pen, but its size comes from there.

## What to make

| Form | Suits | The visitor | Smallest complete version |
|---|---|---|---|
| **One thing** | the tool, plant or dish the story is about | sees it come into being, line by line | 5 to 12 shapes that overlap, its shadow, three details only this thing has |
| **The way** | a shop, a garden, a route | follows the last line to the door | water or one main street, three landmarks, true directions, the way, a mark, and a link to a real map |
| **The tray** | goods, gear, seeds, clothes | compares, finds the one that differs | 4 to 9 things, one scale, one hand, each with its name beside it |
| **The strip** | how it is made, a day, a season | sees one thing change in a frame that stays | 3 to 5 pictures from one function; only the named part differs |
| **The plan** | a room, a sewing pattern, a cut through a wall | understands how it is laid out | true proportions, thick lines where it is cut, two measures from the fact sheet |

## Start here

Copy `kit/draw.mjs` and `kit/motion.mjs` into the site. The starter has the hand: strokes that swell and thin out, outlines broken at the corners and on the lit side, hatching that gets denser away from the lamp and bows round the form, colour that slips off the line, shadows from one light, and the order in which it all appears. A worked page with a potting bench and a map is `tests/fixtures/kit/draw/index.html`. The shapes in it are examples; yours come from the real thing.

It has no style of its own. Set the hand once, in the shared module, from `look` in `assets.json`. In the table, `width`, `wobble`, `weight`, `gap` and `slip` go into `hand()`, everything else into `form()`:

| Look | Start values |
|---|---|
| ink and colour | `width` 3 to 3.5, `wobble` 1, `slip` 3, a `wash` and a `hatch` on each form |
| only ink | `width` 2.5, `gap` 4 to 5, no `wash`, `pen.hatch` a second time with `turn: 70` in the darkest parts |
| cut paper | `flat: true`, `shade` with `depth` 0.2 to 0.3, thin lines only for folds and seams |
| technical | `wobble` 0, `weight` 0, `line: { over: 0 }`, two widths, one flat tone |

## How

1. **Know the thing.** Step 1 in `roles/maker.md`. Write down which part lies in front of which, and the three details that make it this one.
2. **Big shapes in one colour.** Call `form(name, shape, { wash })` for each, from the back to the front. No line, no hatching yet. Look at 120 pixels. Turn or move things until each part has its own outline against what is behind it.
3. **Overlap, contact, weight.** Read `third_party/mengto__skills/agent-skills/illustration/illustration-ink-sketch/references/craft.md`, "Pose and contact" and "Composition": two outlines that only touch are a mistake, everything that stands has a ground. Skip "The card file", its size of 480 x 360 and its renderer; the stand does that here.
4. **Line and colour.** With ink: `illustration-ink-sketch/SKILL.md` one folder above, "Line and fill" for how thick each kind of line is, and "Failure modes" for why it still looks like clip art. Without ink: `third_party/mengto__skills/agent-skills/illustration/illustration-flat/SKILL.md`, "Line and fill": light folds instead of outlines, a pale rim between two shapes of one colour. Take the numbers as a start. Their palettes, big eyes, confetti and jokes about code are a house style: leave them.
5. **One light.** `light` in `hand()` is the one from `look`. It thickens lines, places the hatching, the flat shadow and the shadow on the ground. Never add a second by hand.
6. **People and hands**, only if the scene needs them. "Hands" in `craft.md`, with its table for the side the thumb is on; write down left or right, palm or back, before you draw. For ready parts open `third_party/mengto__skills/agent-skills/illustration/illustration-flat/scripts/flat-kit.mjs`: `openHand`, the fist, `leg` and `shoe` return SVG paths. A hand that holds something closes round it: part of the fingers in front, part behind. If the hand does not get right in two tries, crop the scene or show the tool put down.
7. **Detail where the reader looks**, and bare paper elsewhere. Lines inside a form have half the width of its outline. Words on signs and maps are text of the page, laid over the drawing, never drawn letters.
8. **Let it appear.** Give `paint(context, t)` or `svg(t, w, h)` the way between two stops; it is finished before the stop, at about three quarters of the way, and stays. `order: "pass"` draws all lines first, then shadow, then colour; `"thing"` finishes one thing after the other, right for a map or a tray. Text never waits for it. Scrolling back takes the lines away again.
9. **At rest** it is a drawing and may be still. If the scene has to live, build it two or three times with `take: 0, 1, 2` and change between them about five times a second while `breath` from `kit/story.mjs` is above zero, or move one thing: a leaf, steam.

**Weight.** As code the worked page, starter included, is about 12 KB compressed. Its bench as a finished SVG is 61 KB, in flat colour 22 KB, because every stroke is a shape. So: build the pen once, draw on a canvas while it appears, and only when `t` or the size has changed. A drawing that stands still from the start is made once with `svg(1, …)` while building; that is also the picture for readers without scripts. Two SVG drawings on one page need two `id`s.

## Finished means

- Known at 120 pixels, without its caption, by somebody who was not told what it is.
- Beside a photo of the real thing: the proportions agree and the three details are there.
- Lines have at least two clear weights and no outline is one closed, even loop. In the cut paper look: every two neighbours differ in tone or have a rim.
- All shadows fall to one side. Nothing floats, no two outlines just touch.
- All drawings of the page side by side: one hand, one light, one amount of detail.
- At 375 px no gap between hatching lines is under 3 screen pixels; closer lines become grey mud. Leave lines out, do not shrink them.
- A map has been held against a real one: turns, sides of the street, north. It says "not to scale" if it is not.
- It has a sentence for readers who do not see it (`label`), or none if the text beside it says the same.
- With less motion, and without scripts, the finished drawing is there from the start.
