import assert from "node:assert/strict";
import test from "node:test";
import { documentIds } from "../../inputs/source-document/document-ids.js";
import { sha256 } from "../../shared/sha256.js";
import { prepareSearch } from "./prepare-search.js";

test("keeps query position aligned with the corresponding ranking and token count", async () => {
  const documents = documentIds.slice(0, 3).map((id) => {
    const text = `# ${id}`;
    return { text, id, digest: sha256(text) };
  });
  const corpus = {
    manifestHash: "fixture",
    documents,
    questions: [
      { id: "q1", text: "X" },
      { id: "q2", text: "Y" },
    ],
  } as const;
  const plan = await prepareSearch(corpus, {
    async embed(kind, texts) {
      const isQuery = kind === "search_query";
      assert.deepEqual(texts, isQuery ? ["X", "Y"] : documents.map((doc) => doc.text));
      return {
        embeddings: isQuery
          ? [
              [0, 1],
              [1, 0],
            ]
          : [
              [1, 0],
              [0, 1],
              [-1, 0],
            ],
        promptTokenCount: texts.length,
        loadDurationNanoseconds: 0,
        totalDurationNanoseconds: 1,
      };
    },
  });
  assert.deepEqual(plan.tokens, [3, 2]);
  assert.equal(plan.search(0)[0]?.document, "dispatch");
  assert.equal(plan.search(1)[0]?.document, "archive");
  assert.throws(() => plan.search(2), /Invalid vector/);
});
