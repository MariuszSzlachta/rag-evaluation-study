import assert from "node:assert/strict";
import { test } from "node:test";

import { HeadingPath } from "#chunking/domain/value-objects/heading-path/heading-path.value-object";
import { HeadingPathResolver } from "#chunking/markdown/heading-path-resolver/heading-path-resolver";
import { MarkdownHeading } from "#chunking/markdown/markdown-heading/markdown-heading.value-object";
import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

const headings = Object.freeze([
  MarkdownHeading.create(1, 5, HeadingPath.create(["Root"])),
  MarkdownHeading.create(2, 20, HeadingPath.create(["Root", "Child"])),
]);

test("resolves the heading path active at a source offset", () => {
  const resolver = new HeadingPathResolver();

  assert.deepEqual(resolver.resolve(headings, 4).toArray(), []);
  assert.deepEqual(resolver.resolve(headings, 20).toArray(), ["Root", "Child"]);
});

test("rejects an invalid heading path source offset", () => {
  assert.throws(
    () => new HeadingPathResolver().resolve(headings, -1),
    (error: unknown) =>
      error instanceof DomainInvariantError && error.code === "INVALID_HEADING_PATH_SOURCE_OFFSET",
  );
});
