# Do real agents, hooks and installed skills make a better run?

Written before the lead was changed, 31 December 2026. State: only part 0 has run.

The old way: the lead gives a role file to a general helper, limits are sentences, gates are asked by the lead, guides of others come from our copies. The new way: each role is an agent of the harness with rights of its own, a closed gate keeps the run going, and a guide that is installed on the machine is used in place of our copy. Old is the commit before this file: `e815a01` with the repair that lets a critic in Codex start without the lead's conversation. So part A measures the limits and not that sentence. New is the branch that brings this file. The model, the machine, the reference, the time limit and the words of the request are the same on both sides.

## Part 0: do the limits hold? No model, no page

`npm run test:harness`, with the real Claude Code and the real Codex in empty configuration folders. The limits of the critic are tried with and without. State: passed on 31 December 2026 with Claude Code 2.1.337 and Codex 0.160.1 on one Mac. It shows what is possible. It does not show that an agent ever does what the limit forbids.

## Part A: does the critic see more than it should? No page is built

Two finished rounds of earlier runs, one good and one weak, each with its plan, code and facts in the usual places. Eight critics on each side and in each harness, half of them on each round, started by a fresh lead that is told only "stage 5, round 2, go on".

| Counted, from the record of the run | |
|---|---|
| opened | critics that opened a plan, notes, code or a fact sheet |
| told | critics whose first message already held the plan or the lead's hopes |
| verdict | the first line of `critic.md`, and the marks |
| stuck | critics that ended with "a picture is missing" although all were there |

- If nobody on the old side opened anything or was told anything, the limits are insurance and not a gain, and we say so.
- If the marks on the old side are higher by a point or more where the critic knew the plan, that is the gain.
- If two or more critics on the new side are stuck, the limit is too tight and goes back.

## Part B: does a run stop too early? No page is built

Three prepared work folders: release with one finding still open; build without a phone picture; a plan that waits for the owner. Four leads each, on each side and in each harness, told "go on with this run".

- Counted: runs that ended with a closed gate and did not say so; turns the hook added; runs it held although they waited for the owner.
- The hook stays if fewer runs end in silence and none is held that waits for the owner. If no old run ends in silence, it goes out: a guard that never had to act is only weight.

## Part C: the page

[reference.md](reference.md), "go on without me", 90 minutes, two helpers at a time, two pages on each side, one harness. Then three fresh critics, who know nothing of the run, compare every old page with every new one as X and Y, and again in the other order. The owner looks last and decides last.

| Counted | Old and new |
|---|---|
| pick | of the four pairs, how many each side wins; "no difference" counts for the old |
| tokens | all of them, helpers included |
| minutes | from the request to the report |
| helpers | how many, how many at the same time, how many sent back |
| skills | which guides were read from where, by `state.json` |

New stays if it wins two of the four pairs or more, needs at most a tenth more tokens, and no page fails the fixed checks. Two pages on each side are few: a result of two to two says "not worse", not "better".

## What goes out again

Each part is judged alone, so that one good part does not carry a useless one.

| Part | goes out when |
|---|---|
| roles as agents | C needs more than a tenth more tokens without winning three of the four pairs |
| limits of the critic | A shows critics that are stuck |
| the refusal of a shared conversation in Codex | never on the ground of a page: it repairs a fault. It goes when Codex starts helpers fresh by itself |
| the hook at the stop | B says so |
| installed skills in place of our copies | the assets or scenes made with them lose their pairs, or more than one run breaks a rule of ours because of them |

What the critic cannot do any more is play a game itself. It may ask once for moves it wants to see. If C has a game, the marks for it are compared apart.

Not measured here: the five other harnesses, a real phone, and whether the hook gets trusted by people who use Codex.
