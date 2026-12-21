import assert from "node:assert/strict";
import test from "node:test";

import { profile } from "../../profile.js";
import { verifyLocalModels } from "./verify-local-models.js";

test("a matching tag cannot substitute for the pinned model digest", async () => {
  const metadata: typeof fetch = async (url, options) => {
    assert.equal(options?.method, "GET");
    if (String(url) === `${profile.origin}/api/version`)
      return Response.json({ version: profile.ollama });
    assert.equal(String(url), `${profile.origin}/api/tags`);
    return Response.json({
      models: [
        { name: profile.embedding, digest: profile.embeddingDigest },
        { name: profile.model, digest: "different" },
      ],
    });
  };
  await assert.rejects(verifyLocalModels(metadata), {
    message: `Local model missing or mismatched: ${profile.model}`,
  });
});

test("an unexpected server version blocks further calls", async (t) => {
  const send = t.mock.fn(async () => Response.json({ version: "other" }));
  await assert.rejects(verifyLocalModels(send), /Unexpected Ollama version/);
  assert.equal(send.mock.callCount(), 1);
});
