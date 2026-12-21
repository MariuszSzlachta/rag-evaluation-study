import assert from "node:assert/strict";
import { test } from "node:test";
import { Chunk } from "#chunking/domain/entities/chunk/chunk.entity";
import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import { HEADING_AWARE_STRATEGY_VERSION } from "#chunking/domain/strategy/heading-aware-strategy-version.constant";
import { ChunkOrdinal } from "#chunking/domain/value-objects/chunk-ordinal/chunk-ordinal.value-object";
import { FixedWindowChunkProvenance } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.value-object";
import type { FixedWindowStrategyConfiguration } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-strategy-configuration.type";
import { HeadingAwareChunkProvenance } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-chunk-provenance.value-object";
import type { HeadingAwareStrategyConfiguration } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-strategy-configuration.type";
import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { LineSpan } from "#chunking/domain/value-objects/line-span/line-span.value-object";
import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { TokenCount } from "#chunking/domain/value-objects/token-count/token-count.value-object";
import { TokenSpan } from "#chunking/domain/value-objects/token-span/token-span.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";

const DOCUMENT_INSTANCE_ID = DocumentInstanceId.fromSha256("a".repeat(64));
const TOKENIZER_IDENTITY = {
  encoding: "cl100k_base",
  package: "js-tiktoken",
  package_version: "1.0.21",
} as const;
const FIXED_WINDOW_CONFIGURATION: FixedWindowStrategyConfiguration = {
  overlap_tokens: 5,
  strategy_name: CHUNKING_STRATEGY_NAME.FixedWindow,
  strategy_version: FIXED_WINDOW_STRATEGY_VERSION,
  target_tokens: 20,
  tokenizer: TOKENIZER_IDENTITY,
};
const HEADING_AWARE_CONFIGURATION: HeadingAwareStrategyConfiguration = {
  atomic_decision_max_tokens: 40,
  maximum_tokens: 30,
  minimum_tokens: 10,
  overlap_tokens: 0,
  protect_code_blocks: true,
  protect_lists: true,
  protect_ordered_algorithms: true,
  protect_tables: true,
  protected_maximum_tokens: 40,
  section_boundary_levels: [1, 2],
  strategy_name: CHUNKING_STRATEGY_NAME.HeadingAware,
  strategy_version: HEADING_AWARE_STRATEGY_VERSION,
  target_tokens: 20,
  tokenizer: TOKENIZER_IDENTITY,
};
const FIXED_WINDOW_CONTENT = "# Architecture\n\nChunking contract.";
const HEADING_AWARE_CONTENT = "# Decision\n\nUse immutable chunks.";

const createFixedWindowChunk = (tokenCount = 20): Chunk =>
  Chunk.create({
    content: FIXED_WINDOW_CONTENT,
    documentInstanceId: DOCUMENT_INSTANCE_ID,
    headingPath: HeadingPath.create(["Architecture"]),
    lineSpan: LineSpan.create(1, 3),
    ordinal: ChunkOrdinal.create(0),
    provenance: FixedWindowChunkProvenance.create(
      FIXED_WINDOW_CONFIGURATION,
      TokenSpan.create(0, 20),
    ),
    sourceSpan: SourceSpan.create(0, FIXED_WINDOW_CONTENT.length),
    tokenCount: TokenCount.create(tokenCount),
  });

const createHeadingAwareChunk = (): Chunk =>
  Chunk.create({
    content: HEADING_AWARE_CONTENT,
    documentInstanceId: DOCUMENT_INSTANCE_ID,
    headingPath: HeadingPath.create(["Decision"]),
    lineSpan: LineSpan.create(1, 3),
    ordinal: ChunkOrdinal.create(0),
    provenance: HeadingAwareChunkProvenance.create(HEADING_AWARE_CONFIGURATION),
    sourceSpan: SourceSpan.create(0, HEADING_AWARE_CONTENT.length),
    tokenCount: TokenCount.create(8),
  });

const hasDomainErrorCode =
  (expectedCode: string) =>
  (error: unknown): boolean =>
    error instanceof DomainInvariantError && error.code === expectedCode;

test("creates a deterministic immutable fixed-window chunk entity", () => {
  const firstChunk = createFixedWindowChunk();
  const secondChunk = createFixedWindowChunk();
  const data = firstChunk.toData();

  assert.equal(firstChunk.id.toString(), secondChunk.id.toString());
  assert.equal(data.id, firstChunk.id.toString());
  assert.equal(data.provenance.kind, CHUNKING_STRATEGY_NAME.FixedWindow);
  assert.equal("tokenSpan" in data.provenance, true);
  assert.equal(Object.isFrozen(firstChunk), true);
  assert.equal(Object.isFrozen(data), true);
  assert.equal(Object.isFrozen(data.headingPath), true);
  assert.equal(Object.isFrozen(data.provenance.configuration), true);
});

test("models heading-aware provenance without nullable token boundaries", () => {
  const data = createHeadingAwareChunk().toData();

  assert.equal(data.provenance.kind, CHUNKING_STRATEGY_NAME.HeadingAware);
  assert.equal("tokenSpan" in data.provenance, false);
});

test("rejects a fixed-window chunk whose token count differs from its token span", () => {
  assert.throws(
    () => createFixedWindowChunk(19),
    hasDomainErrorCode("FIXED_WINDOW_TOKEN_COUNT_MISMATCH"),
  );
});

test("rejects blank chunk content", () => {
  assert.throws(
    () =>
      Chunk.create({
        content: "   ",
        documentInstanceId: DOCUMENT_INSTANCE_ID,
        headingPath: HeadingPath.create([]),
        lineSpan: LineSpan.create(1, 1),
        ordinal: ChunkOrdinal.create(0),
        provenance: HeadingAwareChunkProvenance.create(HEADING_AWARE_CONFIGURATION),
        sourceSpan: SourceSpan.create(0, 3),
        tokenCount: TokenCount.create(1),
      }),
    hasDomainErrorCode("EMPTY_CHUNK_CONTENT"),
  );
});

test("rejects a source span that does not match the chunk content", () => {
  assert.throws(
    () =>
      Chunk.create({
        content: HEADING_AWARE_CONTENT,
        documentInstanceId: DOCUMENT_INSTANCE_ID,
        headingPath: HeadingPath.create(["Decision"]),
        lineSpan: LineSpan.create(1, 3),
        ordinal: ChunkOrdinal.create(0),
        provenance: HeadingAwareChunkProvenance.create(HEADING_AWARE_CONFIGURATION),
        sourceSpan: SourceSpan.create(0, HEADING_AWARE_CONTENT.length - 1),
        tokenCount: TokenCount.create(8),
      }),
    hasDomainErrorCode("CHUNK_SOURCE_SPAN_LENGTH_MISMATCH"),
  );
});
