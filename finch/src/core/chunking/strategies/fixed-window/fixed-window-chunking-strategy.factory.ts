import { HeadingPathResolver } from "#chunking/markdown/heading-path-resolver/heading-path-resolver";
import { MarkdownFenceMatcher } from "#chunking/markdown/markdown-fence-matcher/markdown-fence-matcher";
import { MarkdownHeadingParser } from "#chunking/markdown/markdown-heading-parser/markdown-heading-parser";
import { MarkdownLineScanner } from "#chunking/markdown/markdown-line-scanner/markdown-line-scanner";
import { SourceLineResolver } from "#chunking/markdown/source-line-resolver/source-line-resolver";
import { FixedWindowChunkingStrategy } from "#chunking/strategies/fixed-window/fixed-window-chunking-strategy";
import { FIXED_WINDOW_DEFAULTS } from "#chunking/strategies/fixed-window/fixed-window-defaults.constant";
import { FixedWindowPolicy } from "#chunking/strategies/fixed-window/fixed-window-policy/fixed-window-policy.value-object";
import { Cl100kTokenizerAdapter } from "#chunking/tokenizer/cl100k-tokenizer/cl100k-tokenizer.adapter";

export class FixedWindowChunkingStrategyFactory {
  public create(
    policy = FixedWindowPolicy.create(
      FIXED_WINDOW_DEFAULTS.targetTokens,
      FIXED_WINDOW_DEFAULTS.overlapTokens,
    ),
  ): FixedWindowChunkingStrategy {
    const tokenizer = new Cl100kTokenizerAdapter();
    const headingParser = new MarkdownHeadingParser(
      new MarkdownLineScanner(),
      new MarkdownFenceMatcher(),
    );

    return new FixedWindowChunkingStrategy(
      policy,
      tokenizer,
      headingParser,
      new HeadingPathResolver(),
      new SourceLineResolver(),
    );
  }
}
