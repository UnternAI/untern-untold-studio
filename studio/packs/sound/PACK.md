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
4. **Copy `kit/sound.mjs`** into the site, with `motion.mjs` beside it. It holds the sources, the mixer, the scroll and the switch. Part of it comes from plinkfx: keep the comment that says so and put that licence file into the site. `tests/fixtures/kit/sound/index.html` works out two sounds with it, a marble dropped on a tile and a pan that comes to the boil: start from the nearer one.
   - *Something struck, dropped, closed:* `knock` with the partials of your object, then `finish`. Use measured partials of the real thing if you can find them. Force is heard as brightness, not only as loudness: give each blow its own.
   - *One tone that rings:* a handful of `ring`, the highest first to die.
   - *Water, drops, boiling:* many `bubble`, each with its own size. *Air, rain, scraping, steam:* `band` with `swells` as its `env`.
   - *A bed:* `endless` for the noise, then the bubbles or knocks on top with `wrap`, then `even`. Twelve seconds or more, events scattered unevenly, or the ear finds the pattern.
   - *Nearly right already?* `recipe()` plays a list of layers from `third_party/maximilianfeix__plinkfx/library/`. These play: in `mechanic.ts` only `door-close`, `button`, `ratchet` and `ladder`; most of `world.ts` (glass, wood, splash, whoosh) and `nature.ts` (drops, leaves, thunder, pebbles). The rest use waves the starter does not have; it stops and says which.
     - Copy the object between the braces and leave the TypeScript around it.
     - Change it until it is your object: partials in `modes`, size in `freq`, material in `d`, and less `drive`, since they were made for games. `src/core/types.ts` there explains the fields.
     - Echo, reverb and the level of the whole sound are ignored: `finish` sets the level.
   - *Wind, surf, leaves, crickets, fire:* `third_party/taikiishii__nature_sound/index.html`, only `MAKE` and the helpers above it. Notes are in Japanese, the code is plain. Read which bands and rhythms it uses, and write them with `band` and `swells`.
5. **Levels.** `finish` sets the loudest point of a stroke, -9 dB if you say nothing; -12 to -6 is the range. The mixer keeps beds about 14 dB lower and holds back what comes together. Do not turn a sound up because it is dull on a phone: give it something above 400 Hz.
6. **On the stand** (`sounds: { … }`, see `roles/maker.md`) send it through the `mixer`, as the example does: then the measured level is what the reader hears. A bed that rises and falls with the scroll is a sound with an end, not a loop; put the bare bed beside it with `loop: true` to test its seam. Then look at the wave: a hard start, a smooth fall, nothing after it.
7. **Tie it to the picture.** The strike and the sound start together, from the same clock. `follow({ at, breath })` in the page's `draw` does it for beds (`scenes: [2, 3]`) and for a stroke at one moment of the scroll (`cue: 2.5`), once per visit. What a hand strikes goes through `hit(name, { force })`, with the force of the picture.

## The switch

`soundSwitch(button, (context, out) => mixer(context, sounds, out))` in `kit/sound.mjs`. No audio exists before the click, a hidden tab is silent, and `mix` is null while the sound is off, so the page writes `sound.mix?.hit("latch")`.

One for the whole page: a real button with the word "Sound" in the language of the page, 44 px, beside the text and never over it, in sight where the first sound belongs. It is off on every visit. Touching the object may also play its sound, but only once the switch is on; until then the touch shows and the switch is close by. A bed runs down with the picture when nobody has touched the page for a while.

## Recordings

Follow "Finding pictures and recordings" in `craft/assets.md`. Read the licence of the single file, not of the site:

- **Wikimedia Commons**: the file's page, or `commons.wikimedia.org/w/api.php?action=query&titles=File:…&prop=imageinfo&iiprop=url|extmetadata&format=json`, fields `LicenseShortName`, `LicenseUrl`, `Artist`. Good for bells, instruments, birds, machines.
- **US National Park Service sound gallery** (`nps.gov/subjects/sound/gallery.htm`): the gallery page says its clips are in the public domain and asks for credit. Animals, weather, water, geysers. Write the credit.
- **Freesound**: every sound has its own licence on its page. Take only CC0 or "Attribution"; not "NonCommercial", not "Sampling+". Downloading needs an account, so the owner downloads the file.
- **Internet Archive**: `licenseurl` is filled in by whoever uploaded it. Believe it only when the uploader is the maker or an institution.

Cut to what is needed, fade both ends, one channel, 64 to 96 kbit/s. Load it after the switch was used.

## Finished means

- `node tools/untold.mjs stand` finds nothing: not silent, not clipping, starts at once, no click at the end or where the loop closes.
- Without the switch: no audio context, no sound file loaded, and every scene is still understood. What the sound tells is also seen or read; that is the `fallback` in the list.
- The switch works with thumb and keyboard and says its state. A hidden tab is silent at once; coming back does not turn on what was off.
- It carries on a phone: something is left above 400 Hz. A deep hum alone is silence there.
- The tenth time does not annoy: variants, no fixed pattern, nothing shrill. Nobody on this team can hear, so the owner listens before the release; say so in the report, and name the sound you are least sure of.
- `credits.txt` names every recording and the authors of the code you copied. Their `LICENSE` file goes into the site next to that code: the licence asks for its full text.
