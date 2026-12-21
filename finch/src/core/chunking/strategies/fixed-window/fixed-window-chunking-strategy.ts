import { Chunk } from "#chunking/domain/entities/chunk/chunk.entity";
import { ChunkOrdinal } from "#chunking/domain/value-objects/chunk-ordinal/chunk-ordinal.value-object";
import { FixedWindowChunkProvenance } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.value-object";
import { LineSpan } from "#chunking/domain/value-objects/line-span/line-span.value-object";
import { SourceSpan } from "#chunking/domain/value-objects/source-span/source-span.value-object";
import { TokenCount } from "#chunking/domain/value-objects/token-count/token-count.value-object";
import { TokenSpan } from "#chunking/domain/value-objects/token-span/token-span.value-object";
import type { HeadingPathResolver } from "#chunking/markdown/heading-path-resolver/heading-path-resolver";
import type { MarkdownHeadingParser } from "#chunking/markdown/markdown-heading-parser/markdown-heading-parser";
import { MARKDOWN_PATTERN } from "#chunking/markdown/markdown-pattern.constant";
import type { SourceLineResolver } from "#chunking/markdown/source-line-resolver/source-line-resolver";
import type { ChunkDocumentCommand } from "#chunking/strategies/chunk-document.command";
import type { ChunkingStrategy } from "#chunking/strategies/chunking-strategy.port";
import type { FixedWindowPolicy } from "#chunking/strategies/fixed-window/fixed-window-policy/fixed-window-policy.value-object";
import { Utf8TokenBoundaryResolver } from "#chunking/strategies/fixed-window/utf8-token-boundary-resolver/utf8-token-boundary-resolver";
import type { Tokenizer } from "#chunking/tokenizer/tokenizer.port";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class FixedWindowChunkingStrategy implements ChunkingStrategy {
  public constructor(
    private readonly policy: FixedWindowPolicy,
    private readonly tokenizer: Tokenizer,
    private readonly headingParser: MarkdownHeadingParser,
    private readonly headingPathResolver: HeadingPathResolver,
    private readonly sourceLineResolver: SourceLineResolver,
  ) {}

  public chunk(command: ChunkDocumentCommand): readonly Chunk[] {
    if (command.markdownBody.trim().length === 0) {
      return Object.freeze([]);
    }

    const tokens = this.tokenizer.encode(command.markdownBody);
    const headings = this.headingParser.parse(command.markdownBody);
    const boundaryResolver = new Utf8TokenBoundaryResolver(
      command.markdownBody,
      tokens,
      this.tokenizer,
    );
    const configuration = this.policy.toConfiguration(this.tokenizer.identity);
    const chunks: Chunk[] = [];
    const cursor = { tokenStart: 0 };

    // Each next window depends on the previous UTF-8-safe boundary and configured overlap.
    while (cursor.tokenStart < tokens.length) {
      const { tokenStart } = cursor;
      const desiredEnd = Math.min(tokenStart + this.policy.targetTokens, tokens.length);
      const tokenEnd =
        desiredEnd === tokens.length
          ? tokens.length
          : boundaryResolver.findSafeTokenIndexAtOrBefore(desiredEnd, tokenStart);
      const sourceStart = this.requireSourceOffset(boundaryResolver, tokenStart);
      const sourceEnd = this.requireSourceOffset(boundaryResolver, tokenEnd);
      const sourceSpan = SourceSpan.create(sourceStart, sourceEnd);
      const content = command.markdownBody.slice(sourceStart, sourceEnd);
      const firstContentOffset = sourceStart + this.findFirstContentOffset(content);
      const tokenSpan = TokenSpan.create(tokenStart, tokenEnd);
      const chunk = Chunk.create({
        content,
        documentInstanceId: command.documentInstanceId,
        headingPath: this.headingPathResolver.resolve(headings, firstContentOffset),
        lineSpan: LineSpan.create(
          this.sourceLineResolver.resolve(command.markdownBody, sourceStart),
          this.sourceLineResolver.resolve(command.markdownBody, sourceEnd - 1),
        ),
        ordinal: ChunkOrdinal.create(chunks.length),
        provenance: FixedWindowChunkProvenance.create(configuration, tokenSpan),
        sourceSpan,
        tokenCount: TokenCount.create(tokenSpan.length),
      });

      chunks.push(chunk);
      cursor.tokenStart = this.findNextTokenStart(
        boundaryResolver,
        tokenStart,
        tokenEnd,
        tokens.length,
      );
    }

    return Object.freeze(chunks);
  }

  private findNextTokenStart(
    boundaryResolver: Utf8TokenBoundaryResolver,
    tokenStart: number,
    tokenEnd: number,
    tokenCount: number,
  ): number {
    if (tokenEnd === tokenCount) {
      return tokenCount;
    }

    const desiredStart = Math.max(tokenStart + 1, tokenEnd - this.policy.overlapTokens);

    return boundaryResolver.findSafeTokenIndexAtOrBefore(desiredStart, tokenStart);
  }

  private findFirstContentOffset(content: string): number {
    const relativeOffset = content.search(MARKDOWN_PATTERN.nonWhitespace);

    if (relativeOffset === -1) {
      throw new DomainInvariantError(
        "EMPTY_FIXED_WINDOW_CONTENT",
        "Fixed-window strategy produced a chunk without non-whitespace content.",
      );
    }

    return relativeOffset;
  }

  private requireSourceOffset(
    boundaryResolver: Utf8TokenBoundaryResolver,
    tokenIndex: number,
  ): number {
    const sourceOffset = boundaryResolver.resolveSourceOffset(tokenIndex);

    if (sourceOffset === undefined) {
      throw new DomainInvariantError(
        "INVALID_FIXED_WINDOW_SOURCE_BOUNDARY",
        "Fixed-window tokenizer produced an invalid source boundary.",
      );
    }

    return sourceOffset;
  }
}
