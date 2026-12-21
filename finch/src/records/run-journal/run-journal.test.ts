import assert from "node:assert/strict";
import test from "node:test";
import type { RunEvent } from "./run-event.js";
import { RunJournal } from "./run-journal.js";

test("a failed result write leaves the question unresolved in the interruption record", () => {
  const records: (RunEvent | "complete" | "interrupted")[] = [];
  const store = {
    append(event: RunEvent) {
      if (event.kind === "result") throw new Error("write failed");
      records.push(event);
    },
    seal(state: "complete" | "interrupted") {
      records.push(state);
    },
  };
  const journal = new RunJournal(store, () => 10);
  const failure = new Error("write failed");
  assert.throws(
    () => journal.result("q1", [], { answer: null, validationError: "invalid" }, 3),
    failure,
  );
  journal.interrupt(failure, [{ id: "q1", text: "A" }]);
  assert.deepEqual(records, [
    {
      kind: "failure",
      error: "write failed",
      calls: 0,
      completed: 0,
      unattemptedOrUnresolved: ["q1"],
      elapsedMs: 0,
    },
    "interrupted",
  ]);
});
