import assert from "node:assert/strict";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { PublicRunStore } from "./public-run-store.js";

test("runs cannot be reused, extended after sealing or silently edited", async (t) => {
  const root = await mkdtemp(join(await realpath(tmpdir()), "finch-output-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = join(root, "run");
  const store = new PublicRunStore(path);
  assert.throws(() => new PublicRunStore(path), /EEXIST/);
  const event = { kind: "finished", calls: 0, completed: 0, elapsedMs: 1 } as const;
  store.append(event);
  store.seal("complete");
  assert.throws(() => store.append(event), /sealed/);
  assert.deepEqual(PublicRunStore.load(path).events, [event]);
  await writeFile(join(path, "0.json"), "{}");
  assert.throws(() => PublicRunStore.load(path), /checksum mismatch/);
});

test("empty, interrupted and malformed seals cannot be reviewed", async (t) => {
  const root = await mkdtemp(join(await realpath(tmpdir()), "finch-seal-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const path = join(root, "run");
  const store = new PublicRunStore(path);
  assert.throws(() => store.seal("complete"), /Cannot seal/);
  store.append({
    kind: "failure",
    error: "stopped",
    calls: 0,
    completed: 0,
    unattemptedOrUnresolved: [],
    elapsedMs: 0,
  });
  store.seal("interrupted");
  assert.throws(() => PublicRunStore.load(path), /incomplete/);
  await writeFile(join(path, "seal.json"), "null");
  assert.throws(() => PublicRunStore.load(path), /incomplete/);
});
