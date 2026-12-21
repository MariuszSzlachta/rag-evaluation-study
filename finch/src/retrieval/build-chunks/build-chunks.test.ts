import assert from "node:assert/strict";
import test from "node:test";
import type { SourceDocument } from "../../inputs/source-document/source-document.js";
import { sha256 } from "../../shared/sha256.js";
import { buildChunks } from "./build-chunks.js";

const document = (id: SourceDocument["id"], text: string): SourceDocument => ({
  id,
  text,
  digest: sha256(text),
});
const first = document("leases", "# Lease\n\n☕ 🧩");
const second = document("archive", "# Archive\n\nText");
const third = document("dispatch", "# Dispatch");

test("projects exact document spans, stable IDs and heading fallback", () => {
  const chunks = buildChunks([first, second, third]);
  assert.deepEqual(
    chunks.map((chunk) => chunk.id),
    ["leases-0", "archive-0", "dispatch-0"],
  );
  assert.deepEqual(chunks[0], {
    id: "leases-0",
    document: "leases",
    section: "Lease",
    start: 0,
    end: first.text.length,
    text: first.text,
  });
  assert.equal(chunks[1]?.section, "Archive");
  assert.ok(Object.isFrozen(chunks) && Object.isFrozen(chunks[0]));
});
test("rejects duplicate chunk identities even with enough entries", () => {
  assert.throws(() => buildChunks([first, second, first]), /Invalid chunk inventory/);
});

test("uses the document ID when a bare heading has no title", () => {
  const chunks = buildChunks([first, second, document("dispatch", "# ")]);
  assert.equal(chunks[2]?.section, "dispatch");
});
