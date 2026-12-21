import assert from "node:assert/strict";
import { test } from "node:test";

import { ChunkOrdinal } from "#chunking/domain/value-objects/chunk-ordinal/chunk-ordinal.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("creates an immutable non-negative chunk ordinal", () => {
  const ordinal = ChunkOrdinal.create(0);

  assert.equal(ordinal.value, 0);
  assert.equal(Object.isFrozen(ordinal), true);
});

test("rejects an invalid chunk ordinal", () => {
  assert.throws(
    () => ChunkOrdinal.create(-1),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "INVALID_CHUNK_ORDINAL",
  );
});
