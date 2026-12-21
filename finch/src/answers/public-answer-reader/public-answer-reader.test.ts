import assert from "node:assert/strict";
import test from "node:test";
import { PublicAnswerReader } from "./public-answer-reader.js";

const reader = new PublicAnswerReader();
test("only supplied evidence can support a claim and conflicts require two endpoints", () => {
  const value = {
    status: "answered",
    claims: [{ claimId: "a", text: "A", evidenceIds: ["s"] }],
    conflicts: [],
  };
  assert.equal(reader.read(JSON.stringify(value), ["s"]).status, "answered");
  assert.throws(() => reader.read(JSON.stringify(value), ["z"]), /absent citation/);
  assert.throws(
    () => reader.read(JSON.stringify({ ...value, status: "conflict" }), ["s"]),
    /nonempty conflict/,
  );
});
