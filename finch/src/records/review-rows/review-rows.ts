import { isRecord } from "#shared/is-record";
import type { Question } from "../../inputs/question/question.js";
import type { readRubric } from "../../inputs/read-rubric/read-rubric.js";

const sourceOf = (hit: unknown): string => {
  if (!isRecord(hit) || typeof hit.document !== "string") throw new Error("Invalid recorded hit");
  return hit.document;
};

export const reviewRows = (
  questions: readonly Question[],
  criteria: ReturnType<typeof readRubric>,
  answers: readonly Readonly<Record<string, unknown>>[],
) => {
  if (answers.length !== criteria.length || criteria.length !== questions.length)
    throw new Error("Incomplete answer set");
  return Object.freeze(
    criteria.map((criterion, i) => {
      const answer = answers[i];
      const question = questions[i];
      if (!question || !answer || answer.id !== criterion.id || question.id !== criterion.id)
        throw new Error("Unexpected case order");
      if (!Array.isArray(answer.hits)) throw new Error("Missing recorded hits");
      const found = new Set(answer.hits.map(sourceOf));
      return Object.freeze({
        question,
        criterion,
        missingSources: Object.freeze(criterion.sources.filter((id) => !found.has(id))),
        statusMatch: isRecord(answer.answer) && answer.answer.status === criterion.status,
        answer,
        manual: Object.freeze({ correct: null, citationsSupported: null, reason: null }),
      });
    }),
  );
};
