import assert from "node:assert/strict";
import test from "node:test";
import { CHUNKING_STRATEGY_NAME } from "./chunking-strategy-name.constant.js";

test("preserves the two serialized strategy names", () =>
  assert.deepEqual(CHUNKING_STRATEGY_NAME, {
    FixedWindow: "fixed-window",
    HeadingAware: "heading-aware",
  }));
