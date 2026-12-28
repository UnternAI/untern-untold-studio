# Assets: what a story needs, and how to get it

An asset is anything that has to be made or found before the page can show it: a model, a drawing, a character, a surface, a picture, a sound, a figure, a typeface. The story decides which ones. Never start from the technique.

## Choose the route by what the story asks

| The story needs | Route | Pack | Notes |
|---|---|---|---|
| a thing seen from several sides, opened, or taken apart | `model`: 3D built in code | `object-3d` | true size, real parts; light and phone budget in `space.md` |
| a flat world: figures, clothes, signs, maps, plants | `drawing`: SVG or canvas in code | `drawing` | one hand: two line weights, one way of shading, one light |
| something you could touch: paper, wood, cloth, skin of a wall | `surface`: texture drawn in code from a seed |  | breaks up every plain area |
| weather, light, water, smoke, a crowd | `effect`: shader or many small copies | `effects` | must rest and must have a still picture |
| somebody who acts: walks, waits, waves, is startled | `character`: a jointed figure in 2D or 3D, or a sheet of frames | `character` | every action the story uses, not only standing |
| this very person, place, building or old object | `photo`: the owner's own, or openly licensed |  | never generated, never "something like it" |
| a mood or a scene no camera saw and code cannot draw well | `painted`: made with an image model | `painted` | only if there is one and the owner allows it; see below |
| an amount, a comparison, how something works | `diagram`: drawn from the fact sheet | `diagram` | every number has a fact id |
| a thing you know by its sound | `sound`: made in code, or an openly licensed recording | `sound` | off until asked for; the story works without it |
| something the visitor should try with their own hand | `game`: one rule from the subject, 20 to 60 seconds | `mini-game` | nobody has to play it; the scene is complete without |
| a voice in the words | `type`: open typefaces | `look` | check every letter and accent of the language |

The pack (`packs/<pack>/PACK.md`) says how to make it, with guides and code from people who do this well.

When two routes would do: take the true one before the pretty one, then the one with the fewest files, then the one that can change with the scroll.

A story about a sound without a sound, or about a person who only ever stands still, is not finished. A page about a price list does not need a 3D model.

## The list

Before anything is made, the lead writes `studio/assets.json`. Three to seven assets. One is the hero: it carries the page, is made first and gets the most time. If the time does not reach for all of them, drop one; do not make all of them half.

```json
{
  "look": { "light": "one lamp, high on the left, warm", "colours": ["#1c2b2a", "#e9dcc0"], "line": "no outlines, soft edges", "detail": "finest in the middle of the picture" },
  "shared": { "files": ["look.mjs"], "budget_kb": 30 },
  "assets": [
    {
      "id": "kettle", "hero": true, "route": "model", "scenes": ["night", "peak"], "fact": "f3", "example": "an enamel stove kettle of the 1930s, 21 cm",
      "why": "it is the first thing awake in the house", "states": ["cold", "singing", "lid off"],
      "files": ["kettle.mjs"], "budget_kb": 60, "fallback": "still/night.jpg",
      "made": "own", "status": "planned"
    }
  ]
}
```

- `shared`: what all assets use: light, ground, sky, the materials. It is counted here once and not in each asset. Libraries such as three.js are counted by the page, not here.
- `states`: every way the story shows it. This is where assets are usually incomplete: read the scenes one by one and write down what the thing does in each.
- `fact`: the fact it rests on. An asset without one needs a `why` that survives the question "would the page be poorer without it?".
- `example`: the real thing its proportions come from.
- `made`: `own`, `owner` (given by the owner), `licensed` (add `author`, `licence`, `source`), or `generated` (add `label`, the word the page uses for it, such as "illustration").
- `stand`: only for the world itself, such as water, a stage or a sky, which cannot stand alone: `"stand": "page"`. It is looked at on the page, and `seen` names the round and who looked.
- `rule`: for a game only, its one rule in one sentence.
- `fallback`: what a reader gets without scripts, without 3D, with less motion, or without sound. Still pictures are taken by the builder from the finished scene; they must exist before the release.

## One world

All assets come from the same place: same light direction, same colours, same amount of detail, same way of ending at an edge. That is why the shared module comes first: the maker of the hero writes it from `look`, the lead looks at it on the hero's stand, and from then on the other makers use it and do not change it. The page takes its light and ground from the same module. Put them side by side on one sheet before they go into the page. The one that looks bought in is made again.

## Finished means

1. Every state is there and can be told from the others at phone size.
2. True proportions, checked against the `example` in the list.
3. Loops close: the last moment is the first one. A change that happens once, such as standing up, was looked at from its start to its end. Feet stay on the ground line. Nothing is cut off.
4. It was looked at alone, on its stand, and again in its scene, by somebody who did not make it.
5. It is within its budget, has its fallback, its credit, and the page really uses it.

## Finding pictures and recordings

Go to the source, not to a search result: Wikimedia Commons, museum collections with open access, public archives. Open the page of the file itself and read its licence there. Usable: CC0, public domain, CC BY, CC BY-SA. Not usable: "free for personal use", NC, ND, no licence at all. Write author, licence and address down in the moment you download it.

## Painted pictures

- Ask first: it may cost money, and the owner may not want it.
- Write the look once, from `look` above, and use the same words for every picture. One subject per picture. No letters in it: words belong to the page.
- For a character: make one base picture, then every other pose from that base, never from words alone. Same size, same ground line.
- Never a real person, a real place, a real product or a proof of anything. The page calls it what it is.
- Look for the usual faults at full size: hands, joints, things melting into each other, light from two sides, a halo around cut-outs.
- Keep the words you used in `studio/stands/<id>/words.md`, so it can be made again.
