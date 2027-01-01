---
name: effects
use_when: the story has water, weather, light, cloth, smoke or a crowd in it, and the reader should feel it move
not_when: the page only looks empty; an effect nobody would miss is weight, not atmosphere
---

# Effects

## Does this story want it?

- **A place:** yes, its own weather and its own light at a true hour.
- **A shop or service:** one thing they really work with: steam over a cup, cloth on a line, sparks in a forge.
- **A product:** only what the product meets: rain on a jacket, wind in a tent.
- **A person or a hobby:** when the subject lives in it: a sailor, a gardener, a runner in fog.
- **A paper or an idea:** when the effect is the subject: a flow, a wave, a swarm. Then it is a diagram and its numbers come from the fact sheet.
- Say the effect as a sentence with the subject in it: "the fog lifts and the bridge is there". No such sentence, no effect.
- One effect carries a scene. A second one may only follow from the first, such as wet ground after rain.

## What to make

**Water.** For boats, coasts, kitchens, baths. Idea: you see the sky in it at a flat angle and the ground through it at a steep one; depth swallows red first; what lies on the ground rises when it is stirred and sinks again. Scroll changes wind, clearness, hour or camera height. A finger leaves one ring that fades. Rest: the waves lie down. Smallest version: `kit/water.mjs` with your ground, your sky and one thing that stands in it.

**Light.** For rooms, workshops, forests, mornings. Idea: light is seen on what it hits: dust, haze, a wall, the bottom of a pool. Scroll moves the sun or opens the shutter. The hand may move a lamp. Rest: the beam breathes, dust drifts. Phone: beams are soft flat shapes, not a volume. Smallest version: one beam, its patch on the floor, 60 grains that show only inside it.

**Weather.** For places, travel, farming, sport. Idea: near drops are large, fast and few; far ones melt into haze; wind tilts all of them together. Scroll brings the front in and lets it pass. The hand may shelter a spot. Rest: thinner and slower, not gone. Phone: 300 to 800 instances moved in the vertex shader, haze from one shared colour function. Smallest version: three depths of drops, haze, and one surface that shows it: wet stone, bent grass.

**Cloth.** For clothes, sails, flags, curtains, tents. Idea: it hardly stretches, bends easily, hangs from where it is fixed. Scroll changes the wind or lets go of a pin. The hand takes hold of one point. Rest: it hangs, and a breath of wind goes through. Phone: 24 x 32 points, 6 small steps per frame, no self-collision. Smallest version: one piece, true pins, real weave, lit from behind.

**Smoke.** For coffee, kitchens, incense, chimneys, engines. Idea: it is carried by air that cannot be squeezed, so it curls around things. Scroll opens the source. The hand pushes the air. Rest: one thin thread. Phone: a grid of about 50 x 100 cells, drawn small and enlarged softly. Smallest version: one source, one thing it flows around, fading before the edge.

**Crowd.** For cities, races, bees, fish, concerts. Idea: everybody keeps a distance, goes roughly the same way, and is a little different. Scroll sets where they go. The hand makes them part. Rest: they stand, shift their weight, look around. Phone: 200 to 500 instances, three shapes, no shadow each. Smallest version: 100 figures with their own size, colour, phase and pace.

## How

1. **Look at the real thing first.** Write down speed, size and direction in real units. Water and cloth look like toys when they move at the speed of small things while they should be large.
2. **Choose the cheapest way that keeps the idea**, in this order: a drawn layer that shifts; copies moved in a vertex shader; a mesh bent by waves; a small simulation in plain JavaScript; a shader over the whole screen. Rays marched through a volume are for stills. The author of shader-skills measured 1 ms for layered flat plants, 4 to 12 ms for marched clouds and 64 ms for a marched valley, at 800 x 450 on an Apple M4. A phone is slower and has more pixels.
3. **Water: copy `kit/water.mjs`** into the site, with `motion.mjs` and `stage.mjs` beside it and the licence of shader-skills in `site/licences/`. Its first lines say how it is called. `tests/fixtures/kit/water/index.html` is a stand with ten states: start yours from it.
   - Build the ground, the shore and the things first. Water only shows what is there: over an empty floor, under an empty sky, it is a coloured plane.
   - Then set `depth` and `length` in true metres, then `clear`, then `colour`, and `wind` last. Take `sky`, `horizon` and `sun` from the shared module.
   - Seen from above, leave `box` out. For a cut, as behind glass, give the `box`, and end your ground where it ends.
   - Scroll calls `set({ wind, clear })`. A hand or a thing calls `touch`, a foot or a keel calls `stir`. Put `height()` under everything that floats.
   - Three faults of a real run, and what to look for: a surface that reads as sand or cork has no sky in it, or waves smaller than a pixel. Silt that reads as smoke curls: it has to hang in layers and sink in grains. A water line that reads as the hem of a cloth is wider than two pixels.
   - What the starter lacks: foam and surf (`shorelineWaveMask`), reeds and weed that bend (`currentBend`), the shape of a river bed (`channelCrossSection`), all in `third_party/gokayfem__shader-skills/skills/shader-art-coding/glsl/water.glsl`. Ignore the rest of that file, the starter has it. Put `const float TAU = 6.28318530718;` before what you take. Breaking waves are not here: choose another moment of the sea.
4. **Everything else: take the code.** `S` stands for `third_party/gokayfem__shader-skills/skills/shader-art-coding`.
   - **Light and fog without 3D:** the variable `rays` in `S/templates/kelp-passage.glsl` for beams, and its four curtains, each with its own drift. `S/templates/cloudline-forest.glsl`: seven layers that pale with distance. Read both for the idea; they call helpers that are not here, and three.js already has the camera and the light.
   - **Sky:** `third_party/mrdoob__three.js/examples/jsm/objects/Sky.js`, sun, haze and clouds in one dome. Copy it into the site and change `from 'three'` to the path of our three.js file. Give `time` the page's `life`. Set `cloudCoverage` to 0 when the story has no clouds: the shader then skips them. Leave `turbidity` alone, it is going away. Tune its brightness together with the exposure of the stage.
   - **Cloth:** class `Cloth` in `third_party/matthias-research__pages/tenMinutePhysics/15-selfCollision.html`: the constructor, `solveConstraints`, `startGrab`, `moveGrabbed`, `endGrab`. A point with `invMass` 0 is a pin. It writes `compliances` after `num` has already moved on, so every value lands one place too far; write `this.compliances[num / 2] = compliances[constType];` before the two lines with `num++`. Leave out `Hash` and `solveCollisions` unless the cloth falls on itself. Add wind as a push along each point's normal, slowly changing with `drift`.
   - **Smoke:** class `Fluid` and `setObstacle` in `tenMinutePhysics/17-fluidSim.html` of the same project. `m` is 1 for clear air and 0 for smoke. Ignore its drawing: put `m` into a small texture and colour it from `look`.
   - **Crowd:** class `Hash` in `15-selfCollision.html` finds neighbours quickly; `queryAll` lists each pair once. The rest is ours: `InstancedMesh`, one row of numbers per figure from `dice`, walking done in the vertex shader.
   - **Disorder in a shader:** `third_party/stegu__webgl-noise/src/noise3Dgrad.glsl`, one file that needs nothing else and gives a soft field and its slope. For a field that is read many times per pixel, a small block of noise in a texture is cheaper on a phone: `clouds()` in `kit/water.mjs`.
   - End every fragment shader with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`, or its colours leave the world of the page.
5. **Repeatable chance.** `third_party/camilleroux__genart-skill/skills/genart/references/determinism.md`, "Named sub-streams" and "Silent breakers": one stream per thing, so that one more raindrop does not move every tree. Use our `dice` with `fnv1a("rain")` as the seed. Replace every `Math.random` in the code you take. `resolution.md` beside it, "Element density": decide on purpose whether a large screen shows more drops or larger ones. Ignore minting, platforms and the freezing of the canvas size: `kit/stage.mjs` changes it when frames get slow.
6. **Join it to the page.**
   - Speed comes from `life` and `dt` in `kit/story.mjs`, never from a clock or a loop of your own. Clouds and waves are a function of `life`. Scroll sets conditions (wind, amount, hour), never the time of a simulation, so scrolling back works.
   - Cloth, smoke and silt remember. Step them with a fixed step, at most three steps per frame, and offer `settle(steps)`: from the start, the same number of steps gives the same picture. The stand, the stills and `still` use that.
   - On the stand such an effect is not a loop. Give it plain states, and what settles is a change: `reset()`, then as many steps as `t` asks for.
   - An answer to the hand starts under the finger within one frame, stays near it and fades in one to three seconds. A drag must not take the vertical scroll away.
7. **When a shader looks wrong, show one field alone** as the colour: first the coordinates, then the raw field, the slope, the density, the light. Do not guess from the finished picture.

## Rules here that win

- Words stand on quiet ground. No drop, spark or wave in front of text.
- The effect takes light, colours and haze from the shared module. Drop the colours of the examples.
- No bloom, no glow around everything, no burst on a tap.
- When you copy code into the site, keep a comment with author, licence and address at its top.

## Finished means

- Somebody who sees one still says what it is, and the scene without the effect is poorer.
- Real speed and size: compared once with a film or a measured number, written in the notes.
- Three states can be told apart at 375 px: calm, full, and answering a hand.
- A pass forward and a pass back over the scene end in the same conditions, without a jump.
- Untouched, it goes on softly, and comes to rest with `life`. The frame it stops in is a good picture.
- Less motion, no scripts, no WebGL: a chosen still, taken at a named state, at phone and desktop size.
- Phone: the scene with the effect keeps 50 frames a second at the number of pixels `stage` settles on for the way, or it drops a depth layer, then copies, then steps.
- Nothing in it needs the hand. By keyboard the scene tells the same story.
