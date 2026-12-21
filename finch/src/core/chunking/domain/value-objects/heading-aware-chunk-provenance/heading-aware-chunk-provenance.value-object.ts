import { CHUNKING_STRATEGY_NAME } from "#chunking/domain/strategy/chunking-strategy-name.constant";
import { HEADING_AWARE_SECTION_BOUNDARY_LEVELS } from "#chunking/domain/strategy/heading-aware-section-boundary-levels.constant";
import { HEADING_AWARE_STRATEGY_VERSION } from "#chunking/domain/strategy/heading-aware-strategy-version.constant";
import type { HeadingAwareChunkProvenanceData } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-chunk-provenance.data";
import type { HeadingAwareStrategyConfiguration } from "#chunking/domain/value-objects/heading-aware-chunk-provenance/heading-aware-strategy-configuration.type";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { freezeJsonRecursively } from "#shared/serialization/freeze-json/freeze-json";

export class HeadingAwareChunkProvenance {
  public readonly kind = CHUNKING_STRATEGY_NAME.HeadingAware;
  public readonly version = HEADING_AWARE_STRATEGY_VERSION;

  private constructor(private readonly configuration: HeadingAwareStrategyConfiguration) {
    Object.freeze(this);
  }

  public static create(
    configuration: HeadingAwareStrategyConfiguration,
  ): HeadingAwareChunkProvenance {
    HeadingAwareChunkProvenance.assertConfiguration(configuration);
    const immutableConfiguration = freezeJsonRecursively(structuredClone(configuration));

    return new HeadingAwareChunkProvenance(immutableConfiguration);
  }

  public toData(): HeadingAwareChunkProvenanceData {
    return Object.freeze({
      configuration: this.configuration,
      kind: this.kind,
      version: this.version,
    });
  }

  private static assertConfiguration(configuration: HeadingAwareStrategyConfiguration): void {
    TokenizerIdentity.fromData(configuration.tokenizer);

    if (!HeadingAwareChunkProvenance.hasOrderedPositiveLimits(configuration)) {
      throw new DomainInvariantError(
        "INVALID_HEADING_AWARE_LIMITS",
        "Heading-aware limits must be positive and ordered from minimum through protected maximum.",
      );
    }

    if (configuration.atomic_decision_max_tokens !== configuration.protected_maximum_tokens) {
      throw new DomainInvariantError(
        "INVALID_ATOMIC_DECISION_LIMIT",
        "Atomic decision and protected structure limits must be identical for heading-aware v1.",
      );
    }

    if (!HeadingAwareChunkProvenance.hasExpectedSectionBoundaries(configuration)) {
      throw new DomainInvariantError(
        "INVALID_SECTION_BOUNDARY_LEVELS",
        "Heading-aware v1 section boundaries must contain heading levels one and two.",
      );
    }
  }

  private static hasOrderedPositiveLimits(
    configuration: HeadingAwareStrategyConfiguration,
  ): boolean {
    const limits = [
      configuration.minimum_tokens,
      configuration.target_tokens,
      configuration.maximum_tokens,
      configuration.protected_maximum_tokens,
    ];

    return (
      limits.every(HeadingAwareChunkProvenance.isPositiveSafeInteger) &&
      configuration.minimum_tokens <= configuration.target_tokens &&
      configuration.target_tokens <= configuration.maximum_tokens &&
      configuration.maximum_tokens <= configuration.protected_maximum_tokens
    );
  }

  private static hasExpectedSectionBoundaries(
    configuration: HeadingAwareStrategyConfiguration,
  ): boolean {
    const boundaries = configuration.section_boundary_levels;

    return (
      boundaries.length === HEADING_AWARE_SECTION_BOUNDARY_LEVELS.length &&
      boundaries.every(
        (boundary, index) => boundary === HEADING_AWARE_SECTION_BOUNDARY_LEVELS[index],
      )
    );
  }

  private static isPositiveSafeInteger(value: number): boolean {
    return Number.isSafeInteger(value) && value > 0;
  }
}
