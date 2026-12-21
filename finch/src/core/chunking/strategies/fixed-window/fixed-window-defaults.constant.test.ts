import assert from "node:assert/strict";
import test from "node:test";
import { FIXED_WINDOW_DEFAULTS } from "./fixed-window-defaults.constant.js";

test("the pinned window advances by 425 tokens", () => {
  assert.equal(FIXED_WINDOW_DEFAULTS.targetTokens - FIXED_WINDOW_DEFAULTS.overlapTokens, 425);
  assert.ok(Object.isFrozen(FIXED_WINDOW_DEFAULTS));
});
