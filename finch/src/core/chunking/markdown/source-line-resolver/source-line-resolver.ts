import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class SourceLineResolver {
  private static readonly LINE_SEPARATOR = "\n";

  public resolve(markdown: string, sourceOffset: number): number {
    if (!Number.isSafeInteger(sourceOffset) || sourceOffset < 0 || sourceOffset > markdown.length) {
      throw new DomainInvariantError(
        "SOURCE_OFFSET_OUT_OF_BOUNDS",
        "Source offset must belong to the Markdown body.",
      );
    }

    return markdown.slice(0, sourceOffset).split(SourceLineResolver.LINE_SEPARATOR).length;
  }
}
