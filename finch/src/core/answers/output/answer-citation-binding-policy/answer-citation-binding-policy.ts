import { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import type { GroundedAnswerClaimData } from "#answers/output/grounded-answer/grounded-answer-claim.data";
import type { GroundedAnswerConflictData } from "#answers/output/grounded-answer/grounded-answer-conflict.data";
import type { GroundedAnswerOutputData } from "#answers/output/grounded-answer/grounded-answer-output.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
export class AnswerCitationBindingPolicy {
  public assert(output: GroundedAnswerOutputData, resolve: (id: string) => unknown): void {
    this.assertUniqueClaimIds(output);
    output.claims.forEach((claim) => {
      this.assertClaimEvidence(claim, resolve);
    });
    output.conflicts.forEach((pair) => {
      this.assertConflictEndpoints(pair, output.claims);
    });
  }
  private assertUniqueClaimIds(output: GroundedAnswerOutputData): void {
    if (new Set(output.claims.map((claim) => claim.claimId)).size !== output.claims.length)
      this.reject("Claim identifiers must be unique.");
  }
  private assertClaimEvidence(
    claim: GroundedAnswerClaimData,
    resolve: (id: string) => unknown,
  ): void {
    this.assertNonemptyEvidence(claim);
    this.assertUniqueEvidence(claim);
    claim.evidenceIds.forEach((id) => {
      resolve(id);
    });
  }
  private assertNonemptyEvidence(claim: GroundedAnswerClaimData): void {
    if (claim.evidenceIds.length === 0)
      this.reject("Every material claim requires at least one supplied evidence ID.");
  }
  private assertUniqueEvidence(claim: GroundedAnswerClaimData): void {
    if (new Set(claim.evidenceIds).size !== claim.evidenceIds.length)
      this.reject("Evidence IDs within one claim must be unique.");
  }
  private assertConflictEndpoints(
    pair: GroundedAnswerConflictData,
    claims: readonly GroundedAnswerClaimData[],
  ): void {
    this.assertDistinctEndpoints(pair);
    this.assertEndpointExists(pair.leftClaimId, claims);
    this.assertEndpointExists(pair.rightClaimId, claims);
  }
  private assertDistinctEndpoints(pair: GroundedAnswerConflictData): void {
    if (pair.leftClaimId === pair.rightClaimId)
      this.reject("Conflict endpoints must identify two distinct claims.");
  }
  private assertEndpointExists(id: string, claims: readonly GroundedAnswerClaimData[]): void {
    if (!claims.some((claim) => claim.claimId === id))
      this.reject("Conflict endpoints must resolve to claims in this answer.");
  }
  private reject(message: string): never {
    throw new DomainInvariantError(ANSWER_OUTPUT.errors.support, message);
  }
}
