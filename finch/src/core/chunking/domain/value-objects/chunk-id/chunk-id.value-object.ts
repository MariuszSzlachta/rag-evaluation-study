import { Sha256Checksum } from "#shared/hashing/sha256-checksum/sha256-checksum.value-object";

export class ChunkId {
  private constructor(private readonly checksum: Sha256Checksum) {
    Object.freeze(this);
  }

  public static fromSha256(value: string): ChunkId {
    return new ChunkId(Sha256Checksum.fromHex(value));
  }

  public toString(): string {
    return this.checksum.value;
  }
}
