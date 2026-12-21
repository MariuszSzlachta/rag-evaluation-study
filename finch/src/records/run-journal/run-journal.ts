import type { validateGeneration } from "../../answers/validate-generation/validate-generation.js";
import type { Question } from "../../inputs/question/question.js";
import type { LocalAnswerGenerator } from "../../ollama/local-answer-generator/local-answer-generator.js";
import type { LocalPath } from "../../ollama/request-plan/local-path.js";
import type { RankedChunk } from "../../retrieval/exact-cosine-search/ranked-chunk.js";
import type { PublicRunStore } from "../public-run-store/public-run-store.js";

// Progress advances only after the corresponding result has reached disk.
export class RunJournal {
  private calls = 0;
  private completed = 0;
  private readonly start: number;

  public constructor(
    private readonly store: Pick<PublicRunStore, "append" | "seal">,
    private readonly now: () => number,
  ) {
    this.start = now();
  }

  public elapsed(): number {
    return Math.round(this.now() - this.start);
  }
  public readonly dispatch = (path: LocalPath): void => {
    this.calls++;
    this.store.append({ kind: "dispatch", path, number: this.calls, elapsedMs: this.elapsed() });
  };

  public response(
    id: Question["id"],
    raw: Awaited<ReturnType<LocalAnswerGenerator["generate"]>>,
  ): void {
    this.store.append({ kind: "response", id, raw, elapsedMs: this.elapsed() });
  }

  public result(
    id: Question["id"],
    hits: readonly RankedChunk[],
    validation: ReturnType<typeof validateGeneration>,
    searchAndGenerationMs: number,
  ): void {
    this.store.append({ kind: "result", id, hits, ...validation, searchAndGenerationMs });
    this.completed++;
  }

  public finish(): void {
    this.store.append({
      kind: "finished",
      calls: this.calls,
      completed: this.completed,
      elapsedMs: this.elapsed(),
    });
  }

  public interrupt(error: unknown, questions: readonly Question[]): void {
    this.store.append({
      kind: "failure",
      error: error instanceof Error ? error.message : "Run failed",
      calls: this.calls,
      completed: this.completed,
      unattemptedOrUnresolved: questions.slice(this.completed).map((question) => question.id),
      elapsedMs: this.elapsed(),
    });
    this.store.seal("interrupted");
  }
}
