import { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import type { GroundedAnswerOutputData } from "#answers/output/grounded-answer/grounded-answer-output.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
export class AnswerStatusPolicy {
  public assert(output: GroundedAnswerOutputData, citationCount: number): void {
    this.assertAnsweredHasClaims(output);
    this.assertConflictStatusMatchesPairs(output);
    this.assertEvidenceBoundaryExplained(output, citationCount);
  }
  private assertAnsweredHasClaims(output: GroundedAnswerOutputData): void {
    if (output.status === ANSWER_OUTPUT.statuses.answered && output.claims.length === 0)
      this.reject("An established answer must contain a supported claim.");
  }
  private assertConflictStatusMatchesPairs(output: GroundedAnswerOutputData): void {
    if ((output.status === ANSWER_OUTPUT.statuses.conflict) !== output.conflicts.length > 0)
      this.reject("Conflict status and nonempty conflict pairs must occur together.");
  }
  private assertEvidenceBoundaryExplained(
    output: GroundedAnswerOutputData,
    citationCount: number,
  ): void {
    if (
      output.status === ANSWER_OUTPUT.statuses.notEstablished &&
      citationCount > 0 &&
      output.claims.length === 0
    )
      this.reject(
        "An evidence boundary must be explained through supported claims when evidence is present.",
      );
  }
  private reject(message: string): never {
    throw new DomainInvariantError(ANSWER_OUTPUT.errors.status, message);
  }
}
