import assert from "node:assert/strict";
import test from "node:test";
import { documentIds } from "./document-ids.js";

test("keeps the document order used for batch embedding", () =>
  assert.deepEqual(documentIds, [
    "archive",
    "dispatch",
    "leases",
    "operations",
    "protocol",
    "visibility",
  ]));
