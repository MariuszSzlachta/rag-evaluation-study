export const MARKDOWN_PATTERN = Object.freeze({
  // ATX heading level and title, excluding optional closing hashes.
  atxHeading: /^(?<marker>#{1,6})[ \t]+(?<title>.+?)[ \t]*#*[ \t]*$/,
  // Opening backtick or tilde fence.
  fencedCodeOpening: /^\s*(`{3,}|~{3,})/,
  // Global scan retains line terminators and UTF-16 offsets.
  line: /[^\n]*(?:\n|$)/g,
  // Final LF with optional CR.
  lineEnding: /\r?\n$/,
  // First non-space code unit in a chunk.
  nonWhitespace: /\S/,
});
