import assert from "node:assert/strict";
import { test } from "node:test";

import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const hasDomainErrorCode =
  (expectedCode: string) =>
  (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === expectedCode;

test("creates an immutable zero-based half-open source span", () => {
  const sourceSpan = SourceSpan.create(5, 12);

  assert.deepEqual(sourceSpan.toData(), { startInclusive: 5, endExclusive: 12 });
  assert.equal(sourceSpan.length, 7);
  assert.equal(Object.isFrozen(sourceSpan), true);
  assert.equal(Object.isFrozen(sourceSpan.toData()), true);
});

test("rejects invalid source span boundaries", () => {
  assert.throws(() => SourceSpan.create(-1, 2), hasDomainErrorCode("INVALID_SOURCE_SPAN_BOUNDARY"));
  assert.throws(() => SourceSpan.create(2, 2), hasDomainErrorCode("INVALID_SOURCE_SPAN_ORDER"));
});
