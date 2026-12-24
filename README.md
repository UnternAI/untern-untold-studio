<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/untern-logo-dark.svg">
  <img src="docs/assets/untern-logo-light.svg" alt="Untern" width="320">
</picture>

# untern-untold-studio

A small team of agents that turns one reference into a finished scroll-storytelling website.

</div>

## What it is

You hand in one reference: a CV, a hobby, a shop, a product, a paper, a place. The studio reads it, finds the story in it, shows a two-minute plan, builds the page, judges it without knowing which version is new, and improves it round after round. It ends with a report and proposals for the next version.

The studio is the prompts in `studio/`, the tools in `tools/` and the state it writes to disk. The skill in `skills/` only starts it.

## Skill packs

The nature of the content decides what the page gets. [Look](studio/packs/look/PACK.md), [scroll story](studio/packs/scroll-story/PACK.md) and [ending](studio/packs/ending/PACK.md) are the base of every page. The lead adds one to three more: [3D objects](studio/packs/object-3d/PACK.md), [characters and mascots](studio/packs/character/PACK.md), [mini games](studio/packs/mini-game/PACK.md), [effects](studio/packs/effects/PACK.md), [motion](studio/packs/motion/PACK.md), [sound](studio/packs/sound/PACK.md) or [painted pictures](studio/packs/painted/PACK.md).

A pack does not repeat what others already do well. It says which part of their work to use, when, and what "finished" means. Their files are in `third_party/`, unchanged, at a fixed commit. **[Thanks to all of them](THIRD_PARTY_NOTICES.md).**

**State:** not released. The first test, against a plain prompt and another skill, is built and waits for the owner's blind picks: [docs/PLAN.md](docs/PLAN.md).

## Run it

Needs Node 22 and an installed Chrome, Edge or Chromium. No packages, no open port.

With any coding agent, from a clone:

> Follow `<clone>/skills/untern-story-site/SKILL.md`. Reference: `<file>`. Work folder: `<empty folder>`.

As a Claude Code plugin. The manifest passes `claude plugin validate`; starting it this way was not tried yet:

```bash
claude --plugin-dir <clone>
```

Other harnesses: [docs/HARNESSES.md](docs/HARNESSES.md).

## Look at a page and check it

```bash
tools/look.sh  <site> --sizes 375,430,1440 --out shots     # one contact sheet per size, at every stop
tools/check.sh <site> --facts facts.json                   # fixed checks; exit code 1 when something must be fixed
```

One browser runs at a time. To share the lock with other projects, set `UNTERN_STUDIO_LOCK` to a file.

## Check this repo

```bash
npm run lint            # format and lint
npm run check           # repo rules and unit tests, no browser
npm run test:browser    # the fixed checks against a good and a bad page, about 40 seconds
node scripts/third-party.mjs fetch   # bring the files named in studio/packs/*/sources.json, write the notices
```

## Read on

[Plan and proof](docs/PLAN.md) · [Architecture](docs/ARCHITECTURE.md) · [Prior art](docs/PRIOR-ART.md) · [Harnesses](docs/HARNESSES.md) · [Thanks and licences](THIRD_PARTY_NOTICES.md)
