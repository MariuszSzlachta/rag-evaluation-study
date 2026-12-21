import assert from "node:assert/strict";
import test from "node:test";
import { profile } from "./profile.js";

test("profile pins a loopback service and two distinct model digests", () => {
  assert.equal(profile.origin, "http://127.0.0.1:11434");
  assert.notEqual(profile.modelDigest, profile.embeddingDigest);
  assert.equal(profile.modelDigest.length, 64);
  assert.equal(profile.embeddingDigest.length, 64);
  assert.ok(Object.isFrozen(profile));
});
