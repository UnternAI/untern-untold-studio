# Where it can run

## Tried

The first table is from before the roles were agents.

| Harness | On 25 December 2026 | Not tried |
|---|---|---|
| Codex CLI | the package from its tarball, `untold install` in an empty project: for three requests it chose the right one of the three skills and opened the file each one names. In an empty configuration: marketplace from a folder, `codex plugin add`, all three skills there; given the path of an installed one, it found the studio beside it | a whole page; whether it picks a skill by itself when it came as a plugin |
| Claude Code | in an empty configuration: `claude plugin marketplace add <folder>`, `claude plugin install`, three skills, about 410 tokens in every session at that time. `claude plugin validate` passes without a warning | starting one in a fresh session |
| npm | pack, install in an empty folder, from there `install`, `new`, `status`, `packs`, `methods`; `npm run test:package` does it again each time. `look`, `check` and `stand` are the same files, tested from the clone | the public registry: the package is marked private |
| from GitHub | with the tag `preview-1`, into empty configurations: both marketplaces and plugins, and the package of the pre-release through npm; three skills each time | from `dev`, where the package is not yet |
| the rest | nothing | everything |

On 31 December 2026, agents and hooks, with Claude Code 2.1.337 and Codex CLI 0.160.1: the real programs in empty configurations, with a stand-in for the model that answers by a script. `npm run test:harness` does it again. It tries the limits of the critic a second time without them, and then the plan does come out.

| | Claude Code | Codex CLI |
|---|---|---|
| Agents | the plugin brings six. `studio/roles/critic.md` is the agent itself. Only `untold install`, for a project without the plugin, writes a copy with another name and the hook in it | a plugin cannot bring agents. `untold install --to codex --agents` writes `.codex/agents/untold_<role>.toml` from the same files; the project has to be trusted |
| What the critic can do | read and write files, nothing else. Our hook refuses everything but pictures, and writing any file but `critic.md` or `critic-again.md` | no shell, so nothing that opens a text file. The same hook on top. If a person has added a file server (MCP), the critic can still use that |
| Idea people | cannot read each other: the hook refuses `studio/ideas/` (tested on the hook alone) | they need the shell for the facts, so there it is only a sentence |
| What a helper knows of the lead's conversation | nothing | **all of it**, unless it is started with `fork_turns: "none"`. The hook refuses a critic or an idea person who is started without |
| Findings after the judgement | a second message reaches the same critic | the same |
| A run that wants to end with a closed gate | is sent back with the list of what is missing. If the same list comes again, or after eight times, it is let go and the person is told | the same |
| What a person has to do first | nothing with the plugin. After `untold install` the project has to be trusted, or the hook of the critic does not run; `claude -p` does not count as that (read, not tried) | trust the project, for the agents; trust the hook, once, in `/hooks`. An untrusted hook does not run, and `codex exec` does not say so |
| Cost in tokens | about 409 in every session, six agents included | three skills, and a line for each agent where they are installed |

What people pay who have the plugin and do something else: Claude Code calls `tools/hook.sh` before each file that is read or written, Codex calls it at the end of each turn, before a picture is opened, a file is patched or a helper is started. It looks for the name of one of our agents, or for a note that this very session has asked a gate of ours, and leaves. Measured on one Mac while many other programs were busy: 17 to 38 ms in the middle, and 5 of 100 calls took more than 80 to 100 ms. Only when it is about us does Node start; that took 0.2 to 0.3 s in the middle. Not measured on a quiet machine. Without Node, with an old one, with a broken `state.json` or any other error of ours it says nothing and lets go; `npm run check` tries each. The gate at the end was tried with and without the sandbox of Claude Code. In Codex with `--sandbox read-only` no note can be written, so nobody is sent back. In Claude Code the hook at the end belongs to the skill and does not exist before the skill is called.

Not tried: Windows; `claude --bare`, which loads neither agents nor hooks; a model that wants to get around a limit.

The two pages of [step 1](PLAN.md) were made by general helper agents in Claude Code that were given `studio/lead.md` directly.

## Read

From the official documentation, on 31 December 2026. None of these pages carries a date.

| Harness | Skill folder in a project | Agents | Can one agent be kept from a file | Reads files made for Claude Code | Without a person |
|---|---|---|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/sub-agents) | `.claude/skills` | `.claude/agents`, plugin | by a hook that is told which agent asks | | `claude -p` |
| [Codex CLI](https://learn.chatgpt.com/docs/agent-configuration/subagents) | `.agents/skills` | `.codex/agents`, TOML | by a hook that is told which agent asks | no | `codex exec` |
| [Cursor](https://docs.grok.com/build/agents-window/subagents) | `.agents`, `.cursor` or `.claude` | `.cursor/agents`, `.claude/agents`, plugin | not found; its hooks are not told | agents, skills, hooks | not found |
| [Grok](https://docs.grok.com/build/features/subagents) (`grok`) | `.grok` | `.grok/agents`, format not described | not found | says so, without details | `grok -p` |
| [OpenCode](https://opencode.ai/docs/agents/) | `.opencode`, `.claude` or `.agents` | `.opencode/agents` | yes, `permissions` for each agent | skills | `opencode run` |
| [Antigravity](https://antigravity.google/docs/subagents) (`agy`) | `.agents/skills` | `.agents/agents`, plugin | by its list of tools only | no, it converts them | `agy -p` |
| [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli) | `.github`, `.agents` or `.claude` | `.github/agents`, `.claude/agents`, plugin | by its list of tools only | agents, skills, hooks of a project | `copilot -p` |

What follows for the design
- No single folder reaches everyone. `untold install` writes the skills and agents where Claude Code and Codex look for them.
- A role is one file, and that file is the agent. Only where a harness wants another form is one written, on the machine of the person who installs it. So there is nothing to keep in step. The way with one file for each role is [impeccable](https://github.com/pbakaus/impeccable)'s; that a manifest beats a converter we learned from [compound-engineering](https://github.com/EveryInc/compound-engineering-plugin), who threw theirs away.
- A limit that code can hold is held by code. Where there is none, it is a sentence in the prompt, and the critic gets a folder that holds only the pictures.
- Hooks are a second lock. The lead asks every gate itself, because a hook may be missing, untrusted or switched off. State lives in files, and nothing else is remembered.
- Codex shows only names of skills at first, so the name must say what it does.
- Some sandboxes cannot start a browser. The picture tool then has to run outside the sandbox.
