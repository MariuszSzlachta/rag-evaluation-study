import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { mkdtemp, readdir, realpath, rm } from "node:fs/promises";
import http from "node:http";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { documentIds } from "../inputs/source-document/document-ids.js";
import { LocalAnswerGenerator } from "../ollama/local-answer-generator/local-answer-generator.js";
import { LocalEmbeddings } from "../ollama/local-embeddings/local-embeddings.js";
import { profile } from "../profile.js";
import { PublicRunStore } from "../records/public-run-store/public-run-store.js";
import type { RunEvent } from "../records/run-journal/run-event.js";
import { sha256 } from "../shared/sha256.js";
import { runFinch } from "./run-finch.js";

test("an unreadable corpus aborts before creating any run or dispatching", async (t) => {
  const parent = await mkdtemp(join(tmpdir(), "finch-guard-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const reader = {
    async read(): Promise<never> {
      throw new Error("invalid manifest");
    },
  };
  await assert.rejects(
    runFinch(reader, join(parent, "attempt"), "a".repeat(40)),
    /invalid manifest/,
  );
  assert.deepEqual(await readdir(parent), []);
});

test("records raw output before rejection and seals only after the final event", async (t) => {
  const parent = await mkdtemp(join(await realpath(tmpdir()), "finch-order-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const events: RunEvent[] = [];
  const store = PublicRunStore.prototype;
  t.mock.method(store, "append", (event: RunEvent) => events.push(event));
  const seal = t.mock.method(store, "seal", (state: string) => {
    assert.equal(state, "complete");
    assert.equal(events.at(-1)?.kind, "finished");
  });
  t.mock.method(console, "log", () => {});
  // Only the two metadata reads reach the HTTP boundary. No sockets or local service.
  t.mock.method(
    http,
    "request",
    (url: URL, options: http.RequestOptions, accept: (res: EventEmitter) => void) => {
      assert.equal(options.method, "GET");
      const data =
        url.pathname === "/api/version"
          ? { version: profile.ollama }
          : {
              models: [
                { name: profile.embedding, digest: profile.embeddingDigest },
                { name: profile.model, digest: profile.modelDigest },
              ],
            };
      return Object.assign(new EventEmitter(), {
        end() {
          const res = Object.assign(new EventEmitter(), { statusCode: 200 });
          accept(res);
          res.emit("data", Buffer.from(JSON.stringify(data)));
          res.emit("end");
        },
      });
    },
  );
  syncBuiltinESMExports();
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });
  t.mock.method(LocalEmbeddings.prototype, "embed", async (_: string, texts: string[]) => ({
    embeddings: texts.map(() => [1]),
    promptTokenCount: 1,
  }));
  t.mock.method(LocalAnswerGenerator.prototype, "generate", async () => ({
    text: "{",
    reason: "length",
  }));
  const documents = documentIds.slice(0, 3).map((id) => ({ id, text: id, digest: sha256(id) }));
  const reader = {
    read: async () =>
      ({ documents, manifestHash: "fixture", questions: [{ id: "q1", text: "X" }] }) as const,
  };
  await runFinch(reader, join(parent, "empty"), "fixture");
  assert.deepEqual(
    events.map((event) => event.kind),
    ["start", "dispatch", "dispatch", "index", "response", "result", "finished"],
  );
  assert.equal(seal.mock.callCount(), 1);
  const result = events.find((event) => event.kind === "result");
  assert.equal(result?.answer, null);
  assert.equal(result?.validationError, "Generation did not stop normally");
});

test("a failed start is recorded as interrupted before propagating the error", async (t) => {
  const parent = await mkdtemp(join(await realpath(tmpdir()), "finch-stop-"));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const events: RunEvent[] = [];
  t.mock.method(PublicRunStore.prototype, "append", (event: RunEvent) => {
    if (event.kind === "start") throw new Error("write failed");
    events.push(event);
  });
  const seal = t.mock.method(PublicRunStore.prototype, "seal", () => {});
  const reader = { read: async () => ({ manifestHash: "fixture", documents: [], questions: [] }) };
  await assert.rejects(runFinch(reader, join(parent, "empty"), "fixture"), /write failed/);
  assert.equal(events[0]?.kind, "failure");
  assert.deepEqual(seal.mock.calls[0]?.arguments, ["interrupted"]);
});
