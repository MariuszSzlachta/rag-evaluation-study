import type { FixedWindowChunkProvenanceData } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.data";
import type { HeadingAwareChunkProvenanceData } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-chunk-provenance.data";

export type ChunkProvenanceData = FixedWindowChunkProvenanceData | HeadingAwareChunkProvenanceData;
