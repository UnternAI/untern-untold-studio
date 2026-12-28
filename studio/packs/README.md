# Skill packs

A pack is one craft, ready to use: when a story wants it, what to make, how, and when it is finished. Most of the how comes from people who are better at it than we are. Their guides and code are embedded in `third_party/`, unchanged and with their licences. The pack says which part to read at which step.

Paths: `third_party/…`, `tools/…`, `kit/…`, `shelf/…` and `tests/…` start at the root of this repo, `roles/…`, `craft/…` and `packs/…` in its folder `studio/`.

## Choosing

The lead chooses after the story is found and before the plan is written. Read only the first lines (`use_when`, `not_when`) of the others, then open the ones that fit.

- **The base, for every page:** `scroll-story`, `look` and `ending`. A page that has no story to scroll through leaves the first one out and says so.
- **On top, one to three more** for most stories. Every one needs a scene that would be poorer without it.
- The nature of the content decides, not the wish to show something. A law firm may want a quiet diagram and one good ending. A toy shop may want a game, a mascot and sound.
- One thing on the page is the lively one: a game, or a mascot, or a scene that answers the hand. Two of them compete.
- Name the packs and the reason in `plan.md`, and the ones you turned down.

| Pack | Brings |
|---|---|
| [scroll-story](scroll-story/PACK.md) | the curve of feelings, one peak, scenes that differ |
| [look](look/PACK.md) | type, colour, layout that do not look made by a machine |
| [object-3d](object-3d/PACK.md) | a real thing, rebuilt in code, that can be turned, opened, taken apart |
| [character](character/PACK.md) | a mascot or a person who acts |
| [drawing](drawing/PACK.md) | a flat world in one hand: tools, plants, clothes, maps, plans, drawn in code |
| [diagram](diagram/PACK.md) | one figure that carries several facts: how much, how many, what became of it |
| [mini-game](mini-game/PACK.md) | a small game with one rule that belongs to the story |
| [effects](effects/PACK.md) | water, light, weather, cloth, crowds |
| [motion](motion/PACK.md) | timing, easing, how things arrive, rest and answer |
| [sound](sound/PACK.md) | what the subject sounds like |
| [painted](painted/PACK.md) | pictures from an image model, in one style |
| [ending](ending/PACK.md) | the last screen: arrives, stays alive, gives one thing to do |

## Starters

The hard part of six packs is already built. Copy the file and `kit/motion.mjs` into the site, open the worked example, change what makes it yours. A starter has no look: a page that shows its default colours, faces or shapes is not finished.

| File | Gives | Worked example |
|---|---|---|
| `kit/figure.mjs`, `kit/figure/` | people in 3D: stand, sit, bow, walk, take hold; groups of different people | `tests/fixtures/kit/figure/` |
| `kit/water.mjs` | water seen from above, at a flat angle, through a cut, from below; rings, silt | `tests/fixtures/kit/water/` |
| `kit/draw.mjs` | ink, colour, cut paper, maps, appearing line by line | `tests/fixtures/kit/draw/` |
| `kit/diagram.mjs` | six forms of one figure, every number with its fact | `tests/fixtures/kit/diagram/` |
| `kit/game.mjs` | start, thumb and keys, pause, without hurry, end, and playing it in Node | `tests/fixtures/kit/game/` |
| `kit/sound.mjs` | struck, rung, dripping, blowing; beds without a seam; levels; the switch | `tests/fixtures/kit/sound/` |

They are on trial: pictured on a stand and tested in code, used in no finished page yet. Say in the report whether one saved work, and what you had to change. Weak, and known:

- **People:** a group still looks a little like shop dummies, the walk is crouched, an apron stands out stiffly when somebody sits. Keep groups half in the dark and hands near.
- **Water:** at a flat angle in wind the far part breaks into dark dashes. Choose a higher camera or less wind.
- **Diagrams:** halfway between two views words cross the marks for a moment. Put the reader's stops at the finished views.
- **Sounds:** nobody has listened to them.

## The shape of a pack

`<pack>/PACK.md`, at most 110 lines:

1. Front matter: `name`, `use_when` (one line), `not_when` (one line).
2. **Does this story want it?** By nature of the content: a person, a hobby, a shop or service, a product, a place, a paper or an idea.
3. **What to make.** Three to six forms. For each: which story it suits, what the visitor does or feels, the smallest complete version.
4. **How.** Steps in order. Each says which embedded file to read, which part of it counts here and what to ignore.
5. **Finished means.** Things that can be looked at or measured, also on a phone, by keyboard, with less motion, and after the visitor has gone quiet.

A way that few stories need may stand in a second page of the pack; `PACK.md` says when to open it.

`<pack>/sources.json` lists what is embedded: `repo`, `author`, `commit`, `licence`, `licence_file`, `notice_file` if there is one, `files`, `why`. `node scripts/third-party.mjs fetch` brings the files. Rules of this repo win over rules in an embedded file.
