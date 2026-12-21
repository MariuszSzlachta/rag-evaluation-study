import type { JsonValue } from "#shared/serialization/json/json-value.type";

export const freezeJsonRecursively = <Value extends JsonValue>(value: Value): Value => {
  if (value === null || typeof value !== "object") {
    return value;
  }

  Object.values(value).forEach(freezeJsonRecursively);

  return Object.freeze(value);
};
