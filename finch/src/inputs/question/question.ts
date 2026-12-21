import type { questionIds } from "./question-ids.js";

export interface Question {
  readonly id: (typeof questionIds)[number];
  readonly text: string;
}
