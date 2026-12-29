# Tell one decision through motion

Use this for a personal portfolio whose story depends on scrolling. Keep the lead's limits and approval steps. If the user wants a conventional résumé or a page with no scroll-driven scene, use the ordinary workflow.

For a trailer driven by scroll, also open [Scroll play](scroll-play.md).

## Read for a choice

The digger pulls out a moment where this person's judgement changed what someone did next. Bring the exact source, the person's role, the alternative they declined, the clue they noticed and what happened. Split personal contribution from team results. If the source gives only job titles, ask for one decision they remember making. With no answer, illustrate a documented process and label the scene as an example. Never invent a customer, quote, number or success. Keep private records out of the demo.

Set `"portfolio": true` in the existing state. Carry it across handovers. Have the lead keep a short answer to "What should a stranger understand about how this person works?" away from the critic.

## Choose the title and action together

Give independent idea people the same facts. Have one begin at the consequence and rewind, another at the point of doubt, another with an object the person handles. Fit the briefs to the available slots. Each returns a proposed first screen, a three-frame sketch and an ending. Require three distinct answers to "What will a reader do with their thumb?" A new background is the same answer.

The chooser reads the titles aloud with the names hidden. Reject any that fit every candidate for this job. Put the person's name and role within the first view, a headline in their voice on one or two readable lines and the first clue within reach at 375 px. A strong title makes a claim the reader can check in the next scene. Try removing the headline from the sketch. Can the action still demonstrate that claim? If all that survives is a camera move, change the pitch.

The lead writes the winning title and the reason the others lost in the plan. Save the six strings below in `<work>/studio/portfolio.json` in the work folder. Replace every value. The fact must be a sourced ID from the fact sheet. The selector names one outer section taller than the viewport.

```json
{
  "fact": "fact-id",
  "title": "The exact headline",
  "decision": "What the person chose and why",
  "action": "What scrolling lets a stranger discover",
  "return": "What comes back at the end and what it means now",
  "scene": "#decision"
}
```

## Build one continuous action

Draw the cause as well as the result. Ask what a viewer would think changed if you covered the caption. If the scene implies that repeating a failed action magically works, insert the intervention between attempts. Keep the original input visible or return to it so the viewer can tell what stayed constant. Switch the outcome text when the evidence changes, in both directions. State the actual contribution on the closed project row. Save implementation detail for expansion.

Before distributing assets, prototype the hardest handoff with plain shapes at 375 and 430. In the plan the builder draws one row per state, with columns for scroll fraction, visible clue, reader's inference, object position, outgoing and incoming owners, and reverse behaviour. Add a row on each side of a change of ownership. Record anchors in the same container's coordinates. An object stays visible exactly once across the cut. Match scale, tangent, depth, focus and occlusion on both sides. Check how the title wraps before measuring.

One builder owns layout, camera, scrolling and integration. Agree on the hero's framing and light on its stand first. Then makers can work in parallel on separate modules. Each receives the same state table and a crop of its neighbours, writes only its assigned files and returns a render function of local progress, bounds and motion preference. The builder computes progress from the section and viewport, clamps it to [0,1] and supplies it to every module. Evaluate at 0, 0.5, 1, 0.5, 0 and after resize. Keep clues tied to progress. Decorative time may continue, but a fast swipe must still reveal the evidence. No independent wheel listeners or scroll traps.

Give the reader a moment to predict the result. Hold the clue through a readable interval before the resolution. A recruiter can skip straight to work, open evidence by touch or keyboard and find contact details without replaying anything. Under reduced motion, show the decision and result in reading order. Keep the last clue in view when the camera stops. Return to the opening object only if its meaning changes.

## Judge the evidence

For a judged portfolio round, replace the separate capture commands in stage 5 with one run. Use an unused positive number. The command reads the scene from the plan file, takes a snapshot in the numbered versions folder, then runs look, trace and the fixed checks against that snapshot. Makers may continue after the copy. Freeze the fact sheet for the review. A change to its sources requires a fresh round. Never blend the working tree into a reviewed version.

```sh
node tools/untold.mjs round <work> 1
```

Open the three full sheets and the two trace sheets. If any picture looks tiled or incomplete, inspect the original frame. Keep failed captures outside the numbered rounds and repeat on a new number. A failed fixed check is a finding, even with a positive critic. Preserve its round. Use the ID in review.txt when handing the sheets to the critic. Include the ID below the verdict and any pick. When comparing blind, label each set X or Y with its own ID. Ask for the verdict on the candidate and a separate pick. Compare a losing candidate to the best saved version again next round. Keep unresolved blockers visible.

For a standalone review or to investigate a late reveal, capture the scene in a separate output folder.

```sh
node tools/untold.mjs trace <site> --scene "#decision" --hold 3 --out <folder>
```

The hold advances the studio animation clock in simulated seconds. It does not wait that many real seconds for timers, media or network events. For these, add `--live` to use browser frames and real time. Use `--wait` for extra wall time on page load.

Read each column vertically. At 5, 25, 50, 75 and 95 percent the upper and lower frames should tell the same part of the story. A small mark can reverse a conclusion even when the changed area is tiny. Compare the actual clue. If ink or a label arrives late, repeat with `--hold 3` in a separate folder. Keep both sets. A delayed reveal and a persistent wrong answer need different fixes. Inspect intermediate motion separately by swiping, stopping halfway, reversing suddenly and resizing. The sheets cannot prove smoothness.

Give the fresh critic only the pictures and their review ID, with the ordinary phone shots first. Compare their unaided retelling to the lead's hidden sentence. If the reader remembers the spectacle but misses the choice, revise the title and timing before adding detail. Require a specific `motion:` observation in the verdict with a sampled position and a width, e.g. `motion: 375 px at 50% shows the training samples in both directions.` The release gate checks both phone sheets, scene, file identity and a ship verdict from the same round. URL runs help diagnose an existing page. Only the local site supplies the file identity for release.
