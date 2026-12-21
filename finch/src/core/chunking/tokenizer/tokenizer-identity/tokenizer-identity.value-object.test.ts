import assert from "node:assert/strict";
import { test } from "node:test";

import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const TOKENIZER_IDENTITY_DATA = {
  encoding: "cl100k_base",
  package: "js-tiktoken",
  package_version: "1.0.21",
} as const;

test("creates an immutable tokenizer identity from serialized data", () => {
  const identity = TokenizerIdentity.fromData(TOKENIZER_IDENTITY_DATA);

  assert.deepEqual(identity.toData(), TOKENIZER_IDENTITY_DATA);
  assert.equal(identity.packageName, TOKENIZER_IDENTITY_DATA.package);
  assert.equal(identity.packageVersion, TOKENIZER_IDENTITY_DATA.package_version);
  assert.equal(Object.isFrozen(identity), true);
  assert.equal(Object.isFrozen(identity.toData()), true);
});

test("rejects blank and NUL-containing tokenizer identity components", () => {
  const hasInvalidTokenizerIdentityCode = (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === "INVALID_TOKENIZER_IDENTITY";

  assert.throws(
    () => TokenizerIdentity.fromData({ ...TOKENIZER_IDENTITY_DATA, encoding: "" }),
    hasInvalidTokenizerIdentityCode,
  );
  assert.throws(
    () => TokenizerIdentity.fromData({ ...TOKENIZER_IDENTITY_DATA, package: "js\0tiktoken" }),
    hasInvalidTokenizerIdentityCode,
  );
});
