// In Unicode mode, valid surrogate pairs form one code point; only unpaired UTF-16 surrogates match.
export const UNPAIRED_SURROGATE_PATTERN = /[\uD800-\uDFFF]/u;
