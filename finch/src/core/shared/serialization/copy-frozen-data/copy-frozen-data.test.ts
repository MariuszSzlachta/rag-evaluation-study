import assert from "node:assert/strict";
import test from "node:test";
import { copyFrozenData } from "./copy-frozen-data.js";

test("snapshot owns its nested arrays", () => {
  const source = { ids: ["a"] };
  const copy = copyFrozenData(source);
  source.ids.push("b");
  assert.deepEqual(copy.ids, ["a"]);
  assert.ok(Object.isFrozen(copy.ids));
});
