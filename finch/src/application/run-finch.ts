import { PublicAnswerReader } from "../answers/public-answer-reader/public-answer-reader.js";
import { validateGeneration } from "../answers/validate-generation/validate-generation.js";
import type { PublicCorpusReader } from "../inputs/public-corpus-reader/public-corpus-reader.js";
import { LocalAnswerGenerator } from "../ollama/local-answer-generator/local-answer-generator.js";
import { LocalEmbeddings } from "../ollama/local-embeddings/local-embeddings.js";
import { LocalTransport } from "../ollama/local-transport/local-transport.js";
import { verifyLocalModels } from "../ollama/verify-local-models/verify-local-models.js";
import { profile } from "../profile.js";
import { PublicRunStore } from "../records/public-run-store/public-run-store.js";
import { RunJournal } from "../records/run-journal/run-journal.js";
import { prepareSearch } from "../retrieval/prepare-search/prepare-search.js";
import { printResult } from "./print-result.js";

export const runFinch = async (
  reader: Pick<PublicCorpusReader, "read">,
  directory: string,
  revision: string,
  now = () => performance.now(),
): Promise<void> => {
  const corpus = await reader.read();
  const store = new PublicRunStore(directory);

  const journal = new RunJournal(store, now);
  const transport = new LocalTransport(journal.dispatch);
  try {
    store.append({
      kind: "start",
      manifestHash: corpus.manifestHash,
      profile,
      revision,
      node: process.version,
      startedAt: new Date().toISOString(),
      questions: corpus.questions.map((q) => q.id),
    });

    await verifyLocalModels(transport.send);
    const { search, chunks, tokens } = await prepareSearch(
      corpus,
      new LocalEmbeddings(transport.send),
    );
    store.append({ kind: "index", chunks, tokens, elapsedMs: journal.elapsed() });
    const generator = new LocalAnswerGenerator(transport.send);
    const validator = new PublicAnswerReader();
    // Preserve question order and persist the raw response before parsing it.
    for (const [position, question] of corpus.questions.entries()) {
      const before = now();
      const hits = search(position);
      const raw = await generator.generate(question.text, hits);
      journal.response(question.id, raw);
      const sources = hits.map((hit) => hit.id);
      const validation = validateGeneration(validator, raw, sources);
      journal.result(question.id, hits, validation, Math.round(now() - before));
      printResult(question, sources, validation);
    }
    journal.finish();
  } catch (error) {
    journal.interrupt(error, corpus.questions);
    throw error;
  }
  store.seal("complete");
};
