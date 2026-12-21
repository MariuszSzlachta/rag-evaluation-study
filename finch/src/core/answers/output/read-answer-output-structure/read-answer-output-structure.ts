import type { AnswerJsonReader } from "#answers/output/answer-json-reader/answer-json-reader";
import { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import type { GroundedAnswerClaimData } from "#answers/output/grounded-answer/grounded-answer-claim.data";
import type { GroundedAnswerConflictData } from "#answers/output/grounded-answer/grounded-answer-conflict.data";
import type { GroundedAnswerOutputData } from "#answers/output/grounded-answer/grounded-answer-output.data";
export class ReadAnswerOutputStructure {
  public constructor(private readonly json: AnswerJsonReader) {
    Object.freeze(this);
  }
  public read(text: string): GroundedAnswerOutputData {
    const object = this.json.parse(text);
    this.json.keys(object, ANSWER_OUTPUT.keys.output);
    return {
      status: this.status(object.status),
      claims: this.json
        .array(object.claims, ANSWER_OUTPUT.limits.claims)
        .map((claim) => this.claim(claim)),
      conflicts: this.json
        .array(object.conflicts, ANSWER_OUTPUT.limits.conflicts)
        .map((conflict) => this.conflict(conflict)),
    };
  }
  private status(value: unknown): GroundedAnswerOutputData["status"] {
    if (
      value === ANSWER_OUTPUT.statuses.answered ||
      value === ANSWER_OUTPUT.statuses.conflict ||
      value === ANSWER_OUTPUT.statuses.notEstablished
    )
      return value;
    return this.json.reject("Unknown grounded answer status.");
  }
  private claim(value: unknown): GroundedAnswerClaimData {
    const object = this.json.object(value);
    this.json.keys(object, ANSWER_OUTPUT.keys.claim);
    return {
      claimId: this.json.text(object.claimId, ANSWER_OUTPUT.limits.claimIdCharacters),
      text: this.json.text(object.text, ANSWER_OUTPUT.limits.claimCharacters),
      evidenceIds: this.json
        .array(object.evidenceIds, ANSWER_OUTPUT.limits.evidenceIds)
        .map((id) => this.json.text(id, ANSWER_OUTPUT.limits.evidenceIdCharacters)),
    };
  }
  private conflict(value: unknown): GroundedAnswerConflictData {
    const object = this.json.object(value);
    this.json.keys(object, ANSWER_OUTPUT.keys.conflict);
    return {
      leftClaimId: this.json.text(object.leftClaimId, ANSWER_OUTPUT.limits.claimIdCharacters),
      rightClaimId: this.json.text(object.rightClaimId, ANSWER_OUTPUT.limits.claimIdCharacters),
    };
  }
}
