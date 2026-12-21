import { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import { isRecord } from "#shared/is-record";
import { questionIds } from "../question/question-ids.js";
import { documentIds } from "../source-document/document-ids.js";

const readSource = (raw: unknown) => {
  const id = documentIds.find((name) => name === raw);
  if (!id) throw new Error("Unknown rubric source");
  return id;
};
const readCriterion = (raw: unknown) => {
  if (!isRecord(raw)) throw new Error("Invalid criterion");
  const id = questionIds.find((key) => key === raw.id);
  const status = Object.values(ANSWER_OUTPUT.statuses).find((value) => value === raw.status);
  if (!id || !status || typeof raw.criterion !== "string" || !Array.isArray(raw.sources))
    throw new Error("Invalid criterion");
  return Object.freeze({
    id,
    status,
    sources: Object.freeze(raw.sources.map(readSource)),
    criterion: raw.criterion,
  });
};

export const readRubric = (text: string) => {
  const rows: unknown = JSON.parse(text);
  if (!Array.isArray(rows)) throw new Error("Invalid rubric");
  return Object.freeze(rows.map(readCriterion));
};
