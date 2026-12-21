import assert from "node:assert/strict";
import test from "node:test";
import { ExactCosineSearch } from "./exact-cosine-search.js";

const chunks = ["d", "c", "b", "a"].map((id) => ({
  id,
  document: id,
  section: id,
  start: 0,
  end: 1,
  text: id,
}));
test("cosine removes magnitude, resolves ties by id and owns the index", () => {
  const values = [
    [-1, 0],
    [1, 1],
    [9, 0],
    [1, 0],
  ];
  const index = new ExactCosineSearch(chunks, values);
  values[3] = [0, 1];
  assert.deepEqual(
    index.topThree([1, 0]).map((x) => x.id),
    ["a", "b", "c"],
  );
  assert.throws(() => index.topThree([1]), /Invalid vector/);
  assert.throws(() => index.topThree([0, 0]), /Invalid vector/);
});

test("refuses an index with fewer items than the retrieval depth", () => {
  assert.throws(() => new ExactCosineSearch([], []), /Index cardinality/);
});
