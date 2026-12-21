import assert from "node:assert/strict";
import { test } from "node:test";

import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import { FixedWindowChunkProvenance } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.value-object";
import type { FixedWindowStrategyConfiguration } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-strategy-configuration.type";
import { TokenSpan } from "#chunking/domain/value-objects/token-span/token-span.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const CONFIGURATION: FixedWindowStrategyConfiguration = {
  overlap_tokens: 75,
  strategy_name: CHUNKING_STRATEGY_NAME.FixedWindow,
  strategy_version: FIXED_WINDOW_STRATEGY_VERSION,
  target_tokens: 500,
  tokenizer: {
    encoding: "cl100k_base",
    package: "js-tiktoken",
    package_version: "1.0.21",
  },
};

const hasDomainErrorCode =
  (expectedCode: string) =>
  (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === expectedCode;

test("creates immutable fixed-window chunk provenance", () => {
  const data = FixedWindowChunkProvenance.create(CONFIGURATION, TokenSpan.create(75, 575)).toData();

  assert.equal(data.kind, CHUNKING_STRATEGY_NAME.FixedWindow);
  assert.equal(data.version, FIXED_WINDOW_STRATEGY_VERSION);
  assert.deepEqual(data.tokenSpan, { startInclusive: 75, endExclusive: 575 });
  assert.equal(Object.isFrozen(data.configuration), true);
  assert.equal(Object.isFrozen(data.tokenSpan), true);
});

test("rejects invalid fixed-window configuration", () => {
  assert.throws(
    () =>
      FixedWindowChunkProvenance.create(
        { ...CONFIGURATION, target_tokens: 0 },
        TokenSpan.create(0, 500),
      ),
    hasDomainErrorCode("INVALID_FIXED_WINDOW_TARGET"),
  );
  assert.throws(
    () =>
      FixedWindowChunkProvenance.create(
        { ...CONFIGURATION, overlap_tokens: CONFIGURATION.target_tokens },
        TokenSpan.create(0, 500),
      ),
    hasDomainErrorCode("INVALID_FIXED_WINDOW_OVERLAP"),
  );
});
