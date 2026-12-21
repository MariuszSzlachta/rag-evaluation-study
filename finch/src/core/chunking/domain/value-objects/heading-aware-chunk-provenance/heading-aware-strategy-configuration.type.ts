import type { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import type { HEADING_AWARE_STRATEGY_VERSION } from "#chunking/domain/strategy/heading-aware-strategy-version.constant";
import type { TokenizerIdentityData } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.data";
import type { JsonObject } from "#shared/serialization/json/json-object.type";

export type HeadingAwareStrategyConfiguration = Readonly<{
  atomic_decision_max_tokens: number;
  maximum_tokens: number;
  minimum_tokens: number;
  overlap_tokens: 0;
  protect_code_blocks: true;
  protect_lists: true;
  protect_ordered_algorithms: true;
  protect_tables: true;
  protected_maximum_tokens: number;
  section_boundary_levels: readonly [1, 2];
  strategy_name: typeof CHUNKING_STRATEGY_NAME.HeadingAware;
  strategy_version: typeof HEADING_AWARE_STRATEGY_VERSION;
  target_tokens: number;
  tokenizer: TokenizerIdentityData;
}> &
  JsonObject;
