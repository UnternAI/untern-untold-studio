---
name: diagram
use_when: the fact sheet holds amounts that belong together, or a chain of steps, and the reader should see how much, how many, how it changed or where it goes
not_when: there are only one or two numbers (write them large, in a sentence), the numbers have no source, or they are there to impress and no sentence of the story needs them
---

# Diagram

One figure, drawn from the fact sheet, that carries several facts one after another. The marks stay the same marks and move into a new order; the reader learns them once.

## Does this story want one?

| Content | Usually | What |
|---|---|---|
| a person, a CV | seldom | years and places on one line, what a project changed, before and after. Never skills in percent |
| a hobby | sometimes | a season in counts, a training year, what a boat or a loaf is made of |
| a shop or service | often | where the price goes, what sells when, how long each step takes |
| a product | often | what is in it, what it saves, how it compares with a measured other one |
| a place | sometimes | the year in visitors, water or light |
| a paper, an idea | nearly always | the one result, as an amount, before the method |

**Where the line runs.** A thing shown because of its shape is `drawing`; because of its inside, `object-3d`. A figure that walks along a scale is `character` and obeys this pack for the scale. A picture from an image model never carries a number: `painted` stays out. A mechanism without amounts, such as a lock, is better shown as the thing itself than as boxes with arrows.

## What to make

Each form is ready in the starter. A good figure uses two to five of them with the same marks.

| Form | Answers | Smallest complete version |
|---|---|---|
| `bars` | which is more, and by how much | 3 to 7 marks, name above, amount at the end |
| `units` | how many is that really | one square for each piece, or for ten; counted by the eye, not only read |
| `whole` | what part of it | up to 6 parts of one band, the whole named above it |
| `change` | what became of it | the old length stays as a dashed ghost behind the new one, both numbers written |
| `spots` | when, where on a scale, how far apart | marks on one line; two that share a place stand on each other |
| `flow` | where it goes on the way | 3 to 5 steps, widths to scale, what is lost can be seen between them |

## Start here

Copy `kit/diagram.mjs` and `kit/motion.mjs` into the site. A worked page is `tests/fixtures/kit/diagram/index.html`: one Saturday in a bakery, five views, and what a loaf loses in the oven. The starter lays the figure out for the width it gets, keeps words at their size, moves the marks one after the other, writes `data-fact` on every number, and adds a hidden table with the same facts. Colours, type, bar height, order and every word are yours. Give it the colour behind it as `ground`: then marks can pass under words. With `skin` you draw the marks yourself, for example with `kit/draw.mjs`.

It stops with an error when an amount has no fact id, a length does not start at zero, parts are more than their whole, or a line of `spots` starts elsewhere without a `why`. Do not work around these; the reason is then written where the reader sees it.

## How

1. **The sentences first.** For each view one sentence with a verb, from `facts.json`: "The rye goes first." If two views have the same sentence, drop one. Read `third_party/z3tt__dataviz-skills/dataviz-principles/SKILL.md`: "Chart Choice", "Titles & Text" and "Honesty & Craft". Skip "The Style Spectrum" and "Favorite Aesthetics": colours and type come from `look`.
2. **The numbers.** Take value and wording from the fact, with the fact's id. A sum, a share or a difference that you worked out is a new number: it gets its own entry in `facts.json`, with how it was worked out as its source. Units and decimal signs are those of the page's language, in `say`. Round only what the source allows.
3. **Choose the views** by the question in the table above, and put them in the order of the story: what there is, how much that is, what became of it. Neighbours share at least half of their marks, otherwise it is another figure. Never more than seven marks on a phone; put the small ones together as "others", with their own fact.
4. **One view for each stop** of the scroll: `draw(at, { still })` from the page's own loop. The words of the scene say what to look at; `focus` makes the other marks quiet. The change happens between the stops and is over when the text can be read. No building up at the first sight: the figure is there.
5. **Colour** belongs to a mark, not to a view, and is never the only sign: the name stands on the mark, so there is no legend. One strong colour for the mark the story is about, quiet ones for the rest.
6. **Hunt for the usual faults** with the table "Quick reference" and the "Can I remove it?" test in `third_party/caylent__tufte-data-viz/rules/anti-patterns.md`. Skip the parts on libraries. Its off-white ground and its greys are a taste, not a rule here.
7. **For everybody.** "Contrast", "Dual encoding" and "Mobile adaptations" in `interactive-and-accessible.md` beside it. Skip hover, drill-down, dark mode and the code for libraries. It wants the picture to be read aloud. Here the hidden table is read aloud and the picture is silent, so nobody hears the facts twice.
8. **Without scripts:** `diagram(…).svg(n)` and `.table()` are plain text. Put the most important view and the table into the HTML while building. Copy the SVG out of a browser: only there are the widths of words measured.

**How something works.** If amounts pass through it, use `flow`. If not, draw the thing (`drawing`), let the scroll move the one part that matters, and put at most three words on it at a time. Boxes with arrows are the last choice, for things that have no shape: who asks whom, what waits for what.

## Finished means

- Cover the words of the scene: somebody can still say what the figure shows. Cover the figure: the words are still true.
- Every number carries `data-fact`, and the fact sheet says the same. `tools/check.mjs` with `--facts` finds none that is not there.
- Two lengths measured on the picture have the ratio of their numbers. Where a scale does not start at zero, the figure says so.
- At 375 px and at every stop no word touches another or leaves the edge, and none is under 14 px. On the way between two stops a word that meets another fades until it is free again; look at three moments of each way.
- Point at a mark before a change: somebody finds it again after it.
- In grey it can still be read. Marks have a contrast of 3 to 1 with the ground, words 4.5 to 1.
- The table read aloud gives the same facts, once.
- With less motion each stop shows its finished view, nothing travels. After the visitor has gone quiet, the figure is still.
