import assert from "node:assert/strict";
import { test } from "node:test";

import { TokenCount } from "#chunking/domain/value-objects/token-count/token-count.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("creates an immutable positive token count", () => {
  const tokenCount = TokenCount.create(1);

  assert.equal(tokenCount.value, 1);
  assert.equal(Object.isFrozen(tokenCount), true);
});

test("rejects an invalid token count", () => {
  assert.throws(
    () => TokenCount.create(0),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "INVALID_TOKEN_COUNT",
  );
});
