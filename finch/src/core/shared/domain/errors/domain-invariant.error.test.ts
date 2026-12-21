import assert from "node:assert/strict";
import test from "node:test";
import { DomainInvariantError } from "./domain-invariant.error.js";

test("error codes remain separate from diagnostic text", () => {
  const error = new DomainInvariantError("LIMIT", "too long");
  assert.ok(error instanceof Error);
  assert.equal(error.code, "LIMIT");
  assert.equal(error.message, "too long");
});
