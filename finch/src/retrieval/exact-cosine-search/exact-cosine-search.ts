import type { EvidenceChunk } from "../evidence-chunk.js";
import { retrievalDepth } from "../retrieval-depth.js";
import type { RankedChunk } from "./ranked-chunk.js";

type Vector = readonly number[];
const rankByScoreThenId = (a: RankedChunk, b: RankedChunk): number =>
  b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const dotProduct = (left: Vector, right: Vector): number =>
  left.reduce((sum, value, i) => sum + value * (right[i] ?? 0), 0);
const normalize = (vector: Vector, size: number) => {
  const norm = Math.hypot(...vector);
  if (!size || vector.length !== size || !Number.isFinite(norm) || norm === 0)
    throw new Error("Invalid vector");
  return Object.freeze(vector.map((x) => x / norm));
};

export class ExactCosineSearch {
  private readonly items;
  private readonly size: number;

  constructor(chunks: readonly EvidenceChunk[], vectors: readonly Vector[]) {
    if (chunks.length < retrievalDepth || chunks.length !== vectors.length)
      throw new Error("Index cardinality mismatch");
    this.size = vectors[0]?.length ?? 0;
    this.items = Object.freeze(
      chunks.map((chunk, i) =>
        Object.freeze({
          chunk: Object.freeze({ ...chunk }),
          vector: normalize(vectors[i] ?? [], this.size),
        }),
      ),
    );
  }

  public topThree(query: Vector): readonly RankedChunk[] {
    const normalizedQuery = normalize(query, this.size);
    const ranked = this.items.map(({ chunk, vector }) =>
      Object.freeze({
        ...chunk,
        score: dotProduct(vector, normalizedQuery),
      }),
    );
    return Object.freeze(ranked.toSorted(rankByScoreThenId).slice(0, retrievalDepth));
  }
}
