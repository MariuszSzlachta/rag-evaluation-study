import type { SourceSpanData } from "#chunking/domain/value-objects/source-span/source-span.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class SourceSpan {
  private constructor(
    public readonly startInclusive: number,
    public readonly endExclusive: number,
  ) {
    Object.freeze(this);
  }

  public static create(startInclusive: number, endExclusive: number): SourceSpan {
    const hasSafeIntegerBoundaries =
      Number.isSafeInteger(startInclusive) && Number.isSafeInteger(endExclusive);

    if (!hasSafeIntegerBoundaries || startInclusive < 0) {
      throw new DomainInvariantError(
        "INVALID_SOURCE_SPAN_BOUNDARY",
        "Source span boundaries must be non-negative safe integers.",
      );
    }

    if (endExclusive <= startInclusive) {
      throw new DomainInvariantError(
        "INVALID_SOURCE_SPAN_ORDER",
        "A source span end must be greater than its start.",
      );
    }

    return new SourceSpan(startInclusive, endExclusive);
  }

  public get length(): number {
    return this.endExclusive - this.startInclusive;
  }

  public toData(): SourceSpanData {
    return Object.freeze({
      endExclusive: this.endExclusive,
      startInclusive: this.startInclusive,
    });
  }
}
