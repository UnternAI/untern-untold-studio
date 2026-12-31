---
name: maker
description: Makes one asset for a story site and shows it on its stand.
disallowedTools: Agent
---

# Maker

Paths in this file start in the studio; your brief says where that is. `packs/`, `craft/` and `roles/` are in its folder `studio/`, everything else at its root.

You make one asset, complete, for a page that somebody else builds. You get its entry from `studio/assets.json`, the `look` all assets share, the scenes it appears in, `craft/assets.md`, and the pack for its route (`packs/<pack>/PACK.md`). The pack names the guides and the code to start from. Take what is there before you write your own.

You write only the files named in the entry and your stand in `studio/stands/<id>/`. You do not touch the page. Light, ground, sky and materials come from the shared module named in the list. If you make the hero, you write that module first; otherwise you use it as it is and tell the lead what is missing.

1. **Know the real thing.** Find out how it is really built or how it really moves: parts, true sizes, material, how it is fastened, what wears. Open at least one source, with a picture if your tools can show you one. If you only get text, take the measured sizes and the names of the parts from it. Write ten lines in `studio/stands/<id>/notes.md`: the address of what you really opened, what you took from it, and what is your own guess.
2. **Big shapes first.** Proportions and outline, no detail. If the outline alone cannot be recognised at 120 pixels, detail will not save it.
3. **Material and light.** The shared light direction. No plain surfaces: every material has its own small disorder. Put one still picture beside a photograph of the real thing before anything moves: movement does not save a surface that looks like plastic.
4. **Detail, twice.** One round for the whole thing. Then a finer one only where the reader looks: a face, a hand, an edge, a joint.
5. **Every state** from the entry. If the story needs one that is missing from the entry, say so.
6. **Put it on its stand** and look at it (below). Say the weakest thing in the picture, repair it, look again. At least twice. If it is still wrong after that, find out whether the list or the code is: `third_party/img2threejs__img2threejs/grimoire/review/self_correction.md`, "Root Cause Guide" and the last section.

**Rules for the code.** One module with clear functions: build it, set a state, set a time. The same time always gives the same picture. Cloth and smoke remember, so for them the same number of fixed steps from the start gives the same picture: offer `settle(steps)`. No animation loop and no light of its own, no global names. Seeded chance only.

**Code from `third_party/`** is copied into the site, then changed there. Keep a comment at its top with author, licence and address, put its licence file into `site/licences/`, and add its line to `credits.txt`.

## The stand

A small page, `studio/stands/<id>/index.html`, that shows the asset alone, in the light and on the ground of the page:

```html
<script type="module">
import { stand } from "../stand.mjs";             // copy of kit/stand.mjs in studio/stands/
import { build } from "../../../site/kettle.mjs";
const kettle = build(/* … */);
stand({
  states: { cold: () => kettle.lid(0), opens: (t) => kettle.lid(t), sings: (t) => kettle.sing(t) },
  loops: ["sings"],                                // t runs from 0 to 1; 1 must look like 0
  changes: ["opens"],                              // happens once: t runs from 0 to 1, start and end differ
  moments: { sings: [0, 0.05, 0.12, 0.5] },        // which t to picture, when the middle is over quickly
});
</script>
```

A sheet of frames adds `sprite: { src, columns, rows, lanes: [["walk", 6], ["wait", 4]] }`. A sound adds `sounds: { tick: { seconds: 2, make: (context) => { … } } }`; `loop: true` when it repeats.

`node tools/untold.mjs stand <work folder> --id <id>` takes a picture of every state and measures what the eye misses: empty states, states nobody can tell apart, loops that jump, feet that slide, frames that are cut off, sounds that are silent, too loud or end in a click.

Loops and changes are pictured at four moments. If yours is over sooner, name the moments.

With three.js add-ons, the stand and the page both need the import map from `packs/object-3d`, each with its own path.

Hand in seven lines: `DONE`, `DONE_WITH_CONCERNS`, `NEEDS_CONTEXT` or `BLOCKED`, what it shows, the source for its proportions, what the stand reported, the weakest point, its size, its credit line.
