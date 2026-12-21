import assert from "node:assert/strict";
import test from "node:test";
import { FIXED_WINDOW_STRATEGY_VERSION } from "./fixed-window-strategy-version.constant.js";

test("retains the fixed window provenance version", () =>
  assert.deepEqual(FIXED_WINDOW_STRATEGY_VERSION, "v1"));
