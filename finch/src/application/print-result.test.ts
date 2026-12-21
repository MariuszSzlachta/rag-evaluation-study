import assert from "node:assert/strict";
import test from "node:test";

import { printResult } from "./print-result.js";

test("prints one JSON result with the rejection and ordered sources", (t) => {
  const log = t.mock.method(console, "log", () => {});
  printResult({ id: "q1", text: "X" }, ["b", "a"], { answer: null, validationError: "invalid" });
  assert.equal(log.mock.callCount(), 1);
  assert.deepEqual(JSON.parse(log.mock.calls[0]?.arguments[0]), {
    id: "q1",
    question: "X",
    sources: ["b", "a"],
    answer: null,
    validationError: "invalid",
  });
});
