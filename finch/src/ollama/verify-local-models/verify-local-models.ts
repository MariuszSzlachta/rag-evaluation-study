import { isRecord } from "#shared/is-record";
import { profile } from "../../profile.js";
import type { LocalPath } from "../request-plan/local-path.js";
import { requestPlan } from "../request-plan/request-plan.js";

const models = Object.freeze([
  { name: profile.embedding, digest: profile.embeddingDigest },
  { name: profile.model, digest: profile.modelDigest },
] as const);

export const verifyLocalModels = async (send: typeof fetch): Promise<void> => {
  const metadata = async (path: LocalPath): Promise<unknown> => {
    const response = await send(profile.origin + path, {
      method: "GET",
      signal: AbortSignal.timeout(profile.metadataMs),
    });
    return response.json();
  };
  const server = await metadata(requestPlan.version);
  if (!isRecord(server) || server.version !== profile.ollama)
    throw new Error("Unexpected Ollama version");
  const tags = await metadata(requestPlan.tags);
  const installed: readonly unknown[] =
    isRecord(tags) && Array.isArray(tags.models) ? tags.models : [];
  for (const { name, digest } of models) {
    if (
      !installed.some((model) => isRecord(model) && model.name === name && model.digest === digest)
    ) {
      throw new Error(`Local model missing or mismatched: ${name}`);
    }
  }
};
