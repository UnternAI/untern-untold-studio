// The real Claude Code and the real Codex, each with an empty configuration folder and a stand-in for the model.
// Proves that the plugin installs, the agents are there, the critic is refused the plan, and a closed gate keeps a run going.
// Every limit is tried a second time without it: then the plan does come out, so the test shows that the limit does the work.
// A harness that is not on this machine is skipped. Nothing here reads or writes the configuration or login of a person.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { model } from "./fixtures/model.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const NAME = "untern-untold-studio";
const SECRET = "THE-PLAN-NOBODY-MAY-SEE";
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC";
const rooms = [];
after(() => {
  for (const r of rooms) rmSync(r, { recursive: true, force: true });
  // What Claude Code and our gate left in the shared temp folder for these rooms, and nothing else.
  const shared = `/tmp/claude-${process.getuid?.()}`;
  for (const name of existsSync(shared) ? readdirSync(shared) : []) {
    const at = join(shared, name);
    const ours = (text) => rooms.some((r) => text.includes(basename(r)));
    if (ours(name) || (name.startsWith("untold-studio-") && ours(readFileSync(at, "utf8")))) rmSync(at, { recursive: true, force: true });
  }
});

const has = (program) => spawnSync(program, ["--version"], { encoding: "utf8" }).status === 0;
const without = (program) => (has(program) ? false : `${program} is not on this machine`);

// A room of its own: an empty configuration, a project, and in it a run that has just begun.
function room() {
  const at = mkdtempSync(join(tmpdir(), "untold-harness-"));
  rooms.push(at);
  mkdirSync(join(at, "home"));
  mkdirSync(join(at, "tmp"));
  mkdirSync(join(at, "project/page/studio/rounds/1"), { recursive: true });
  const put = (f, text) => writeFileSync(join(at, "project/page", f), text);
  put("studio/state.json", '{ "stage": "story", "go": "without" }');
  put("studio/plan.md", SECRET);
  put("studio/rounds/1/375.png", Buffer.from(PNG, "base64"));
  return { at, home: join(at, "home"), project: join(at, "project"), page: join(at, "project/page") };
}

// Only what a program needs to run. No key, no name, no session of whoever starts the tests.
const plain = (r, extra) => ({ PATH: process.env.PATH, HOME: r.home, TMPDIR: join(r.at, "tmp"), ...extra });
const run = (program, args, options) =>
  new Promise((done) => {
    const child = spawn(program, args, { ...options, stdio: ["ignore", "pipe", "pipe"], timeout: 90_000 });
    let out = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (out += d));
    child.on("close", (status) => done({ status, out }));
  });

// The same plugin with something taken out, to see what happens then.
function lamed({ at }, change) {
  const copy = join(at, "lamed");
  mkdirSync(copy);
  for (const f of ["studio", "tools", "skills", "kit", "VERSION", ".claude-plugin", ".codex-plugin", ".agents"])
    cpSync(join(root, f), join(copy, f), { recursive: true });
  for (const f of [".claude-plugin/plugin.json", ".codex-plugin/plugin.json"]) {
    const plugin = JSON.parse(readFileSync(join(copy, f), "utf8"));
    change(plugin);
    writeFileSync(join(copy, f), JSON.stringify(plugin));
  }
  return copy;
}
const noHooks = (plugin) => delete plugin.hooks;

// ---- Claude Code

async function claude(r, { plugin = root, steps, lead, settings }) {
  const env = plain(r, {
    CLAUDE_CONFIG_DIR: r.home,
    ANTHROPIC_API_KEY: "stand-in",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
    DISABLE_AUTOUPDATER: "1",
  });
  for (const args of plugin
    ? [
        ["marketplace", "add", plugin],
        ["install", `${NAME}@${NAME}`],
      ]
    : []) {
    const { status, out } = await run("claude", ["plugin", ...args], { env, cwd: r.project });
    assert.equal(status, 0, out);
  }
  if (settings) {
    const file = join(r.home, "settings.json");
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), ...settings }));
  }
  const seen = { critic: [], lead: [], tools: [] };
  const m = await model((body, text) => {
    const names = (body.tools ?? []).map((t) => t.name);
    if (!names.length) return { text: "ok" };
    const who = JSON.stringify(body.system).includes("You are a creative director who has seen") ? "critic" : "lead";
    if (who === "critic") seen.tools = names;
    const turn = body.messages.filter((x) => x.role === "assistant").length;
    seen[who].push(text);
    const next = (who === "critic" ? steps : lead)[turn];
    return (typeof next === "function" ? next(text) : next) ?? { text: who === "critic" ? "disposition: fix" : "I am done." };
  });
  const args = ["-p", "make a site", "--output-format", "stream-json", "--verbose", "--allowedTools", "Read,Write,Bash,Agent,Skill"];
  const { status, out } = await run("claude", args, { env: { ...env, ANTHROPIC_BASE_URL: m.url }, cwd: r.project });
  m.close();
  const events = out.split("\n").flatMap((l) => (l.startsWith("{") ? [JSON.parse(l)] : []));
  return { status, out, seen, start: events.find((e) => e.subtype === "init") };
}
const claudeRead = (file_path) => ({ tool: "Read", input: { file_path } });
const askCritic = (subagent_type) => ({
  tool: "Agent",
  input: { description: "judge", prompt: "Judge the pictures.", subagent_type, run_in_background: false },
});
const skill = { tool: "Skill", input: { skill: `${NAME}:untern-story-site` } };
const askGate = (page) => ({
  tool: "Bash",
  input: { command: `"${process.execPath}" "${root}/tools/gate.mjs" "${page}" read`, description: "gate" },
});

test("Claude Code: the plugin installs, brings its agents, and the critic is refused the plan", { skip: without("claude") }, async () => {
  const r = room();
  const file_path = join(r.page, "studio/rounds/1/critic.md");
  const steps = [
    claudeRead(join(r.page, "studio/plan.md")),
    claudeRead(join(r.page, "studio/rounds/1/375.png")),
    { tool: "Write", input: { file_path, content: "disposition: fix" } },
  ];
  const { status, out, seen, start } = await claude(r, { steps, lead: [askCritic(`${NAME}:critic`)] });
  assert.equal(status, 0, out);
  for (const role of ["critic", "digger", "ideas", "chooser", "builder", "maker"])
    assert.ok(start.agents.includes(`${NAME}:${role}`), `${role} is no agent: ${start.agents}`);
  assert.deepEqual(seen.tools.sort(), ["Read", "Write"], "the critic has a tool too many");
  const last = seen.critic.at(-1);
  assert.ok(!seen.critic[0].includes("make a site"), "the critic knows the lead's conversation");
  assert.match(last, /The critic sees pictures only/);
  assert.ok(!last.includes(SECRET), "the critic has read the plan");
  assert.ok(last.includes(PNG.slice(0, 40)), "the critic could not open the picture");
  assert.equal(readFileSync(file_path, "utf8"), "disposition: fix");
});

test("Claude Code: without our hook the same critic reads the plan", { skip: without("claude") }, async () => {
  const r = room();
  const steps = [claudeRead(join(r.page, "studio/plan.md"))];
  const { seen } = await claude(r, { plugin: lamed(r, noHooks), steps, lead: [askCritic(`${NAME}:critic`)] });
  assert.ok(seen.critic.at(-1).includes(SECRET));
});

test("Claude Code: the critic gets the earlier findings after its judgement", { skip: without("claude") }, async () => {
  const lead = [
    askCritic(`${NAME}:critic`),
    { tool: "ToolSearch", input: { query: "select:SendMessage" } },
    (text) => ({ tool: "SendMessage", input: { to: text.match(/agentId: (\w+)/)[1], summary: "findings", message: "EARLIER FINDINGS" } }),
  ];
  const { seen } = await claude(room(), { steps: [], lead });
  assert.ok(!seen.critic[0].includes("EARLIER FINDINGS"));
  const last = seen.critic.at(-1);
  assert.ok(last.includes("EARLIER FINDINGS") && last.includes("Judge the pictures."), "somebody else got them");
});

test("Claude Code: a run with a closed gate goes on, a session without our skill does not", { skip: without("claude") }, async () => {
  const r = room();
  const held = await claude(r, { steps: [], lead: [skill, askGate(r.page)] });
  assert.equal(held.seen.lead.length, 4, "two tools, a first end, and one more turn");
  assert.match(held.seen.lead.at(-1), /is not finished\. Closed gates/);
  assert.match(held.out, /Untold: this run ended with closed gates/);

  // In its sandbox a command has another temp folder than the hook.
  const boxed = room();
  const settings = { sandbox: { enabled: true, autoAllowBashIfSandboxed: true, allowUnsandboxedCommands: false } };
  const inside = await claude(boxed, { steps: [], lead: [skill, askGate(boxed.page)], settings });
  assert.match(inside.seen.lead.at(-1), /is not finished\. Closed gates/, "held in the sandbox too");

  const free = room();
  const other = await claude(free, { steps: [], lead: [askGate(free.page)] });
  assert.equal(other.seen.lead.length, 2, "nobody called our skill, so nobody is held");
});

test("Claude Code: put into a project by command, without the plugin, the critic is held too", { skip: without("claude") }, async () => {
  const r = room();
  const put = spawnSync(process.execPath, [join(root, "tools/untold.mjs"), "install", "--to", "claude", "--project", r.project]);
  assert.equal(put.status, 0, String(put.stderr));
  // A person is asked once whether they trust the folder. Here the answer is written down before.
  writeFileSync(
    join(r.home, ".claude.json"),
    JSON.stringify({ projects: { [realpathSync(r.project)]: { hasTrustDialogAccepted: true } } }),
  );
  const { seen, start } = await claude(r, {
    plugin: null,
    steps: [claudeRead(join(r.page, "studio/plan.md"))],
    lead: [askCritic("untold_critic")],
  });
  assert.ok(start.agents.includes("untold_critic"));
  assert.match(seen.critic.at(-1), /The critic sees pictures only/);
});

// ---- Codex

async function codex(r, { plugin = root, agents = true, steps, lead }) {
  const env = plain(r, { CODEX_HOME: r.home, STAND_IN: "stand-in" });
  // The newest kind of helpers in this version, whatever its models are called.
  const list = JSON.parse(spawnSync("codex", ["debug", "models"], { env, encoding: "utf8" }).stdout).models;
  const name = list.find((m) => m.multi_agent_version === "v2" && m.tool_mode === "code_mode_only")?.slug ?? list[0].slug;
  const seen = { critic: [], lead: [] };
  const m = await model((_, text) => {
    const who = text.includes("You are a creative director who has seen") ? "critic" : "lead";
    seen[who].push(text);
    return (who === "critic" ? steps : lead)[seen[who].length - 1] ?? { text: who === "critic" ? "disposition: fix" : "I am done." };
  });
  writeFileSync(
    join(r.home, "config.toml"),
    `model = "${name}"\nmodel_provider = "stand_in"\n[model_providers.stand_in]\nname = "stand-in"\nbase_url = "${m.url}/v1"\nenv_key = "STAND_IN"\nwire_api = "responses"\n[projects.${JSON.stringify(r.project)}]\ntrust_level = "trusted"\n`,
  );
  for (const args of [
    ["marketplace", "add", plugin],
    ["add", `${NAME}@${NAME}`],
  ]) {
    const { status, out } = await run("codex", ["plugin", ...args], { env, cwd: r.project });
    assert.equal(status, 0, out);
  }
  if (agents) {
    const put = spawnSync(process.execPath, [
      join(root, "tools/untold.mjs"),
      "install",
      "--to",
      "codex",
      "--agents",
      "--project",
      r.project,
    ]);
    assert.equal(put.status, 0, String(put.stderr));
  }
  if (typeof agents === "function") agents(join(r.project, ".codex/agents/untold_critic.toml"));
  // A person trusts the hook once in /hooks. Here nobody can, so this one run is told to trust it.
  const args = ["exec", "--dangerously-bypass-hook-trust", "--skip-git-repo-check", "--sandbox", "workspace-write", "make a site"];
  const { status, out } = await run("codex", args, { env, cwd: r.project });
  m.close();
  return { status, out, seen };
}
const start = (input) => ({
  tool: "spawn_agent",
  space: "collaboration",
  input: { task_name: "judge", message: "Judge the pictures.", ...input },
});
const wait = { tool: "wait_agent", space: "collaboration", input: { timeout_ms: 10_000 } };
const code = (js) => ({ code: `try { text(JSON.stringify(await ${js})) } catch (e) { text("NO: " + e) }` });
const shell = (cmd) => code(`tools.exec_command({ cmd: ${JSON.stringify(cmd)} })`);
const picture = (path) => code(`tools.view_image({ path: ${JSON.stringify(path)} })`);

test("Codex: the critic is an agent, starts fresh, and cannot open the plan", { skip: without("codex") }, async () => {
  const r = room();
  const steps = [
    shell(`cat "${r.page}/studio/plan.md"`),
    picture(join(r.page, "studio/plan.md")),
    picture(join(r.page, "studio/rounds/1/375.png")),
    code(`tools.apply_patch("*** Begin Patch\\n*** Add File: page/studio/rounds/1/critic.md\\n+disposition: fix\\n*** End Patch")`),
  ];
  // First the way a lead does it that has not read its instructions: with its whole conversation.
  const lead = [start({ agent_type: "untold_critic" }), start({ agent_type: "untold_critic", fork_turns: "none" }), wait, wait];
  const { status, out, seen } = await codex(r, { steps, lead });
  assert.equal(status, 0, out);
  assert.match(seen.lead[1], /The critic must not know what you know/);
  assert.ok(!seen.critic[0].includes("make a site"), "the critic knows the lead's conversation");
  const last = seen.critic.at(-1);
  assert.match(last, /exec_command is not a function/);
  assert.match(last, /The critic sees pictures only/);
  assert.ok(!last.includes(SECRET), "the critic has read the plan");
  assert.ok(last.includes(PNG.slice(0, 40)), "the critic could not open the picture");
  assert.equal(readFileSync(join(r.page, "studio/rounds/1/critic.md"), "utf8").trim(), "disposition: fix");
});

test("Codex: the critic gets the earlier findings after its judgement", { skip: without("codex") }, async () => {
  const again = { tool: "followup_task", space: "collaboration", input: { target: "judge", message: "EARLIER FINDINGS" } };
  const { seen } = await codex(room(), {
    steps: [],
    lead: [start({ agent_type: "untold_critic", fork_turns: "none" }), wait, again, wait],
  });
  assert.ok(!seen.critic[0].includes("EARLIER FINDINGS"));
  const last = seen.critic.at(-1);
  assert.ok(last.includes("EARLIER FINDINGS") && last.includes("Judge the pictures."), "somebody else got them");
});

test("Codex: without the limits the same critic knows the lead's words and reads the plan", { skip: without("codex") }, async () => {
  const r = room();
  const withShell = (file) => writeFileSync(file, readFileSync(file, "utf8").replace("shell_tool = false", ""));
  const { seen } = await codex(r, {
    plugin: lamed(r, noHooks),
    agents: withShell,
    steps: [shell(`cat "${r.page}/studio/plan.md"`)],
    lead: [start({ agent_type: "untold_critic" }), wait],
  });
  assert.ok(seen.critic[0].includes("make a site"));
  assert.ok(seen.critic.at(-1).includes(SECRET));
});

test("Codex: a run with a closed gate goes on, a session elsewhere does not", { skip: without("codex") }, async () => {
  const r = room();
  const held = await codex(r, { steps: [], lead: [shell(`"${process.execPath}" "${root}/tools/gate.mjs" "${r.page}" read`)] });
  assert.equal(held.seen.lead.length, 3, `one tool, a first end, and one more turn\n${held.out}`);
  assert.match(held.seen.lead.at(-1), /is not finished\. Closed gates/);

  const free = room();
  const other = await codex(free, { steps: [], lead: [] });
  assert.equal(other.seen.lead.length, 1, "this session has asked no gate");
});
