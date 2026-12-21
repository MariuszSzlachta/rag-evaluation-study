import assert from "node:assert/strict";
import test from "node:test";

import { AnswerStatusPolicy } from "./answer-status-policy.js";

test("abstention needs an explanation only when evidence was supplied", () => {
  const policy = new AnswerStatusPolicy();
  const abstention = { status: "not-established", claims: [], conflicts: [] } as const;
  assert.doesNotThrow(() => policy.assert(abstention, 0));
  assert.throws(() => policy.assert(abstention, 1), /evidence boundary/);
});

test("an answered status requires a claim", () => {
  assert.throws(
    () => new AnswerStatusPolicy().assert({ status: "answered", claims: [], conflicts: [] }, 0),
    /supported claim/,
  );
});
