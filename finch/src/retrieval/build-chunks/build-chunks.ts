import { FixedWindowChunkingStrategyFactory } from "#chunking/strategies/fixed-window/fixed-window-chunking-strategy.factory";
import { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";
import type { SourceDocument } from "../../inputs/source-document/source-document.js";
import type { EvidenceChunk } from "../evidence-chunk.js";
import { retrievalDepth } from "../retrieval-depth.js";

const headingPrefix = "# ";

export const buildChunks = (documents: readonly SourceDocument[]): readonly EvidenceChunk[] => {
  const strategy = new FixedWindowChunkingStrategyFactory().create();
  const chunks = documents.flatMap((doc) =>
    strategy
      .chunk({
        documentInstanceId: DocumentInstanceId.fromSha256(doc.digest),
        markdownBody: doc.text,
      })
      .map((chunk) => {
        const data = chunk.toData();
        return Object.freeze({
          id: `${doc.id}-${data.ordinal}`,
          document: doc.id,
          section:
            data.headingPath.join(" / ") ||
            doc.text.split("\n")[0]?.slice(headingPrefix.length) ||
            doc.id,
          start: data.sourceSpan.startInclusive,
          end: data.sourceSpan.endExclusive,
          text: data.content,
        });
      }),
  );
  if (chunks.length < retrievalDepth || new Set(chunks.map((x) => x.id)).size !== chunks.length)
    throw new Error("Invalid chunk inventory");
  return Object.freeze(chunks);
};
