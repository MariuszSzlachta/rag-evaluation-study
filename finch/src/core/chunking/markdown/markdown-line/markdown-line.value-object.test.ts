import assert from "node:assert/strict";
import { test } from "node:test";

import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { MarkdownLine } from "#chunking/markdown/markdown-line/markdown-line.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("creates an immutable Markdown line with explicit source boundaries", () => {
  const line = MarkdownLine.create("Text.\r\n", SourceSpan.create(4, 11));

  assert.equal(line.contentWithoutLineEnding, "Text.");
  assert.equal(line.isBlank, false);
  assert.equal(Object.isFrozen(line), true);
});

test("rejects a Markdown line whose source span does not match its text", () => {
  assert.throws(
    () => MarkdownLine.create("Text", SourceSpan.create(0, 3)),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "MARKDOWN_LINE_SOURCE_SPAN_MISMATCH",
  );
});
