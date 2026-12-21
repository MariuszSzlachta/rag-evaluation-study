import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import type { FixedWindowStrategyConfiguration } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-strategy-configuration.type";
import type { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class FixedWindowPolicy {
  private constructor(
    public readonly targetTokens: number,
    public readonly overlapTokens: number,
  ) {
    Object.freeze(this);
  }

  public static create(targetTokens: number, overlapTokens: number): FixedWindowPolicy {
    if (!Number.isSafeInteger(targetTokens) || targetTokens <= 0) {
      throw new DomainInvariantError(
        "INVALID_FIXED_WINDOW_TARGET",
        "Fixed-window target token count must be a positive safe integer.",
      );
    }

    if (
      !Number.isSafeInteger(overlapTokens) ||
      overlapTokens < 0 ||
      overlapTokens >= targetTokens
    ) {
      throw new DomainInvariantError(
        "INVALID_FIXED_WINDOW_OVERLAP",
        "Fixed-window overlap must be non-negative and smaller than the target token count.",
      );
    }

    return new FixedWindowPolicy(targetTokens, overlapTokens);
  }

  public toConfiguration(identity: TokenizerIdentity): FixedWindowStrategyConfiguration {
    return Object.freeze({
      overlap_tokens: this.overlapTokens,
      strategy_name: CHUNKING_STRATEGY_NAME.FixedWindow,
      strategy_version: FIXED_WINDOW_STRATEGY_VERSION,
      target_tokens: this.targetTokens,
      tokenizer: identity.toData(),
    });
  }
}
