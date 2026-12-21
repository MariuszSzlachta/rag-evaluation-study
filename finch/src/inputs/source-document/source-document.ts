import type { documentIds } from "./document-ids.js";

export interface SourceDocument {
  readonly id: (typeof documentIds)[number];
  readonly text: string;
  readonly digest: string;
}
