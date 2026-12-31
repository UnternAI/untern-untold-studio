# Depth, light and 3D from code

What makes a picture look made rather than generated is light and small parts, not the number of objects.

**Light first.** Choose one sun or lamp and where it stands. Put it low or behind the main thing: edges glow, thin things let light through, shadows get long. Haze, water, sky and dust all ask one shared colour function; that is what joins them.

**Material before movement.** Most pictures that look like plastic have too many lights, too much shine, or the same amount of detail everywhere. One light, dull surfaces, and an order of size in the detail: a few enormous shapes, middle ones that branch from them, the finest only as texture. Look at real photographs first. Judge one still picture beside them, and move the thing only when that still is accepted.

**Real objects.** How to read a thing, choose its shapes, build it to move and give it a surface is in [`packs/object-3d`](../packs/object-3d/PACK.md). Three rules hold for everything: real units, wear where hands go, and every drawn texture from a fixed seed. Then come back twice and add finer detail.

**Thin and far things.** Lines need a width of at least one screen pixel or they break up. Distant things get paler and lose contrast. A near object, the subject and a far ground in one picture give scale; a person or a hand gives it at once. Nobody sees the whole of a huge thing: let the picture cut it, and put something tiny and well known beside it.

**Camera.** Few keys, one path. Phones get their own positions and wider angle, not the desktop view cut off. Leave a calm area where the text will stand and check it at every stop.

**Budget for a phone.** About 300 thousand triangles and 150 draw calls in view, pixel ratio at most 2. One shadow map around the place we look at. `kit/stage.mjs` draws fewer pixels while the page moves, if the last way was slow, and all of them at rest.

**Fallback.** Take still pictures from the finished scene for readers without scripts, without WebGL or with reduced motion.

When 3D is not the idea, the same rules hold for drawing: one light, five layers of depth, true proportions, fine detail in the middle of the picture.
