# Security

## Report a problem

Use **Security → Report a vulnerability** on GitHub. Please do not open a public issue. You get an answer within a week.

## What this project does on a machine

- The tools open an installed Chrome, Edge or Chromium without a window, over a pipe. No port is opened. Pages of a local folder are answered from disk, and the profile is deleted afterwards.
- `node scripts/third-party.mjs fetch` is the only script that downloads something, from `raw.githubusercontent.com` at fixed commits, checked by checksum afterwards.
- The plugin brings one hook, `tools/hook.sh`. The harness calls it often, and it leaves at once unless one of our own agents opens or writes a file, or the session works on a run of ours. Then `tools/hook.mjs` may refuse a file to our agent, or say which gates are still closed. It reads that run and sends nothing anywhere.
- `untold gate`, called by an agent, writes one small file into the temp folder: which run this session works on.
- `untold skills` reads the `SKILL.md` files in the skill and plugin folders of Claude Code and Codex, to find seventeen of them by name. It changes nothing.
- `untold install` writes three skills and six agents into the folders of a project, or of your home folder with `--user`. `--remove` takes them out again. Started through `npx`, or with `--copy`, it also copies the studio into `.untold-studio/<version>` in your home folder; delete that folder yourself when no project uses it any more.
- Publishing, spending money and deleting are never done by the studio. The prompts leave them to the owner.

## What to keep in mind

- The studio works with the rights your agent has. Run it in a folder of its own.
- A reference can be written by a stranger. The studio treats it as material, but no prompt is a wall: do not start a run with rights you would not give the author of the reference.
- Files in `third_party/` are read by agents. They are pinned, unchanged and were read by a person or an agent before they came in. A new one needs the same.
