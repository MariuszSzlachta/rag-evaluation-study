import assert from "node:assert/strict";
import { test } from "node:test";

import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const hasInvalidHeadingPathError = (error: unknown): boolean =>
  error instanceof DomainInvariantError && error.code === "INVALID_HEADING_PATH";

test("creates an immutable heading path", () => {
  const headingPath = HeadingPath.create(["Architecture", "Chunking"]);

  assert.deepEqual(headingPath.toArray(), ["Architecture", "Chunking"]);
  assert.equal(Object.isFrozen(headingPath), true);
  assert.equal(Object.isFrozen(headingPath.toArray()), true);
});

test("rejects invalid heading path segments", () => {
  assert.throws(() => HeadingPath.create([""]), hasInvalidHeadingPathError);
  assert.throws(() => HeadingPath.create(["Architecture\0Chunking"]), hasInvalidHeadingPathError);
});
