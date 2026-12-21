import type { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import type { HEADING_AWARE_STRATEGY_VERSION } from "#chunking/domain/strategy/heading-aware-strategy-version.constant";
import type { HeadingAwareStrategyConfiguration } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-strategy-configuration.type";

export interface HeadingAwareChunkProvenanceData {
  readonly configuration: HeadingAwareStrategyConfiguration;
  readonly kind: typeof CHUNKING_STRATEGY_NAME.HeadingAware;
  readonly version: typeof HEADING_AWARE_STRATEGY_VERSION;
}
