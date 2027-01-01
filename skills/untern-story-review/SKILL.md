---
name: untern-story-review
description: Looks at a scroll, story or landing page the way a stranger does - pictures on phone and desktop, fixed checks, then a cold critic who names the worst findings and one new idea. Use when someone asks whether such a page is good, what is wrong, what to improve next, or which of two versions is better. Changes nothing on the page. Not for code review or web apps.
---

# Story review

The studio is in the folder two levels above this file, called `<studio>` below. If `<studio>/studio/roles/critic.md` does not exist, only this file was installed: say so and ask for the whole plugin.

1. **What to look at.** A folder with an `index.html`, or an address the user names. Two of them means: compare. Use `./story-review` for the pictures, or the folder the user names.
2. **Pictures.** `node <studio>/tools/untold.mjs look <page> --sizes 375,430,1440 --each --out <folder>`. Open every sheet. When something starts only after a while, take it again with `--wait 4` into a second folder; when something has to be pressed, `--press "<css selector>"`. For the ways between two scenes take a strip, one picture every tenth of a screen, into a folder of its own: `--sizes 375 --from 0.3 --to 0.4 --stops 15` is right for a page with 14 screens of way.
   For a scroll-driven portfolio, identify the tall outer section that demonstrates a decision. Run `node <studio>/tools/untold.mjs trace <page> --scene "<selector>" --out <folder>`. Compare each column down and back. If a clue is still being drawn, repeat with `--hold 3` in a separate folder. This advances the animation clock. Use `--live` for timed interactions and confirm overshoot, retry and skip in a live browser. Give the critic both sheets with the other pictures. If there is no suitable section, say which movement was untested.
3. **Fixed checks.** `node <studio>/tools/untold.mjs check <page> --json <folder>/check.json`. With a fact sheet or a price list from the user, compare the numbers on the page yourself.
4. **A cold critic.** Start the agent `untern-untold-studio:critic` (or `untold_critic`) with the paths of the pictures and nothing else. It answers in its message. If that is `show me:`, play what it names (`--press`) and send the pictures, once. Do not tell it the user's hopes, your own view or the results of step 3. In Codex say `fork_turns: "none"`, or it knows this conversation. When your tool lists no such agent, give a fresh helper `<studio>/studio/roles/critic.md` and a folder that holds only the pictures. For two versions call them X and Y and keep to yourself which is newer. Without helpers do it yourself and write "not blind".
5. **Tell the user**, in this order: the critic's verdict and marks; the findings, most damaging first, each with its picture; what the fixed checks say must be fixed; what nobody could judge (sound, a real phone, movement between the pictures). Whether it stops under the finger is not in the pictures: say so, or measure it as in `<studio>/studio/craft/smooth.md`, "Prove it". Do not soften it, and do not add praise.

Change nothing. If the user wants the findings repaired, ask which, then work on a copy.
