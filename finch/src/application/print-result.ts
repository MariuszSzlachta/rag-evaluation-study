import type { validateGeneration } from "../answers/validate-generation/validate-generation.js";
import type { Question } from "../inputs/question/question.js";

export const printResult = (
  question: Question,
  sources: readonly string[],
  validation: ReturnType<typeof validateGeneration>,
): void => {
  console.log(
    JSON.stringify({ id: question.id, question: question.text, sources, ...validation }, null, 2),
  );
};
