# Your first page

## 1. Install

You need Node 22 and an installed Chrome, Edge or Chromium.

```bash
git clone https://github.com/UnternAI/untern-untold-studio
cd <your project>
node <clone>/tools/untold.mjs doctor
node <clone>/tools/untold.mjs install        # three skills and six agents, for Claude Code and Codex, in this project only
```

Each skill is one small file that points at the clone. An agent carries its whole role with it, so after a `git pull` run `install` again. It writes them anew: keep changes of your own under another name. `install --remove` takes them out. As a plugin or a package: [README, "Start"](../README.md#start).

## 2. Hand in something true

One text file is enough: a CV, a note about a hobby, what a shop does and what it costs, a paper. Write it as you would tell it. Small odd facts are worth more than adjectives. Say what the visitor should do at the end, and what you do not want.

Pictures and recordings you own may lie beside it. Without them everything is drawn and built in code, or taken from open archives with credit.

## 3. Start

> Make a story site from `note.md`.

The agent asks one thing: show the plan first, or go on without you. The plan is at most three pages, and its first lines say it all. It is the cheapest moment to say no.

## 4. While it works

| You want to | Do |
|---|---|
| see where it stands | `untold status <folder>`: which gates are open, and what is missing |
| change direction | write it into `STEER.md` in the work folder; the lead reads it before the next step |
| stop | put a file called `STOP` there; the state is saved |
| go on, also in a new session | start again with the same folder |
| look at it | open `site/index.html` with any static server, or `untold look <folder>/site` for pictures at every stop |

## 5. What you get

```
site/                 the page: plain files, no build, no request to another host
  credits.txt         every asset and every piece of code by others
studio/
  report.md           what was made, what is weak, proposals for the next version
  plan.md  facts.json what it stands on
  briefs/             what every helper was told
  findings.json       what critics found, and what became of it
  rounds/  versions/  every round with its pictures and verdict, every kept version
```

The page is yours to host anywhere. Nothing is published for you.

## What it costs

Measured on two runs of 24 December 2026, before the skill packs: 87 and 89 minutes, 1.4 and 2.0 million new tokens and about 20 to 27 million read again from the cache, seven and eight agents. The first run with the packs, on 25 December: 90 minutes, 3.3 million new and 62 million read again, nine agents. A single good prompt took about 80 minutes and 0.7 to 0.8 million. Whether the difference is worth it is what [step 1](PLAN.md) asks.

Limits you can set when you start: minutes, helpers at the same moment, rounds.

## When something goes wrong

| You see | Reason and cure |
|---|---|
| "No Chrome, Edge or Chromium found" | install one, or set `CHROME_PATH` to its program file |
| a look or a check waits for minutes | one browser at a time; another run has it. `UNTERN_STUDIO_WAIT` sets how long to wait, in seconds |
| the agent cannot start a browser | its sandbox forbids it. Allow the tools of this repo, or run `untold look` and `untold check` yourself |
| "The site changed while it was pictured" | somebody was still writing. Take the pictures again when the builder has stopped |
| a gate stays closed although the page looks good | the evidence belongs to older files. Picture and check exactly what will ship |
| you want to pause, and the run goes on | say so, or put a file called `STOP` into the work folder. A run with a closed gate is sent back to it once; then it writes down why it rests |
| Codex uses general helpers | run `untold install --to codex --agents` in the project, trust the project, start a new session |
| the skill is not found | start the agent in the project where you installed it; `untold install` prints the place |
