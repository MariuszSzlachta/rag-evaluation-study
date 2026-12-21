import assert from "node:assert/strict";
import test from "node:test";
import { JS_TIKTOKEN_PACKAGE_NAME } from "./js-tiktoken-package-name.constant.js";

test("identifies the tokenizer package in chunk provenance", () =>
  assert.deepEqual(JS_TIKTOKEN_PACKAGE_NAME, "js-tiktoken"));
