import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Emit readable JavaScript first. A transpiler that collapses a module to one
// line makes V8 line percentages misleading.
const build = mkdtempSync(".coverage-");
const run = (args, cwd = ".") => execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
try {
  run(["node_modules/typescript/bin/tsc", "--noEmit", "false", "--outDir", build]);
  for (const entry of ["manifest.json", "corpus", "questions.json"])
    cpSync(entry, join(build, entry), { recursive: true });
  const { imports } = JSON.parse(readFileSync("package.json", "utf8"));
  const aliases = Object.fromEntries(
    Object.entries(imports).map(([name, path]) => [name, `${path.slice(0, -3)}.js`]),
  );
  writeFileSync(join(build, "package.json"), JSON.stringify({ type: "module", imports: aliases }));
  run(
    [
      "--experimental-test-coverage",
      "--test-coverage-lines=100",
      "--test-coverage-functions=100",
      "--test-coverage-include=src/**/*.js",
      "--test-coverage-exclude=**/*.test.js",
      "--test",
      "src/**/*.test.js",
    ],
    build,
  );
} finally {
  rmSync(build, { recursive: true, force: true });
}
