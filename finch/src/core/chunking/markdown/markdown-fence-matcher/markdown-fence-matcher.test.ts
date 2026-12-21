import assert from "node:assert/strict";
import { test } from "node:test";

import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { MarkdownFenceMatcher } from "#chunking/markdown/markdown-fence-matcher/markdown-fence-matcher";
import { MarkdownLine } from "#chunking/markdown/markdown-line/markdown-line.value-object";

const line = (text: string): MarkdownLine =>
  MarkdownLine.create(text, SourceSpan.create(0, text.length));

test("recognizes matching Markdown fence delimiters", () => {
  const matcher = new MarkdownFenceMatcher();
  const fence = matcher.findOpeningFence(line("````typescript\n"));

  assert.ok(fence !== undefined);
  assert.equal(matcher.isClosingFence(fence, line("```\n")), false);
  assert.equal(matcher.isClosingFence(fence, line("````\n")), true);
});

test("does not classify ordinary text as a fence", () => {
  assert.equal(new MarkdownFenceMatcher().findOpeningFence(line("Text\n")), undefined);
});
