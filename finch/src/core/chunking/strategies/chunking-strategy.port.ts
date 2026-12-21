import type { Chunk } from "#chunking/domain/entities/chunk/chunk.entity";
import type { ChunkDocumentCommand } from "#chunking/strategies/chunk-document.command";

export interface ChunkingStrategy<Command extends ChunkDocumentCommand = ChunkDocumentCommand> {
  chunk(command: Command): readonly Chunk[];
}
