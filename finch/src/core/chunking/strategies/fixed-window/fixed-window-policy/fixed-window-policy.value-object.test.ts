import assert from "node:assert/strict";
import { test } from "node:test";

import { FixedWindowPolicy } from "#chunking/strategies/fixed-window/fixed-window-policy/fixed-window-policy.value-object";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const identity = TokenizerIdentity.create({
  encoding: "cl100k_base",
  packageName: "js-tiktoken",
  packageVersion: "1.0.21",
});

test("creates an immutable fixed-window policy and serialized configuration", () => {
  const policy = FixedWindowPolicy.create(500, 75);

  assert.equal(policy.targetTokens, 500);
  assert.equal(policy.overlapTokens, 75);
  assert.equal(policy.toConfiguration(identity).target_tokens, 500);
  assert.equal(Object.isFrozen(policy), true);
});

test("rejects invalid fixed-window policy values", () => {
  const hasCode =
    (code: string) =>
    (error: unknown): boolean =>
      error instanceof DomainInvariantError && error.code === code;

  assert.throws(() => FixedWindowPolicy.create(0, 0), hasCode("INVALID_FIXED_WINDOW_TARGET"));
  assert.throws(() => FixedWindowPolicy.create(10, 10), hasCode("INVALID_FIXED_WINDOW_OVERLAP"));
});
