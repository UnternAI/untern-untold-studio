# What proves that the studio is good

Opinions about prompts are cheap. Here every claim has a test, and the expectation is written down before the run.

| Test | Asks | State |
|---|---|---|
| [step1](step1/plain-prompt.md) | does the studio beat one good prompt and the best open skill, blind, on two references? | six pages built; waits for the owner's blind picks |
| [packs1](packs1/README.md) | do the skill packs help on a new story? | [run 1](packs1/results.md): **not passed**. A page nobody else would have, but 6.5 of 10 from a fresh critic, and too expensive |
| [assets1](assets1/README.md) | does the asset stage find and make what a story needs? | [run 1](assets1/results.md): all chosen and made, no independent critic yet |
| [smooth1](smooth1/README.md) | does an agent that has only the text build something smoother with `craft/smooth.md` and `kit/warm.mjs`? | planned, not run |
| [harness1](harness1/README.md) | do real agents, a gate as a hook and installed skills make a better run than text files and sentences? | the limits hold in two harnesses; the runs with a model are planned, not run |

**Was the critic blind?** In the runs above, yes: step 1, packs1 and assets1 were made with helpers of Claude Code, and those start without the lead's conversation. In Codex a helper gets that whole conversation unless the lead says otherwise, and until 31 December 2026 our text did not say so. The trial behind v0.2.0 is not recorded here, and neither is the tool it ran in, so nobody should call its critic blind.

What the tests must not measure is memory: no prompt may use their subjects as an example.

How a run is graded, compared, looked back at and turned into a change, and from whom we learned it: [process, "Improving the studio itself"](../studio/process/README.md#improving-the-studio-itself).

The order of tests and what each result would change: [docs/PLAN.md](../docs/PLAN.md).
