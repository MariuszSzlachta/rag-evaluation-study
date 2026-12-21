import type { DocumentInstanceId } from "#shared/domain/value-objects/document-instance-id/document-instance-id.value-object";

export interface ChunkDocumentCommand {
  readonly documentInstanceId: DocumentInstanceId;
  readonly markdownBody: string;
}
