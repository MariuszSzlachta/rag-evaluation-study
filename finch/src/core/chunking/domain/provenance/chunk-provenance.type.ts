import type { FixedWindowChunkProvenance } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.value-object";
import type { HeadingAwareChunkProvenance } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-chunk-provenance.value-object";

export type ChunkProvenance = FixedWindowChunkProvenance | HeadingAwareChunkProvenance;
