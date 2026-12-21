import type { CreateTokenizerIdentityCommand } from "#chunking/tokenizer/tokenizer-identity/create-tokenizer-identity.command";
import type { TokenizerIdentityData } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.data";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class TokenizerIdentity {
  private constructor(
    public readonly encoding: string,
    public readonly packageName: string,
    public readonly packageVersion: string,
  ) {
    Object.freeze(this);
  }

  public static create(command: CreateTokenizerIdentityCommand): TokenizerIdentity {
    if (TokenizerIdentity.hasInvalidComponent(command)) {
      throw new DomainInvariantError(
        "INVALID_TOKENIZER_IDENTITY",
        "Tokenizer identity fields must be non-empty and contain no NUL characters.",
      );
    }

    return new TokenizerIdentity(command.encoding, command.packageName, command.packageVersion);
  }

  public static fromData(data: TokenizerIdentityData): TokenizerIdentity {
    return TokenizerIdentity.create({
      encoding: data.encoding,
      packageName: data.package,
      packageVersion: data.package_version,
    });
  }

  public toData(): TokenizerIdentityData {
    return Object.freeze({
      encoding: this.encoding,
      package: this.packageName,
      package_version: this.packageVersion,
    });
  }

  private static hasInvalidComponent(command: CreateTokenizerIdentityCommand): boolean {
    return [command.encoding, command.packageName, command.packageVersion].some(
      TokenizerIdentity.isInvalidComponent,
    );
  }

  private static isInvalidComponent(value: string): boolean {
    return value.trim().length === 0 || value.includes("\0");
  }
}
