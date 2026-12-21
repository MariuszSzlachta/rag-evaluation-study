import assert from "node:assert/strict";
import test from "node:test";

import { profile } from "../../profile.js";
import { requestPlan } from "../request-plan/request-plan.js";
import { LocalTransport } from "./local-transport.js";

test("rejects a tag lookup before the version check without dispatching", async (t) => {
  const dispatch = t.mock.fn(() => {
    throw new Error("Unexpected dispatch");
  });
  const transport = new LocalTransport(dispatch);
  await assert.rejects(
    transport.send(profile.origin + requestPlan.tags, {
      method: "GET",
      signal: new AbortController().signal,
    }),
    /Unplanned local request/,
  );
  assert.equal(dispatch.mock.callCount(), 0);
});

test("an aborted dispatch consumes its slot without sending the request", async () => {
  const transport = new LocalTransport(() => {
    throw new Error("journal failed");
  });
  const version = () =>
    transport.send(profile.origin + requestPlan.version, {
      method: "GET",
      signal: new AbortController().signal,
    });
  await assert.rejects(version(), /journal failed/);
  await assert.rejects(version(), /Unplanned local request/);
});

test("refuses an oversized embedding request before its dispatch slot", async () => {
  const signal = new AbortController().signal;
  const paths: string[] = [];
  const transport = new LocalTransport((path) => {
    paths.push(path);
    throw new Error("dispatch boundary");
  });
  for (const path of [requestPlan.version, requestPlan.tags]) {
    await assert.rejects(
      transport.send(profile.origin + path, { method: "GET", signal }),
      /dispatch boundary/,
    );
  }
  await assert.rejects(
    transport.send(profile.origin + requestPlan.embed, {
      method: "POST",
      signal,
      body: "x".repeat(requestPlan.maxBodyBytes + 1),
    }),
    /Invalid request body/,
  );
  assert.deepEqual(paths, [requestPlan.version, requestPlan.tags]);
});
