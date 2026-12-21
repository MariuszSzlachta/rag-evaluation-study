import assert from "node:assert/strict";
import test from "node:test";

import { OllamaApiClient } from "./ollama-api-client.js";

const origin = "http://127.0.0.1:11434";
const command = {
  model: "fixture",
  inputs: ["a", "b"],
  keepAlive: "0s",
  timeoutMilliseconds: 1000,
  truncate: false,
} as const;
const reply = {
  embeddings: [
    [1, 0],
    [0, 1],
  ],
  load_duration: 0,
  prompt_eval_count: 2,
  total_duration: 3,
};

test("posts the ordered batch with a deadline, returning immutable vectors and counts", async () => {
  const client = new OllamaApiClient(origin, async (url, init) => {
    assert.equal(String(url), "http://127.0.0.1:11434/api/embed");
    assert.equal(init?.method, "POST");
    assert.equal(init?.redirect, "error");
    assert.ok(init?.signal instanceof AbortSignal);
    assert.deepEqual(JSON.parse(String(init?.body)), {
      input: ["a", "b"],
      keep_alive: "0s",
      model: "fixture",
      truncate: false,
    });
    return Response.json(reply);
  });
  const batch = await client.embed(command);
  assert.deepEqual(batch, {
    embeddings: reply.embeddings,
    loadDurationNanoseconds: 0,
    promptTokenCount: 2,
    totalDurationNanoseconds: 3,
  });
  assert.ok(
    Object.isFrozen(batch) &&
      Object.isFrozen(batch.embeddings) &&
      Object.isFrozen(batch.embeddings[0]),
  );
});
test("rejects a non-loopback origin and an invalid deadline before dispatch", async (t) => {
  const send = t.mock.fn(async () => Response.json(reply));
  assert.throws(() => new OllamaApiClient("https://example.invalid", send), {
    code: "NON_LOOPBACK_OLLAMA_BASE_URL",
  });
  await assert.rejects(
    new OllamaApiClient(origin, send).embed({ ...command, timeoutMilliseconds: 0 }),
    { code: "INVALID_OLLAMA_TIMEOUT" },
  );
  assert.equal(send.mock.callCount(), 0);
});
test("classifies a timeout without retrying or copying the provider error", async (t) => {
  const send = t.mock.fn(async () => {
    throw new DOMException("private detail", "TimeoutError");
  });
  await assert.rejects(new OllamaApiClient(origin, send).embed({ ...command, inputs: "text" }), {
    code: "OLLAMA_TRANSPORT_FAILURE",
    failureKind: "request-timeout",
  });
  assert.equal(send.mock.callCount(), 1);
});
test("distinguishes a failed request from an HTTP error", async () => {
  const failed = new OllamaApiClient(origin, async () => {
    throw new Error("offline");
  });
  await assert.rejects(failed.embed(command), { failureKind: "transport" });
  const unavailable = new OllamaApiClient(origin, async () => new Response(null, { status: 503 }));
  await assert.rejects(unavailable.embed(command), { code: "OLLAMA_HTTP_FAILURE" });
});
test("rejects malformed envelopes, nonnumeric rows and invalid usage counters", async () => {
  const responses = [
    new Response("{"),
    Response.json(null),
    Response.json({}),
    Response.json({ ...reply, embeddings: [["x"]] }),
    Response.json({ ...reply, load_duration: -1 }),
    Response.json({ ...reply, prompt_eval_count: 0 }),
  ];
  for (const response of responses) {
    const client = new OllamaApiClient(origin, async () => response);
    await assert.rejects(client.embed(command), { code: "MALFORMED_OLLAMA_RESPONSE" });
  }
});
