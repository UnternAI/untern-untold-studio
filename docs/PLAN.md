# Plan: a studio of agents that builds story sites

Status on 24 December 2026: all six pages of step 1 are built, pictured and free of page errors. The owner's blind picks are missing, so step 1 has no result yet. Nothing is public.

## What it is
You hand in one reference: a CV, a hobby, a shop, a product, a paper, a place. A small team of agents reads it, finds the story in it, shows you a two-minute plan, builds a scroll story, judges it without knowing which version is new, and improves it round after round. Each kept round is a version you can go back to. The report ends with what the next version should do. "Surprise me" runs the same way without asking.

The skill or plugin is only the wrapper you install. The system is the prompts, the stages, the gates, the tools and the state on disk.

## What we combine

| Part | From our own work | From open source (see [PRIOR-ART.md](PRIOR-ART.md)) | Together |
|---|---|---|---|
| Ideas | ideas from true facts, one carrier from first to last screen, five questions that kill weak ideas | one feeling per scene and one peak, a register that blocks look-alikes (scroll-craft); avoid the category default (impeccable, frontend-design) | `roles/ideas.md`, `roles/chooser.md` |
| Building | real objects and proportions, one light, alive at rest, pace set by us, nothing good gets lost | depth in the first screen, floor of craft | `roles/builder.md`, `craft/` |
| 3D and characters | 3D from code with a parts list, budgets and revisions (`untern-asset-studio`); full sprite atlases with checks (`hatch-pet-plus`) | photo to code method (img2threejs) | makers beside the builder, later |
| Judging | another agent compares before and after at the same moment | evidence must be opened before anything passes, judge without write access (Anthropic); fixed rules before a model (impeccable) | `tools/check.mjs`, `roles/critic.md` |
| The loop | releases with notes, old editions kept, evolution before polish | rounds with a cap, resume from files (superpowers); no model in the control loop, "done" only from evidence (bmad-loop); gates that pause (spec-kit) | `lead.md` now, the runner in step 4 |
| Many tools | `untern-skills` already builds for five harnesses from one source | one source, generated wrappers, a table of what is missing where (wshobson/agents) | thin adapters in step 5 |
| Proof | the owner's eye decides | test against a plain prompt and delete what loses (gstack) | `evals/` |

Layers, stages and gates: [ARCHITECTURE.md](ARCHITECTURE.md).

## How we know it works

| Step | We build only | It passes when | If not |
|---|---|---|---|
| 1. Beats one good prompt | prompts and files, no runner, no plugin | the owner picks our page on both references, blind, and finds it worth the extra cost | cut the stage that adds nothing, compare once more; then build on the winner |
| 1b. A judge we can trust | a judge that picks in 20 old pairs, sealed | it agrees with the owner on 15 or more | it only removes broken pages; the owner picks |
| 2. Improves itself | the loop, three versions without help | the owner sees that version 3 beats version 1 | no loop |
| 3. Different ideas | a register of ideas used | five pages, no house style | fix the idea stage first |
| 4. Runs alone | a small runner: start, status, stop, resume, limits | killed half-way it loses nothing; then a day-long run | stages are started by hand |
| 5. Others can use it | wrappers for Claude Code and Codex, then the rest | a clean install makes one page in each | say plainly what does not work |

## Step 1, as it ran
- Two references: a watch mender's note and a small laundry. Both invented and marked as samples.
- Three contestants per reference, same model, same tools, new agents that get only the files: one good prompt, frozen before our prompts were written; scroll-craft without its paid picture service; our system.
- Our system also has its own parts: the motion kit and the fixed checks. They belong to what is tested.
- Time and tokens are logged. Names are shuffled by a script. The key stays closed until the owner has picked.
- Limit: 5 hours of machine time. Used: 4 hours 15 minutes.

What the two runs of our system showed about the system itself, whoever wins:
- One of them shipped a last version that nobody had pictured as a whole. The gate was too weak.
- Waiting for the shared browser took 5 to 9 minutes per picture run and decided how many rounds there were.
- The fixed checks reported headings that only screen readers get. Fixed, with a test page.
- Both had to repair the same fault in the motion kit. Fixed.
- Neither used a maker. How a story gets its models, drawings, characters and sounds was one sentence in the lead's file.

## Risks
- Two references are few. The result says what the owner's eye prefers, not a statistic.
- Models judge taste poorly. Studies we read put the best at about 55 to 70 percent agreement with people. So the owner decides, and the judge only filters.
- Cost. In one published comparison a full harness cost about twenty times a single run. We show the cost next to every win.
- A house style. The register and separate idea people work against it; step 3 tests it.
- The machine. One browser at a time behind a lock, two agents at once.

## Repos

1. The system: this repo. Private; it may become public later, so nothing private enters it.
2. Launch material: a private repo of its own, when there is something to launch.
3. The shared part (state, gates, runner): its own repo once step 4 works and a second project needs it. A public system cannot depend on `untern-skills`, which is private and holds company rules.
