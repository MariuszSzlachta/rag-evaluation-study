import assert from "node:assert/strict";
import { test } from "node:test";

import { TokenSpan } from "#chunking/domain/value-objects/token-span/token-span.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const hasDomainErrorCode =
  (expectedCode: string) =>
  (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === expectedCode;

test("creates an immutable zero-based half-open token span", () => {
  const tokenSpan = TokenSpan.create(10, 18);

  assert.deepEqual(tokenSpan.toData(), { startInclusive: 10, endExclusive: 18 });
  assert.equal(tokenSpan.length, 8);
  assert.equal(Object.isFrozen(tokenSpan), true);
  assert.equal(Object.isFrozen(tokenSpan.toData()), true);
});

test("rejects invalid token span boundaries", () => {
  assert.throws(
    () => TokenSpan.create(Number.NaN, 2),
    hasDomainErrorCode("INVALID_TOKEN_SPAN_BOUNDARY"),
  );
  assert.throws(() => TokenSpan.create(2, 1), hasDomainErrorCode("INVALID_TOKEN_SPAN_ORDER"));
});
