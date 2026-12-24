---
name: ending
use_when: every story needs a last screen; open this with the plan, not when the page is nearly done
not_when: the page is a plain list or a form with nothing before it; then a clear last line and the action are enough
---

# Ending

People keep two moments: the peak and the end. The last screen is where the story arrives, stands still, and is still a little alive.

We found no open collection of endings or footers worth embedding. What helps is a few paragraphs in guides about other things. Short names in this file:
- `SC/` = `third_party/nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/`
- `IM/` = `third_party/pbakaus__impeccable/.claude/skills/impeccable/reference/`
- `JK/` = `third_party/jakubkrehel__make-interfaces-feel-better/skills/make-interfaces-feel-better/`

## Does this story want it?

Always the base, form 1. One living form beside it, at most two. The nature of the content chooses:

| Content | Living form that suits |
|---|---|
| a person, a CV | a letter in their own words, credits, one way to write to them |
| a hobby, a craft | the thing goes on by itself, or the visitor does the last small step |
| a shop, a service | price, hours, address and the action first; then one small sign of life in the shop |
| a product | the object of the first screen, now used, worn or closed |
| a place | the visitor's own hour there, a lamp switched off, the last tram |
| a paper, an idea | the visitor's own case put into the result; a door to the next question |

## What to make

1. **The first thing, changed, and one thing to do.** The object of the first screen is back in the same spot and different, because of the story: mended, empty, lit, grown. Beside it one sentence and one action. *Smallest:* the first picture with one true change, one line, one link. Every page has this.
2. **Something of the visitor's own.** Their time, their choice, a slip with their name. They leave with a trace of having been here. *Smallest:* one line made from what they did on this page ("You turned it over twice"). A name is typed into a normal field and drawn on the slip. It stays on the device, and the page says so.
3. **A thing that goes on, or that somebody ends.** The mill now turns. The kettle cools. A lamp the visitor may switch off. *Smallest:* one motion on one object, or one real button with two states, both of them finished pictures.
4. **Somebody says goodbye.** The mascot waves once and goes back to work, or there is a letter. *Smallest:* one gesture that starts on arrival and ends in a resting pose. A letter uses only sentences the reference holds. Nobody signs what they did not write.
5. **A small toy.** One rule, ten seconds, nothing to lose: stamp the ticket, close the tin, put the lid on. *Smallest:* one object that answers a tap and a key. Leaving it alone costs nothing.
6. **Credits, a door, a hidden thing.** Names and sources as the last scene, set with care. Or one link to the next story, with its real first picture. Or a true small fact for the one who looks closer; nothing needed is ever hidden. *Smallest:* the credit list as text, in the light of the scene.

The lively thing of the page is counted once. If the page has a game or a mascot, the ending is where it comes to rest, not a second one. If it has none, the toy may be the lively one.

**For a business** the first line of the last screen is the action, with price, hours and address as text beside it, all inside one phone screen. The living thing comes after that and never pushes it down.

## What does not belong there

- Walls of links, a row of social icons, a newsletter box nobody asked for, "thanks for scrolling".
- A second peak. Nothing there is bigger, faster or louder than the peak.
- Confetti, fireworks, sound that starts by itself, a window that opens over the page.
- Visitor counts, times or praise that are not measured or not true.
- A last scene that fades to an empty ground, or a footer that begins as if another page started.

## How

1. **Draw the last screen beside the first, while the plan is written.** Read `SC/feel.md`, section 2 from "The ending must resolve", and section 3. Then `SC/uniqueness.md`: in section 2 only the "Nav, hero, close" lines, eight different ways to close, and in section 3 the trace rail and the running receipt: a record that fills on the way is the best source for form 2. Ignore the attributes that start with `data-sc-`, the magnetic button and the pointer spotlight. A thumb has no pointer.
2. **Say why this living thing belongs only here.** One sentence, as in `IM/delight.md`, "Define one delight thesis". Keep "Discovery" and "Protect the experience" beside you. Skip "Visitor mode" and every command it names.
3. **Make the still picture first.** Complete without motion: object, sentence, action. `kit/story.mjs` puts the last stop at the end of the page, so the last scene needs no empty room below it. Check it with the browser bar in and out.
4. **Add the life.** Motion runs on `life` from `kit/story.mjs`: it runs down when nobody is there and goes on when somebody touches the page. A clock that shows the real time reads the device clock when it wakes; it does not run through the hours it missed. A one-time gesture starts on arrival and is not played again on every small scroll.
5. **What the visitor made.** Hold it in a variable. No request, nothing in the address, nothing stored. Who wants to keep it presses a button and gets a picture or a print. Count only the time the page was visible. Show a finished slip also when no name is typed. Put the name in as text, never as markup.
6. **The action.** Read `JK/interactions.md`, "Press feedback" and "Hit areas"; `JK/feedback.md`, "Copy twice", when an address or a number can be copied; `JK/typography.md`, "Changing numbers", when a time or a sum changes. Take the plain CSS, leave the Tailwind names.
7. **Check it cold.** `SC/feel.md`, section 6, the third check. Then the list below.

## Finished means

- First and last screen side by side: the same object, and the difference can be said in one sentence.
- The end of the page at 375, 430 and 1440 px, ten seconds after the last touch and again after two minutes: both pictures complete, and by the second one nothing moves.
- One main action. It is found in two seconds and is at least 44 px high. For a business: price, hours, address and action together on a 375 × 667 screen.
- On the contact sheet the last scene changes less than the peak.
- Scrolling up and down again breaks nothing: no restart from zero, no lost choice, no jump.
- By keyboard: the action comes first, then the living thing, then the credits. Focus is visible and can leave the toy.
- With less motion: the finished picture. Button, slip and toy still work, by a change and not by a movement.
- Without scripts: the words, the action and the credits stand there as text.
- A typed name causes no request, does not appear in the address and is gone after a reload.
- Somebody who was not told finds the page finished, not broken off.
