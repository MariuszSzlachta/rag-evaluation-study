import assert from "node:assert/strict";
import { test } from "node:test";

import { LineSpan } from "#chunking/domain/value-objects/line-span/line-span.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const hasDomainErrorCode =
  (expectedCode: string) =>
  (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === expectedCode;

test("creates an immutable one-based inclusive line span", () => {
  const lineSpan = LineSpan.create(2, 4);

  assert.deepEqual(lineSpan.toData(), { startInclusive: 2, endInclusive: 4 });
  assert.equal(Object.isFrozen(lineSpan), true);
  assert.equal(Object.isFrozen(lineSpan.toData()), true);
});

test("rejects invalid line span boundaries", () => {
  assert.throws(() => LineSpan.create(0, 1), hasDomainErrorCode("INVALID_LINE_SPAN_BOUNDARY"));
  assert.throws(() => LineSpan.create(3, 2), hasDomainErrorCode("INVALID_LINE_SPAN_ORDER"));
});
