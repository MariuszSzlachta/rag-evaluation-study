import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { profile } from "../../profile.js";
import { PublicRunStore } from "../public-run-store/public-run-store.js";
import { PublicAssessment } from "./public-assessment.js";

test("binds a blank worksheet to its seal and never overwrites a review", async (t) => {
  const parent = await mkdtemp(join(await realpath(tmpdir()), "finch-sheet-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const directory = join(parent, "fixture");
  const incomplete = new PublicRunStore(join(parent, "incomplete"));
  const store = new PublicRunStore(directory);
  const start = {
    kind: "start",
    manifestHash: "fixture",
    profile,
    revision: "test",
    node: "test",
    startedAt: "test",
    questions: ["q1"],
  } as const;
  const result = {
    kind: "result",
    id: "q1",
    hits: [],
    answer: null,
    validationError: "invalid",
    searchAndGenerationMs: 0,
  } as const;
  incomplete.append(start);
  incomplete.append(result);
  incomplete.seal("complete");

  store.append(start);
  const paths = ["/api/version", "/api/tags", "/api/embed", "/api/embed"] as const;
  paths.forEach((path, index) => {
    store.append({ kind: "dispatch", number: index + 1, path, elapsedMs: 0 });
  });
  store.append({ kind: "index", chunks: 3, tokens: [3, 1], elapsedMs: 0 });
  store.append({ kind: "dispatch", path: "/api/generate", number: 5, elapsedMs: 0 });
  store.append({
    kind: "response",
    id: "q1",
    raw: { text: "{", reason: "length", requestDigest: "fixture", inputTokens: 1, outputTokens: 1 },
    elapsedMs: 0,
  });
  store.append(result);
  store.append({ kind: "finished", calls: 5, completed: 1, elapsedMs: 0 });
  store.seal("complete");
  const reader = {
    read: async () =>
      ({ manifestHash: "fixture", questions: [{ id: "q1", text: "X" }], documents: [] }) as const,
    rubric: async () =>
      [{ id: "q1", status: "answered", sources: ["dispatch"], criterion: "example" }] as const,
  };
  const review = new PublicAssessment(reader);
  await assert.rejects(review.prepare(join(parent, "incomplete")), /Incomplete run/);
  assert.ok(!(await readdir(parent)).includes("incomplete.worksheet.json"));
  const file = await review.prepare(directory);
  const worksheet = JSON.parse(await readFile(file, "utf8"));
  assert.equal(worksheet.digest, PublicRunStore.load(directory).digest);
  assert.equal(worksheet.reviewer, null);
  assert.deepEqual(worksheet.rows[0].missingSources, ["dispatch"]);
  await assert.rejects(review.prepare(directory), { code: "EEXIST" });
  const wrong = new PublicAssessment({
    ...reader,
    read: async () => ({ ...(await reader.read()), manifestHash: "changed" }),
  });
  await assert.rejects(wrong.prepare(directory), /Mismatched study/);
});
