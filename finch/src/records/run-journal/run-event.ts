import type { validateGeneration } from "../../answers/validate-generation/validate-generation.js";
import type { Corpus } from "../../inputs/corpus.js";
import type { Question } from "../../inputs/question/question.js";
import type { LocalAnswerGenerator } from "../../ollama/local-answer-generator/local-answer-generator.js";
import type { LocalPath } from "../../ollama/request-plan/local-path.js";
import type { profile } from "../../profile.js";
import type { RankedChunk } from "../../retrieval/exact-cosine-search/ranked-chunk.js";

type Progress = Readonly<{ calls: number; completed: number; elapsedMs: number }>;
type QuestionId = Question["id"];

export type RunEvent =
  | Readonly<{
      kind: "start";
      manifestHash: Corpus["manifestHash"];
      profile: typeof profile;
      revision: string;
      node: string;
      startedAt: string;
      questions: readonly QuestionId[];
    }>
  | Readonly<{ kind: "dispatch"; path: LocalPath; number: number; elapsedMs: number }>
  | Readonly<{ kind: "index"; chunks: number; tokens: readonly number[]; elapsedMs: number }>
  | Readonly<{
      kind: "response";
      id: QuestionId;
      raw: Awaited<ReturnType<LocalAnswerGenerator["generate"]>>;
      elapsedMs: number;
    }>
  | (Readonly<{
      kind: "result";
      id: QuestionId;
      hits: readonly RankedChunk[];
      searchAndGenerationMs: number;
    }> &
      ReturnType<typeof validateGeneration>)
  | (Progress & Readonly<{ kind: "finished" }>)
  | (Progress &
      Readonly<{ kind: "failure"; error: string; unattemptedOrUnresolved: readonly QuestionId[] }>);
