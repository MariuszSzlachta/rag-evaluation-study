import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

// Exercise the npm command in a fresh process, including the entry-point guard.
const stdout = execFileSync(
  process.execPath,
  [process.env.npm_execpath, "--silent", "run", "demo", "--", "check"],
  { encoding: "utf8" },
);
assert.ok(stdout.trim(), "Finch exited without reporting a check result");
const { documents, questions, executed } = JSON.parse(stdout);
assert.deepEqual(
  { documents, questions, executed },
  { documents: 6, questions: 3, executed: false },
);
