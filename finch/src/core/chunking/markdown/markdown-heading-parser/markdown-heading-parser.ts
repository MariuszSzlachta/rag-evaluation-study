import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import type { MarkdownFence } from "#chunking/markdown/markdown-fence/markdown-fence.value-object";
import type { MarkdownFenceMatcher } from "#chunking/markdown/markdown-fence-matcher/markdown-fence-matcher";
import { MarkdownHeading } from "#chunking/markdown/markdown-heading/markdown-heading.value-object";
import type { MarkdownLine } from "#chunking/markdown/markdown-line/markdown-line.value-object";
import type { MarkdownLineScanner } from "#chunking/markdown/markdown-line-scanner/markdown-line-scanner";
import { MARKDOWN_PATTERN } from "#chunking/markdown/markdown-pattern.constant";

type OutsideFenceState = Readonly<{
  headings: readonly MarkdownHeading[];
  kind: "outside-fence";
  pathByLevel: readonly (string | undefined)[];
}>;

type InsideFenceState = Readonly<{
  fence: MarkdownFence;
  headings: readonly MarkdownHeading[];
  kind: "inside-fence";
  pathByLevel: readonly (string | undefined)[];
}>;

type HeadingParserState = InsideFenceState | OutsideFenceState;

type ParsedHeading = Readonly<{
  heading: MarkdownHeading;
  pathByLevel: readonly (string | undefined)[];
}>;

export class MarkdownHeadingParser {
  public constructor(
    private readonly lineScanner: MarkdownLineScanner,
    private readonly fenceMatcher: MarkdownFenceMatcher,
  ) {}

  public parse(markdown: string): readonly MarkdownHeading[] {
    if (markdown.length === 0) {
      return Object.freeze([]);
    }

    const initialState: HeadingParserState = Object.freeze({
      headings: Object.freeze([]),
      kind: "outside-fence",
      pathByLevel: Object.freeze([]),
    });
    const lines = this.lineScanner.scan(markdown, SourceSpan.create(0, markdown.length));
    const finalState = lines.reduce<HeadingParserState>(
      (state, line) => this.transition(state, line),
      initialState,
    );

    return Object.freeze([...finalState.headings]);
  }

  private transition(state: HeadingParserState, line: MarkdownLine): HeadingParserState {
    return state.kind === "inside-fence"
      ? this.transitionInsideFence(state, line)
      : this.transitionOutsideFence(state, line);
  }

  private transitionInsideFence(state: InsideFenceState, line: MarkdownLine): HeadingParserState {
    return this.fenceMatcher.isClosingFence(state.fence, line)
      ? Object.freeze({
          headings: state.headings,
          kind: "outside-fence",
          pathByLevel: state.pathByLevel,
        })
      : state;
  }

  private transitionOutsideFence(state: OutsideFenceState, line: MarkdownLine): HeadingParserState {
    const openingFence = this.fenceMatcher.findOpeningFence(line);

    if (openingFence !== undefined) {
      return Object.freeze({
        fence: openingFence,
        headings: state.headings,
        kind: "inside-fence",
        pathByLevel: state.pathByLevel,
      });
    }

    const parsedHeading = this.findHeading(line, state.pathByLevel);

    if (parsedHeading === undefined) {
      return state;
    }

    return Object.freeze({
      headings: Object.freeze([...state.headings, parsedHeading.heading]),
      kind: "outside-fence",
      pathByLevel: parsedHeading.pathByLevel,
    });
  }

  private findHeading(
    line: MarkdownLine,
    currentPathByLevel: readonly (string | undefined)[],
  ): ParsedHeading | undefined {
    const match = MARKDOWN_PATTERN.atxHeading.exec(line.contentWithoutLineEnding);
    const marker = match?.groups?.marker;
    const title = match?.groups?.title;

    if (marker === undefined || title === undefined) {
      return undefined;
    }

    const level = marker.length;
    const pathByLevel = Object.freeze([
      ...currentPathByLevel.slice(0, level - 1),
      ...Array<string | undefined>(Math.max(0, level - currentPathByLevel.length - 1)),
      title,
    ]);
    const path = HeadingPath.create(
      pathByLevel.filter((segment): segment is string => segment !== undefined),
    );

    return Object.freeze({
      heading: MarkdownHeading.create(level, line.sourceSpan.startInclusive, path),
      pathByLevel,
    });
  }
}
