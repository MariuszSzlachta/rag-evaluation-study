import type { JsonValue } from "#shared/serialization/json/json-value.type";

const compareObjectKeys = (
  [leftKey]: readonly [string, JsonValue],
  [rightKey]: readonly [string, JsonValue],
): number => (leftKey < rightKey ? -1 : 1);

const sortJsonObjectKeysRecursively = (value: JsonValue): JsonValue => {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(sortJsonObjectKeysRecursively);
  }

  const sortedEntries = Object.entries(value).sort(compareObjectKeys);

  return Object.fromEntries(
    sortedEntries.map(([key, childValue]) => [key, sortJsonObjectKeysRecursively(childValue)]),
  );
};

export const serializeJsonDeterministically = (value: JsonValue): string =>
  JSON.stringify(sortJsonObjectKeysRecursively(value));
