import type { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";

export interface Tokenizer {
  readonly identity: TokenizerIdentity;

  count(content: string): number;
  decode(tokens: readonly number[]): string;
  encode(content: string): readonly number[];
}
