import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { MarkdownLine } from "#chunking/markdown/markdown-line/markdown-line.value-object";
import { MARKDOWN_PATTERN } from "#chunking/markdown/markdown-pattern.constant";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class MarkdownLineScanner {
  public scan(markdown: string, sourceSpan: SourceSpan): readonly MarkdownLine[] {
    MarkdownLineScanner.assertSourceSpanBelongsToMarkdown(markdown, sourceSpan);
    const source = markdown.slice(sourceSpan.startInclusive, sourceSpan.endExclusive);
    const lines = [...source.matchAll(MARKDOWN_PATTERN.line)]
      .filter((match) => match[0].length > 0)
      .map((match) => {
        const text = match[0];
        const startInclusive = sourceSpan.startInclusive + match.index;

        return MarkdownLine.create(
          text,
          SourceSpan.create(startInclusive, startInclusive + text.length),
        );
      });

    return Object.freeze(lines);
  }

  private static assertSourceSpanBelongsToMarkdown(markdown: string, sourceSpan: SourceSpan): void {
    if (sourceSpan.endExclusive > markdown.length) {
      throw new DomainInvariantError(
        "MARKDOWN_SOURCE_SPAN_OUT_OF_BOUNDS",
        "Markdown source span must not exceed the Markdown body length.",
      );
    }
  }
}
