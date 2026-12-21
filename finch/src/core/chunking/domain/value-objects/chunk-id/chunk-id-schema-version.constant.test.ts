import assert from "node:assert/strict";
import test from "node:test";
import { CHUNK_ID_SCHEMA_VERSION } from "./chunk-id-schema-version.constant.js";

test("preserves the chunk identifier namespace", () =>
  assert.deepEqual(CHUNK_ID_SCHEMA_VERSION, "chunk-v1"));
