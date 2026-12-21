import assert from "node:assert/strict";
import test from "node:test";
import { HEADING_AWARE_STRATEGY_VERSION } from "./heading-aware-strategy-version.constant.js";

test("retains the heading provenance version", () =>
  assert.deepEqual(HEADING_AWARE_STRATEGY_VERSION, "v1"));
