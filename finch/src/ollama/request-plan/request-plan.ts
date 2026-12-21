import { embeddingPath } from "#embeddings/providers/ollama/embedding-path";
export const requestPlan = Object.freeze({
  version: "/api/version",
  tags: "/api/tags",
  embed: embeddingPath,
  generate: "/api/generate",
  maxBodyBytes: 32 * 1024,
  keepAlive: "0s",
  seed: 42,
  temperature: 0,
});
