# Untold studio (working name)

A small team of agents that turns one reference into a finished scroll story: it reads, finds the story, shows a plan, builds, judges blind and improves. Read [the plan](docs/PLAN.md) first.

**State:** step 1 of the plan is running. There is no installer yet and nothing here is released.

```bash
tools/look.sh  <site folder> --sizes 375,430,1440 --out shots   # pictures at every stop
tools/check.sh <site folder> --facts facts.json                 # fixed checks, exit code 1 when something must be fixed
```
Needs Node 22 and an installed Chrome. No packages, no open port.

To try the system by hand, tell a coding agent: "Follow `studio/lead.md`. Reference: `<file>`. Work folder: `<folder>`. Tools: `evals/step1/TOOLS.md`."

[Plan](docs/PLAN.md) · [Prior art](docs/PRIOR-ART.md) · [Harnesses](docs/HARNESSES.md)
