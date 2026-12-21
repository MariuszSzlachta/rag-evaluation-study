import type { JsonValue } from "#shared/serialization/json/json-value.type";

export type JsonObject = { readonly [key: string]: JsonValue };
