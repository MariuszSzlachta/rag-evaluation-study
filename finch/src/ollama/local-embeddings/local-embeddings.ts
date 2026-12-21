import { OllamaApiClient } from "#embeddings/providers/ollama/ollama-api-client/ollama-api-client";
import { profile } from "../../profile.js";
import { requestPlan } from "../request-plan/request-plan.js";

export class LocalEmbeddings {
  private readonly api;

  constructor(send: typeof fetch) {
    this.api = new OllamaApiClient(profile.origin, send);
  }

  public async embed(kind: "search_document" | "search_query", texts: readonly string[]) {
    const batch = await this.api.embed({
      model: profile.embedding,
      inputs: texts.map((text) => `${kind}: ${text}`),
      keepAlive: requestPlan.keepAlive,
      timeoutMilliseconds: profile.embeddingMs,
      truncate: false,
    });
    if (
      batch.embeddings.length !== texts.length ||
      batch.embeddings.some((row) => row.length !== profile.dimensions || !(Math.hypot(...row) > 0))
    )
      throw new Error("Unexpected embedding batch");
    return batch;
  }
}
