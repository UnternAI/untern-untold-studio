---
name: ending
use_when: every story needs a last screen; open this with the plan, not when the page is nearly done
not_when: the page is a plain list or a form with nothing before it; then a clear last line and the action are enough
---

# Ending

People keep the peak and the end. The last screen is where the story arrives and stands still, a little alive. The lead makes decisions 1 to 4 while `plan.md` is written, the builder 5 and 6 with the last scene.

The example is a bakery at night.

## Does this story want it?

Always decision 1. The nature of the content chooses the living thing of decision 4:

| Content | What may live on |
|---|---|
| a person, a CV | a letter in their own words, one way to write to them |
| a hobby, a craft | the thing goes on by itself, or the visitor does the last small step |
| a shop, a service | one small sign of life in the shop, after price, hours, address and action |
| a product | the object of the first screen, now used, worn or closed |
| a place | the visitor's own hour there, a lamp switched off |
| a paper, an idea | the visitor's own case put into the result |

## What to make

**1. What has changed in the first picture?** The last screen is the first one again: same thing, same spot, same camera, and one true difference that the story made. Say it in one sentence and draw both beside each other in the plan. *The same street and window, now at six: the shelf is full and the door stands open.* This worked in the first run with the packs. Every page has it.

**2. Who is there?** Somebody the visitor has met, with the mark they had before (`packs/scroll-story`, "Whom will the visitor know again?"). They stand in the light of the scene and do what the story was about. *The apprentice with the blue sleeve hands out the first loaf.* If nobody in the story belongs there, the thing stands alone.

**3. What is the one thing to do?** One sentence and one action. For a business the action comes first, with price, hours and address as text beside it, all inside one phone screen; everything else gives way to that.

**4. What is still alive?** One thing, small, that only this page can have. Quieter than the peak. If the page has a game or a mascot, this is where it comes to rest.

| Form | Smallest complete version |
|---|---|
| **It goes on**, or somebody ends it | one motion on one object, or one real button with two states, both finished pictures |
| **Something of the visitor's own** | one line made from what they did here ("You turned it over twice") |
| **Somebody says goodbye** | one gesture on arrival that ends in a resting pose; or a letter, only with sentences the reference holds |
| **A small toy** | one object that answers a tap and a key; leaving it alone costs nothing |
| **Credits, or a door** | the names as text in the light of the scene, or one link to the next story with its first picture |

## How

**5. How does the last scene stand?**
- Make the still picture first, complete without motion: thing, person, sentence, action. `kit/story.mjs` puts the last stop at the end of the page, so no room is needed below it. Look at it with the browser bar in and out.
- Then add the life, driven by `life` from `kit/story.mjs`: it runs down when nobody is there and goes on at a touch. A gesture starts on arrival and is played once. A clock reads the device clock when it wakes.
- If something happens some seconds after arriving, picture it with `node tools/untold.mjs look … --wait 4`.

**6. How does it answer?**
- The button gets a darker ground while pressed and shrinks to 0.96 in 150 ms; with less motion only the ground changes.
- Numbers that change use `font-variant-numeric: tabular-nums` and a place as wide as the longest value.
- What the visitor made is held in a variable: no request, nothing in the address, nothing stored, and the page says so. A name goes in as text, never as markup. A slip without a name is finished too. Who wants to keep it presses a button and gets a picture. Count only the time the page was visible.
- *Open now, only if an address or a number can be copied:* `third_party/jakubkrehel__make-interfaces-feel-better/skills/make-interfaces-feel-better/feedback.md`, "Copy twice". Take the order: success is shown only after the copy worked, and a second copy cancels the first timer. Ignore the rest.

What stands there is true and asked for: measured counts, sound only after a tap, links the visitor needs now.

## Finished means

- First and last screen side by side: the same thing, and the difference can be said in one sentence.
- Asked "who is that?", somebody who scrolled through the page can say it.
- The end of the page at 375, 430 and 1440 px, ten seconds after the last touch and again after two minutes: both pictures complete, and by the second one nothing moves.
- The action is found in two seconds. For a business: price, hours, address and action together at 375 × 667.
- On the contact sheet the last scene changes less than the peak.
- Scrolling up and down again: no restart from zero, no lost choice, no jump.
- By keyboard: the action first, then the living thing, then the credits. Focus is visible and can leave the toy.
- With less motion the finished picture; button, slip and toy still work. Without scripts the words, the action and the credits stand there as text.
