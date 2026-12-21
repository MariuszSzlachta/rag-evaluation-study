import type { ChunkData } from "#chunking/domain/entities/chunk/chunk.data";
import type { CreateChunkCommand } from "#chunking/domain/entities/chunk/create-chunk.command";
import type { ChunkProvenance } from "#chunking/domain/provenance/chunk-provenance.type";
import type { ChunkProvenanceData } from "#chunking/domain/provenance/chunk-provenance-data.type";
import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { ChunkId } from "#chunking/domain/value-objects/chunk-id/chunk-id.value-object";
import { CHUNK_ID_SCHEMA_VERSION } from "#chunking/domain/value-objects/chunk-id/chunk-id-schema-version.constant";
import type { FixedWindowChunkProvenance } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { Sha256Checksum } from "#shared/hashing/sha256-checksum/sha256-checksum.value-object";
import { serializeJsonDeterministically } from "#shared/serialization/deterministic-json/deterministic-json";

export class Chunk {
  private static readonly IDENTIFIER_COMPONENT_SEPARATOR = "\0";

  private constructor(
    private readonly chunkId: ChunkId,
    private readonly data: ChunkData,
  ) {
    Object.freeze(this);
  }

  public static create(command: CreateChunkCommand): Chunk {
    Chunk.assertContentIsNotBlank(command.content);
    Chunk.assertSourceSpanMatchesContent(command);
    Chunk.assertProvenanceInvariants(command.provenance, command.tokenCount.value);

    const provenance = command.provenance.toData();
    const contentChecksum = Sha256Checksum.calculate(command.content);
    const strategyConfigurationChecksum = Sha256Checksum.calculate(
      serializeJsonDeterministically(provenance.configuration),
    );
    const chunkId = Chunk.createIdentifier(
      command,
      contentChecksum,
      strategyConfigurationChecksum,
      provenance,
    );
    const data = Chunk.createData(
      command,
      chunkId,
      contentChecksum,
      strategyConfigurationChecksum,
      provenance,
    );

    return new Chunk(chunkId, data);
  }

  public get id(): ChunkId {
    return this.chunkId;
  }

  public toData(): ChunkData {
    return this.data;
  }

  private static assertContentIsNotBlank(content: string): void {
    if (content.trim().length === 0) {
      throw new DomainInvariantError("EMPTY_CHUNK_CONTENT", "Chunk content must not be blank.");
    }
  }

  private static assertSourceSpanMatchesContent(command: CreateChunkCommand): void {
    if (command.sourceSpan.length !== command.content.length) {
      throw new DomainInvariantError(
        "CHUNK_SOURCE_SPAN_LENGTH_MISMATCH",
        "Chunk source span length must equal its content length.",
      );
    }
  }

  private static assertProvenanceInvariants(provenance: ChunkProvenance, tokenCount: number): void {
    if (provenance.kind === CHUNKING_STRATEGY_NAME.FixedWindow) {
      Chunk.assertFixedWindowTokenCount(provenance, tokenCount);
    }
  }

  private static assertFixedWindowTokenCount(
    provenance: FixedWindowChunkProvenance,
    tokenCount: number,
  ): void {
    if (provenance.tokenSpan.length !== tokenCount) {
      throw new DomainInvariantError(
        "FIXED_WINDOW_TOKEN_COUNT_MISMATCH",
        "A fixed-window chunk token count must equal the length of its token span.",
      );
    }
  }

  private static createIdentifier(
    command: CreateChunkCommand,
    contentChecksum: Sha256Checksum,
    strategyConfigurationChecksum: Sha256Checksum,
    provenance: ChunkProvenanceData,
  ): ChunkId {
    const components = [
      CHUNK_ID_SCHEMA_VERSION,
      command.documentInstanceId.toString(),
      provenance.kind,
      provenance.version,
      strategyConfigurationChecksum.value,
      String(command.ordinal.value),
      serializeJsonDeterministically(command.headingPath.toArray()),
      String(command.lineSpan.startInclusive),
      String(command.lineSpan.endInclusive),
      ...Chunk.createTokenSpanHashComponents(provenance),
      contentChecksum.value,
    ];

    return ChunkId.fromSha256(
      Sha256Checksum.calculate(components.join(Chunk.IDENTIFIER_COMPONENT_SEPARATOR)).value,
    );
  }

  private static createTokenSpanHashComponents(
    provenance: ChunkProvenanceData,
  ): readonly [string, string] {
    return provenance.kind === CHUNKING_STRATEGY_NAME.FixedWindow
      ? [String(provenance.tokenSpan.startInclusive), String(provenance.tokenSpan.endExclusive)]
      : ["null", "null"];
  }

  private static createData(
    command: CreateChunkCommand,
    chunkId: ChunkId,
    contentChecksum: Sha256Checksum,
    strategyConfigurationChecksum: Sha256Checksum,
    provenance: ChunkProvenanceData,
  ): ChunkData {
    return Object.freeze({
      content: command.content,
      contentChecksum: contentChecksum.value,
      documentInstanceId: command.documentInstanceId.toString(),
      headingPath: command.headingPath.toArray(),
      id: chunkId.toString(),
      lineSpan: command.lineSpan.toData(),
      ordinal: command.ordinal.value,
      provenance,
      sourceSpan: command.sourceSpan.toData(),
      strategyConfigurationChecksum: strategyConfigurationChecksum.value,
      tokenCount: command.tokenCount.value,
    });
  }
}
