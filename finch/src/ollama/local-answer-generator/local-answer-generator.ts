import { isRecord } from "#shared/is-record";
import { profile } from "../../profile.js";
import type { RankedChunk } from "../../retrieval/exact-cosine-search/ranked-chunk.js";
import { sha256 } from "../../shared/sha256.js";
import { generationBody } from "../generation-body/generation-body.js";
import { requestPlan } from "../request-plan/request-plan.js";

export class LocalAnswerGenerator {
  constructor(private readonly send: typeof fetch) {}

  public async generate(question: string, hits: readonly RankedChunk[]) {
    const body = generationBody(question, hits);
    const response = await this.send(profile.origin + requestPlan.generate, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(profile.generationMs),
    });
    const data: unknown = await response.json();
    if (
      !isRecord(data) ||
      data.model !== profile.model ||
      data.done !== true ||
      typeof data.response !== "string"
    )
      throw new Error("Incomplete local response");
    return Object.freeze({
      requestDigest: sha256(body),
      text: data.response,
      reason: String(data.done_reason),
      inputTokens: Number(data.prompt_eval_count),
      outputTokens: Number(data.eval_count),
    });
  }
}
