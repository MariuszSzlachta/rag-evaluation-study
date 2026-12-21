import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class ChunkOrdinal {
  private constructor(public readonly value: number) {
    Object.freeze(this);
  }

  public static create(value: number): ChunkOrdinal {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new DomainInvariantError(
        "INVALID_CHUNK_ORDINAL",
        "A chunk ordinal must be a non-negative safe integer.",
      );
    }

    return new ChunkOrdinal(value);
  }
}
