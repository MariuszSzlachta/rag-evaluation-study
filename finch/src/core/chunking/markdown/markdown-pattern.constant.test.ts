import assert from "node:assert/strict";
import test from "node:test";
import { MARKDOWN_PATTERN } from "./markdown-pattern.constant.js";

test("ATX closing hashes stay out of the title", () => {
  assert.equal(MARKDOWN_PATTERN.atxHeading.exec("## Intro ##")?.groups?.title, "Intro");
  assert.ok(!MARKDOWN_PATTERN.atxHeading.test("####### invalid"));
});
