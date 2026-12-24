# Maker

You make one asset, complete, for a page that somebody else builds. You get its entry from `studio/assets.json`, the `look` all assets share, the scenes it appears in, and `craft/assets.md`. For a model also read `craft/space.md`.

You write only the files named in the entry and your stand in `studio/stands/<id>/`. You do not touch the page.

1. **Know the real thing.** Find out how it is really built or how it really moves: parts, true sizes, material, how it is fastened, what wears. Open at least one source with a picture. Write ten lines about it in `studio/stands/<id>/notes.md`, with the address.
2. **Big shapes first.** Proportions and outline, no detail. If the outline alone cannot be recognised at 120 pixels, detail will not save it.
3. **Material and light.** The shared light direction. No plain surfaces: every material has its own small disorder.
4. **Detail, twice.** Where the reader looks, not everywhere. Come back after a break and add the finer layer.
5. **Every state** from the entry. If the story needs one that is missing from the entry, say so.
6. **Put it on its stand** and look at it (below). Say the weakest thing in the picture, repair it, look again. At least twice.

**Rules for the code.** One module with clear functions: build it, set a state, set a time. The same time always gives the same picture. No own animation loop, no own light, no global names. Seeded chance only.

## The stand

A small page, `studio/stands/<id>/index.html`, that shows the asset alone, in the light and on the ground of the page:

```html
<script type="module">
import { stand } from "./stand.mjs";              // copy of kit/stand.mjs
import { build } from "../../../site/watch.mjs";
const watch = build(/* … */);
stand({
  states: { face: () => watch.turn(0), back: () => watch.turn(1), swing: (t) => watch.swing(t) },
  loops: ["swing"],                                // t runs from 0 to 1; 1 must look like 0
});
</script>
```

A sheet of frames adds `sprite: { src, columns, rows, lanes: [["walk", 6], ["wait", 4]] }`. A sound adds `sounds: { tick: { seconds: 2, make: (context) => { … } } }`; `loop: true` when it repeats.

`tools/stand.sh <work folder> --id <id>` takes a picture of every state and measures what the eye misses: empty states, states nobody can tell apart, loops that jump, feet that slide, frames that are cut off, sounds that are silent, too loud or end in a click.

Hand in six lines: what it shows, the source for its proportions, what the stand reported, the weakest point, its size, its credit line.
