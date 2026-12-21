import assert from "node:assert/strict";
import test from "node:test";
import { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";
import { FixedWindowChunkingStrategyFactory } from "./fixed-window-chunking-strategy.factory.js";
import { FixedWindowPolicy } from "./fixed-window-policy/fixed-window-policy.value-object.js";

test("honors the supplied window policy when assembling a strategy", () => {
  const strategy = new FixedWindowChunkingStrategyFactory().create(FixedWindowPolicy.create(2, 0));
  const chunks = strategy.chunk({
    documentInstanceId: DocumentInstanceId.fromSha256("f".repeat(64)),
    markdownBody: "one two three four",
  });
  assert.deepEqual(
    chunks.map((chunk) => chunk.toData().content),
    ["one two", " three four"],
  );
});
