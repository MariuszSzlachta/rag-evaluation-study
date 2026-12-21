import assert from "node:assert/strict";
import test from "node:test";

import { JsonValueConverter } from "#ingestion/snapshot/yaml-object-parser/json-value-converter";
import { AnswerCitationBindingPolicy } from "../answer-citation-binding-policy/answer-citation-binding-policy.js";
import { AnswerJsonReader } from "../answer-json-reader/answer-json-reader.js";
import { AnswerStatusPolicy } from "../answer-status-policy/answer-status-policy.js";
import { ReadAnswerOutputStructure } from "../read-answer-output-structure/read-answer-output-structure.js";
import { ReadGroundedAnswer } from "./read-grounded-answer.js";

test("binds a documented abstention to its exact source and freezes the result", () => {
  const reader = new ReadGroundedAnswer(
    new ReadAnswerOutputStructure(new AnswerJsonReader(new JsonValueConverter(), "INVALID")),
    new AnswerCitationBindingPolicy(),
    new AnswerStatusPolicy(),
  );
  const text = JSON.stringify({
    status: "not-established",
    claims: [{ claimId: "a", text: "Only A", evidenceIds: ["s"] }],
    conflicts: [],
  });
  const result = reader.readWithCitationIds(text, new Set(["s"]));
  assert.equal(result.status, "not-established");
  assert.ok(Object.isFrozen(result.claims[0]?.evidenceIds));
  assert.throws(() => reader.readWithCitationIds(text, new Set(["other"])), /absent citation/);
});
