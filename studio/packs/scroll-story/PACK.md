---
name: scroll-story
use_when: something changes from the first screen to the last, and the way there can be felt; most stories
not_when: people come to look something up, compare or buy at once; give them a good short page and one good ending
---

# Scroll story

Eight decisions, in the order they come up. The lead makes 1 to 7 while `plan.md` is written, the builder makes 8 before the first markup. Two files are opened on the way, each for one part. Pace, peak and rest are in `craft/motion.md`.

The example is a bakery at night.

## Does this story want it?

**1. Is there a way to go?** Write the first and the last screen in one sentence each. If something has changed between them, go on. If nothing has, go back to the ideas. If one picture can tell the change, make that picture and stop.

## What to make

**2. Which shape?** Pick one.

| Shape | Suits | Smallest complete version | Part |
|---|---|---|---|
| **One journey.** One world without cuts; the visitor is carried | a place, a product, a person along one day | five stops in one picture | 2.1, 2.4 |
| **Something you work.** The scroll moves the state of a real thing | a craft, a product, an experiment | one object, four states, each true | 2.3 |
| **A collection.** The same label for every piece, facts instead of praise | a shop, a hobby | four objects and an index that jumps | 2.6 |
| **Two sides.** Both are there until one wins | a service, before and after | one dividing line that travels to the edge | 2.7 |
| **Chapters, or type alone.** Each has its own ground and thought | a paper, an idea, a person | three chapters, one picture or one huge word each | 2.2, 2.5 |
| **Quick cuts.** Short scenes, and one stop that is suddenly still | an event, a sport, music | eight cuts and one held picture | 2.8 |

*Open now:* `third_party/nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/uniqueness.md`, only the part named in the last column. Take what the shape forbids and its line "Nav, hero, close"; the last screen itself is decided in `packs/ending`. Ignore "Leans on", "Bans" and what 2.4 says it requires: that is their engine. Here one world is one canvas behind the text.

## How

**3. What does the visitor's hand do in this world?** One sentence, true only for this subject: "scrolling is …, standing still is …". *Scrolling is the night passing; standing still lets the dough rise.* It holds on the whole page. At the peak it may break, once: that is felt because it held until then. In the first run with the packs this rule was the best thing on the page.

**4. What does the first screen keep back?** Its words say what this is and what to do. Its picture shows what an outsider sees and leaves one question open, for this whole stop. Write down the question in the visitor's words, and the stop that answers it. *A dark street, one lit window: who is up at this hour? The third stop goes in.* The answer comes when the visitor scrolls on, or stays. If staying brings it, give it the seconds it needs and picture it twice, at once and with `node tools/untold.mjs look … --wait 4`.

**5. What does each scene do?** One line per scene in `plan.md`:

| Feeling | What on the screen causes it | Who or what the words name, and their mark | How the scroll moves | What is seen halfway to the next |
|---|---|---|---|---|

*Open now:* `third_party/nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/feel.md`, sections 1, 2 and 5. Take the order, feeling first and cause second, what the peak gets at the cost of the others, and what a length feels like. Ignore the `data-sc-` names, the page lengths and "worldflight"; five to eight scenes are enough. Two neighbours with the same feeling: cut one.

If two sides want different things, say it once, with one picture: both sides in it, what they want between them, and one short line. *The clock on the left, the baker on the right, between them the dough that has not risen.* No scene that explains it.

**6. Whom will the visitor know again?** Choose the person with the best line in the facts. When the words name them, they are in the picture, as far as the story lets them be seen: a face, a back, two hands. Give them one mark that nobody else has and that can be seen at 120 px, on the part that is in the picture. A difference inside a row is the strongest: one bare head among caps. *The apprentice has one blue sleeve. It shows when only hands and dough are in the picture.* The mark returns in every picture they are in, also in a group. A story without people does this with its main thing.

**7. What is seen halfway?** Every way is planned like a stop and has its own picture. The next actor is already coming, as an outline or from the edge, while the last one leaves. If the idea wants the same means each time, such as steam, dark or a door, keep it and change what it carries, from where it comes and how much it covers. It fills the whole screen once, at the change that matters most. *Steam from the left with the tray in it; the oven door from below; at the peak all lamps out.*

The best seam is noticed only afterwards: one thing stays in the picture and its meaning changes. Write it down as "… becomes …". *The round loaf on the table begins to turn, and is the wheel of the first bicycle in the street.* In the moment of the change it keeps its place, size and light; everything around it may go.

**8. How do words and scroll hold together?** In `kit/story.mjs`, `hold` is the share of the way around a stop where the picture stands still, the same for all scenes. The height of a scene in CSS is its length.
- The first text is there from the start. Every text stands still for a while. Only the last one stays to the end of the page.
- A row that moves sideways is at least half a window wider than the window. With less motion it can be scrolled by hand.
- Quick cuts: `hold` near zero, and the peak held in a layer that does not scroll.
- On a phone, ask for each scene whether the scroll is needed. Keep it when the change is the point: time passes, something turns. When the steps are as clear side by side, stack them as finished pictures. The question comes from [The Pudding](https://pudding.cool/process/responsive-scrollytelling/). Fewer stops are fine, another story is not.

## Finished means

- Somebody who sees only the first screen says what this is and asks the question of decision 4. After the stop that answers it, they can answer it.
- A cold reader's words match the plan in at least three of four scenes, and they name the peak.
- The halfway pictures, marked `→` on the sheet, lie side by side with the words covered: each can be told from the others, none is empty, no half-faded words lie over each other. The strip across each seam (`roles/builder.md`, step 2) shows the same.
- The person of decision 6 is found by their mark in every picture they are in, at 375 px.
- Two neighbouring scenes differ in feeling, composition and way of moving.
- Backwards works as well as forwards. Nothing takes the scroll away or scrolls for the reader.
- By keyboard, links and headings come in the order of the story, and focus never lands in a scene that is out of sight.
- With less motion there is one finished still per scene, with all its words.
