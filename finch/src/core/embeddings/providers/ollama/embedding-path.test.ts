import assert from "node:assert/strict";
import test from "node:test";
import { embeddingPath } from "./embedding-path.js";

test("targets the batch embedding endpoint", () => assert.deepEqual(embeddingPath, "/api/embed"));
