import { lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { isRecord } from "#shared/is-record";
import { sha256 } from "../../shared/sha256.js";
import type { RunEvent } from "../run-journal/run-event.js";

const maxEvents = 64;
const sealName = "seal.json";
const exclusiveFile = Object.freeze({ flag: "wx", mode: 0o600 });
const read = (path: string) => {
  if (realpathSync(path) !== path || !lstatSync(path).isFile())
    throw new Error("Unexpected result path");
  return readFileSync(path, "utf8");
};

export class PublicRunStore {
  private readonly root: string;
  private readonly entries: string[] = [];
  private sealed = false;

  constructor(directory: string) {
    this.root = resolve(directory);
    if (realpathSync(dirname(this.root)) !== dirname(this.root))
      throw new Error("Output parent must be canonical");
    mkdirSync(this.root, { mode: 0o700 });
  }

  public append(event: RunEvent) {
    if (this.sealed) throw new Error("Run is sealed");
    const text = `${JSON.stringify(event)}\n`;
    writeFileSync(join(this.root, `${this.entries.length}.json`), text, exclusiveFile);
    this.entries.push(sha256(text));
  }

  public seal(state: "complete" | "interrupted") {
    if (this.sealed || !this.entries.length) throw new Error("Cannot seal run");
    this.sealed = true;
    writeFileSync(
      join(this.root, sealName),
      `${JSON.stringify({ state, entries: this.entries })}\n`,
      exclusiveFile,
    );
  }

  public static load(directory: string) {
    const root = resolve(directory);
    const seal = read(join(root, sealName));
    const record: unknown = JSON.parse(seal);
    if (!isRecord(record)) throw new Error("Run is incomplete");
    const { entries, state } = record;
    if (
      state !== "complete" ||
      !Array.isArray(entries) ||
      entries.length === 0 ||
      entries.length > maxEvents
    )
      throw new Error("Run is incomplete");
    const events = entries.map((expected, index) => {
      const text = read(join(root, `${index}.json`));
      if (sha256(text) !== expected) throw new Error("Result checksum mismatch");
      const event: unknown = JSON.parse(text);
      if (!isRecord(event)) throw new Error("Invalid run event");
      return Object.freeze(event);
    });
    return Object.freeze({ digest: sha256(seal), events: Object.freeze(events) });
  }
}
