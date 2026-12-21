import { lstat, readFile, realpath } from "node:fs/promises";
import { join } from "node:path";
import { isRecord } from "#shared/is-record";
import { profile } from "../../profile.js";
import { sha256 } from "../../shared/sha256.js";
import type { Corpus } from "../corpus.js";
import { questionIds } from "../question/question-ids.js";
import { readRubric } from "../read-rubric/read-rubric.js";
import { documentIds } from "../source-document/document-ids.js";

const maxInputBytes = 16 * 1024;
const manifestHash = "36f90b7c754ae347ae75eeb449b95cdc6d93f3fbcbcee4be7fceead0fa619554";

export class PublicCorpusReader {
  constructor(private readonly root: string) {}

  private async file(name: string, expected: string) {
    const path = join(this.root, name);
    const info = await lstat(path);
    if (!info.isFile() || info.size > maxInputBytes || (await realpath(path)) !== path)
      throw new Error("Invalid input path or size");
    const bytes = await readFile(path);
    if (sha256(bytes) !== expected) throw new Error(`Input checksum mismatch: ${name}`);
    return new TextDecoder("utf8", { fatal: true }).decode(bytes);
  }

  private async manifest() {
    const manifest: unknown = JSON.parse(await this.file("manifest.json", manifestHash));
    if (!isRecord(manifest) || manifest.version !== profile.version || !isRecord(manifest.sha256))
      throw new Error("Unexpected corpus version");
    const hashes = Object.entries(manifest.sha256).map(([name, digest]) => {
      if (typeof digest !== "string") throw new Error("Invalid input digest");
      return [name, digest] as const;
    });
    return Object.freeze(Object.fromEntries(hashes));
  }

  public async read(): Promise<Corpus> {
    const hashes = await this.manifest();
    const documents = await Promise.all(
      documentIds.map(async (id) => {
        const path = `corpus/${id}.md`;
        const text = await this.file(path, hashes[path] ?? "");
        if (!text.startsWith("# ") || !text.trim()) throw new Error("Missing heading");
        return Object.freeze({ id, text, digest: sha256(text) });
      }),
    );
    const input: unknown = JSON.parse(
      await this.file("questions.json", hashes["questions.json"] ?? ""),
    );
    if (!Array.isArray(input) || input.length !== questionIds.length)
      throw new Error("Expected three questions");
    const questions = input.map((item: unknown, i) => {
      if (!isRecord(item)) throw new Error("Invalid question");
      const { id, text } = item;
      const expected = questionIds[i];
      if (!expected || id !== expected || typeof text !== "string" || !text.trim())
        throw new Error("Invalid question");
      return Object.freeze({ id: expected, text });
    });
    return Object.freeze({
      manifestHash,
      documents: Object.freeze(documents),
      questions: Object.freeze(questions),
    });
  }

  public async rubric() {
    const hashes = await this.manifest();
    return readRubric(await this.file("rubric.json", hashes["rubric.json"] ?? ""));
  }
}
