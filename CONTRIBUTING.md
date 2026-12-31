# Contributing

A change is welcome when it makes a page better, a run cheaper, or a fault impossible to miss.

## Set up

```bash
git clone https://github.com/UnternAI/untern-untold-studio && cd untern-untold-studio
node tools/untold.mjs doctor     # Node 22, a browser, disk space
npm run lint && npm run check  # seconds, no browser
npm run test:browser           # one to two minutes, opens a browser without a window
npm run test:harness           # one minute; the real Claude Code and Codex, if you have them, without an account
```

There is nothing to install: no packages, no build.

## What proves a change

| You change | You show |
|---|---|
| a prompt (`studio/lead.md`, `roles/`, `craft/`) | the run that made you change it, and what came out better. A sentence that has no such reason is removed |
| a pack | see below |
| a check in `tools/check.mjs`, `stand.mjs`, `gate.mjs` or `assets.mjs` | a fixture in `tests/` that must fail it, and the good page that still passes |
| a limit of an agent, or the hook | a test in `tests/harness.test.mjs` that holds with the limit, and shows without it that the thing does happen |
| motion code in `kit/` | a unit test at several frame rates |
| a starter in `kit/` | what it promises, tested in `tests/starters.test.mjs`; a worked example with every state in `tests/fixtures/kit/`, which `npm run test:browser` puts on a stand; a picture somebody else has looked at |
| wording only | nothing, but keep it short |

Prompts name no harness, no model and no path of one machine. An example in a prompt must not be the subject of a test in `evals/`; `npm run check` looks for it.

How to grade a run, find out why it went that way, and choose the wording of a change: [studio/process, "Improving the studio itself"](studio/process/README.md#improving-the-studio-itself).

## Use somebody else's way of working

`studio/process/` holds procedures of other projects. The rules for a pack below hold there too. A new row says when the file is opened, which part counts and what to leave out. If it answers a fault that code can see, it goes into `tools/gate.mjs` as well.

## Add or change a pack

1. Look first whether somebody already does it well under an open licence (MIT, Apache-2.0, BSD, ISC, CC0, OFL, Unlicense, Zlib). Open the licence file itself.
2. Write `studio/packs/<name>/PACK.md` in [the common shape](studio/packs/README.md#the-shape-of-a-pack), at most 110 lines.
3. List what you embed in `sources.json`, with the full commit id and half a sentence of thanks. Then `node scripts/third-party.mjs fetch`. Never edit a file in `third_party/`: what must be different goes into the pack.
4. Read every embedded file completely. It becomes an instruction to an agent with tools. Nothing in it may send data, install something or ask for a key.
5. Run the studio once on a story that wants the pack and once on one that does not. The second run should leave it closed.

## The package

`package.json` and `VERSION` say what this is; the plugin manifests for Claude Code, Codex and Cursor are written from them. After a change: `npm run manifests`. `npm run test:package` packs everything, installs the package in an empty folder and works from there: do it when you add a folder, a skill or a licence file.

A release is made by the workflow when `dev` is merged into `main`: version, changelog, manifests, tag, GitHub Release with the package attached. `"private": true` keeps it off the public registry until the owner decides otherwise.

## Pull requests

- Branch from `dev`, pull request into `dev`. Nobody pushes to `main`; a release is a reviewed `dev` to `main` pull request.
- Titles as [Conventional Commits](https://www.conventionalcommits.org/): `feat(packs): …`, `fix(tools): …`. The release notes are made from them.
- One subject per pull request. Say what you checked and what you did not.
- Nothing private: no names of clients, no transcripts, no keys, no home folders. The check finds the common ones, not all.
