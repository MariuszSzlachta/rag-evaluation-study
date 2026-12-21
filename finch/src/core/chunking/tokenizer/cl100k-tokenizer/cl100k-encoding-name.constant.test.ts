import assert from "node:assert/strict";
import test from "node:test";
import { CL100K_ENCODING_NAME } from "./cl100k-encoding-name.constant.js";

test("keeps the encoding used by the recorded windows", () =>
  assert.deepEqual(CL100K_ENCODING_NAME, "cl100k_base"));
