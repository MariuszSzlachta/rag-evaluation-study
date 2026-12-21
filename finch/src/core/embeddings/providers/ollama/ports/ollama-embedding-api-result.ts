export interface OllamaEmbeddingApiResult {
  readonly embeddings: readonly (readonly number[])[];
  readonly loadDurationNanoseconds: number;
  readonly promptTokenCount: number;
  readonly totalDurationNanoseconds: number;
}
