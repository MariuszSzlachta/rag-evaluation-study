import { getEncoding, type Tiktoken } from "js-tiktoken";

import { CL100K_ENCODING_NAME } from "#chunking/tokenizer/cl100k-tokenizer/cl100k-encoding-name.constant";
import { JS_TIKTOKEN_PACKAGE_NAME } from "#chunking/tokenizer/cl100k-tokenizer/js-tiktoken-package-name.constant";
import { JS_TIKTOKEN_PACKAGE_VERSION } from "#chunking/tokenizer/cl100k-tokenizer/js-tiktoken-package-version.constant";
import type { Tokenizer } from "#chunking/tokenizer/tokenizer.port";
import { TokenizerIdentity } from "#chunking/tokenizer/tokenizer-identity/tokenizer-identity.value-object";

export class Cl100kTokenizerAdapter implements Tokenizer {
  public readonly identity = TokenizerIdentity.create({
    encoding: CL100K_ENCODING_NAME,
    packageName: JS_TIKTOKEN_PACKAGE_NAME,
    packageVersion: JS_TIKTOKEN_PACKAGE_VERSION,
  });

  private readonly tokenizer: Tiktoken = getEncoding(CL100K_ENCODING_NAME);

  public count(content: string): number {
    return this.tokenizer.encode(content).length;
  }

  public decode(tokens: readonly number[]): string {
    return this.tokenizer.decode([...tokens]);
  }

  public encode(content: string): readonly number[] {
    return Object.freeze(this.tokenizer.encode(content));
  }
}
