import assert from "node:assert/strict";
import test from "node:test";
import { NUL_CHARACTER } from "./nul-character.constant.js";

test("uses the actual NUL code unit", () =>
  assert.deepEqual(NUL_CHARACTER, String.fromCharCode(0)));
