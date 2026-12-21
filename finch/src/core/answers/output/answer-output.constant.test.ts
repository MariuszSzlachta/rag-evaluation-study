import assert from "node:assert/strict";
import test from "node:test";
import { ANSWER_OUTPUT } from "./answer-output.constant.js";

test("every output status has a distinct wire value", () => {
  assert.deepEqual(Object.values(ANSWER_OUTPUT.statuses), [
    "answered",
    "conflict",
    "not-established",
  ]);
  assert.deepEqual(ANSWER_OUTPUT.keys.output, ["status", "claims", "conflicts"]);
});
