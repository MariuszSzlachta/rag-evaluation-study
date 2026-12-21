import { createHash } from "node:crypto";

import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";
import { SHA_256_HEX_PATTERN } from "#shared/hashing/sha256-checksum/sha256.constants";

export class Sha256Checksum {
  private constructor(public readonly value: string) {
    Object.freeze(this);
  }

  public static calculate(value: string | Uint8Array): Sha256Checksum {
    const checksum = createHash("sha256").update(value).digest("hex");

    return new Sha256Checksum(checksum);
  }

  public static fromHex(value: string): Sha256Checksum {
    if (!SHA_256_HEX_PATTERN.test(value)) {
      throw new DomainInvariantError(
        "INVALID_SHA_256_CHECKSUM",
        "A SHA-256 checksum must contain exactly 64 lowercase hexadecimal characters.",
      );
    }

    return new Sha256Checksum(value);
  }
}
