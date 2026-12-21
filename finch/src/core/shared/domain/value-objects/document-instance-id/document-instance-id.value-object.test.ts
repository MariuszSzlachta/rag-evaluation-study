import assert from "node:assert/strict";
import { test } from "node:test";

import { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";

test("creates an immutable document instance identifier from a SHA-256 digest", () => {
  const checksum = "a".repeat(64);
  const identifier = DocumentInstanceId.fromSha256(checksum);

  assert.equal(identifier.toString(), checksum);
  assert.equal(Object.isFrozen(identifier), true);
});
