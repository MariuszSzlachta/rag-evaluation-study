import type { JsonObject } from "#shared/serialization/json/json-object.type";
import type { JsonPrimitive } from "#shared/serialization/json/json-primitive.type";

export type JsonValue = JsonObject | JsonPrimitive | readonly JsonValue[];
