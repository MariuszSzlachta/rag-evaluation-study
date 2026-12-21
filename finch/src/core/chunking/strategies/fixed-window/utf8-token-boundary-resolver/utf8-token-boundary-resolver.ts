import type { Tokenizer } from "#chunking/tokenizer/tokenizer.port";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class Utf8TokenBoundaryResolver {
  private readonly sourceOffsetByTokenIndex: Map<number, number>;

  public constructor(
    private readonly markdown: string,
    private readonly tokens: readonly number[],
    private readonly tokenizer: Tokenizer,
  ) {
    this.sourceOffsetByTokenIndex = new Map([
      [0, 0],
      [tokens.length, markdown.length],
    ]);
  }

  public resolveSourceOffset(tokenIndex: number): number | undefined {
    Utf8TokenBoundaryResolver.assertTokenIndex(tokenIndex, this.tokens.length);
    const cachedOffset = this.sourceOffsetByTokenIndex.get(tokenIndex);

    if (cachedOffset !== undefined) {
      return cachedOffset;
    }

    const decodedPrefix = this.tokenizer.decode(this.tokens.slice(0, tokenIndex));

    if (!this.markdown.startsWith(decodedPrefix)) {
      return undefined;
    }

    // This cache is private, deterministic and does not escape the boundary resolver.
    this.sourceOffsetByTokenIndex.set(tokenIndex, decodedPrefix.length);

    return decodedPrefix.length;
  }

  public findSafeTokenIndexAtOrBefore(desiredIndex: number, minimumExclusive: number): number {
    Utf8TokenBoundaryResolver.assertSearchRange(desiredIndex, minimumExclusive, this.tokens.length);

    // Decoding must stop at the first exact UTF-8 prefix; the loop intentionally searches backwards.
    const cursor = { index: desiredIndex };
    while (cursor.index > minimumExclusive) {
      const tokenIndex = cursor.index--;
      if (this.resolveSourceOffset(tokenIndex) !== undefined) {
        return tokenIndex;
      }
    }

    throw new DomainInvariantError(
      "MISSING_SAFE_UTF8_TOKEN_BOUNDARY",
      `No safe UTF-8 token boundary exists after token ${minimumExclusive}.`,
    );
  }

  private static assertTokenIndex(tokenIndex: number, tokenCount: number): void {
    if (!Number.isSafeInteger(tokenIndex) || tokenIndex < 0 || tokenIndex > tokenCount) {
      throw new DomainInvariantError(
        "TOKEN_INDEX_OUT_OF_BOUNDS",
        "Token index must belong to the encoded document.",
      );
    }
  }

  private static assertSearchRange(
    desiredIndex: number,
    minimumExclusive: number,
    tokenCount: number,
  ): void {
    const isValidRange =
      Number.isSafeInteger(minimumExclusive) &&
      minimumExclusive >= 0 &&
      desiredIndex > minimumExclusive &&
      desiredIndex <= tokenCount;

    if (!isValidRange) {
      throw new DomainInvariantError(
        "INVALID_TOKEN_BOUNDARY_SEARCH_RANGE",
        "UTF-8 boundary search range must advance within the encoded document.",
      );
    }
  }
}
