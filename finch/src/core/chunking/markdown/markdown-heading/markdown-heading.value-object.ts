import type { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class MarkdownHeading {
  private static readonly MINIMUM_ATX_HEADING_LEVEL = 1;
  private static readonly MAXIMUM_ATX_HEADING_LEVEL = 6;

  private constructor(
    public readonly level: number,
    public readonly sourceOffset: number,
    public readonly path: HeadingPath,
  ) {
    Object.freeze(this);
  }

  public static create(level: number, sourceOffset: number, path: HeadingPath): MarkdownHeading {
    if (
      !Number.isSafeInteger(level) ||
      level < MarkdownHeading.MINIMUM_ATX_HEADING_LEVEL ||
      level > MarkdownHeading.MAXIMUM_ATX_HEADING_LEVEL
    ) {
      throw new DomainInvariantError(
        "INVALID_MARKDOWN_HEADING_LEVEL",
        "Markdown heading level must be a safe integer from one through six.",
      );
    }

    if (!Number.isSafeInteger(sourceOffset) || sourceOffset < 0) {
      throw new DomainInvariantError(
        "INVALID_MARKDOWN_HEADING_OFFSET",
        "Markdown heading source offset must be a non-negative safe integer.",
      );
    }

    return new MarkdownHeading(level, sourceOffset, path);
  }
}
