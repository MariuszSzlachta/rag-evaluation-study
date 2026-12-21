import type { ChunkProvenance } from "#chunking/domain/provenance/chunk-provenance.type";
import type { ChunkOrdinal } from "#chunking/domain/value-objects/chunk-ordinal/chunk-ordinal.value-object";
import type { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import type { LineSpan } from "#chunking/domain/value-objects/line-span/line-span.value-object";
import type { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import type { TokenCount } from "#chunking/domain/value-objects/token-count/token-count.value-object";
import type { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";

export interface CreateChunkCommand {
  readonly content: string;
  readonly documentInstanceId: DocumentInstanceId;
  readonly headingPath: HeadingPath;
  readonly lineSpan: LineSpan;
  readonly ordinal: ChunkOrdinal;
  readonly provenance: ChunkProvenance;
  readonly sourceSpan: SourceSpan;
  readonly tokenCount: TokenCount;
}
