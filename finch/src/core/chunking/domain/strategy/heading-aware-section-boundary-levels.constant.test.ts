import assert from "node:assert/strict";
import test from "node:test";
import { HEADING_AWARE_SECTION_BOUNDARY_LEVELS } from "./heading-aware-section-boundary-levels.constant.js";

test("recognizes only the first two levels as section boundaries", () =>
  assert.deepEqual(HEADING_AWARE_SECTION_BOUNDARY_LEVELS, [1, 2]));
