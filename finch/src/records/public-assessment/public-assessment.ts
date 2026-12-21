import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { PublicCorpusReader } from "../../inputs/public-corpus-reader/public-corpus-reader.js";
import { profile } from "../../profile.js";
import { PublicRunStore } from "../public-run-store/public-run-store.js";
import { readCompletedRun } from "../read-completed-run/read-completed-run.js";
import { reviewRows } from "../review-rows/review-rows.js";

export class PublicAssessment {
  constructor(private readonly reader: Pick<PublicCorpusReader, "read" | "rubric">) {}

  public async prepare(directory: string) {
    const { digest, events } = PublicRunStore.load(directory);
    const corpus = await this.reader.read();
    if (
      events[0]?.manifestHash !== corpus.manifestHash ||
      JSON.stringify(events[0].profile) !== JSON.stringify(profile)
    )
      throw new Error("Mismatched study");
    const answers = readCompletedRun(events, corpus.questions);
    const criteria = await this.reader.rubric();
    const rows = reviewRows(corpus.questions, criteria, answers);
    const destination = `${resolve(directory)}.worksheet.json`;
    writeFileSync(destination, `${JSON.stringify({ digest, reviewer: null, rows }, null, 2)}\n`, {
      flag: "wx",
      mode: 0o600,
    });
    return destination;
  }
}
