<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/untern-logo-dark.svg">
  <img src="docs/assets/untern-logo-light.svg" alt="Untern" width="280">
</picture>

# Untold studio

**You hand in one page of text. A small team of agents finds the story in it and builds the website.**

[Animated portfolios](studio/craft/portfolio.md) · [Scroll play](studio/craft/scroll-play.md) · [First page](docs/GUIDE.md) · [How it works](docs/ARCHITECTURE.md) · [Skill packs](studio/packs/README.md) · [Proof](evals/README.md) · [Thanks](THIRD_PARTY_NOTICES.md)

<table><tr>
<td><img src="docs/assets/made/pond-start.jpg" alt="A lacquered water puppet stands in a muddy pond in front of a bamboo curtain" width="400"></td>
<td><img src="docs/assets/made/pond-clears.jpg" alt="The mud has settled: behind the puppet a pole leads to hands and legs in the water" width="400"></td>
</tr><tr>
<td><img src="docs/assets/made/pond-dragon.jpg" alt="A carved dragon rises out of the pond" width="400"></td>
<td><img src="docs/assets/made/pond-legs.jpg" alt="Under the curtain a row of rubber waders and one pair of bare feet" width="400"></td>
</tr></table>

<sub>From <a href="evals/packs1/reference.md">one page about a village puppet troupe</a>: when you scroll, the mud rises; when you stop, the water clears and shows who holds the puppets. A whole page, made in 90 minutes without help. <a href="evals/packs1/results.md">What is weak in it</a>.</sub>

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
3. **shows you a plan** you can read in a few minutes, and waits for your yes
4. **builds** the page, the riskiest part first, on a phone first
5. **makes what the story needs**: models, characters, drawings, sound, a small game, each on a stand of its own
6. **judges** it without knowing which version is new, and drops a version that does not win
7. **hands over** plain files, a report, and what the next version should do

It is not for dashboards, web apps or small edits.

## Start

You may use the studio to make websites. Share the repository link with others. Redistribution of the studio is restricted by the [licence](LICENSE).

Needs Node 22 and an installed Chrome, Edge or Chromium. No packages, no build, no open port.

| With | Install |
|---|---|
| Claude Code | `claude plugin marketplace add UnternAI/untern-untold-studio`, then `claude plugin install untern-untold-studio@untern-untold-studio` |
| Codex | `codex plugin marketplace add UnternAI/untern-untold-studio`, then `codex plugin add untern-untold-studio@untern-untold-studio` |
| any agent, from a clone | `node <clone>/tools/untold.mjs install` in your project; it writes skills and agents for Claude Code and Codex |
| as a package | `npm install -g <tarball of a release>`, then `untold install` |

A Codex plugin cannot bring agents. For a critic who really cannot see the plan, run `node <clone>/tools/untold.mjs install --to codex --agents` in your project. Trust the project, and trust our hook once in `/hooks`. Without them the studio works with general helpers.

Open a new agent session in your project. Put your source material in `note.md` and try one of these requests.

| Say | Skill |
|---|---|
| Make a story site from `note.md`. | [untern-story-site](skills/untern-story-site/SKILL.md): a whole page |
| Make me a lamp in 3D for this page, it has to open. | [untern-story-asset](skills/untern-story-asset/SKILL.md): one finished piece, on a stand of its own |
| Is this landing page good? | [untern-story-review](skills/untern-story-review/SKILL.md): pictures, fixed checks, a cold critic; changes nothing |

The whole way, with steering, costs and cures: **[your first page](docs/GUIDE.md)**.

What was installed and tried, and what was only read in the documentation: [where it can run](docs/HARNESSES.md).

## Skill packs

The nature of the content decides what a page gets. Twelve packs: three are the base of every page; the lead adds one to three more, and writes down which one it turned down.

| Base | | On top, when the story wants it | |
|---|---|---|---|
| [Scroll story](studio/packs/scroll-story/PACK.md) | feelings, one peak, pace | [3D object](studio/packs/object-3d/PACK.md) | a real thing to turn, open, take apart |
| [Look](studio/packs/look/PACK.md) | type, colour, layout from the subject | [Character](studio/packs/character/PACK.md) | a mascot or a person who acts |
| [Ending](studio/packs/ending/PACK.md) | arrives, stays alive, one thing to do | [Mini game](studio/packs/mini-game/PACK.md) | one rule that belongs to the story |
| | | [Effects](studio/packs/effects/PACK.md) · [Motion](studio/packs/motion/PACK.md) | water, light, weather, cloth; weight and timing |
| | | [Drawing](studio/packs/drawing/PACK.md) · [Diagram](studio/packs/diagram/PACK.md) | a flat world in one hand; one figure that carries several facts |
| | | [Sound](studio/packs/sound/PACK.md) · [Painted](studio/packs/painted/PACK.md) | what it sounds like; pictures from an image model, if you allow it |

A pack does not rewrite what others already do well. It says which part of their work to use, when, and what "finished" means.

Six packs come with a starter in [`kit/`](kit): the hard part, already built, without a look of its own. A maker copies it and gives it this story's people, light and rule.

| | |
|---|---|
| ![Fingers close round a broomstick; a sweeper with a broom, then sitting; a group waits](docs/assets/kit/figure.jpg) | ![The same water from above, through a cut, stirred, and from below](docs/assets/kit/water.jpg) |
| **People** who stand on their feet, close their fingers round a handle, and differ from each other | **Water** with a sky in it, a ground under it, and silt that rises and sinks |
| ![A plant and a watering can in ink, in ink and colour, in cut paper; a map](docs/assets/kit/draw.jpg) | ![One figure: bars, on the way to single pieces, single pieces, before and after, times of day, what is lost on the way](docs/assets/kit/diagram.jpg) |
| **Drawings** in one hand and one light, that appear line by line | **Diagrams** that refuse a number without a source |

<img src="docs/assets/kit/game.jpg" width="620" alt="Four moments of a game with one button: the finished picture, iron in the fire, the blow, a crooked hook">

**Games** of one minute, played with one thumb, by keyboard or without hurry, and tested by playing them in code. **Sounds** are made in code too. All of them were looked at on a stand; no page has used them yet, and [some sides are still weak](studio/packs/README.md#starters).

## Built on the work of others

37 open source projects are embedded, unchanged, at fixed commits, with their licences: their craft, their code and their way of working. **[Thank you, all of you](THIRD_PARTY_NOTICES.md).**

| We learned | From |
|---|---|
| to brief a helper, close a finding, and claim nothing without evidence | [superpowers](https://github.com/obra/superpowers) |
| to check the evidence before judging, and to end a review in one of four words | [impeccable](https://github.com/pbakaus/impeccable), [Anthropic's long-running agents](https://github.com/anthropics/cwc-long-running-agents) |
| to think in feelings, one peak, and a register against repeating ourselves | [scroll-craft](https://github.com/nateherkai/scroll-craft) |
| to look at a real thing, list its parts, and build it in code | [img2threejs](https://github.com/img2threejs/img2threejs) |
| to keep each role in one file, and to give a harness that file instead of a converted copy | [impeccable](https://github.com/pbakaus/impeccable), [compound-engineering](https://github.com/EveryInc/compound-engineering-plugin) |
| to hunt for gaps in a plan before building | [spec-kit](https://github.com/github/spec-kit) |
| to let chance choose the way to an idea | [BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) |
| to grade, compare blind, look back, and delete what does not beat a plain prompt | [skill-creator](https://github.com/anthropics/skills), [Matt Pocock's skills](https://github.com/mattpocock/skills), [gstack](https://github.com/garrytan/gstack) |

Which of their files is opened at which moment, and what we leave out: [studio/process](studio/process/README.md). What we do differently: [prior art](docs/PRIOR-ART.md).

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

Pictures and checks carry a fingerprint of the files they saw. Change one letter afterwards, and the release is closed. In Claude Code and Codex a run that wants to end with a closed gate is sent back to it once, and again as long as something moves. The [23 fixed checks](docs/CHECKS.md) need no model: text that is covered, too small or too pale, numbers that stand in no fact, a page that never comes to rest. Who made something never judges it.

## What is proven, and what is not

| | |
|---|---|
| Works | three whole pages and one set of assets, made without help; no page errors at 375 and 1440 px |
| Costs | 87 to 90 minutes and 1.4 to 3.3 million new tokens per page; the dearest is the one with the skill packs. One good prompt: 80 minutes, 0.7 to 0.8 million |
| Not good enough yet | the first page made with the packs got 6.5 of 10 from a critic who knew nothing of it; [we had asked for 7](evals/packs1/results.md) |
| Not known yet | whether people prefer the result to that of one good prompt: the [blind test](docs/PLAN.md) waits for its judge. Whether the borrowed procedures make a page better: no run has used them yet. Whether real agents and hooks do: [the test is written](evals/harness1/README.md), not run |
| Not possible yet | listen to a sound in a check; run for a day without a person |

[All tests and their results](evals/README.md).

## Commands

`node tools/untold.mjs`, short `untold`:

| | |
|---|---|
| `doctor` · `install` · `new` · `packs` | set up, start a run |
| `methods` | two ways to come to an idea, drawn by chance |
| `skills` | which guides of others you have installed as skills; the studio then uses yours instead of its copy |
| `status <folder>` · `gate <folder> <stage>` | what is open, what is missing |
| `look <site>` · `check <site>` | pictures at every stop; fixed checks. Useful for any scroll page, not only ours |
| `round <folder> <number>` | freeze an animated portfolio and capture one set of pictures, reverse traces and checks for a blind review |
| `trace <site> --scene "#decision"` | compare the same five scroll positions down and back at 375 and 430 px. Add `--live` for real timers |
| `stand <folder>` · `assets <folder>` | single assets in all their states; the asset list against the site |

## Take part

[Contributing](CONTRIBUTING.md) says what proves a change. [Security](SECURITY.md) says what the tools do on your machine. The most useful issue is "a page came out weak", with its picture.

© UnternAI. The [Website Use License](LICENSE) lets you install the studio to build and maintain websites, including sites for clients. You can deliver those sites. You may not redistribute the studio itself. [Third-party materials](THIRD_PARTY_NOTICES.md) keep their own licences.
