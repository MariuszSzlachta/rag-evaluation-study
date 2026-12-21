import { parseDocument } from "yaml";
import type { JsonValueConverter } from "#ingestion/snapshot/yaml-object-parser/json-value-converter";
import { UNPAIRED_SURROGATE_PATTERN } from "#retrieval/domain/document-identifier-text-policy/unpaired-surrogate-pattern.constant";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import type { JsonObject } from "#shared/serialization/json/json-object.type";
import type { JsonValue } from "#shared/serialization/json/json-value.type";
import { NUL_CHARACTER } from "#shared/text/nul-character.constant";
export class AnswerJsonReader {
  public constructor(
    private readonly json: JsonValueConverter,
    private readonly code: string,
  ) {
    Object.freeze(this);
  }
  public parse(text: string): JsonObject {
    const parsed = this.decode(text);
    this.assertUniqueKeys(text);
    return this.object(parsed);
  }
  public object(value: unknown): JsonObject {
    const json = this.json.convert(value, "answer JSON");
    if (!this.isObject(json)) this.reject("Expected a plain JSON object.");
    return json;
  }
  public array(value: unknown, maximum: number): readonly JsonValue[] {
    if (!Array.isArray(value) || value.length > maximum)
      this.reject("Expected an array within the accepted bound.");
    return value;
  }
  public text(value: unknown, maximum = Number.MAX_SAFE_INTEGER): string {
    if (!this.isText(value)) this.reject("Expected nonblank well-formed Unicode text without NUL.");
    if (Array.from(value).length > maximum)
      this.reject("Text exceeds its accepted code-point bound.");
    return value;
  }
  public integer(value: unknown, minimum = 0, maximum = Number.MAX_SAFE_INTEGER): number {
    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      value < minimum ||
      value > maximum
    )
      this.reject("Expected a safe integer within the accepted bounds.");
    return value;
  }
  public required(object: JsonObject, key: string): JsonValue {
    const value = object[key];
    if (value === undefined) this.reject("Required JSON field is missing.");
    return value;
  }
  public keys(object: JsonObject, expected: readonly string[]): void {
    const actual = Object.keys(object);
    if (actual.length !== expected.length || actual.some((key) => !expected.includes(key)))
      this.reject("JSON object must contain exactly its declared fields.");
  }
  public reject(message: string): never {
    throw new DomainInvariantError(this.code, message);
  }
  private decode(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch {
      return this.reject(
        "Response must be one complete JSON object; no repair or source-text diagnostic is permitted.",
      );
    }
  }
  private assertUniqueKeys(text: string): void {
    // JSON.parse has already enforced JSON syntax. YAML is used only for duplicate-key diagnostics, never for value coercion or repair.
    if (parseDocument(text, { schema: "json", uniqueKeys: true }).errors.length > 0)
      this.reject("JSON contains duplicate or ambiguous object keys.");
  }
  private isObject(value: JsonValue): value is JsonObject {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
  private isText(value: unknown): value is string {
    return (
      typeof value === "string" &&
      value.trim().length > 0 &&
      !UNPAIRED_SURROGATE_PATTERN.test(value) &&
      !value.includes(NUL_CHARACTER)
    );
  }
}
