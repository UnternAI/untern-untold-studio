---
name: untern-story-site
description: Turns one reference (a CV, a hobby, a shop, a product, a paper, a place) into a finished scroll-storytelling website. Use when someone wants a story website, a scroll story, a memorable portfolio or landing page from their own content, or says "surprise me". Not for dashboards, web apps or small edits to an existing page.
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'sh "${CLAUDE_PLUGIN_ROOT}/tools/hook.sh" stop || true'
---

# Story site

This skill only starts the studio. The studio is in the folder two levels above this file, called `<studio>` below. If `<studio>/studio/lead.md` does not exist, only this file was installed: say so and ask for the whole plugin.

1. **Reference.** Take what the user gave: text, files, links, pictures. With nothing but "surprise me", choose a real craft, place or object you can research, and say which.
2. **Work folder.** Use an empty folder the user names, or `./story-site`. If it holds `studio/state.json`, go on from there.
3. **Permission to go on.** Ask one question: "Shall I show you the plan before I build, or go on without you?" Skip it if they already said so.
4. **Limits.** Default: 90 minutes, two helpers at the same moment, four rounds, no paid service. Use the user's limits when given.
5. **Start.** Read `<studio>/studio/lead.md` and become the lead. This skill asks for sub-agents, several at a time: `<studio>/studio/lead.md`, "The team". Give each the full path of `<studio>`.

For an animated personal portfolio, read `<studio>/studio/craft/portfolio.md` at intake. Pitch titles and actions together. Prototype the decision on both phones and compare the same scene down and back before shipping.

For a cinematic page or game played entirely by scrolling, open `<studio>/studio/craft/scroll-play.md`. Plan a reversible handoff, a miss, a retry and a path past the game.

Tools (Node 22 and an installed Chrome, no packages): `node <studio>/tools/untold.mjs` followed by
- `round <work folder> <number>` freezes one animated portfolio version and gathers the pictures, reverse pass and checks for its critic.
- `look <site> --sizes 375,430,1440 --out <folder>`: pictures at every stop
- `check <site> --facts <facts.json>`: the fixed checks
- `gate <work folder> <stage>`: whether a stage may end, and what is missing
- `stand <work folder>`: single assets in all their states; `assets <work folder>`: the asset list against the site

One piece for a page that exists is the skill `untern-story-asset`; judging a page that exists is `untern-story-review`.

Publishing, spending money and deleting are the user's decision, each time.
