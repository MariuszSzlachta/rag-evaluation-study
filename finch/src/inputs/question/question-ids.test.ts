import assert from "node:assert/strict";
import test from "node:test";
import { questionIds } from "./question-ids.js";

test("retains the order used to align review rows", () =>
  assert.deepEqual(questionIds, ["q1", "q2", "q3"]));
