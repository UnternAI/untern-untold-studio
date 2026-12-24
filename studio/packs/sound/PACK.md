---
name: sound
use_when: people know the subject by its sound, or a scene is about a sound, a beat, a place with weather, or something struck, wound, poured or played
not_when: the sound would only be decoration or music in the background; a price list, a law, a CV with nothing audible in it; a page mostly read at work
---

# Sound

What the subject sounds like, made in code or taken from an open recording. Off until the reader asks. The story is complete without it.

## Does this story want it?

Ask: would somebody who knows the subject notice that it is silent?

- **A hobby or a craft**: often. A typewriter, an organ, a kettle, a plane on wood, a bicycle hub. The sound is a fact about the thing.
- **A product or an object**: when it moves, closes, clicks or rings. One true sound, not a set.
- **A place**: rain on a tin roof, surf, a station. Weather can be made in code; this very organ, street or dialect cannot. That is a recording from there.
- **A shop**: the door, the grinder, the bell over the door, if they are in the facts.
- **A person**: only through their work or their place. Never an imitated voice.
- **A paper or an idea**: when the data is a sound or a rhythm, and hearing it explains it.

## What to make

| Form | Suits | The reader | Smallest complete version |
|---|---|---|---|
| **One true sound** at the peak | an object that rings, ticks, snaps shut | hears the thing the page was about | one sound, three variants, tied to one moment of the picture |
| **An answer to the hand** | things that are struck, turned, plucked | touches it, and it answers in its own material | one sound whose pitch or force follows where and how it was touched |
| **A quiet bed** under a scene | places, weather, a room, a machine | notices it only when it stops | one bed that fades in with its scene and out with it |
| **A beat** | clocks, engines, steps, print presses | feels the pace of the thing | one tick, repeated by the same clock that moves the picture |
| **A sound that changes** | before and after, near and far, a repair | hears the difference the words describe | the same sound in two states, one after the other |

At most one bed at a time and three to five sounds on a page. No music unless the story is about it. No clicks on buttons and links: the page is not a program.

## How

1. **Know the sound.** Write into `notes.md` what makes it: what hits what, how big, which material, how long it rings, in which room. Listen to or read about a real one and note the address. If the fact sheet says "an A, 440", the sound is an A.
2. **Code or recording?** Code: things struck, plucked, ticking, dripping; wind, rain, surf, fire, a brook, crickets; a hum. Recording: a voice, an animal that people know, a crowd, a famous instrument, and every sound that is said to be *this* one. A made sound is never called a recording.
3. **Design it.** Read `third_party/owoevan-dev__sfx-skill/skills/sound-effects/references/sound-design.md`, sections 3 (layers: start, body, weight, tail), 4 (material, size, force) and 7 (variants), and "small speaker" in 8. Section 5 when a sound has to mean something. Leave out 2, 6, 9 and 10: they need that project's own program, big downloads or a synthesizer. Its rule of thumb for struck things: every partial fades to a third in `t_d / frequency` seconds; wood and rubber about 3, glass about 130, steel 450, held metal 12.
4. **Build it.**
   - *One sound:* `third_party/maximilianfeix__plinkfx/src/core/synth.ts` turns a short list of layers into samples: same list and same `seed`, same sound. Copy it into the asset's module, take the type annotations out (pages cannot load TypeScript; `stripTypeScriptTypes` from `node:module` does it in one call, nothing else changes) and name author and licence in the first line. `src/core/types.ts` explains every field. Start from the nearest recipe in `library/mechanic.ts` (doors, locks, levers, gears), `library/world.ts` (glass, wood, metal, splash, whoosh) or `library/nature.ts` (drops, leaves, thunder, pebbles) and change it until it is your object: partials in `modes`, size in `freq`, material in `d`. The recipes were made for games: less `drive`, less `verb`, no `bits`.
   - *One struck bar or bowl:* a handful of sine tones that die away one by one is enough, highest first. Use the measured partials of the real thing if you can find them.
   - *A bed:* in `third_party/taikiishii__nature_sound/index.html` read only `MAKE` and the helpers above it (`noiseBuf`, `mk`, `shot`, `poi`): sea, wind, rain on earth, leaves or tin, crickets, fire, a brook made of bubbles. Notes are in Japanese, the code is plain. Take the one you need, not the page. All chance goes through `R`: give it a seeded generator. Every `tick(t0, t1, p)` plans the sound for a stretch of time, so call it every 50 ms ahead of the clock on the page, and in 50 ms steps over the whole length on the stand.
   - *A short loop:* three seconds, as in the recipes, are heard as a pattern. Hold the layers for 12 seconds or more and scatter the events unevenly.
5. **Play it.** Export `play(context, out = context.destination, …)`, never a module that opens its own audio. Page and stand use the same function:
   ```js
   const samples = render(sound, { sampleRate: context.sampleRate, seed });
   const buffer = context.createBuffer(1, samples.length, context.sampleRate);
   buffer.getChannelData(0).set(samples);
   const source = new AudioBufferSourceNode(context, { buffer });
   source.connect(out);
   source.start();
   ```
   `src/core/play.ts` of the same project is worth reading for repeats: another variant each time, no two starts within 30 ms, at most four at once, a short fade instead of a cut. Do not copy its `unlockAudio`: it plays although the phone is set to silent, and it starts by itself at the first touch.
6. **On the stand** (`sounds: { … }`, see `roles/maker.md`). Set the recipe's `gain` until the peak is between -12 and -6 dB; the recipes come without a level and may clip. A bed lies about 15 dB below the main sound. For a loop made with `loop: true`, `seconds` is the length after the renderer has cut half a second off. A bed that is made as it goes on is not a loop: on the stand give it its fade in and out and leave `loop` away, or it is reported as ending in a click. Then look at the wave: a hard start, a smooth fall, nothing after it.
7. **Tie it to the picture.** The strike and the sound start together, from the same clock. Loudness and brightness follow the force of the picture, and a bed follows how much of its scene is on the screen. Scrolling back and forth over a moment does not fire it again and again: once per visit to the scene.

## The switch

```js
export function soundSwitch(button, start) {              // start(context, out) prepares the sounds
  let context, out, on = false;
  button.onclick = () => {
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    if (!context) {
      context = new AudioContext();                       // only here, inside the click
      out = new GainNode(context, { gain: 0 });
      out.connect(context.destination);
      start(context, out);
    }
    if (on) context.resume();
    out.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.1);
    if (!on) setTimeout(() => on || context.suspend(), 600);
  };
  document.addEventListener("visibilitychange", () => {
    if (context) document.hidden || !on ? context.suspend() : context.resume();
  });
}
```

One for the whole page: a real button with the word "Sound" in the language of the page, 44 px, beside the text and never over it, in sight where the first sound belongs. It is off on every visit. Touching the object may also play its sound, but only once the switch is on; until then the touch shows and the switch is close by. A bed runs down with the picture when nobody has touched the page for a while.

## Recordings

Follow "Finding pictures and recordings" in `craft/assets.md`. Read the licence of the single file, not of the site:

- **Wikimedia Commons**: the file's page, or `commons.wikimedia.org/w/api.php?action=query&titles=File:…&prop=imageinfo&iiprop=url|extmetadata&format=json`, fields `LicenseShortName`, `LicenseUrl`, `Artist`. Good for bells, instruments, birds, machines.
- **US National Park Service sound gallery** (`nps.gov/subjects/sound/gallery.htm`): the gallery page says its clips are in the public domain and asks for credit. Animals, weather, water, geysers. Write the credit.
- **Freesound**: every sound has its own licence on its page. Take only CC0 or "Attribution"; not "NonCommercial", not "Sampling+". Downloading needs an account, so the owner downloads the file.
- **Internet Archive**: `licenseurl` is filled in by whoever uploaded it. Believe it only when the uploader is the maker or an institution.

Cut to what is needed, fade both ends, one channel, 64 to 96 kbit/s. Load it after the switch was used.

## Finished means

- `tools/stand.sh` finds nothing: not silent, not clipping, starts at once, no click at the end or where the loop closes.
- Without the switch: no audio context, no sound file loaded, and every scene is still understood. What the sound tells is also seen or read; that is the `fallback` in the list.
- The switch works with thumb and keyboard and says its state. A hidden tab is silent at once; coming back does not turn on what was off.
- It carries on a phone: something is left above 400 Hz. A deep hum alone is silence there.
- The tenth time does not annoy: variants, no fixed pattern, nothing shrill. Nobody on this team can hear, so the owner listens before the release; say so in the report, and name the sound you are least sure of.
- `credits.txt` names every recording and the authors of the code you copied. Their `LICENSE` file goes into the site next to that code: the licence asks for its full text.
