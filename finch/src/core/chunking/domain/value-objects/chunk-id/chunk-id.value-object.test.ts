import assert from "node:assert/strict";
import { test } from "node:test";

import { ChunkId } from "#chunking/domain/value-objects/chunk-id/chunk-id.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const VALID_SHA_256 = "a".repeat(64);

test("creates an immutable chunk identifier from a SHA-256 value", () => {
  const chunkId = ChunkId.fromSha256(VALID_SHA_256);

  assert.equal(chunkId.toString(), VALID_SHA_256);
  assert.equal(Object.isFrozen(chunkId), true);
});

test("rejects a malformed chunk identifier checksum", () => {
  assert.throws(
    () => ChunkId.fromSha256("invalid"),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "INVALID_SHA_256_CHECKSUM",
  );
});
