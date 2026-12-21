import assert from "node:assert/strict";
import test from "node:test";

import { reviewRows } from "./review-rows.js";

test("a rejected answer leaves manual grading blank and still exposes missing sources", () => {
  const question = { id: "q1", text: "A" } as const;
  const criterion = {
    id: "q1",
    status: "answered",
    sources: ["dispatch", "archive"],
    criterion: "example",
  } as const;
  const result = { id: "q1", hits: [{ document: "archive" }], answer: null };
  const [row] = reviewRows([question], [criterion], [result]);
  assert.ok(row);
  assert.deepEqual(row.missingSources, ["dispatch"]);
  assert.equal(row.statusMatch, false);
  assert.deepEqual(row.manual, { correct: null, citationsSupported: null, reason: null });
});

test("refuses a result aligned to the wrong question", () => {
  const question = { id: "q1", text: "A" } as const;
  const criterion = {
    id: "q1",
    status: "answered",
    sources: ["dispatch"],
    criterion: "X",
  } as const;
  assert.throws(() => reviewRows([question], [criterion], []), /Incomplete answer set/);
  assert.throws(() => reviewRows([question], [criterion], [{ id: "q2" }]), /Unexpected case order/);
  assert.throws(
    () => reviewRows([question], [criterion], [{ id: "q1", hits: [null] }]),
    /Invalid recorded hit/,
  );
  assert.throws(() => reviewRows([question], [criterion], [{ id: "q1" }]), /Missing recorded hits/);
});

test("matching status still requires human review", () => {
  const [row] = reviewRows(
    [{ id: "q1", text: "X" }],
    [{ id: "q1", status: "answered", criterion: "X", sources: [] }],
    [{ id: "q1", hits: [], answer: { status: "answered" } }],
  );
  assert.equal(row?.statusMatch, true);
  assert.equal(row?.manual.correct, null);
});
