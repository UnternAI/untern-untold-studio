# Where it can run

## Tried

| Harness | On 25 December 2026 | Not tried |
|---|---|---|
| Codex CLI | `untold install` in an empty project; asked which skill makes a story site, it named the skill and opened `studio/lead.md` | a whole page |
| Claude Code | `claude plugin validate` passes; `claude --plugin-dir` lists the plugin with one skill, about 130 tokens in every session | starting it in a fresh session, the install from the marketplace |
| the rest | nothing | everything |

The two pages of [step 1](PLAN.md) were made by general helper agents in Claude Code that were given `studio/lead.md` directly.

## Read

From the official documentation, on 23 December 2026.

| Harness | Skill folder in a project | Plugin | Helper agents | Run without a person |
|---|---|---|---|---|
| Claude Code | `.claude/skills` | `.claude-plugin/plugin.json` | yes, a plugin can ship them | `claude -p` |
| Codex CLI | `.agents/skills` | `plugin.json` | yes, TOML files | `codex exec` |
| Cursor | `.agents`, `.cursor` or `.claude` | `plugin.json` | yes | not documented for the old command line tool |
| Grok (`grok`) | `.grok`, `.claude` or `.cursor` | reads Claude Code plugins | yes, one level | `grok -p` |
| OpenCode | `.opencode`, `.claude` or `.agents` | plugins are code | yes | `opencode run` |
| Antigravity (`agy`) | `.agents/skills` | `plugin.json` | yes | `agy -p` |
| Copilot CLI | `.github`, `.agents` or `.claude` | `plugin.json` | yes | `copilot -p` |

What follows for the design
- No single folder reaches everyone. The wrapper writes `.claude/skills` and `.agents/skills`.
- Helper agents are not portable. Role prompts are plain files, and the lead starts general helpers with them. Without helpers the roles run one after another.
- Hooks differ too much to rely on. State lives in files.
- Codex shows only names of skills at first, so the name must say what it does.
- Some sandboxes cannot start a browser. The picture tool then has to run outside the sandbox.
