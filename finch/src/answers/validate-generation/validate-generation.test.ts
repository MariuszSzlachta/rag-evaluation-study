import assert from "node:assert/strict";
import test from "node:test";

import { validateGeneration } from "./validate-generation.js";

test("truncated output cannot enter the answer parser", (t) => {
  const read = t.mock.fn(() => {
    throw new Error("unexpected parse");
  });
  const result = validateGeneration({ read }, { reason: "length", text: "{}" }, ["s"]);
  assert.deepEqual(result, { answer: null, validationError: "Generation did not stop normally" });
  assert.equal(read.mock.callCount(), 0);
});

test("propagates the parsed answer only after normal completion", () => {
  const answer = { status: "not-established", claims: [], conflicts: [] } as const;
  assert.deepEqual(validateGeneration({ read: () => answer }, { reason: "stop", text: "{}" }, []), {
    answer,
    validationError: null,
  });
});

test("does not print arbitrary thrown values as answer diagnostics", () => {
  const reader = {
    read: (): never => {
      throw Object.freeze({ detail: "untrusted" });
    },
  };
  assert.deepEqual(validateGeneration(reader, { reason: "stop", text: "{}" }, []), {
    answer: null,
    validationError: "Invalid answer",
  });
});
