import assert from "node:assert/strict";
import test from "node:test";
import { readCompletedRun } from "./read-completed-run.js";

test("requires a raw response before each matching result even when final counts agree", () => {
  const questions = [
    { id: "q1", text: "A" },
    { id: "q2", text: "B" },
  ] as const;
  const prefix = [
    { kind: "start", questions: ["q1", "q2"] },
    { kind: "dispatch", number: 1, path: "/api/version" },
    { kind: "dispatch", number: 2, path: "/api/tags" },
    { kind: "dispatch", number: 3, path: "/api/embed" },
    { kind: "dispatch", number: 4, path: "/api/embed" },
    { kind: "index" },
    { kind: "dispatch", number: 5, path: "/api/generate" },
    { kind: "response", id: "q1", raw: { text: "A" } },
    { kind: "result", id: "q1" },
    { kind: "dispatch", number: 6, path: "/api/generate" },
  ];
  const result = { kind: "result", id: "q2" };
  const finish = { kind: "finished", calls: 6, completed: 2 };
  const response = { kind: "response", id: "q2", raw: { text: "B" } };
  assert.deepEqual(
    readCompletedRun([...prefix, response, result, finish], questions).map((row) => row.id),
    ["q1", "q2"],
  );
  assert.throws(
    () => readCompletedRun([...prefix, result, finish], questions),
    /expected response/,
  );

  const completed = [...prefix, response, result];
  assert.throws(() => readCompletedRun(completed, questions), /expected finished/);
  assert.throws(
    () => readCompletedRun([...completed, { ...finish, completed: 1 }], questions),
    /completion counts/,
  );
});
