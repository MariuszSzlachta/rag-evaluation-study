import type { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import type { GroundedAnswerClaimData } from "#answers/output/grounded-answer/grounded-answer-claim.data";
import type { GroundedAnswerConflictData } from "#answers/output/grounded-answer/grounded-answer-conflict.data";
export interface GroundedAnswerOutputData {
  readonly status: (typeof ANSWER_OUTPUT.statuses)[keyof typeof ANSWER_OUTPUT.statuses];
  readonly claims: readonly GroundedAnswerClaimData[];
  readonly conflicts: readonly GroundedAnswerConflictData[];
}
