import assert from "node:assert/strict";
import test from "node:test";

import { AnswerCitationBindingPolicy } from "./answer-citation-binding-policy.js";

test("a conflict cannot refer to a claim outside this answer", () => {
  const policy = new AnswerCitationBindingPolicy();
  const answer = {
    status: "conflict",
    claims: [{ claimId: "left", text: "A", evidenceIds: ["source"] }],
    conflicts: [{ leftClaimId: "left", rightClaimId: "absent" }],
  } as const;
  assert.throws(
    () => policy.assert(answer, (id) => assert.equal(id, "source")),
    /resolve to claims/,
  );
});

test("rejects ambiguous claim IDs, repeated citations and self-conflicts", () => {
  const policy = new AnswerCitationBindingPolicy();
  const claim = { claimId: "a", text: "A", evidenceIds: ["s"] };
  const answer = { status: "answered", claims: [claim], conflicts: [] } as const;
  const resolve = () => true;
  assert.throws(
    () => policy.assert({ ...answer, claims: [claim, claim] }, resolve),
    /Claim identifiers/,
  );
  assert.throws(
    () => policy.assert({ ...answer, claims: [{ ...claim, evidenceIds: [] }] }, resolve),
    /at least one/,
  );
  assert.throws(
    () => policy.assert({ ...answer, claims: [{ ...claim, evidenceIds: ["s", "s"] }] }, resolve),
    /must be unique/,
  );
  assert.throws(
    () =>
      policy.assert({ ...answer, conflicts: [{ leftClaimId: "a", rightClaimId: "a" }] }, resolve),
    /distinct claims/,
  );
});
