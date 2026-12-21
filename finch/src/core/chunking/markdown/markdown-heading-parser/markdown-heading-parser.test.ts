import assert from "node:assert/strict";
import { test } from "node:test";

import { MarkdownFenceMatcher } from "#chunking/markdown/markdown-fence-matcher/markdown-fence-matcher";
import { MarkdownHeadingParser } from "#chunking/markdown/markdown-heading-parser/markdown-heading-parser";
import { MarkdownLineScanner } from "#chunking/markdown/markdown-line-scanner/markdown-line-scanner";

const parser = new MarkdownHeadingParser(new MarkdownLineScanner(), new MarkdownFenceMatcher());

test("parses immutable ATX heading paths and source offsets", () => {
  const markdown = "# Root\n\n## Child\n\n### Detail\n";
  const headings = parser.parse(markdown);

  assert.deepEqual(
    headings.map((heading) => ({
      level: heading.level,
      path: heading.path.toArray(),
      sourceOffset: heading.sourceOffset,
    })),
    [
      { level: 1, path: ["Root"], sourceOffset: 0 },
      { level: 2, path: ["Root", "Child"], sourceOffset: 8 },
      { level: 3, path: ["Root", "Child", "Detail"], sourceOffset: 18 },
    ],
  );
  assert.equal(Object.isFrozen(headings), true);
});

test("ignores heading syntax inside backtick and tilde fences", () => {
  const markdown = [
    "# Real",
    "",
    "```md",
    "## Not real",
    "```",
    "",
    "~~~",
    "## Also not real",
    "~~~",
    "",
    "## Child",
    "",
  ].join("\n");

  assert.deepEqual(
    parser.parse(markdown).map((heading) => heading.path.toArray()),
    [["Real"], ["Real", "Child"]],
  );
});

test("returns no headings for empty Markdown", () => {
  assert.deepEqual(parser.parse(""), []);
});

test("requires a closing fence to use at least the opening delimiter length", () => {
  const markdown = "# Real\n\n````\n## Hidden A\n```\n## Hidden B\n````\n## Visible\n";

  assert.deepEqual(
    parser.parse(markdown).map((heading) => heading.path.toArray()),
    [["Real"], ["Real", "Visible"]],
  );
});
