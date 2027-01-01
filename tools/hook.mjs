#!/usr/bin/env node
// What a harness asks before one of our agents opens a file, and before a run ends. One script for Claude Code and Codex.
// tools/hook.sh starts it, only when it is about us. If it fails, the harness goes on as if it were not there.
// Where a harness has no hooks, or nobody has trusted this one, the lead asks the gates itself: studio/lead.md
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { started } from "./browser.mjs";
import { gate, STAGES } from "./gate.mjs";

const role = (name) => String(name ?? "").match(/^(?:untern-untold-studio:|untold_)(\w+)$/)?.[1];
const PICTURE = /\.(png|jpe?g|webp|gif)$/i;
const ALONE = ["critic", "ideas"]; // the others may know what the lead knows

// A reason to say no, or nothing.
export function refuse({ agent_type, cwd = "/", tool_name = "", tool_input = {} }) {
  if (/spawn_agent$/.test(tool_name)) {
    // Codex gives a helper everything the lead has said and read, unless it is told not to.
    const who = role(tool_input.agent_type) ?? String(tool_input.message).match(/studio\/roles\/(\w+)\.md/)?.[1];
    const fresh = tool_name.includes("multi_agent_v1") ? !tool_input.fork_context : tool_input.fork_turns === "none";
    if (ALONE.includes(who) && !fresh)
      return `The ${who} must not know what you know. Start it again without your conversation (fork_turns "none", or fork_context false) and put everything it needs into the message.`;
    return;
  }
  const who = role(agent_type);
  const files =
    tool_name === "apply_patch"
      ? [...String(tool_input.command).matchAll(/^\s*\*\*\* (?:Add|Update|Delete) File: (.+)$|^\s*\*\*\* Move to: (.+)$/gm)].map(
          (m) => m[1] ?? m[2],
        )
      : [tool_input.file_path ?? tool_input.path ?? ""];
  const writes = /^(Write|Edit|apply_patch)$/.test(tool_name);
  if (who === "critic" && writes && !(files.length && files.every((f) => /^critic(-again)?\.md$/.test(basename(f.trim())))))
    return "The critic writes its judgement and nothing else, into a file called critic.md.";
  if (who === "critic" && !writes && !files.every((f) => PICTURE.test(f)))
    return "The critic sees pictures only: no plan, no notes, no code. If you need more to judge, say which picture is missing.";
  if (who === "ideas" && !writes && files.some((f) => /[/\\]studio[/\\]ideas([/\\]|$)/i.test(resolve(cwd, f))))
    return "Each idea person works alone. You do not see what the others wrote.";
}

// What still stands between this run and its end. Nothing, when it rests for a reason.
export function unfinished(work) {
  const state = JSON.parse(readFileSync(join(work, "studio/state.json"), "utf8"));
  if (state.stopped || existsSync(join(work, "STOP"))) return [];
  if (state.stage === "plan" && !state.go) return []; // the owner is reading the plan
  const at = STAGES.indexOf(state.stage);
  return (at < 0 ? STAGES : STAGES.slice(0, at + 1)).flatMap((s) => gate(work, s).map((m) => `${s}: ${m}`));
}

function stop(input, file) {
  if (input.background_tasks?.some((t) => t.type === "subagent")) return; // the lead waits for a helper
  const mark = JSON.parse(readFileSync(file, "utf8"));
  const missing = unfinished(mark.work);
  if (!missing.length) return;
  const list = missing.slice(0, 12).join("\n- ") + (missing.length > 12 ? `\n- and ${missing.length - 12} more` : "");
  // What was said since the person last spoke. The same again, or eight times: nothing moves, so the person has to know.
  const told = input.stop_hook_active ? (mark.told ?? []) : [];
  if (told.includes(missing.join()) || told.length >= 8) return { systemMessage: `Untold: this run ended with closed gates:\n- ${list}` };
  writeFileSync(file, JSON.stringify({ ...mark, told: [...told, missing.join()] }));
  return {
    decision: "block",
    reason: `The run in ${mark.work} is not finished. Closed gates:\n- ${list}\nGo on with it. If it has to rest (a question to the owner, the time is over), write the reason as "stopped" into studio/state.json, tell the owner what was not reached, and take it out when you go on.`,
  };
}

if (started(import.meta.url)) {
  let answer;
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    if (input.hook_event_name === "Stop") answer = stop(input, process.argv[2]);
    else {
      const why = refuse(input);
      if (why)
        answer = {
          hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why },
        };
    }
  } catch {
    // A broken hook must not hold up anybody's work.
  }
  if (answer) console.log(JSON.stringify(answer));
}
