import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import type { MarkdownHeading } from "#chunking/markdown/markdown-heading/markdown-heading.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class HeadingPathResolver {
  public resolve(headings: readonly MarkdownHeading[], sourceOffset: number): HeadingPath {
    if (!Number.isSafeInteger(sourceOffset) || sourceOffset < 0) {
      throw new DomainInvariantError(
        "INVALID_HEADING_PATH_SOURCE_OFFSET",
        "Heading path source offset must be a non-negative safe integer.",
      );
    }

    return (
      headings.findLast((heading) => heading.sourceOffset <= sourceOffset)?.path ??
      HeadingPath.create([])
    );
  }
}
