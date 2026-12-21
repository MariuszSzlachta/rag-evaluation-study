import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { FIXED_WINDOW_STRATEGY_VERSION } from "#chunking/domain/strategy/fixed-window-strategy-version.constant";
import type { FixedWindowChunkProvenanceData } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-chunk-provenance.data";
import type { FixedWindowStrategyConfiguration } from "#chunking/domain/value-objects/fixed-window-chunk-provenance/fixed-window-strategy-configuration.type";
import type { TokenSpan } from "#chunking/domain/value-objects/token-span/token-span.value-object";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { freezeJsonRecursively } from "#shared/serialization/freeze-json/freeze-json";

export class FixedWindowChunkProvenance {
  public readonly kind = CHUNKING_STRATEGY_NAME.FixedWindow;
  public readonly version = FIXED_WINDOW_STRATEGY_VERSION;

  private constructor(
    private readonly configuration: FixedWindowStrategyConfiguration,
    public readonly tokenSpan: TokenSpan,
  ) {
    Object.freeze(this);
  }

  public static create(
    configuration: FixedWindowStrategyConfiguration,
    tokenSpan: TokenSpan,
  ): FixedWindowChunkProvenance {
    FixedWindowChunkProvenance.assertConfiguration(configuration);
    const immutableConfiguration = freezeJsonRecursively(structuredClone(configuration));

    return new FixedWindowChunkProvenance(immutableConfiguration, tokenSpan);
  }

  public toData(): FixedWindowChunkProvenanceData {
    return Object.freeze({
      configuration: this.configuration,
      kind: this.kind,
      tokenSpan: Object.freeze(this.tokenSpan.toData()),
      version: this.version,
    });
  }

  private static assertConfiguration(configuration: FixedWindowStrategyConfiguration): void {
    TokenizerIdentity.fromData(configuration.tokenizer);

    if (!FixedWindowChunkProvenance.isPositiveSafeInteger(configuration.target_tokens)) {
      throw new DomainInvariantError(
        "INVALID_FIXED_WINDOW_TARGET",
        "Fixed-window target token count must be a positive safe integer.",
      );
    }

    const hasValidOverlap =
      FixedWindowChunkProvenance.isNonNegativeSafeInteger(configuration.overlap_tokens) &&
      configuration.overlap_tokens < configuration.target_tokens;

    if (!hasValidOverlap) {
      throw new DomainInvariantError(
        "INVALID_FIXED_WINDOW_OVERLAP",
        "Fixed-window overlap must be non-negative and smaller than the target token count.",
      );
    }
  }

  private static isPositiveSafeInteger(value: number): boolean {
    return Number.isSafeInteger(value) && value > 0;
  }

  private static isNonNegativeSafeInteger(value: number): boolean {
    return Number.isSafeInteger(value) && value >= 0;
  }
}
