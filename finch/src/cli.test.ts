import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { main } from "./cli.js";
import { PublicAssessment } from "./records/public-assessment/public-assessment.js";

const isolated = {
  environment: {},
  run: async () => {
    throw new Error("Unexpected execution");
  },
};

const expectFailure = async (t: TestContext, args: string[], message: RegExp) => {
  const log = t.mock.method(console, "error", () => {});
  const previous = process.exitCode;
  try {
    process.exitCode = 0;
    await main(args, isolated);
    assert.equal(process.exitCode, 1);
    assert.match(log.mock.calls[0]?.arguments[0], message);
  } finally {
    process.exitCode = previous;
  }
};

test("rejects incomplete commands before accessing inputs", async (t) => {
  await expectFailure(t, ["assess"], /Expected check/);
});

test("refuses a run when no consent was provided", async (t) => {
  await expectFailure(t, ["run", "--out", "unused"], /Explicit run opt-in/);
});

test("forwards the exact revision and destination to the command handler", async (t) => {
  const revision = "a".repeat(40);
  const run = t.mock.fn(async (_reader: unknown, _directory: string, _revision: string) => {});
  await main(["run", "--out", "fixture"], {
    environment: { FINCH_REVISION: revision, FINCH_ALLOW_RUN: "finch-1" },
    run,
  });
  assert.equal(run.mock.callCount(), 1);
  assert.deepEqual(run.mock.calls[0]?.arguments.slice(1), ["fixture", revision]);
});

test("check reports input counts without inference", async (t) => {
  const output = t.mock.method(console, "log", () => {});
  await main(["check"]);
  const info = JSON.parse(output.mock.calls[0]?.arguments[0]);
  assert.equal(info.executed, false);
  assert.equal(info.questions, 3);
  assert.equal(info.documents, 6);
});

test("assessment prints the destination returned by the worksheet writer", async (t) => {
  const prepare = t.mock.method(PublicAssessment.prototype, "prepare", async () => "review.json");
  const output = t.mock.method(console, "log", () => {});
  await main(["assess", "--run", "fixture"], isolated);
  assert.deepEqual(prepare.mock.calls[0]?.arguments, ["fixture"]);
  assert.deepEqual(output.mock.calls[0]?.arguments, ["review.json"]);
});
