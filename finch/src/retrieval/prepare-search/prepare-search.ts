import type { Corpus } from "../../inputs/corpus.js";
import type { LocalEmbeddings } from "../../ollama/local-embeddings/local-embeddings.js";
import { buildChunks } from "../build-chunks/build-chunks.js";
import { ExactCosineSearch } from "../exact-cosine-search/exact-cosine-search.js";

export const prepareSearch = async (corpus: Corpus, embedder: Pick<LocalEmbeddings, "embed">) => {
  const chunks = buildChunks(corpus.documents);
  const documents = await embedder.embed(
    "search_document",
    chunks.map((chunk) => chunk.text),
  );
  const index = new ExactCosineSearch(chunks, documents.embeddings);
  const queries = await embedder.embed(
    "search_query",
    corpus.questions.map((question) => question.text),
  );
  return Object.freeze({
    chunks: chunks.length,
    tokens: Object.freeze([documents.promptTokenCount, queries.promptTokenCount]),
    search: (position: number) => index.topThree(queries.embeddings[position] ?? []),
  });
};
