import assert from "node:assert/strict";
import { mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { PublicCorpusReader } from "./public-corpus-reader.js";

test("rejects linked or altered manifests before opening a document", async (t) => {
  const root = await mkdtemp(join(await realpath(tmpdir()), "finch-input-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = join(root, "other");
  await writeFile(file, "{}");
  const manifest = join(root, "manifest.json");
  await symlink(file, manifest);
  const reader = new PublicCorpusReader(root);
  await assert.rejects(reader.read(), /Invalid input path/);
  await rm(manifest);
  await writeFile(manifest, "{}");
  await assert.rejects(reader.read(), /checksum mismatch/);
});

test("the pinned public inputs load in order without opening the review key", async () => {
  const reader = new PublicCorpusReader(await realpath("."));
  const corpus = await reader.read();
  assert.deepEqual(
    corpus.questions.map((q) => q.id),
    ["q1", "q2", "q3"],
  );
  assert.equal(corpus.documents.length, 6);
  assert.ok(Object.isFrozen(corpus.documents));
});

test("requires an intact manifest before accessing the review key", async (t) => {
  const root = await mkdtemp(join(await realpath(tmpdir()), "finch-no-key-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, "manifest.json"), "{}");
  await assert.rejects(new PublicCorpusReader(root).rubric(), /checksum mismatch/);
});
