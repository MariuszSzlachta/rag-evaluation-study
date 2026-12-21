import type { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { MARKDOWN_PATTERN } from "#chunking/markdown/markdown-pattern.constant";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class MarkdownLine {
  private constructor(
    public readonly text: string,
    public readonly sourceSpan: SourceSpan,
  ) {
    Object.freeze(this);
  }

  public static create(text: string, sourceSpan: SourceSpan): MarkdownLine {
    if (text.length !== sourceSpan.length) {
      throw new DomainInvariantError(
        "MARKDOWN_LINE_SOURCE_SPAN_MISMATCH",
        "Markdown line source span length must equal its text length.",
      );
    }

    return new MarkdownLine(text, sourceSpan);
  }

  public get contentWithoutLineEnding(): string {
    return this.text.replace(MARKDOWN_PATTERN.lineEnding, "");
  }

  public get isBlank(): boolean {
    return this.text.trim().length === 0;
  }
}
