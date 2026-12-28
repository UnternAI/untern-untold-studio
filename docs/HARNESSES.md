# Where it can run

## Tried

| Harness | On 25 December 2026 | Not tried |
|---|---|---|
| Codex CLI | the package from its tarball, `untold install` in an empty project: for three requests it chose the right one of the three skills and opened the file each one names. In an empty configuration: marketplace from a folder, `codex plugin add`, all three skills there; given the path of an installed one, it found the studio beside it | a whole page; whether it picks a skill by itself when it came as a plugin |
| Claude Code | in an empty configuration: `claude plugin marketplace add <folder>`, `claude plugin install`, three skills, about 410 tokens in every session. `claude plugin validate` passes without a warning | starting one in a fresh session |
| npm | pack, install in an empty folder, from there `install`, `new`, `status`, `packs`, `methods`; `npm run test:package` does it again each time. `look`, `check` and `stand` are the same files, tested from the clone | the public registry: the package is marked private |
| from GitHub | with the tag `preview-1`, into empty configurations: both marketplaces and plugins, and the package of the pre-release through npm; three skills each time | from `dev`, where the package is not yet |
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
