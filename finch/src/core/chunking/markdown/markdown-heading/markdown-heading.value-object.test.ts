import assert from "node:assert/strict";
import { test } from "node:test";

import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { MarkdownHeading } from "#chunking/markdown/markdown-heading/markdown-heading.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("creates an immutable Markdown heading", () => {
  const heading = MarkdownHeading.create(2, 14, HeadingPath.create(["Root", "Child"]));

  assert.equal(heading.level, 2);
  assert.equal(heading.sourceOffset, 14);
  assert.deepEqual(heading.path.toArray(), ["Root", "Child"]);
  assert.equal(Object.isFrozen(heading), true);
});

test("rejects invalid heading levels and offsets", () => {
  const path = HeadingPath.create(["Root"]);
  const hasCode =
    (code: string) =>
    (error: unknown): boolean =>
      error instanceof DomainInvariantError && error.code === code;

  assert.throws(
    () => MarkdownHeading.create(0, 0, path),
    hasCode("INVALID_MARKDOWN_HEADING_LEVEL"),
  );
  assert.throws(
    () => MarkdownHeading.create(1, -1, path),
    hasCode("INVALID_MARKDOWN_HEADING_OFFSET"),
  );
});
