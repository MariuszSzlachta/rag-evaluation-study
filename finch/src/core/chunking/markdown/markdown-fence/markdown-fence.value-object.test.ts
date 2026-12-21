import assert from "node:assert/strict";
import { test } from "node:test";

import { MarkdownFence } from "#chunking/markdown/markdown-fence/markdown-fence.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("creates an immutable Markdown fence", () => {
  const fence = MarkdownFence.create("`", 3);

  assert.equal(fence.character, "`");
  assert.equal(fence.minimumLength, 3);
  assert.equal(Object.isFrozen(fence), true);
});

test("rejects invalid Markdown fence values", () => {
  const hasCode =
    (code: string) =>
    (error: unknown): boolean =>
      error instanceof DomainInvariantError && error.code === code;

  assert.throws(() => MarkdownFence.create("#", 3), hasCode("INVALID_MARKDOWN_FENCE_CHARACTER"));
  assert.throws(() => MarkdownFence.create("`", 2), hasCode("INVALID_MARKDOWN_FENCE_LENGTH"));
});
