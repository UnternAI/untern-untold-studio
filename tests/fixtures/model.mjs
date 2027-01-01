// A stand-in for a model, on this machine only. A test says what it answers, and reads what it was sent.
// So a real Claude Code or Codex can be tried without an account and without a token: the harness is real, the thinking is not.
import { createServer } from "node:http";

// An answer is { text } or { tool, input, space } or, for the code tool of Codex, { code }.
function claude(id, a) {
  const block = a.tool ? { type: "tool_use", id: `toolu_${id}`, name: a.tool, input: {} } : { type: "text", text: "" };
  const delta = a.tool ? { type: "input_json_delta", partial_json: JSON.stringify(a.input) } : { type: "text_delta", text: a.text };
  const message = {
    id: `msg_${id}`,
    type: "message",
    role: "assistant",
    model: "stand-in",
    content: [],
    stop_reason: null,
    stop_sequence: null,
  };
  return [
    { type: "message_start", message: { ...message, usage: { input_tokens: 1, output_tokens: 1 } } },
    { type: "content_block_start", index: 0, content_block: block },
    { type: "content_block_delta", index: 0, delta },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: a.tool ? "tool_use" : "end_turn", stop_sequence: null }, usage: { output_tokens: 1 } },
    { type: "message_stop" },
  ];
}
function codex(id, a) {
  let item = { type: "message", role: "assistant", id: `m_${id}`, content: [{ type: "output_text", text: a.text }] };
  if (a.code)
    item = { type: "custom_tool_call", id: `c_${id}`, call_id: `call_${id}`, name: "exec", namespace: "functions", input: a.code };
  if (a.tool)
    item = {
      type: "function_call",
      id: `f_${id}`,
      call_id: `call_${id}`,
      name: a.tool,
      namespace: a.space,
      arguments: JSON.stringify(a.input),
    };
  const usage = { input_tokens: 1, input_tokens_details: null, output_tokens: 1, output_tokens_details: null, total_tokens: 2 };
  return [
    { type: "response.created", response: { id: `r_${id}` } },
    { type: "response.output_item.done", output_index: 0, item },
    { type: "response.completed", response: { id: `r_${id}`, usage } },
  ];
}

export function model(answer) {
  let id = 0;
  const server = createServer(async (request, reply) => {
    let body = "";
    for await (const part of request) body += part;
    const kind = /\/messages(\?|$)/.test(request.url) ? claude : /\/responses(\?|$)/.test(request.url) ? codex : null;
    if (!kind) {
      reply.writeHead(200, { "content-type": "application/json" });
      return reply.end('{"input_tokens":1}');
    }
    reply.writeHead(200, { "content-type": "text/event-stream" });
    for (const event of kind(++id, answer(JSON.parse(body), body))) reply.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
    reply.end();
  });
  return new Promise((ready) => {
    server.listen(0, "127.0.0.1", () =>
      ready({
        url: `http://127.0.0.1:${server.address().port}`,
        close() {
          server.closeAllConnections();
          server.close();
        },
      }),
    );
  });
}
