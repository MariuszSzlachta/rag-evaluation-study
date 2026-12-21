import assert from "node:assert/strict";
import test from "node:test";
import { profile } from "../../profile.js";
import { LocalEmbeddings } from "./local-embeddings.js";

test("prefixes the query and requires one nonzero vector per input", async () => {
  const row = Array(profile.dimensions).fill(1);
  const reply = (embeddings: number[][]) =>
    Response.json({ embeddings, load_duration: 0, prompt_eval_count: 1, total_duration: 1 });
  const client = new LocalEmbeddings(async (_, options) => {
    assert.deepEqual(JSON.parse(String(options?.body)).input, ["search_query: X"]);
    return reply([row]);
  });
  assert.deepEqual((await client.embed("search_query", ["X"])).embeddings, [row]);
  const invalid = new LocalEmbeddings(async () => reply([row.map(() => 0)]));
  await assert.rejects(invalid.embed("search_document", ["X"]), /Unexpected embedding batch/);
});
