# Architecture

For people who change this repo. What is built when, and how we prove it: [PLAN.md](PLAN.md).

## Layers

Upper layers call lower ones, never the other way.

```
 Wrappers       Claude Code · Codex · Cursor · OpenCode · Grok …      install, start, show progress, ask. No prompts here.
    │ start, stop, resume
 Runner         stages, limits, versions                              plain code, no model. Knows no harness by name. (step 4)
                gates                                                 in code since 25 December: tools/gate.mjs
    │ hands out one job at a time
 Team           lead · digger · idea people · chooser · builder · critic · makers     changes with the content
    │ uses
 Packs          3D · character · game · effects · motion · sound · painted · ending · …     a base for every page, one to three more by the nature of the content
    │ point to
 Tools & craft  pictures, fixed checks, motion kit, guides and code of other projects
    │ reads and writes
 State on disk  facts · ideas and scores · plan · evidence · licences · versions     the only memory
```

## Pipeline

| Stage | Team, free to change | Gate, fixed |
|---|---|---|
| Read | 1 to 3 diggers | every fact has a source; at most three questions |
| Find the story | 2 to 4 idea people alone, then a chooser | three really different stories, scored, a written choice |
| Plan | the lead, who chooses the packs | the owner says yes, or "go on without me"; the asset list covers every state the story shows |
| Build | one builder | riskiest part works on a phone first |
| Assets | a maker for each, the hero first | measured on its stand, looked at by somebody else, one world with the others |
| Judge and raise | a new critic each round | fixed checks pass; the new version wins blind, or it is dropped |
| Release | the lead | exactly these files were pictured and checked; report, two or three proposals for the next version |

Fixed: order of stages, gates, limits, licences, facts, and what only the owner decides (going public, spending, deleting). Free: how many people, which roles, how many ideas and rounds, going back a stage.

Many agents read, think and judge. One agent writes the page. Parallel writers make clashing choices.

## Where things live

| Folder | Holds | Rule |
|---|---|---|
| `studio/` | the prompts: `lead.md`, `roles/`, `craft/`, `packs/`, and `process/`: whose procedure to open at which moment | the system. Plain files, no harness named, no path of one machine |
| `tools/` | the command `untold` (thin calls, no method), pictures, fixed checks, gates, asset list check, stands for single assets, image lab | Node only, no packages, no open port |
| `kit/` | code that pages copy: motion, stage, story, the warming of scenes before they are seen, and the starters of six packs; the stand for single assets | works without the rest of the repo; no starter has a look of its own |
| `shelf/` | libraries ready to copy, each with its licence | nothing edited |
| `third_party/` | guides and code of other projects, at a fixed commit, with their licences | never edited: our changes go into the pack or into `studio/process/`. Written by `scripts/third-party.mjs`, checked by checksum |
| `skills/` | three doors: a whole page, one asset, a review of a page | they start the studio and hold no method |
| `studio/roles/` | six files that are the agents, too: their first lines say name and tools | one source. The plugin for Claude Code points at them; `untold install` writes copies in the form each tool wants |
| `tools/hook.sh`, `tools/hook.mjs` | what a harness asks before our agent opens a file, and before a run ends | the first is quick and never fails, the second asks `tools/gate.mjs`. When in doubt it lets go |
| `package.json`, `.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/`, `.agents/`, `assets/` | the package | everything but `package.json` is written by `scripts/manifests.mjs` |
| `evals/` | what proves that a change is better | frozen once a run has started |
| `tests/` | good and bad pages for the checks, unit tests | every new check gets a page that must fail it |
| `docs/` | plan, architecture, prior art, harnesses | |

Runs do not live here. A run has its own work folder, with the site and the `studio/` state in it.

## Rules that must not break

- A gate is passed by evidence that was opened, never by a claim.
- What must not be forgotten is code, not advice. A guide counts only when a brief names it.
- The maker never judges. The judge never sees the maker's reasons.
- The version that ships is the version that was pictured and checked, file for file. `tools/gate.mjs` compares fingerprints.
- Work of others is used as it is and thanked by name. We write our own only where nothing good and open exists. Our rules win over rules in an embedded file.
- State on disk is enough to continue. No role depends on what another one remembers.
- Everything works without helper agents, slower, and without hooks, with less certainty.
