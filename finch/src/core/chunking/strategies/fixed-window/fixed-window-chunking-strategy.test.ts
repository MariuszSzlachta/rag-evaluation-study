import assert from "node:assert/strict";
import { test } from "node:test";
import { HeadingPathResolver } from "#chunking/markdown/heading-path-resolver/heading-path-resolver";
import { MarkdownFenceMatcher } from "#chunking/markdown/markdown-fence-matcher/markdown-fence-matcher";
import { MarkdownHeadingParser } from "#chunking/markdown/markdown-heading-parser/markdown-heading-parser";
import { MarkdownLineScanner } from "#chunking/markdown/markdown-line-scanner/markdown-line-scanner";
import { SourceLineResolver } from "#chunking/markdown/source-line-resolver/source-line-resolver";
import { FixedWindowChunkingStrategy } from "#chunking/strategies/fixed-window/fixed-window-chunking-strategy";
import { FixedWindowChunkingStrategyFactory } from "#chunking/strategies/fixed-window/fixed-window-chunking-strategy.factory";
import { FixedWindowPolicy } from "#chunking/strategies/fixed-window/fixed-window-policy/fixed-window-policy.value-object";
import type { Tokenizer } from "#chunking/tokenizer/tokenizer.port";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";
import { Utf8TokenBoundaryResolver } from "./utf8-token-boundary-resolver/utf8-token-boundary-resolver.js";

test("creates deterministic overlapping chunks without corrupting Unicode", () => {
  const markdown = `# Logowanie

Zażółć gęślą jaźń. Użytkownik otrzymuje token dostępu po poprawnym logowaniu.
`.repeat(20);
  const strategy = new FixedWindowChunkingStrategyFactory().create();
  const command = {
    documentInstanceId: DocumentInstanceId.fromSha256("a".repeat(64)),
    markdownBody: markdown,
  };
  const firstRun = strategy.chunk(command).map((chunk) => chunk.toData());
  const secondRun = strategy.chunk(command).map((chunk) => chunk.toData());

  assert.deepEqual(secondRun, firstRun);
  assert.ok(firstRun.length > 1);
  assert.ok(firstRun.every((chunk) => !chunk.content.includes("�")));
  const spans = firstRun.map(({ provenance }) => {
    assert.equal(provenance.kind, "fixed-window");
    return provenance.tokenSpan;
  });
  // This fixture has a safe UTF-8 boundary at each target overlap.
  spans.slice(1).forEach((current, index) => {
    const previous = spans[index];
    assert.ok(previous);
    assert.equal(previous.endExclusive - current.startInclusive, 75);
  });
});

test("returns no chunks for blank Markdown", () => {
  const chunks = new FixedWindowChunkingStrategyFactory().create().chunk({
    documentInstanceId: DocumentInstanceId.fromSha256("b".repeat(64)),
    markdownBody: "   ",
  });

  assert.deepEqual(chunks, []);
});

test("rejects a tokenizer window containing only whitespace", () => {
  const characterTokenizer: Tokenizer = {
    count: (content) => content.length,
    decode: (tokens) => String.fromCodePoint(...tokens),
    encode: (content) => [...content].map((character) => character.codePointAt(0) ?? 0),
    identity: TokenizerIdentity.create({
      encoding: "character",
      packageName: "test",
      packageVersion: "v1",
    }),
  };
  const strategy = new FixedWindowChunkingStrategy(
    FixedWindowPolicy.create(1, 0),
    characterTokenizer,
    new MarkdownHeadingParser(new MarkdownLineScanner(), new MarkdownFenceMatcher()),
    new HeadingPathResolver(),
    new SourceLineResolver(),
  );

  assert.throws(
    () =>
      strategy.chunk({
        documentInstanceId: DocumentInstanceId.fromSha256("c".repeat(64)),
        markdownBody: "A B",
      }),
    /without non-whitespace content/,
  );
});

test("rejects a missing source offset rather than emitting a corrupt span", (t) => {
  const strategy = new FixedWindowChunkingStrategyFactory().create();
  t.mock.method(Utf8TokenBoundaryResolver.prototype, "resolveSourceOffset", () => undefined);
  assert.throws(
    () =>
      strategy.chunk({
        documentInstanceId: DocumentInstanceId.fromSha256("d".repeat(64)),
        markdownBody: "x",
      }),
    { code: "INVALID_FIXED_WINDOW_SOURCE_BOUNDARY" },
  );
});
