import type { AnswerCitationBindingPolicy } from "#answers/output/answer-citation-binding-policy/answer-citation-binding-policy";
import { ANSWER_OUTPUT } from "#answers/output/answer-output.constant";
import type { AnswerStatusPolicy } from "#answers/output/answer-status-policy/answer-status-policy";
import type { GroundedAnswerOutputData } from "#answers/output/grounded-answer/grounded-answer-output.data";
import type { ReadAnswerOutputStructure } from "#answers/output/read-answer-output-structure/read-answer-output-structure";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { copyFrozenData } from "#shared/serialization/copy-frozen-data/copy-frozen-data";
export class ReadGroundedAnswer {
  public constructor(
    private readonly structure: ReadAnswerOutputStructure,
    private readonly citations: AnswerCitationBindingPolicy,
    private readonly status: AnswerStatusPolicy,
  ) {
    Object.freeze(this);
  }
  public readWithCitationIds(text: string, ids: ReadonlySet<string>): GroundedAnswerOutputData {
    return this.readBound(text, ids.size, (id) => this.assertSuppliedId(ids, id));
  }

  private readBound(
    text: string,
    count: number,
    resolve: (id: string) => unknown,
  ): GroundedAnswerOutputData {
    const output = this.structure.read(text);
    this.citations.assert(output, resolve);
    this.status.assert(output, count);
    return copyFrozenData(output);
  }

  private assertSuppliedId(ids: ReadonlySet<string>, id: string): void {
    if (!ids.has(id))
      throw new DomainInvariantError(
        ANSWER_OUTPUT.errors.support,
        "Retained answer references an absent citation.",
      );
  }
}
