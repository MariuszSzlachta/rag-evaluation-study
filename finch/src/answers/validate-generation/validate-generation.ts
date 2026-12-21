import type { PublicAnswerReader } from "../public-answer-reader/public-answer-reader.js";

export const validateGeneration = (
  reader: Pick<PublicAnswerReader, "read">,
  raw: Readonly<{ text: string; reason: string }>,
  sources: readonly string[],
) => {
  try {
    if (raw.reason !== "stop") throw new Error("Generation did not stop normally");
    const answer = reader.read(raw.text, sources);
    return Object.freeze({ answer, validationError: null });
  } catch (error) {
    return Object.freeze({
      answer: null,
      validationError: error instanceof Error ? error.message : "Invalid answer",
    });
  }
};
