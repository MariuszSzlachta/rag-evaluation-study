import { isRecord } from "#shared/is-record";
import type { Question } from "../../inputs/question/question.js";
import type { LocalPath } from "../../ollama/request-plan/local-path.js";
import { requestPlan } from "../../ollama/request-plan/request-plan.js";
import type { RunEvent } from "../run-journal/run-event.js";

type StoredEvent = Readonly<Record<string, unknown>>;

const requireEvent: (valid: unknown, expected: string) => asserts valid = (valid, expected) => {
  if (!valid) throw new Error(`Incomplete run: expected ${expected}`);
};

// Checksums bind the stored bytes. Check the event sequence separately
// before the assessment can open the scoring key.
export const readCompletedRun = (
  events: readonly StoredEvent[],
  questions: readonly Question[],
) => {
  const entries = events.values();
  const take = (kind: RunEvent["kind"]): StoredEvent => {
    const event = entries.next().value;
    requireEvent(event?.kind === kind, kind);
    return event;
  };
  const calls: LocalPath[] = [];
  const dispatch = (path: LocalPath) => {
    const event = take("dispatch");
    requireEvent(event.path === path && event.number === calls.length + 1, path);
    calls.push(path);
  };
  const start = take("start");
  const ids = questions.map((question) => question.id);
  requireEvent(JSON.stringify(start.questions) === JSON.stringify(ids), "ordered question IDs");
  dispatch(requestPlan.version);
  dispatch(requestPlan.tags);
  dispatch(requestPlan.embed);
  dispatch(requestPlan.embed);
  take("index");

  const results = ids.map((id) => {
    dispatch(requestPlan.generate);
    const response = take("response");
    requireEvent(
      response.id === id && isRecord(response.raw) && typeof response.raw.text === "string",
      `raw response for ${id}`,
    );
    const result = take("result");
    requireEvent(result.id === id, `result for ${id}`);
    return result;
  });
  const finish = take("finished");
  requireEvent(
    finish.completed === results.length && finish.calls === calls.length,
    "matching completion counts",
  );
  requireEvent(entries.next().done, "end of log");
  return Object.freeze(results);
};
