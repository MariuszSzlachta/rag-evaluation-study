import { MarkdownFence } from "#chunking/markdown/markdown-fence/markdown-fence.value-object";
import type { MarkdownLine } from "#chunking/markdown/markdown-line/markdown-line.value-object";
import { MARKDOWN_PATTERN } from "#chunking/markdown/markdown-pattern.constant";

export class MarkdownFenceMatcher {
  public findOpeningFence(line: MarkdownLine): MarkdownFence | undefined {
    const delimiter = MARKDOWN_PATTERN.fencedCodeOpening.exec(line.contentWithoutLineEnding)?.[1];
    const character = delimiter?.[0];

    return delimiter !== undefined && (character === "`" || character === "~")
      ? MarkdownFence.create(character, delimiter.length)
      : undefined;
  }

  public isClosingFence(fence: MarkdownFence, line: MarkdownLine): boolean {
    const trimmedLine = line.contentWithoutLineEnding.trim();
    const minimumDelimiter = fence.character.repeat(fence.minimumLength);

    return (
      trimmedLine.startsWith(minimumDelimiter) &&
      [...trimmedLine].every((character) => character === fence.character)
    );
  }
}
