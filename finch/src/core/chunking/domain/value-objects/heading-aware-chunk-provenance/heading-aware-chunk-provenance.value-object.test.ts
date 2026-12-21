import assert from "node:assert/strict";
import { test } from "node:test";

import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { HEADING_AWARE_STRATEGY_VERSION } from "#chunking/domain/strategy/heading-aware-strategy-version.constant";
import { HeadingAwareChunkProvenance } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-chunk-provenance.value-object";
import type { HeadingAwareStrategyConfiguration } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-strategy-configuration.type";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const CONFIGURATION: HeadingAwareStrategyConfiguration = {
  atomic_decision_max_tokens: 1_000,
  maximum_tokens: 700,
  minimum_tokens: 300,
  overlap_tokens: 0,
  protect_code_blocks: true,
  protect_lists: true,
  protect_ordered_algorithms: true,
  protect_tables: true,
  protected_maximum_tokens: 1_000,
  section_boundary_levels: [1, 2],
  strategy_name: CHUNKING_STRATEGY_NAME.HeadingAware,
  strategy_version: HEADING_AWARE_STRATEGY_VERSION,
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

test("creates immutable heading-aware provenance without a token span", () => {
  const data = HeadingAwareChunkProvenance.create(CONFIGURATION).toData();

  assert.equal(data.kind, CHUNKING_STRATEGY_NAME.HeadingAware);
  assert.equal(data.version, HEADING_AWARE_STRATEGY_VERSION);
  assert.equal("tokenSpan" in data, false);
  assert.equal(Object.isFrozen(data.configuration), true);
});

test("rejects invalid heading-aware configuration", () => {
  assert.throws(
    () => HeadingAwareChunkProvenance.create({ ...CONFIGURATION, maximum_tokens: 200 }),
    hasDomainErrorCode("INVALID_HEADING_AWARE_LIMITS"),
  );
  assert.throws(
    () =>
      HeadingAwareChunkProvenance.create({
        ...CONFIGURATION,
        atomic_decision_max_tokens: 999,
      }),
    hasDomainErrorCode("INVALID_ATOMIC_DECISION_LIMIT"),
  );
  assert.throws(
    () =>
      HeadingAwareChunkProvenance.create({
        ...CONFIGURATION,
        section_boundary_levels: [1, 1] as unknown as readonly [1, 2],
      }),
    hasDomainErrorCode("INVALID_SECTION_BOUNDARY_LEVELS"),
  );
});
