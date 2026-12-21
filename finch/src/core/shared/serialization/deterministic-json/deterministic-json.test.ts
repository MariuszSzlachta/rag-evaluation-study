import assert from "node:assert/strict";
import { test } from "node:test";

import { serializeJsonDeterministically } from "#shared/serialization/deterministic-json/deterministic-json";

test("sorts object keys recursively without changing array order", () => {
  const serialized = serializeJsonDeterministically({
    z: [{ beta: 2, alpha: 1 }],
    a: true,
  });

  assert.equal(serialized, '{"a":true,"z":[{"alpha":1,"beta":2}]}');
});
