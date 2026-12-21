import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runFinch } from "./application/run-finch.js";
import { PublicCorpusReader } from "./inputs/public-corpus-reader/public-corpus-reader.js";
import { profile } from "./profile.js";

// Full lowercase SHA-1 object ID, ASCII hex only.
const sourceRevision = /^[a-f0-9]{40}$/;
type Runtime = Readonly<{
  environment: Readonly<{
    FINCH_REVISION?: string | undefined;
    FINCH_ALLOW_RUN?: string | undefined;
  }>;
  run: typeof runFinch;
}>;

const execute = async (args: readonly string[], runtime: Runtime) => {
  const [action, flag, path] = args;
  const root = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
  const reader = new PublicCorpusReader(root);
  if (action === "check" && args.length === 1) {
    const inputs = await reader.read();
    console.log(
      JSON.stringify({
        manifestHash: inputs.manifestHash,
        documents: inputs.documents.length,
        questions: inputs.questions.length,
        executed: false,
      }),
    );
    return;
  }
  if (action === "assess" && flag === "--run" && args.length === 3 && path) {
    const { PublicAssessment } = await import("./records/public-assessment/public-assessment.js");
    console.log(await new PublicAssessment(reader).prepare(path));
    return;
  }
  if (action === "run" && flag === "--out" && args.length === 3 && path) {
    const revision = runtime.environment.FINCH_REVISION;
    if (
      !revision ||
      !sourceRevision.test(revision) ||
      runtime.environment.FINCH_ALLOW_RUN !== profile.version
    )
      throw new Error("Explicit run opt-in and source revision required");
    await runtime.run(reader, path, revision);
    return;
  }
  throw new Error("Expected check, run --out <new-directory> or assess --run <directory>");
};

export const main = async (
  args: readonly string[],
  runtime: Runtime = {
    environment: {
      FINCH_REVISION: process.env.FINCH_REVISION,
      FINCH_ALLOW_RUN: process.env.FINCH_ALLOW_RUN,
    },
    run: runFinch,
  },
): Promise<void> => {
  try {
    await execute(args, runtime);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Unexpected failure");
    process.exitCode = 1;
  }
};

if (import.meta.main) await main(process.argv.slice(2));
