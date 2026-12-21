import assert from "node:assert/strict";
import { test } from "node:test";

import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { Sha256Checksum } from "#shared/hashing/sha256-checksum/sha256-checksum.value-object";

test("calculates and validates immutable SHA-256 checksums", () => {
  const calculated = Sha256Checksum.calculate("chunk");
  const restored = Sha256Checksum.fromHex(calculated.value);

  assert.equal(restored.value, calculated.value);
  assert.equal(Object.isFrozen(calculated), true);
});

test("rejects malformed SHA-256 checksums", () => {
  assert.throws(
    () => Sha256Checksum.fromHex("ABC"),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "INVALID_SHA_256_CHECKSUM",
  );
});
