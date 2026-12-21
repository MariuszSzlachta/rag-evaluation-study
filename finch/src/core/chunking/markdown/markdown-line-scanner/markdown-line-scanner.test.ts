import assert from "node:assert/strict";
import { test } from "node:test";

import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { MarkdownLineScanner } from "#chunking/markdown/markdown-line-scanner/markdown-line-scanner";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("scans LF and CRLF lines without changing source bytes", () => {
  const markdown = "Prefix\nFirst\r\nSecond\nSuffix";
  const sourceSpan = SourceSpan.create(7, 21);
  const lines = new MarkdownLineScanner().scan(markdown, sourceSpan);

  assert.deepEqual(
    lines.map((line) => line.text),
    ["First\r\n", "Second\n"],
  );
  assert.deepEqual(
    lines.map((line) => line.sourceSpan.toData()),
    [
      { startInclusive: 7, endExclusive: 14 },
      { startInclusive: 14, endExclusive: 21 },
    ],
  );
  assert.equal(Object.isFrozen(lines), true);
});

test("rejects a source span outside the Markdown body", () => {
  assert.throws(
    () => new MarkdownLineScanner().scan("Text", SourceSpan.create(0, 5)),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "MARKDOWN_SOURCE_SPAN_OUT_OF_BOUNDS",
  );
});
