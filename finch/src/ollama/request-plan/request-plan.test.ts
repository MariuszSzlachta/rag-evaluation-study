import assert from "node:assert/strict";
import test from "node:test";
import { requestPlan } from "./request-plan.js";

test("fixed request budgets and model residency are explicit", () => {
  assert.equal(requestPlan.keepAlive, "0s");
  assert.equal(requestPlan.maxBodyBytes, 32768);
  assert.equal(requestPlan.temperature, 0);
  assert.equal(requestPlan.seed, 42);
});
