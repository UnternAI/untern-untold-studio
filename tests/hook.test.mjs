// The hook alone, without a harness: whom it refuses, whom it lets go, and that it keeps out of everybody else's work.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { refuse } from "../tools/hook.mjs";

const rooms = [];
const room = () => {
  rooms.push(mkdtempSync(join(tmpdir(), "untold-hook-")));
  return rooms.at(-1);
};
after(() => {
  for (const r of rooms) rmSync(r, { recursive: true, force: true });
});

const critic = { agent_type: "untern-untold-studio:critic" };
const read = (who, file_path) => refuse({ ...who, tool_name: "Read", tool_input: { file_path } });

test("the critic opens pictures and nothing else, and writes only its judgement", () => {
  for (const f of ["/w/studio/plan.md", "/w/site/index.html", "/w/studio/rounds/1/check.json", "/w/studio/facts.json", ""])
    assert.match(read(critic, f), /pictures only/, f);
  for (const f of ["/w/studio/rounds/1/375.jpg", "/elsewhere/a.PNG"]) assert.equal(read(critic, f), undefined, f);
  const write = (file_path) => refuse({ ...critic, tool_name: "Write", tool_input: { file_path } });
  assert.equal(write("/w/studio/rounds/1/critic.md"), undefined);
  assert.match(write("/w/site/index.html"), /critic\.md/);
  assert.match(write("/w/studio/rounds/1/a.png"), /critic\.md/);
  const patch = (command) => refuse({ agent_type: "untold_critic", tool_name: "apply_patch", tool_input: { command } });
  assert.equal(patch("*** Begin Patch\n*** Add File: studio/rounds/1/critic.md\n+disposition: fix\n*** End Patch"), undefined);
  for (const f of ["/w/critic-x.md", "/w/.claude/agents/critic2.md"]) assert.match(write(f), /critic\.md/, f);
  assert.equal(write("/w/studio/rounds/1/critic-again.md"), undefined);
  assert.match(patch("*** Begin Patch\n *** Add File: site/index.html\n+x\n*** End Patch"), /critic\.md/, "a space in front");
  assert.match(patch("something else"), /critic\.md/, "no file named");
  assert.match(
    patch("*** Begin Patch\n*** Add File: critic.md\n+x\n*** Update File: site/index.html\n@@\n-a\n+b\n*** End Patch"),
    /critic\.md/,
  );
});

test("it knows our agents from others with the same name", () => {
  for (const agent_type of [undefined, "critic", "other-plugin:critic", "untold_critic_2x", "general-purpose"])
    assert.equal(read({ agent_type }, "/w/studio/plan.md"), undefined, agent_type);
  assert.match(read({ agent_type: "untold_critic" }, "/w/studio/plan.md"), /pictures only/);
});

test("idea people do not read each other", () => {
  const ideas = { agent_type: "untern-untold-studio:ideas" };
  for (const f of ["/w/studio/ideas/two.md", "/w/studio//ideas/two.md", "/w/studio/./ideas/two.md", "/w/Studio/Ideas/two.md"])
    assert.match(read(ideas, f), /works alone/, f);
  assert.match(refuse({ ...ideas, cwd: "/w/studio", tool_name: "Read", tool_input: { file_path: "ideas/two.md" } }), /works alone/);
  assert.equal(read(ideas, "/w/studio/facts.json"), undefined);
  assert.equal(refuse({ ...ideas, tool_name: "Write", tool_input: { file_path: "/w/studio/ideas/one.md" } }), undefined);
});

test("in Codex nobody who judges starts with the lead's conversation in mind", () => {
  const start = (tool_name, tool_input) => refuse({ tool_name, tool_input });
  assert.match(start("collaborationspawn_agent", { agent_type: "untold_critic" }), /fork_turns "none"/);
  assert.match(start("collaborationspawn_agent", { agent_type: "untold_critic", fork_turns: "all" }), /fork_turns/);
  assert.equal(start("collaborationspawn_agent", { agent_type: "untold_critic", fork_turns: "none" }), undefined);
  assert.match(start("collaborationspawn_agent", { message: "Follow /x/studio/roles/critic.md" }), /The critic/);
  assert.equal(start("collaborationspawn_agent", { agent_type: "untold_builder" }), undefined);
  assert.equal(start("collaborationspawn_agent", { agent_type: "worker", message: "fix the bug" }), undefined);
  assert.equal(start("multi_agent_v1spawn_agent", { agent_type: "untold_critic" }), undefined, "the older kind starts fresh by itself");
  assert.match(start("multi_agent_v1spawn_agent", { agent_type: "untold_critic", fork_context: true }), /fork_turns/);
});

// From here on through tools/hook.sh, the way a harness calls it, with a temp folder of its own.
const run = (state, env = { CLAUDE_CODE_SESSION_ID: "one" }) => {
  const at = room();
  mkdirSync(join(at, "page/studio"), { recursive: true });
  mkdirSync(join(at, "tmp"));
  writeFileSync(join(at, "page/studio/state.json"), JSON.stringify(state));
  const clean = { ...process.env, CLAUDE_CODE_SESSION_ID: "", CODEX_SESSION_ID: "", TMPDIR: join(at, "tmp"), ...env };
  spawnSync(process.execPath, ["tools/gate.mjs", join(at, "page"), "read"], { env: clean });
  return at;
};
const call = (what, at, input, env = {}) => {
  const r = spawnSync("/bin/sh", ["tools/hook.sh", what], {
    input: typeof input === "string" ? input : JSON.stringify(input),
    encoding: "utf8",
    env: { PATH: process.env.PATH, TMPDIR: join(at, "tmp"), ...env },
  });
  assert.equal(r.status, 0, "the hook may never fail");
  assert.equal(r.stderr, "", "the hook may never complain");
  return r.stdout ? JSON.parse(r.stdout) : null;
};
const stop = (at, input = {}, env = {}) => call("stop", at, { session_id: "one", cwd: at, hook_event_name: "Stop", ...input }, env);

test("a run whose gate is closed goes on, and is let go when nothing moves", () => {
  const at = run({ stage: "story", go: null });
  const first = stop(at);
  assert.equal(first.decision, "block");
  assert.match(first.reason, /read: studio\/facts\.json is missing/);
  assert.match(first.reason, /story: studio\/ideas\/ holds 0/);
  const second = stop(at, { stop_hook_active: true });
  assert.equal(second.decision, undefined);
  assert.match(second.systemMessage, /closed gates/);
  assert.equal(stop(at).decision, "block", "a new turn is asked again");
  writeFileSync(join(at, "page/studio/facts.json"), JSON.stringify([{ id: "a", fact: "x", source: "note" }]));
  assert.equal(stop(at, { stop_hook_active: true }).decision, "block", "something moved, so it goes on");
  assert.equal(stop(at, { cwd: "/" }).decision, "block", "wherever the session stands");
});

test("it can never go on for ever", () => {
  const at = run({ stage: "story", go: null });
  const ask = () =>
    spawnSync(process.execPath, ["tools/gate.mjs", join(at, "page"), "read"], {
      env: { ...process.env, CODEX_SESSION_ID: "", CLAUDE_CODE_SESSION_ID: "one", TMPDIR: join(at, "tmp") },
    });
  assert.equal(stop(at).decision, "block");
  ask();
  assert.equal(stop(at, { stop_hook_active: true }).decision, undefined, "asking the gate again is no progress");
  // A run that turns between two states, and one in which something else is missing each time.
  const facts = (list) => writeFileSync(join(at, "page/studio/facts.json"), JSON.stringify(list));
  const turn = (n) => {
    facts(n % 2 ? [] : [{ id: "a", fact: "x", source: "note" }]);
    return stop(at, { stop_hook_active: n > 0 }).decision;
  };
  assert.deepEqual([0, 1, 2].map(turn), ["block", "block", undefined]);
  let held = 0;
  for (let n = 0; n < 12; n++) {
    facts([{ id: `f${n}`, fact: "x" }]);
    if (stop(at, { stop_hook_active: n > 0 }).decision) held++;
    else break;
  }
  assert.equal(held, 8);
});

test("many things missing: one repaired counts as progress", () => {
  const at = run({ stage: "read" });
  const facts = (from) => {
    const list = Array.from({ length: 20 }, (_, i) => ({ id: `f${i}`, fact: "x", ...(i >= from && { source: "note" }) }));
    writeFileSync(join(at, "page/studio/facts.json"), JSON.stringify(list));
  };
  facts(20);
  assert.match(stop(at).reason, /and 8 more/);
  facts(19);
  assert.equal(stop(at, { stop_hook_active: true }).decision, "block");
});

test("started through a link it does the same", () => {
  const at = run({ stage: "story" });
  symlinkSync(process.cwd(), join(at, "link"));
  const through = (file, args, input) =>
    spawnSync(file.endsWith(".sh") ? "/bin/sh" : process.execPath, [join(at, "link/tools", file), ...args], {
      input,
      encoding: "utf8",
      env: { PATH: process.env.PATH, TMPDIR: join(at, "tmp") },
    });
  assert.match(through("hook.sh", ["stop"], '{"session_id":"one","hook_event_name":"Stop"}').stdout, /block/);
  assert.equal(through("gate.mjs", [join(at, "page"), "read"]).status, 1, "a closed gate that says nothing would be open");
});

test("a run that calls itself finished needs every gate", () => {
  assert.match(stop(run({ stage: "done" })).reason, /release: site\/index\.html is missing/);
});

test("a run may rest for a reason", () => {
  assert.equal(stop(run({ stage: "story", stopped: "a question to the owner" })), null);
  assert.equal(stop(run({ stage: "plan", go: null })), null, "the owner is reading the plan");
  assert.equal(stop(run({ stage: "story" }), { background_tasks: [{ type: "subagent" }] }), null);
  assert.equal(stop(run({ stage: "story" }), { background_tasks: [{ type: "shell" }] }).decision, "block");
  const at = run({ stage: "story" });
  writeFileSync(join(at, "page/STOP"), "");
  assert.equal(stop(at), null);
});

test("a session that has asked no gate of ours is let go, and nothing is written", () => {
  const empty = room();
  mkdirSync(join(empty, "tmp"));
  assert.equal(stop(empty), null);
  assert.deepEqual(readdirSync(join(empty, "tmp")), []);
  const other = run({ stage: "story" }, { CODEX_SESSION_ID: "somebody-else" });
  assert.equal(stop(other), null, "an old run in the same folder does not hold a new session");
  assert.equal(stop(other, { session_id: "somebody-else" }).decision, "block");
  assert.deepEqual(readdirSync(join(run({ stage: "story" }, {}), "tmp")), [], "a person at a terminal has no session");
});

test("an error of ours holds nobody", () => {
  for (const [what, text] of [
    ["broken", "{ not json"],
    ["empty", ""],
    ["a list", "[]"],
    ["a wrong stage", '{ "stage": { "name": 7 }, "stopped": "x" }'],
  ]) {
    const at = run({ stage: "story" });
    writeFileSync(join(at, "page/studio/state.json"), text);
    assert.doesNotThrow(() => stop(at), what);
    if (what === "broken" || what === "empty") assert.equal(stop(at), null, what);
  }
  const gone = run({ stage: "story" });
  writeFileSync(join(gone, "tmp/untold-studio-one"), '{ "work": "/nowhere/at/all" }');
  assert.equal(stop(gone), null, "the work folder was deleted");
  writeFileSync(join(gone, "tmp/untold-studio-one"), "not json");
  assert.equal(stop(gone), null);
  for (const input of ["", "no json", '{"session_id":', '{"session_id":"../../one"}', '{"session_id":null}'])
    assert.equal(call("stop", gone, input), null);
  for (const input of ["", "untold_critic", '{"agent_type":"untold_critic"']) assert.equal(call("tool", gone, input), null);
});

test("without Node, or with one that is too old, the harness goes on", () => {
  const at = run({ stage: "story" });
  const critic = { agent_type: "untold_critic", tool_name: "Read", tool_input: { file_path: "/w/plan.md" } };
  assert.ok(call("tool", at, critic).hookSpecificOutput, "with the right Node both answer");
  assert.ok(stop(at));
  const bin = join(at, "bin");
  mkdirSync(bin);
  const programs = `${bin}:/usr/bin:/bin`;
  if (!existsSync("/usr/bin/node") && !existsSync("/bin/node")) {
    assert.equal(stop(at, {}, { PATH: programs }), null);
    assert.equal(call("tool", at, critic, { PATH: programs }), null);
  }
  writeFileSync(join(bin, "node"), "#!/bin/sh\necho \"SyntaxError: Unexpected token '?'\" >&2\nexit 1\n");
  chmodSync(join(bin, "node"), 0o755);
  assert.equal(stop(at, {}, { PATH: programs }), null);
  assert.equal(call("tool", at, critic, { PATH: programs }), null);
});

test("Node starts only when it is about us, and the words of others arrive unchanged", () => {
  const at = run({ stage: "story" });
  const bin = join(at, "bin");
  mkdirSync(bin);
  writeFileSync(join(bin, "node"), `#!/bin/sh\ncat > "${at}/seen"\n`);
  chmodSync(join(bin, "node"), 0o755);
  const env = { PATH: `${bin}:/usr/bin:/bin` };
  call("tool", at, { agent_type: "Explore", tool_name: "Read", tool_input: { file_path: "/x/studio/site/plan.md" } }, env);
  call("stop", at, { session_id: "another", cwd: join(at, "page") }, env);
  assert.ok(!existsSync(join(at, "seen")), "somebody else had to wait for Node");
  const odd = JSON.stringify({ agent_type: "untold_critic", tool_input: { content: `%s %d \\n $(x) \`y\` "ü" ${"é".repeat(200_000)}` } });
  call("tool", at, odd, env);
  assert.equal(readFileSync(join(at, "seen"), "utf8"), odd);
});
