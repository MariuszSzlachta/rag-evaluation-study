import { AnswerCitationBindingPolicy } from "#answers/output/answer-citation-binding-policy/answer-citation-binding-policy";
import { AnswerJsonReader } from "#answers/output/answer-json-reader/answer-json-reader";
import { AnswerStatusPolicy } from "#answers/output/answer-status-policy/answer-status-policy";
import { ReadAnswerOutputStructure } from "#answers/output/read-answer-output-structure/read-answer-output-structure";
import { ReadGroundedAnswer } from "#answers/output/read-grounded-answer/read-grounded-answer";
import { JsonValueConverter } from "#ingestion/snapshot/yaml-object-parser/json-value-converter";

export class PublicAnswerReader {
  private readonly reader = new ReadGroundedAnswer(
    new ReadAnswerOutputStructure(
      new AnswerJsonReader(new JsonValueConverter(), "INVALID_PUBLIC_JSON"),
    ),
    new AnswerCitationBindingPolicy(),
    new AnswerStatusPolicy(),
  );

  public read(text: string, ids: readonly string[]) {
    return this.reader.readWithCitationIds(text, new Set(ids));
  }
}
