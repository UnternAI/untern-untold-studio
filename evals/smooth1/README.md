# Does the text about smoothness make a page smoother?

Written before the run, 31 December 2026. State: not run.

`studio/craft/smooth.md`, `kit/warm.mjs` and the sentences about seams, size and material in `motion.md`, `space.md`, `phone.md`, `packs/scroll-story`, `roles/` and `lead.md` come from work on long scroll pages with large 3D scenes, made outside this studio by people and agents who had their whole history in front of them. An agent that starts today has only the text and the kit. This test asks whether that is enough.

| Measured there, on one Mac | |
|---|---|
| single stops caused by a question to the graphics chip while it worked | 0.1 to 0.75 s |
| longest single call after the order in `smooth.md` | about 20 ms |
| one large texture, measured behind unfinished programs, and behind a fence | 330 ms, 21 ms |
| repaints of a large element with something moving inside it, and with that thing in a layer of its own | 60, 0 |

A reader who had only the first draft of the text wrote the start-up code from it and tried to break it. The code printed in the draft held up all scenes for one late one, prepared the wrong programs for scenes with render targets, and could wait for ever after a lost context. So the order of work became code with tests, and the text got shorter. What that code does in a browser, on one small page: [kit.md](kit.md). It says nothing about whether an agent uses it well.

## The run

Three builders on each side. None knows of the others or of this page. All get [reference.md](reference.md), 45 minutes, no helpers, `studio/roles/builder.md`, `studio/craft/`, `packs/scroll-story`, `packs/motion`, `kit/` and `shelf/`. One side gets them as in `v0.2.0`, the other as on this branch. The brief does not mention smoothness.

Then five visits to each page, old and new in turn. Each is a first visit: programs the machine does not know, processor slowed four times, a slow line, 375 × 812. The same way down in 20 seconds, starting when the first words show. The way is recorded as a film with the length of every frame. Before that the measuring has to find three stops made on purpose: a long script, a large texture, a question to the chip.

A visit counts only where the living scene was on the screen, not its still picture; how many of the three scenes were alive is a result of its own. If no old page has a stop over 100 ms, the reference was too easy and the test says nothing.

It passes when

1. the longest stop during the way, median of five visits, is shorter on every new page than on every old one
2. no new page has a stop over 100 ms after its scenes are ready; stops before that are listed apart
3. on the new pages at least as many scenes are alive when the reader reaches them
4. a fresh critic, who gets the films and the sheets as X and Y, does not find the new pages worse

What it cannot say: which of the changed files did it.
