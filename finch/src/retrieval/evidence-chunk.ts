export interface EvidenceChunk {
  readonly id: string;
  readonly document: string;
  readonly section: string;
  readonly start: number;
  readonly end: number;
  readonly text: string;
}
