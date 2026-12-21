import type { LineSpanData } from "#chunking/domain/value-objects/line-span/line-span.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class LineSpan {
  private constructor(
    public readonly startInclusive: number,
    public readonly endInclusive: number,
  ) {
    Object.freeze(this);
  }

  public static create(startInclusive: number, endInclusive: number): LineSpan {
    const hasSafeIntegerBoundaries =
      Number.isSafeInteger(startInclusive) && Number.isSafeInteger(endInclusive);

    if (!hasSafeIntegerBoundaries || startInclusive < 1) {
      throw new DomainInvariantError(
        "INVALID_LINE_SPAN_BOUNDARY",
        "Line span boundaries must be positive safe integers.",
      );
    }

    if (endInclusive < startInclusive) {
      throw new DomainInvariantError(
        "INVALID_LINE_SPAN_ORDER",
        "A line span end must not precede its start.",
      );
    }

    return new LineSpan(startInclusive, endInclusive);
  }

  public toData(): LineSpanData {
    return Object.freeze({
      endInclusive: this.endInclusive,
      startInclusive: this.startInclusive,
    });
  }
}
