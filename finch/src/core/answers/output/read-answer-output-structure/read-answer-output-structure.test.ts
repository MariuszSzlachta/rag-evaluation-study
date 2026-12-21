import assert from "node:assert/strict";
import test from "node:test";

import { JsonValueConverter } from "#ingestion/snapshot/yaml-object-parser/json-value-converter";
import { AnswerJsonReader } from "../answer-json-reader/answer-json-reader.js";
import { ReadAnswerOutputStructure } from "./read-answer-output-structure.js";

const reader = new ReadAnswerOutputStructure(
  new AnswerJsonReader(new JsonValueConverter(), "INVALID"),
);
test("decodes a pair of opposed claims without discarding either citation", () => {
  const value = {
    status: "conflict",
    claims: [
      { claimId: "a", text: "A", evidenceIds: ["1"] },
      { claimId: "b", text: "B", evidenceIds: ["2"] },
    ],
    conflicts: [{ leftClaimId: "a", rightClaimId: "b" }],
  };
  assert.deepEqual(reader.read(JSON.stringify(value)), value);
  assert.throws(
    () => reader.read(JSON.stringify({ ...value, status: "unknown" })),
    /Unknown grounded/,
  );
});
