import assert from "node:assert/strict";
import test from "node:test";
import { LocalAnswerGenerator } from "./local-answer-generator.js";

test("only permitted context fields go to the transport and a failed dispatch is never repeated", async (t) => {
  const send = t.mock.fn(async (_: unknown, init?: RequestInit) => {
    const packet = JSON.parse(String(init?.body));
    const input = JSON.parse(packet.prompt.split("\n").at(-1));
    assert.deepEqual(input, { question: "X", evidence: [{ id: "s", section: "A", text: "B" }] });
    throw new Error("dispatch failed");
  });
  const generator = new LocalAnswerGenerator(send);
  const row = {
    id: "s",
    section: "A",
    text: "B",
    document: "internal",
    start: 0,
    end: 1,
    score: 1,
    expected: "hidden",
  };
  await assert.rejects(generator.generate("X", [row]), /dispatch failed/);
  assert.equal(send.mock.callCount(), 1);
});

test("keeps the stop reason and token counts and rejects incomplete output", async () => {
  const data = {
    model: "qwen3:8b",
    done: true,
    response: "{}",
    done_reason: "stop",
    prompt_eval_count: 3,
    eval_count: 2,
  };
  const generator = new LocalAnswerGenerator(async () => Response.json(data));
  const result = await generator.generate("X", []);
  assert.equal(result.reason, "stop");
  assert.equal(result.text, "{}");
  assert.equal(result.inputTokens, 3);
  assert.equal(result.outputTokens, 2);
  const incomplete = new LocalAnswerGenerator(async () => Response.json({ ...data, done: false }));
  await assert.rejects(incomplete.generate("X", []), /Incomplete local response/);
});
