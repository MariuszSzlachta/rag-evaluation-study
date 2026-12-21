import assert from "node:assert/strict";
import test from "node:test";
import { sha256 } from "./sha256.js";

test("text and bytes share the standard abc digest", () => {
  const digest = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
  assert.equal(sha256("abc"), digest);
  assert.equal(sha256(Buffer.from("abc")), digest);
});
