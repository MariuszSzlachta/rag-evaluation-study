import type { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import type { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import type { FixedWindowStrategyConfiguration } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-strategy-configuration.type";
import type { TokenSpanData } from "#chunking/domain/value-objects/token-span/token-span.data";

export interface FixedWindowChunkProvenanceData {
  readonly configuration: FixedWindowStrategyConfiguration;
  readonly kind: typeof CHUNKING_STRATEGY_NAME.FixedWindow;
  readonly tokenSpan: TokenSpanData;
  readonly version: typeof FIXED_WINDOW_STRATEGY_VERSION;
}
