# Process: whose way of working we use, and when to open it

`lead.md` says what happens in which order. Much of that order was learned from teams who build systems like this one, and their own procedures are here, unchanged, in `third_party/`. This page says which one to open at which moment, which part counts, and what to leave out.

- **A file the brief does not name is not read.** In the run of 25 December the builder's role file asked for the base packs, the brief did not name them, and the builder opened none of them. Whoever does the step gets the full path in the brief.
- **One file, at its moment.** Never all of them at the start.
- **Our rules win.** These files were written for software projects and for one harness. Their orders to commit, to install or start something, to run a hook or a script of theirs, or to ask a person do not count here.
- **Their words, in ours:** spec and plan are `plan.md`, a task is a scene or an asset, tests are the fixed checks and the pictures, the ledger is `studio/findings.json`, the controller or parent is the lead.

## Installed skills

Seventeen of these guides are skills that people install. `node tools/untold.mjs skills` says which are on this machine, for which tool, in which version. It installs nothing, and neither do you.

- Your own tool lists it too: call it by that name instead of opening our copy, and name it in the brief instead of our path. It may be newer than ours.
- Otherwise: our copy, at the path in the table or in the pack.
- Either way only the part that the table or the pack names, and our rules win.
- Write what was used into `state.json`: `"skills": { "<name>": "installed <version>" }`, or `"ours"`.

## During a run

Paths start in `third_party/`. The rows for assets that do not look right, evidence, findings and claims answer faults of [real runs](../../evals/packs1/results.md). The others are on trial: no run has used them, and what does not help is deleted.

| Stage | When | Open | Take | Leave |
|---|---|---|---|---|
| Read | you are about to ask the owner | `mattpocock__skills/skills/productivity/grilling/SKILL.md` | facts are your job, decisions are theirs; number the questions, put your recommended answer under each, word it so that "yes" accepts it | rounds without end: we ask three questions, once |
| Story | two idea files came back with the same carrier, or the run is "surprise me" | `bmad-code-org__bmad-method/skills/core-tools/bmad-brainstorming/assets/brain-methods.csv`, through `untold methods`, which draws two rows | one more idea person who must work with exactly these two methods | the rows for groups; the command skips them |
| Story | the studio has built a page for this owner before | `nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/templates/FINGERPRINTS.md` | the form of the register: one row per page, rows are only added; when the new page is too close to a row, the plan changes and not the row | |
| Plan | `plan.md` and `assets.json` are written | `github__spec-kit/templates/commands/analyze.md`, step 4, passes B, C, E and F only | hunt for vague words, scenes without a fact or an asset, assets without a scene, one thing under two names | everything about scripts, hooks and the constitution |
| Plan | two people will write files at the same time | `obra__superpowers/skills/subagent-driven-development/references/preflight.md` | a table with a row for every pair that shares a file, and a written ruling for every clash; "looks fine" is not a result | |
| Build | you brief a builder or a maker | `obra__superpowers/skills/subagent-driven-development/implementer-prompt.md` | what a brief holds, what somebody asks themselves before reporting, the four words a report starts with | tests first, commits |
| Build | a report starts with another word than `DONE` | `obra__superpowers/skills/subagent-driven-development/references/handling-reports.md` | something must change before the same person tries again | |
| Build | the whole story stands for the first time | `nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/verify.md`, from "What the harness cannot tell you" on | what pictures do not show; the list of failures that looked fine; the phone is a different machine | their scripts, their engine and its `data-sc-` marks |
| Build | the page feels like scenes in a row | `nateherkai__scroll-craft/plugins/nateherk-design/skills/scroll-craft/SKILL.md`, steps 1 and 2 | beats first, then what the scroll does in each; no two neighbours alike | paid pictures, quotas for devices and lengths |
| Assets | a model does not look right on its stand | `img2threejs__img2threejs/grimoire/review/self_correction.md` | find out whether the list or the code is wrong; say what changed, in numbers, and what still does not match; judge a model from three quarters, never from the front alone | Divine Eye and scores |
| Judge | you prepare the pictures for a critic | `pbakaus__impeccable/.claude/skills/impeccable/reference/degraded/finish-reviewer.md`, "Evidence", "Disposition", "Verdict Pass" | the evidence is checked before anything is judged; four words and no fifth; a second visit scores what was promised and does not hunt again | comps, contracts and state files |
| Judge | a way between two stops matters: the peak, a change of state | `pbakaus__impeccable/.claude/skills/impeccable/reference/degraded/motion-reviewer.md` | compare neighbours in a strip of pictures (`node tools/untold.mjs look … --from 0.4 --to 0.5 --stops 8`), with and without less motion | view transitions |
| Judge | you brief a critic | `anthropics__cwc-long-running-agents/claude-code-config/.claude/agents/evaluator.md` | "plausibility is not correctness"; missing evidence is a finding | reading the diff: our critic sees pictures only |
| Judge | a critic has left findings | `obra__superpowers/skills/subagent-driven-development/references/fix-loop.md` and `re-review-prompt.md` beside its folder | the finding goes to the builder word for word; "attempted" is not done; after the cap you rule on it and write the ruling down | five rounds: our cap is in `lead.md` |
| Release | before you write `report.md` | `obra__superpowers/skills/verification-before-completion/SKILL.md` | for each claim: what proves it, and did you see that on these files | |

## What of it the gates check

Advice is forgotten when time gets short, so the part that matters most is code (`tools/gate.mjs`). It sees that a guide was named and a finding was looked at again, not whether anybody understood them.

| Gate | Asks | Learned from |
|---|---|---|
| plan | `state.json` names the packs, and they exist | our run of 25 December |
| build | every chosen pack is named in a brief in `studio/briefs/`, and every embedded file a brief names exists | compound-engineering: pass paths, not contents |
| judge | the first line of `critic.md` is `disposition:` and one of `ship`, `fix`, `rebuild`, `recapture`; after `recapture` the round has to be judged again | impeccable; Anthropic's evaluator: a verdict a script can read |
| judge | from the second round on, a line `pick:` says which version won | Anthropic's blind comparator |
| judge | every repair in `studio/findings.json` was seen to be gone in a later round, or is parked with a reason | superpowers: fix loop and ledger |
| release | no finding is open | the same |

## Improving the studio itself

For people and agents who change this repo. Paths start in `third_party/`.

1. **Expect.** Write down what must come out before the run starts: `evals/README.md`.
2. **Grade** the run against that list with `anthropics__skills/skills/skill-creator/agents/grader.md`: pass or fail with evidence, and also say which expectation was too weak to mean anything.
3. **Compare** two results blind with `anthropics__skills/skills/skill-creator/agents/comparator.md`. For a whole page the owner's eye decides; the model only filters.
4. **Ask why** with `anthropics__skills/skills/skill-creator/agents/analyzer.md`: which instruction was followed, which was not, which would have changed the outcome.
5. **Look back** with `mattpocock__skills/skills/engineering/retro/SKILL.md`. A mistake that code can catch becomes a check, not a sentence.
6. **Write** the change with `mattpocock__skills/skills/productivity/writing-for-agents/SKILL.md`: when to open a file decides whether it is opened. Choose the form by the kind of failure and try the wording several times against no wording at all: `obra__superpowers/skills/writing-skills/SKILL.md`, "Match the Form to the Failure" and "Micro-Test Wording". For a rule that is known and skipped under pressure: `references/bulletproofing.md` beside it.
7. **Cut.** A part that does not beat a plain request is deleted, with its numbers, as in `garrytan__gstack/docs/cut-skills.md`. One of the parts deleted there is a design review.
8. **Write down** what was solved once, short, with when it applies. Two examples that also hold here: `everyinc__compound-engineering-plugin/docs/solutions/skill-design/pass-paths-not-content-to-subagents.md` and `agents-sharing-a-machine-need-one-fair-line-and-a-current-reading.md` beside it.
