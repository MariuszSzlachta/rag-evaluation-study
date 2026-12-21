import type { JsonObject } from "#shared/serialization/json/json-object.type";

export type TokenizerIdentityData = Readonly<{
  readonly encoding: string;
  readonly package: string;
  readonly package_version: string;
}> &
  JsonObject;
