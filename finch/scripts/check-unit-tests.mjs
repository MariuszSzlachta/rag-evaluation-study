import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";

const files = readdirSync("src", { recursive: true }).filter((path) => path.endsWith(".ts"));
const tests = new Set(files.filter((path) => path.endsWith(".test.ts")));
const sources = files.filter((path) => !tests.has(path));
const read = (path) => readFileSync(join("src", path), "utf8");
const options = { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 };

// Type-only modules emit an empty ESM marker. Even a single runtime constant counts.
const javascript = (path) =>
  ts.transpileModule(read(path), { fileName: path, compilerOptions: options }).outputText;
const runtime = sources.filter((path) => {
  const emitted = javascript(path).trim();
  return emitted !== "" && emitted !== "export {};";
});
const failures = [];
for (const path of runtime) {
  const test = `${path.slice(0, -3)}.test.ts`;
  if (!tests.has(test)) {
    failures.push(`Missing sibling test: ${test}`);
    continue;
  }
  const source = javascript(test);
  const tested = resolve(`${path.slice(0, -3)}.js`);
  const imports = ts.preProcessFile(source, true, true).importedFiles;
  const linked = imports.some(({ fileName }) => {
    if (fileName.startsWith("#")) return resolve("core", `${fileName.slice(1)}.js`) === tested;
    return resolve(dirname(test), fileName) === tested;
  });
  if (!linked)
    failures.push(`Missing runtime import of ${relative(dirname(test), tested)} in ${test}`);
}
console.log(
  "Runtime modules:",
  runtime.length,
  "| Type-only:",
  sources.length - runtime.length,
  "| Test files:",
  tests.size,
);
if (failures.length) throw new Error(failures.join("\n"));
