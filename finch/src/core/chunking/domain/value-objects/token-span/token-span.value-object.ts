import type { TokenSpanData } from "#chunking/domain/value-objects/token-span/token-span.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class TokenSpan {
  private constructor(
    public readonly startInclusive: number,
    public readonly endExclusive: number,
  ) {
    Object.freeze(this);
  }

  public static create(startInclusive: number, endExclusive: number): TokenSpan {
    const hasSafeIntegerBoundaries =
      Number.isSafeInteger(startInclusive) && Number.isSafeInteger(endExclusive);

    if (!hasSafeIntegerBoundaries || startInclusive < 0) {
      throw new DomainInvariantError(
        "INVALID_TOKEN_SPAN_BOUNDARY",
        "Token span boundaries must be non-negative safe integers.",
      );
    }

    if (endExclusive <= startInclusive) {
      throw new DomainInvariantError(
        "INVALID_TOKEN_SPAN_ORDER",
        "A token span end must be greater than its start.",
      );
    }

    return new TokenSpan(startInclusive, endExclusive);
  }

  public get length(): number {
    return this.endExclusive - this.startInclusive;
  }

  public toData(): TokenSpanData {
    return Object.freeze({
      endExclusive: this.endExclusive,
      startInclusive: this.startInclusive,
    });
  }
}
