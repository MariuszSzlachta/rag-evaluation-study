import assert from "node:assert/strict";
import test from "node:test";

import { JsonValueConverter } from "#ingestion/snapshot/yaml-object-parser/json-value-converter";
import { AnswerJsonReader } from "./answer-json-reader.js";

test("rejects duplicated status keys instead of keeping the last value", () => {
  const reader = new AnswerJsonReader(new JsonValueConverter(), "INVALID_PUBLIC_JSON");
  assert.throws(
    () => reader.parse('{"status":"conflict","status":"answered"}'),
    /duplicate or ambiguous/,
  );
});

test("checks field boundaries and rejects malformed JSON without echoing input", () => {
  const reader = new AnswerJsonReader(new JsonValueConverter(), "INVALID");
  assert.equal(reader.text("🧩", 1), "🧩");
  assert.equal(reader.integer(1, 0, 1), 1);
  assert.equal(reader.required({ a: 0 }, "a"), 0);
  assert.throws(() => reader.integer(1.5), /safe integer/);
  assert.throws(() => reader.required({}, "x"), /missing/);
  assert.throws(() => reader.parse("{"), /complete JSON/);
  assert.throws(() => reader.parse("[]"), /plain JSON object/);
  assert.throws(() => reader.array([1, 2], 1), /accepted bound/);
  assert.throws(() => reader.keys({ a: 1 }, ["b"]), /declared fields/);
  assert.throws(() => reader.text(" "), /nonblank/);
  assert.throws(() => reader.text("ab", 1), /code-point/);
});
