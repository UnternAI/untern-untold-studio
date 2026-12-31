# Smooth

A reader forgives a longer wait. They do not forgive a stop under their finger. Read the first part before the first canvas code, the second before you hand in.

On trial: these rules come from long scroll pages with large 3D scenes, made outside this studio. The times in it were measured there, on one Mac; yours will differ. `kit/warm.mjs` was written from the rules afterwards and measured on one small page ([what came out](../../evals/smooth1/kit.md)).

## Everything has happened once before the reader gets there

1. **The wait is not an empty page.** Words and one still picture per scene are there at once, and the reader may scroll at once. Each scene takes the place of its still picture when it is ready. After ten seconds only out of sight. If it never gets ready, the still picture stays.
2. **Do the first time early.** Building a program, sending a texture, decoding an image, loading a font, painting a layer: the first time costs most. So draw each kind of picture once before anybody sees it, exactly as the page draws it later. `img.decode()` and `document.fonts.load()` do it for images and fonts.
3. **Ask the graphics chip nothing while it works.** A question makes the page stand still until the chip has done all it was given: single stops of 0.1 to 0.75 s. Is this program linked? Which extensions and limits are there? Is this target complete? The first texture behind unfinished programs waits in the same way. So ask for extensions and limits when the context is made. Then programs, a fence, textures one per frame, a fence, one drawing. In that order no single call took more than about 20 ms.
4. **With three.js copy `kit/warm.mjs`** and call it at once. It does 1 to 3, one scene after the other; its first lines say how, and `tests/fixtures/warm/index.html` is a whole page with three scenes. Yours are: one `THREE.Scene` for each scene (`world()` in `kit/stage.mjs`), a `load()` for each, a `draw()` that is really the one of the page, and in the page's own loop no drawing of a scene before `warmed.has(name)`. Readers who want less motion keep the still pictures: do not call it, and load nothing for it. What `load()` builds in one piece stops the page as long as it takes: eight figures from `kit/figure.mjs` cost about 90 ms, on a slow phone several times that. Build in portions, with a frame between them.
5. **What changes in every frame inside something large** gets a layer of its own (`will-change: transform`). Without it the whole large thing is painted again in every frame. Layers cost memory: only for these few.
6. **Fewer pixels only while the page moves.** At rest all of them are back. The size of the canvas never changes on the way, only as it begins or after it has ended. `feel(real, moving)` in `kit/stage.mjs` does this.
7. **Load the next scene first.** Pictures elsewhere on the page wait.
8. **A failed download is not a broken scene.** Try again with growing rests, and at once on `online`. Get pictures, models and sounds with `fetch`: it shows when nothing has come for some seconds, and then you ask again too. A script that failed needs another address the second time (`oven.mjs?2`), because Safari may remember the failure. So the script of a scene imports nothing itself and is handed three.js. A font that failed is not asked for again.

## Prove it

9. **Your own machine lies.** The driver and the system keep finished programs. Only a stranger's first visit shows the real wait. In a test copy change a number that the programs really use, with each load; a comment may be thrown away. In the browser's developer tools slow the processor, four times for a start, and the line to a slow phone's. Then look in Safari's engine too, not in Chrome alone.
10. **Write down the stops** in that test copy, from the first moment on, while you go down the page as a reader does:
    ```js
    let last = performance.now();
    window.stops = [];
    requestAnimationFrame(function look(now) {
      if (now - last > 50) stops.push({ ms: Math.round(now - last), y: Math.round(scrollY) });
      last = now;
      requestAnimationFrame(look);
    });
    ```
11. **Test the tool first.** Make stops on purpose: a long script, a large texture, a question to the chip. Does it find each? Ours did not watch three kinds of calls, and its number was too good.
12. **Take the cause away before you mend it.** A large texture seemed to cost 330 ms. With a fence before it, the same one cost 21: the time belonged to the programs in front of it.
13. **Old, new, old, new,** several pairs, five if you can, the same way down. Give the range. One visit proves nothing, neither good nor bad.

No tool of this studio measures stops. Its pictures run on a clock of their own, and `trace --live` shows positions, not time. Say in your report how you measured, on which machine and in which browser, or that you did not.
