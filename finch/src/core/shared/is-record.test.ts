import assert from "node:assert/strict";
import test from "node:test";
import { isRecord } from "./is-record.js";

test("only objects other than null and arrays pass", () => {
  assert.ok(isRecord({}));
  assert.ok(!isRecord(null) && !isRecord([]) && !isRecord(0));
});
