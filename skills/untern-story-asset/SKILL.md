---
name: untern-story-asset
description: Makes one finished asset for a web page in code - a real thing in 3D that can be turned, opened or taken apart, a person or mascot who acts, a drawing, a diagram that carries a few facts, water or weather, a sound, a mini game of under a minute, a closing screen. It gets every state the page needs, stands alone on a test page, is measured and looked at before it is handed over. Use when someone wants one such piece for a page they already have. Not for a whole page (untern-story-site), and never as a picture of a real person.
---

# Story asset

The studio is in the folder two levels above this file, called `<studio>` below. If `<studio>/studio/roles/maker.md` does not exist, only this file was installed: say so and ask for the whole plugin.

1. **What it is for.** From the user or the page: which scene needs it, what a visitor understands or feels through it, in which states it is seen. Ask one question at most; what you can see on the page, you do not ask.
2. **Route and pack.** Choose the route in `<studio>/studio/craft/assets.md`, "Choose the route by what the story asks". Say so when another route would serve the scene better than the one the user named. Read the pack of that route: `<studio>/studio/packs/<pack>/PACK.md`. It names the starter in `<studio>/kit/` and the guides to open.
3. **Work folder.** An empty one the user names, or `./story-asset`. Put the files of the asset into `site/`, and one entry in `studio/assets.json` in the form of `craft/assets.md`. Take light, ground and colours from the user's page.
4. **Make it.** Become the maker: `<studio>/studio/roles/maker.md`, from "Know the real thing" to the stand. `node <studio>/tools/untold.mjs stand <work folder> --id <id>` pictures and measures every state.
5. **Somebody else looks.** Give a fresh helper (in Codex with `fork_turns: "none"`, or it knows this conversation) `<studio>/studio/roles/critic.md`, part "When you get single assets", the two sheets, and one line on what the scene needs. *Not yet* means another round, two at most.
6. **Hand over** the files, how the page calls them (build it, set a state, set a time), what a reader without scripts or with less motion gets, the size, the credits with licences, and the weakest point.

Put it into the user's page only when they ask for that.
