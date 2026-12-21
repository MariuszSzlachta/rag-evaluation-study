import assert from "node:assert/strict";
import test from "node:test";
import { freezeJsonRecursively } from "./freeze-json.js";

test("freezes the full graph in place", () => {
  const value = { nested: [{ a: null }] };
  assert.equal(freezeJsonRecursively(value), value);
  assert.ok(Object.isFrozen(value.nested[0]) && Object.isFrozen(value.nested));
});
