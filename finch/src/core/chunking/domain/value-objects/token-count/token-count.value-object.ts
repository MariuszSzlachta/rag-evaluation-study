import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class TokenCount {
  private constructor(public readonly value: number) {
    Object.freeze(this);
  }

  public static create(value: number): TokenCount {
    if (!Number.isSafeInteger(value) || value <= 0) {
      throw new DomainInvariantError(
        "INVALID_TOKEN_COUNT",
        "A token count must be a positive safe integer.",
      );
    }

    return new TokenCount(value);
  }
}
