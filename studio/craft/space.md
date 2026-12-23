# Depth, light and 3D from code

What makes a picture look made rather than generated is light and small parts, not the number of objects.

**Light first.** Choose one sun or lamp and where it stands. Put it low or behind the main thing: edges glow, thin things let light through, shadows get long. Bake the surroundings into an environment map so every surface reflects the same world. Add a weak fill from the reader's side when the front goes black. Haze, water, sky and dust all ask one shared colour function; that is what joins them.

**Real objects.** Write down the parts before you model: part, true size, material, how it is fastened. Real bevels on every edge, seams, screws in sensible places, wear where hands go. Model in real units. Break up every plain surface with a drawn texture: fibres, scratches, stains, brush marks, made in a canvas from a fixed seed. Then come back twice and add finer detail.

**Thin and far things.** Lines need a width of at least one screen pixel or they break up. Distant things get paler and lose contrast. A near object, the subject and a far ground in one picture give scale; a person or a hand gives it at once.

**Hide nothing by accident.** Parts that nearly touch flicker or poke through, most of all when they move. Leave a gap and look at the extremes of the motion.

**Camera.** Few keys, one path. Phones get their own positions and wider angle, not the desktop view cut off. Leave a calm area where the text will stand and check it at every stop.

**Budget for a phone.** About 300 thousand triangles and 150 draw calls in view, instances for grass, leaves and screws, pixel ratio at most 2. One shadow map around the place we look at. `kit/stage.mjs` lowers the resolution when frames get slow.

**Fallback.** Take still pictures from the finished scene for readers without scripts, without WebGL or with reduced motion.

When 3D is not the idea, the same rules hold for drawing: one light, five layers of depth, true proportions, fine detail in the middle of the picture.
