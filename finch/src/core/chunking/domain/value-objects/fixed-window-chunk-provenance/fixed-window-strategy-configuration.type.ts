import type { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import type { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import type { TokenizerIdentityData } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.data";
import type { JsonObject } from "#shared/serialization/json/json-object.type";

export type FixedWindowStrategyConfiguration = Readonly<{
  overlap_tokens: number;
  strategy_name: typeof CHUNKING_STRATEGY_NAME.FixedWindow;
  strategy_version: typeof FIXED_WINDOW_STRATEGY_VERSION;
  target_tokens: number;
  tokenizer: TokenizerIdentityData;
}> &
  JsonObject;
