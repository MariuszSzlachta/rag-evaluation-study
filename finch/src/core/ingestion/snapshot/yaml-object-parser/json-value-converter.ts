import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import type { JsonValue } from "#shared/serialization/json/json-value.type";

export class JsonValueConverter {
  public convert(value: unknown, path: string, ancestors = new Set<object>()): JsonValue {
    if (value === null || typeof value === "string" || typeof value === "boolean") {
      return value;
    }

    if (typeof value === "number") {
      return this.convertNumber(value, path);
    }

    if (Array.isArray(value)) {
      this.assertNotCyclic(value, path, ancestors);
      const nextAncestors = new Set(ancestors).add(value);

      return value.map((item, index) => this.convert(item, `${path}[${index}]`, nextAncestors));
    }

    if (typeof value === "object") {
      return this.convertObject(value, path, ancestors);
    }

    throw new DomainInvariantError(
      "UNSUPPORTED_JSON_VALUE",
      `${path} contains a value that cannot be stored as JSON.`,
    );
  }

  private convertNumber(value: number, path: string): number {
    if (!Number.isFinite(value)) {
      throw new DomainInvariantError(
        "NON_FINITE_JSON_NUMBER",
        `${path} contains a non-finite number.`,
      );
    }

    return value;
  }

  private convertObject(value: object, path: string, ancestors: ReadonlySet<object>): JsonValue {
    this.assertNotCyclic(value, path, ancestors);
    const prototype = Object.getPrototypeOf(value);

    if (prototype !== Object.prototype && prototype !== null) {
      throw new DomainInvariantError(
        "NON_PLAIN_YAML_MAPPING",
        `${path} must contain only plain YAML mappings.`,
      );
    }

    const nextAncestors = new Set(ancestors).add(value);

    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        this.convert(child, `${path}.${key}`, nextAncestors),
      ]),
    );
  }

  private assertNotCyclic(value: object, path: string, ancestors: ReadonlySet<object>): void {
    if (ancestors.has(value)) {
      throw new DomainInvariantError("CYCLIC_YAML_ALIAS", `${path} contains a cyclic YAML alias.`);
    }
  }
}
