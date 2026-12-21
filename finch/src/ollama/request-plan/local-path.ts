import type { requestPlan } from "./request-plan.js";

export type LocalPath = (typeof requestPlan)["version" | "tags" | "embed" | "generate"];
