import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

type FenceCharacter = "`" | "~";

export class MarkdownFence {
  private static readonly MINIMUM_MARKDOWN_FENCE_LENGTH = 3;

  private constructor(
    public readonly character: FenceCharacter,
    public readonly minimumLength: number,
  ) {
    Object.freeze(this);
  }

  public static create(character: string, minimumLength: number): MarkdownFence {
    if (character !== "`" && character !== "~") {
      throw new DomainInvariantError(
        "INVALID_MARKDOWN_FENCE_CHARACTER",
        "Markdown fence character must be a backtick or tilde.",
      );
    }

    if (
      !Number.isSafeInteger(minimumLength) ||
      minimumLength < MarkdownFence.MINIMUM_MARKDOWN_FENCE_LENGTH
    ) {
      throw new DomainInvariantError(
        "INVALID_MARKDOWN_FENCE_LENGTH",
        "Markdown fence length must be a safe integer of at least three.",
      );
    }

    return new MarkdownFence(character, minimumLength);
  }
}
