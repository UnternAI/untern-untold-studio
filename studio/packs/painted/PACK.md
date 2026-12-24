---
name: painted
use_when: the run has a picture tool, the owner allows it, and the story needs a scene no camera saw and code cannot draw well (a legend, a dream, a possible future, an invented figure's world)
not_when: no picture tool or no yes from the owner; a real person, place, product, building or event is meant; an open photo exists; a drawing in code would do; the picture would be proof of anything
---

# Painted pictures

Pictures from an image model, in one style, openly called illustrations. This is the last route, not the first: it may cost money, and readers trust a page less when they find out by themselves.

## Does this story want them?

Go down this list and stop at the first yes.

1. Is it a real thing, person or place? A **photo**: the owner's, or an open one. None to be had: leave the picture out, or draw what is known as a diagram and say so.
2. Does it have to turn, open, change with the scroll or carry numbers? **Model**, **drawing** or **diagram** in code.
3. Is it flat, simple, or only a mood of light and colour? **Drawing**, **surface** or **effect** in code. Lighter and sharper.
4. Is it a scene with many soft things in it, which nobody could photograph, and is the page poorer without it? **Painted.**

By nature of the content: a tale, a song, a game or an invented mascot often gets to 4. A hobby or an idea sometimes, for a scene of imagination. A shop, a product, a CV or a paper hardly ever: there a painted picture stands where a real one is expected.

## What to make

| Form | Suits | Smallest complete version |
|---|---|---|
| **One big scene** at the peak | a legend, a future, a dream | one picture, made for the tall phone screen, with a quiet part for the words |
| **The same place, changed** | seasons, before and after, day and night | two to four pictures from one base; only the named thing differs |
| **A scene in layers** | depth while scrolling | back, middle and front as separate pictures; the hidden parts are painted too |
| **A figure in poses** | an invented character who acts | one base picture and every pose the story uses, made from that base |
| **A surface** | paper, cloth, a painted ground | one tile whose edges meet, checked three by three |

One to six pictures on a page. If the figure has to move, the `character` pack leads and this one only paints.

## How

1. **Ask.** The lead asks the owner: which tool, what it costs, how many pictures, and whether it is allowed. The lead writes the answer into `state.json`; the maker starts only when it is there. No answer is a no. Never look for a key, never open an account, never fall back to another service.
2. **Write the look once**, from `look` in `assets.json`: medium, light and its direction, colours in words and values, how edges end, how much detail, what never appears. These lines go word for word into every request.
3. **Write the request.** Read `third_party/openai__skills/skills/.system/imagegen/references/prompting.md`: "Structure", "Constraints and invariants", "Input images and references", "Iterate deliberately". In `sample-prompts.md` beside it, use the labelled lines of "Website assets template", `illustration-story` and `stylized-concept`. Then check your words against `third_party/emily2040__nano-banana-image-skill/skills/core/slop-scrubber.md` and its list `registry/forbidden-slop.json`: "stunning, cinematic, 8k" directs nothing; name the lamp, the place of the camera, the stuff things are made of.
   - The samples also offer photo-like portraits, historical scenes, products, logos, screens and infographics. Not here. The first three would pass for real; the others are drawn in code. No letters in any picture.
   - How your tool likes to be spoken to is in `packages/model-aware-image-prompt-engineer/references/model-cards-commercial.md` of the second project. Read only the card of the tool you have. Its names and versions age; the tool's own help wins.
4. **One picture first**, the hero, at the size and shape of the phone. Look at it with the page's real words on it and beside one asset made in code. If it does not belong to the same world, change the look now, not after ten pictures.
5. **The rest from the first.** Give the tool the approved picture as reference in every further request. Write a lock list as in `skills/core/continuity.md`: keep exactly, may change, must not appear. Change a picture as in `skills/core/edit-delta.md`: first what stays, then the one thing that changes. For a figure, lock the outline, the proportions, two or three marks and the colours; fresh requests from words alone give you a cousin.
6. **When it fails**, find out why before you ask again: "Failure Classification" and "Reference Drift Debugging" in `packages/model-aware-image-prompt-engineer/references/evaluation-and-iteration.md`. Skip its parts on local models and grids. Three failed tries at one picture: simplify the scene or take another route.
7. **Look at full size**, corner by corner: fingers, teeth, eyes, joints; things that melt into each other; objects held by nobody; stairs, wheels, strings and tools that could not work; shadows from two suns; writing that is no writing; a face that resembles somebody known; the same head on everybody. Then small: is the subject clear at 120 pixels?
   And the tired look: teal against orange, haze with rays of light, everything glossy, a lone figure seen from behind, glowing dust, a perfect centre. If the picture could stand on any other page, it is the wrong picture.
8. **Before it goes in**, read "Likeness and consent", "Brand and IP" and "Deceptive or documentary claims" in `skills/core/risk-validation.md`. A mark of origin that the tool puts into the file stays there.

## Cut-outs

A model rarely gives true transparency; a chequered ground is painted, not transparent.

- Ask for one flat, pure colour behind the subject that is nowhere in it (magenta, or green when the subject has pink or red). The whole subject with air around it, hard edges, no shadow, no floor, no glow, no loose specks. Hair, smoke and glass do not cut well: choose another pose, or keep the background.
- `third_party/dwdestiny__codex-visual-asset-skills/skills/transparent-visual-assets/scripts/prepare_transparent_asset.py` takes the colour away, softens the edge, trims, and writes a report. It needs Python with Pillow. If that is not there, do not install it unasked: the same few steps on a canvas do it.
- Two things it does not do. The soft edge keeps a tint of the ground: in half-transparent pixels bring the key colour down (for magenta, take from red and blue what they have more than green). And it also clears that colour inside the subject: look for holes.
- Look at it on white, on near-black, on a chequered ground and on the page's own colour. The guide in `references/prompt-and-cleanup.md` beside it (Chinese) lists what to change when a rim or a hole stays. The shadow is made by the page, in the light of the page.

## Weight

Make the picture at most twice as wide as it is shown. WebP or AVIF: about 200 KB for a full phone screen, 60 KB for a figure. A separate crop for wide screens. Give width and height so that nothing jumps. Every picture after the first screen loads when it is near.

## Saying what it is, and keeping the words

- In `assets.json`: `route: "painted"`, `made: "generated"`, and a `label` in the language of the page, such as "Illustration". The label stands at the picture, readable, not only at the end of the page. The alternative text starts with it, too.
- Never beside a sentence that makes it look like a document: no date, no place name, no "here you see" under a painted scene.
- `credits.txt`: file, "made with an image model", which one, when, and by whom it was chosen and changed.
- `studio/stands/<id>/words.md`: the look, the full request of every picture that is used, the reference pictures, the tool and its version, the settings, what was changed afterwards by hand. For dropped tries one line each: what was wrong, what was changed. The form is under "Prompt Diff Record" in the evaluation file above. Test: another maker could go on tomorrow with a seventh picture.

## Finished means

- The owner's yes is on file, and the number of pictures made is in the report.
- All pictures side by side on one sheet, with the assets made in code: one light, one palette, one amount of detail. A critic who did not make them cannot pick the odd one out.
- A figure is the same one in every pose: laid over each other, height, head and ground line agree.
- No fault from step 7 at full size; the subject is clear at 375 px, and the words on it are readable without a box.
- Nothing in it can be taken for a real person, place, product or event, and `tools/assets.mjs` finds the label on the page.
- With less motion, or without scripts, the picture simply stands there. In layers, the front never uncovers an unpainted hole.
- The page still tells its story when the pictures do not load.
