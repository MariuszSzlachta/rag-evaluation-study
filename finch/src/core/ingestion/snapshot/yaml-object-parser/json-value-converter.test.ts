import assert from "node:assert/strict";
import test from "node:test";

import { JsonValueConverter } from "./json-value-converter.js";

test("allows repeated references but rejects a cycle at its path", () => {
  const converter = new JsonValueConverter();
  const data = { count: 2 };
  assert.deepEqual(converter.convert([data, data], "root"), [{ count: 2 }, { count: 2 }]);
  const cyclic: unknown[] = [];
  cyclic.push(cyclic);
  assert.throws(() => converter.convert(cyclic, "root"), /root\[0\].*cyclic/);
});
test("rejects values JSON would silently change or omit", () => {
  const converter = new JsonValueConverter();
  assert.throws(() => converter.convert(NaN, "x"), { code: "NON_FINITE_JSON_NUMBER" });
  assert.throws(() => converter.convert(new Date(0), "x"), { code: "NON_PLAIN_YAML_MAPPING" });
  assert.throws(() => converter.convert(undefined, "x"), { code: "UNSUPPORTED_JSON_VALUE" });
});
