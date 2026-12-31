---
name: object-3d
use_when: one real thing carries the story, and the visitor understands more by seeing it from another side, opened, or taken apart
not_when: one good photo says it all, the exact piece must be proven, or the subject itself is a person, an animal that acts, or a whole landscape. A person who holds or uses the thing is no reason against it: that person comes from `character`
---

# A real thing, rebuilt in code

## Does this story want it?
- **Product or tool:** yes, when the reason to buy it is inside or on the back.
- **Hobby or craft:** yes, for the one tool, instrument or machine the person talks about.
- **Shop or service:** seldom. One thing that is made there, not the shop.
- **Paper or idea:** yes, when it is about a device or a structure. Otherwise a diagram.
- **Person:** a thing they built, carry or work with; `character` brings the person. **Place:** a photo first.

One thing, very good, beats five. It is usually the hero asset, route `model`. A model is a likeness and explains. It proves nothing: if this very piece matters (for sale, an heirloom, evidence), show the owner's photo beside it. Leave out brand marks the owner does not own.

## What to make
| Form | Suits | The visitor | Smallest complete version |
|---|---|---|---|
| **Turned** | a product, a craft piece | scrolls or drags sideways, finds something on the back | three stops: front, side, back, each with a fact |
| **Opened** | a case, a watch, a box, a machine | lifts one lid and sees why it works | one moving part on its real hinge, a finished inside |
| **Taken apart** | things made of 4 to 9 parts | sees the parts come off in the true order, and go back | every part named, one label at a time on a phone |
| **Cut** | layers, a bottle, a wall, a fruit | sees through the middle | a cut face with true thicknesses, closed, not hollow |
| **At work** | a lever, a gear, a pump | moves one control, the rest follows | one input, one output, joined by a real ratio |
| **Growing** | how it was made | scrolls through the steps of making | four steps, each a true state of the same model |

**In somebody's hands.** The thing stays the one the visitor turns or opens; the person acts with the scroll and answers no tap. Build the thing alone and in true size first. Then hand over, in `notes.md`, for each place where it is held: a point, the direction of the handle, its radius in metres. `kit/figure.mjs` closes the fingers there. Leave the handle long enough to run on past the fist.

## Set up
Copy `three.min.js` from the shelf and the add-ons you use into the site. The add-ons import `"three"`, so the page needs `<script type="importmap">{"imports":{"three":"./three.min.js"}}</script>` before the first module. The stand needs the same line, with its own path to that file.
- `third_party/mrdoob__three.js/examples/jsm/environments/RoomEnvironment.js`: a grey room to reflect. `new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture` goes into `scene.environment`. It is a second, neutral look to judge materials by. The world the thing really reflects belongs to the shared module: a small room built the same way, in the light and colours of `look`.
- `third_party/mrdoob__three.js/examples/jsm/geometries/RoundedBoxGeometry.js`: every box a hand could touch.

No other add-on is on the shelf (no orbit controls, no file loaders, no `mergeGeometries`). For repeats use `InstancedMesh`, for many shapes with one material `BatchedMesh`; both are built in. Code that goes into the site from an embedded file, such as the fluted wall or an add-on, gets a line in `credits.txt` with project and licence.

## How
The img2threejs guides belong to a larger program. Take the way of looking and building. Ignore every `forge/` command, spec field, gate and score, and skip the character sections. Many worked examples are knives and game props: take the method, not the subject.

1. **Read the thing.** `third_party/img2threejs__img2threejs/grimoire/intake/image_analysis.md`, layers 1 to 8; skip the two sections at its end. Put into `notes.md`: part, true size, material, how it is fastened, what the picture hides. Ask for what is hidden, find a source, or do not show that side. Never invent an inside and present it as fact.
2. **Choose a shape for each part.** The six classes and the decision tree in `third_party/img2threejs__img2threejs/grimoire/intake/surface_topology.md`. Then in `third_party/img2threejs__img2threejs/grimoire/build/geometry_patterns.md`: "Geometry Choices" and "Pick the construction by the cue"; "Continuous relief on a turned wall" has ready code for grips, bottle caps and fluted glass.
3. **Big shapes, from three sides.** The usual failure is a flat cut-out with a good front. Read "separable parts, still 2.5D" in the same file and do its count of different depths on every part that should be round. If a part fails, read "the variable-thickness loft". Look from the side and from above before any detail.
4. **Build it to move.** `third_party/img2threejs__img2threejs/grimoire/readiness/action_rigging.md`, "Hierarchy Pattern" and "Pivot Rules": each moving part is a group whose origin is its hinge. Name every mesh. Then "Explode contract" and "Assembly contract" in `geometry_patterns.md`, for the names and for what counts as one part. Being clickable is not a must here.
5. **Materials.** Start values from the table in `third_party/img2threejs__img2threejs/docs/materials/THREEJS_MATERIAL_REFERENCE.md`, then its recipe for your material. If it still looks like plastic, `third_party/img2threejs__img2threejs/grimoire/feedback/shading_realism.md`, "Common Failure Pattern" and the lesson on candy colours. Draw the maps in a canvas from a fixed seed. Property names: `third_party/cloudai-x__threejs-skills/skills/threejs-materials/SKILL.md`.
6. **Light.** `third_party/cloudai-x__threejs-skills/skills/threejs-lighting/SKILL.md`, "Shadows", "Environment Lighting", "Common Mistakes". A shadow camera sees only 5 units to each side until you change it, so fit it to the thing.
7. **Fine detail, where the reader looks.** Walk over the thing zone by zone with the list in `third_party/img2threejs__img2threejs/grimoire/intake/detail_inventory.md`. Pick the 6 to 12 marks that make it this thing. Cut or raise what catches light; paint what is only ink.
8. **Take it apart or cut it.**
   - Apart: `third_party/lizh54331__threejs-exploded-view/references/layout-and-anim.md` (in Chinese), sections 1 to 3: spread across the screen, not towards the eye; about 0.6 to 1.2 times the size of the part; outer parts furthest; look for parts that hide others. Position is always rest + direction × distance × t, so it closes exactly. Skip its light pools, dust and camera advice. Parts leave one after the other in the order a person would remove them.
   - Cut: if the cut never moves, build the part cut: a lathe with less than a full turn and its two faces closed. If it moves, "Cutaway that reads as tissue" in `third_party/joonsp__threejs-skills/skills/living-anatomy/references/realism.md`. Its other tips help with fruit, leaves, skin, anything wet or alive.
9. **Repair.** `third_party/img2threejs__img2threejs/docs/standard-prompts/polish.md`: one fault at a time, the worst first, looked at before and after, taken back if it did not help. Edit the module where it speaks of a spec. If you guessed the cause wrong twice, use the "Four cheap tests" in `geometry_patterns.md`.
10. **Phone.** `third_party/cloudai-x__threejs-skills/skills/threejs-performance/SKILL.md`, "Draw Calls", "Fill Rate", "Shader Compile Stalls". Real glass (`transmission`) draws all solid things a second time: one small glass part, or none. When all of this happens: `craft/smooth.md`, before the first canvas code.

## Turning it, on a page that scrolls
The scroll does the main move. A hand may add to it: drag sideways, with `touch-action: pan-y` on the canvas so that the thumb can still scroll. Never free orbit or wheel zoom: they trap the page. "Turn", "Open" and the part names are real buttons, 44 px, and arrow keys turn it when it has focus. Labels stand beside the thing, not on it. While somebody is there it may breathe gently. When nobody has touched the page for a while, the drawing stops.

## Where the files disagree
- **On three.js, the threejs-skills files win.** In r188 `envMapIntensity` does nothing for `scene.environment`; use `scene.environmentIntensity`. An HDR picture needs no `fromEquirectangular`.
- **They are API, not page shape.** Skip their "Quick Start" loops, CDN addresses, `three/addons/` imports and "WebGPU and TSL" parts. A maker's module has no loop and no light of its own.
- **Overlap or gap?** Fixed joints overlap a little. Parts that move against each other keep a gap.
- **Tracing.** Measure ratios from any picture. Trace an outline, or lay a photo on the model, only if it is the owner's own.
- **"Every model explodable".** Only if the story takes it apart.

## When to use the whole img2threejs project
It is more than these guides: a checked list of steps, scripts that measure the model against the photo, and gates. Use it when the hero must match one photo that the owner may use, and the run has the time. Its own estimate is 80,000 to 180,000 tokens for one object.
- Only if the owner agrees. Take a plain checkout at the commit in `sources.json` and follow its `SKILL.md`, "Single-image procedural entry", with `--profile procedural-generic`. This needs no account, but Python 3.10 or newer, a local three.js project that compiles TypeScript, and Node with Playwright for the mesh checks.
- Its installer (`docs/INSTALL.md`) links the skill into the agent folders of the machine. That changes the owner's computer, so ask before it, and say which folders.
- Never the textured route: it needs a paid service.
- The result is a TypeScript factory. Turn it into one plain module with build, state and time, put it on a stand, and hold it to the list below.

## Finished means
1. The outline alone is recognised at 120 px from the front, and still from the side.
2. Front, side, back and top were pictured, plus every state. No side is empty, flat or unfinished. What was guessed is in `notes.md`.
3. Proportions match the `example` in the asset list within a few percent.
4. In grey, without colours, it still has its seams, edges and fastenings. With the light moved low, highlights run along the edges and prints stay still.
5. Open and close, apart and together: the end is exactly the start. Nothing pokes through on the way, looked at in at least five named moments. Taken apart, no part is hidden.
6. A hinge turns where the real one turns.
7. On a phone, 375 px wide: thumb scroll passes over it, buttons work, words are not covered, at most 150 draw calls and 300,000 triangles in view.
8. By keyboard: turn, open, close, with visible focus. With less motion: a finished picture for each state, and the buttons switch between them.
9. Left alone, it comes to rest and nothing is drawn any more.
