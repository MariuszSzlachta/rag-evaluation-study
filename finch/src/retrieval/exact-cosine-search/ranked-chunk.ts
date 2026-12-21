import type { EvidenceChunk } from "../evidence-chunk.js";

export interface RankedChunk extends EvidenceChunk {
  readonly score: number;
}
