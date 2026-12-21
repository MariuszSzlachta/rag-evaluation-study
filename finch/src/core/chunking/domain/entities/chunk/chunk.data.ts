import type { ChunkProvenanceData } from "#chunking/domain/provenance/chunk-provenance-data.type";
import type { LineSpanData } from "#chunking/domain/value-objects/line-span/line-span.data";
import type { SourceSpanData } from "#chunking/domain/value-objects/source-span/source-span.data";

export interface ChunkData {
  readonly content: string;
  readonly contentChecksum: string;
  readonly documentInstanceId: string;
  readonly headingPath: readonly string[];
  readonly id: string;
  readonly lineSpan: LineSpanData;
  readonly ordinal: number;
  readonly provenance: ChunkProvenanceData;
  readonly sourceSpan: SourceSpanData;
  readonly strategyConfigurationChecksum: string;
  readonly tokenCount: number;
}
