import assert from "node:assert/strict";
import test from "node:test";
import { JS_TIKTOKEN_PACKAGE_VERSION } from "./js-tiktoken-package-version.constant.js";

test("pins the tokenizer version recorded in provenance", () =>
  assert.deepEqual(JS_TIKTOKEN_PACKAGE_VERSION, "1.0.21"));
