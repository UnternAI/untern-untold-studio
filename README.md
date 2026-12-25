<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/untern-logo-dark.svg">
  <img src="docs/assets/untern-logo-light.svg" alt="Untern" width="280">
</picture>

# Untold studio

**You hand in one page of text. A small team of agents finds the story in it and builds the website.**

[First page](docs/GUIDE.md) · [How it works](docs/ARCHITECTURE.md) · [Skill packs](studio/packs/README.md) · [Proof](evals/README.md) · [Thanks](THIRD_PARTY_NOTICES.md)

<table><tr>
<td><img src="docs/assets/made/waits.jpg" alt="A ferryman in an ochre coat sits on a stool by a river, one hand on his pole" width="200"></td>
<td><img src="docs/assets/made/poles.jpg" alt="He leans on the pole and walks the boat across" width="200"></td>
<td><img src="docs/assets/made/rings.jpg" alt="In the fog he rings the bell at the bow" width="200"></td>
<td><img src="docs/assets/made/planks.jpg" alt="The boat lies turned over, its planks of different ages" width="200"></td>
</tr></table>

<sub>From a <a href="evals/assets1/reference.md">short note about a ferryman</a>. The figure, the boat, the water and the light were built in code by the studio in one run. Nobody drew or bought anything.</sub>

</div>

## What it does

A CV, a hobby, a shop with its prices, a product, a paper, a place: hand in what you have. The studio

1. **reads** it and writes down the facts, each with its source
2. **finds the story**: two to four people think alone, a chooser who wrote none of the ideas picks one
3. **shows you a plan** you can read in two minutes, and waits for your yes
4. **builds** the page, the riskiest part first, on a phone first
5. **makes what the story needs**: models, characters, drawings, sound, a small game, each on a stand of its own
6. **judges** it without knowing which version is new, and drops a version that does not win
7. **hands over** plain files, a report, and what the next version should do

It is not for dashboards, web apps or small edits.

## Start

Needs Node 22 and an installed Chrome, Edge or Chromium. No packages, no build, no open port.

```bash
git clone https://github.com/UnternAI/untern-untold-studio
cd <your project>
node <clone>/bin/untold.mjs install
```

Then tell your agent:

> Make a story site from `note.md`.

The whole way, with steering, costs and cures: **[your first page](docs/GUIDE.md)**.

<details><summary>As a Claude Code plugin, or with another agent</summary>

```
/plugin install untern-untold-studio --marketplace UnternAI/untern-untold-studio
```

With any other coding agent, from a clone:

> Follow `<clone>/skills/untern-story-site/SKILL.md`. Reference: `<file>`. Work folder: `<empty folder>`.

What was tried and what was only read in the documentation: [docs/HARNESSES.md](docs/HARNESSES.md).

</details>

## Skill packs

The nature of the content decides what a page gets. Three packs are the base of every page; the lead adds one to three more, and writes down which one it turned down.

| Base | | On top, when the story wants it | |
|---|---|---|---|
| [Scroll story](studio/packs/scroll-story/PACK.md) | feelings, one peak, pace | [3D object](studio/packs/object-3d/PACK.md) | a real thing to turn, open, take apart |
| [Look](studio/packs/look/PACK.md) | type, colour, layout from the subject | [Character](studio/packs/character/PACK.md) | a mascot or a person who acts |
| [Ending](studio/packs/ending/PACK.md) | arrives, stays alive, one thing to do | [Mini game](studio/packs/mini-game/PACK.md) | one rule that belongs to the story |
| | | [Effects](studio/packs/effects/PACK.md) · [Motion](studio/packs/motion/PACK.md) | water, light, weather, cloth; weight and timing |
| | | [Sound](studio/packs/sound/PACK.md) · [Painted](studio/packs/painted/PACK.md) | what it sounds like; pictures from an image model, if you allow it |

A pack does not rewrite what others already do well. It says which part of their work to use, when, and what "finished" means. The work of 30 open source projects is embedded unchanged, at fixed commits, with licences. **[Thank you](THIRD_PARTY_NOTICES.md).**

## Gates, not promises

Agents say "done" easily. Here a stage ends when its evidence is on disk.

```console
$ untold status my-page
read: open
story: open
plan: open
build: open
assets: CLOSED
  - kettle: changed since it was on its stand
judge: open
release: CLOSED
  - these files were never pictured at 430 px
```

Pictures and checks carry a fingerprint of the files they saw. Change one letter afterwards, and the release is closed. The [23 fixed checks](docs/CHECKS.md) need no model: text that is covered, too small or too pale, numbers that stand in no fact, a page that never comes to rest. Who made something never judges it.

## What is proven, and what is not

| | |
|---|---|
| Works | two whole pages and one set of assets, made without help; no page errors at 375 and 1440 px |
| Costs | 87 and 89 minutes, 1.4 and 2.0 million new tokens per page, measured before the skill packs. One good prompt: 80 minutes, 0.7 to 0.8 million |
| Not known yet | whether people prefer the result to that of one good prompt. The [blind test](docs/PLAN.md) is built and waits for its judge |
| Not possible yet | press Start in a game or listen to a sound in a check; run for a day without a person |

[All tests and their results](evals/README.md).

## Commands

`node bin/untold.mjs`, short `untold`:

| | |
|---|---|
| `doctor` · `install` · `new` · `packs` | set up, start a run |
| `status <folder>` · `gate <folder> <stage>` | what is open, what is missing |
| `look <site>` · `check <site>` | pictures at every stop; fixed checks. Useful for any scroll page, not only ours |
| `stand <folder>` · `assets <folder>` | single assets in all their states; the asset list against the site |

## Take part

[Contributing](CONTRIBUTING.md) says what proves a change. [Security](SECURITY.md) says what the tools do on your machine. The most useful issue is "a page came out weak", with its picture.

© UnternAI, [not licensed for use outside UnternAI yet](LICENSE). Parts by others keep their own licences.
