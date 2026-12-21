import assert from "node:assert/strict";
import { test } from "node:test";

import { Cl100kTokenizerAdapter } from "#chunking/tokenizer/cl100k-tokenizer/cl100k-tokenizer.adapter";

const UNICODE_CONTENT = "Zażółć gęślą jaźń 🧠";

test("encodes and decodes Unicode content deterministically", () => {
  const tokenizer = new Cl100kTokenizerAdapter();
  const firstEncoding = tokenizer.encode(UNICODE_CONTENT);
  const secondEncoding = tokenizer.encode(UNICODE_CONTENT);

  assert.deepEqual(secondEncoding, firstEncoding);
  assert.equal(tokenizer.decode(firstEncoding), UNICODE_CONTENT);
  assert.equal(tokenizer.count(UNICODE_CONTENT), firstEncoding.length);
  assert.equal(Object.isFrozen(firstEncoding), true);
});

test("exposes the exact versioned tokenizer identity", () => {
  const tokenizer = new Cl100kTokenizerAdapter();

  assert.deepEqual(tokenizer.identity.toData(), {
    encoding: "cl100k_base",
    package: "js-tiktoken",
    package_version: "1.0.21",
  });
});
