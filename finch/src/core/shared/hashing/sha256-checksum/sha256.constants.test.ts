import assert from "node:assert/strict";
import test from "node:test";
import { SHA_256_HEX_PATTERN } from "./sha256.constants.js";

test("only canonical lowercase digests pass", () => {
  assert.ok(SHA_256_HEX_PATTERN.test("a".repeat(64)));
  assert.ok(!SHA_256_HEX_PATTERN.test("F".repeat(64)));
  assert.ok(!SHA_256_HEX_PATTERN.test("0".repeat(63)));
});
