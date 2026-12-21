import assert from "node:assert/strict";
import test from "node:test";

import { readRubric } from "./read-rubric.js";

test("an unknown source cannot silently become missing evidence", () => {
  const row = { id: "q1", status: "answered", sources: ["unknown"], criterion: "example" };
  assert.throws(() => readRubric(JSON.stringify([row])), /Unknown rubric source/);
});

test("accepts known sources and rejects unknown statuses", () => {
  const criterion = { id: "q1", status: "answered", sources: ["dispatch"], criterion: "X" };
  assert.deepEqual(readRubric(JSON.stringify([criterion])), [criterion]);
  assert.throws(
    () => readRubric(JSON.stringify([{ ...criterion, status: "other" }])),
    /Invalid criterion/,
  );
  assert.throws(() => readRubric("{}"), /Invalid rubric/);
  assert.throws(() => readRubric("[null]"), /Invalid criterion/);
});
