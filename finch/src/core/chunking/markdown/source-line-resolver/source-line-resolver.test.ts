import assert from "node:assert/strict";
import { test } from "node:test";

import { SourceLineResolver } from "#chunking/markdown/source-line-resolver/source-line-resolver";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("resolves one-based body-relative line numbers", () => {
  const markdown = "first\r\nsecond\nthird";
  const resolver = new SourceLineResolver();

  assert.equal(resolver.resolve(markdown, 0), 1);
  assert.equal(resolver.resolve(markdown, markdown.indexOf("second")), 2);
  assert.equal(resolver.resolve(markdown, markdown.indexOf("third")), 3);
});

test("rejects a source offset outside the Markdown body", () => {
  assert.throws(
    () => new SourceLineResolver().resolve("Text", 5),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "SOURCE_OFFSET_OUT_OF_BOUNDS",
  );
});
