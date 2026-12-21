import assert from "node:assert/strict";
import test from "node:test";

import { profile } from "../../profile.js";
import { generationBody } from "./generation-body.js";

test("the prompt budget counts UTF-8 bytes even for short multibyte input", () => {
  const question = "界".repeat(Math.ceil(profile.maxPromptBytes / 3));
  assert.throws(() => generationBody(question, []), /Prompt exceeds input budget/);
});
