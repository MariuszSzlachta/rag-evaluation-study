import assert from "node:assert/strict";
import { test } from "node:test";

import { Utf8TokenBoundaryResolver } from "#chunking/strategies/fixed-window/utf8-token-boundary-resolver/utf8-token-boundary-resolver";
import { Cl100kTokenizerAdapter } from "#chunking/tokenizer/cl100k-tokenizer/cl100k-tokenizer.adapter";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

test("resolves exact UTF-8 source offsets and caches deterministic boundaries", () => {
  const markdown = "Zażółć 🧠";
  const tokenizer = new Cl100kTokenizerAdapter();
  const tokens = tokenizer.encode(markdown);
  const resolver = new Utf8TokenBoundaryResolver(markdown, tokens, tokenizer);
  const safeTokenIndex = resolver.findSafeTokenIndexAtOrBefore(tokens.length, 0);

  assert.equal(safeTokenIndex, tokens.length);
  assert.equal(resolver.resolveSourceOffset(safeTokenIndex), markdown.length);
  assert.equal(resolver.resolveSourceOffset(safeTokenIndex), markdown.length);
});

test("rejects token indexes and search ranges outside the encoded document", () => {
  const tokenizer = new Cl100kTokenizerAdapter();
  const tokens = tokenizer.encode("Text");
  const resolver = new Utf8TokenBoundaryResolver("Text", tokens, tokenizer);
  const hasCode =
    (code: string) =>
    (error: unknown): boolean =>
      error instanceof DomainInvariantError && error.code === code;

  assert.throws(
    () => resolver.resolveSourceOffset(tokens.length + 1),
    hasCode("TOKEN_INDEX_OUT_OF_BOUNDS"),
  );
  assert.throws(
    () => resolver.findSafeTokenIndexAtOrBefore(0, 0),
    hasCode("INVALID_TOKEN_BOUNDARY_SEARCH_RANGE"),
  );
});

test("reports the absence of an exact UTF-8 token boundary", () => {
  const identity = TokenizerIdentity.create({
    encoding: "test",
    packageName: "test-tokenizer",
    packageVersion: "1",
  });
  const tokenizer = {
    count: () => 2,
    decode: () => "not a prefix",
    encode: () => Object.freeze([1, 2]),
    identity,
  };
  const resolver = new Utf8TokenBoundaryResolver("Text", [1, 2], tokenizer);

  assert.equal(resolver.resolveSourceOffset(1), undefined);
  assert.throws(
    () => resolver.findSafeTokenIndexAtOrBefore(1, 0),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "MISSING_SAFE_UTF8_TOKEN_BOUNDARY",
  );
});
