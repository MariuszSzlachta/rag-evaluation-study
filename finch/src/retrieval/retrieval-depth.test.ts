import assert from "node:assert/strict";
import test from "node:test";
import { retrievalDepth } from "./retrieval-depth.js";

test("limits the evidence supplied to the recorded top three", () =>
  assert.deepEqual(retrievalDepth, 3));
