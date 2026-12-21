import assert from "node:assert/strict";
import test from "node:test";
import { UNPAIRED_SURROGATE_PATTERN } from "./unpaired-surrogate-pattern.constant.js";

test("keeps valid pairs and detects isolated surrogates", () => {
  assert.ok(!UNPAIRED_SURROGATE_PATTERN.test("🌍"));
  assert.ok(UNPAIRED_SURROGATE_PATTERN.test("\ud800"));
});
