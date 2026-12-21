import type { Question } from "./question/question.js";
import type { SourceDocument } from "./source-document/source-document.js";

export interface Corpus {
  readonly documents: readonly SourceDocument[];
  readonly questions: readonly Question[];
  readonly manifestHash: string;
}
